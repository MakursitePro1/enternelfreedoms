import { z } from 'zod';
import { isAdmissionProgram } from './admission-programs';

export const ADMISSION_FILE_MAX_BYTES = 50 * 1024 * 1024;
export function admissionFileSizeAllowed(size: number) {
  return size > 0 && size <= ADMISSION_FILE_MAX_BYTES;
}
export function admissionFileContentMatches(type: string, bytes: Uint8Array) {
  const start = new TextDecoder().decode(bytes.slice(0, 256));
  if (type === 'application/pdf') return start.startsWith('%PDF-');
  if (type === 'image/jpeg') return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  if (type === 'image/png') return bytes.slice(0, 8).join(',') === '137,80,78,71,13,10,26,10';
  if (type === 'image/webp') return start.startsWith('RIFF') && start.slice(8, 12) === 'WEBP';
  if (type === 'image/gif') return start.startsWith('GIF87a') || start.startsWith('GIF89a');
  if (['image/bmp', 'image/x-ms-bmp'].includes(type)) return start.startsWith('BM');
  if (type === 'image/tiff') return bytes.slice(0, 4).join(',') === '73,73,42,0' || bytes.slice(0, 4).join(',') === '77,77,0,42';
  if (['image/x-icon', 'image/vnd.microsoft.icon'].includes(type)) return bytes.slice(0, 4).join(',') === '0,0,1,0';
  if (['image/avif', 'image/heic', 'image/heif', 'image/heic-sequence', 'image/heif-sequence'].includes(type)) return start.slice(4, 8) === 'ftyp' && /avif|avis|heic|heix|hevc|hevx|mif1|msf1/.test(start.slice(8));
  if (type === 'image/svg+xml') {
    const svg = new TextDecoder().decode(bytes);
    return /<svg[\s>]/i.test(svg) && !/<(?:script|foreignObject|iframe|object|embed)\b|\bon\w+\s*=|(?:href|src)\s*=\s*["']\s*(?!#)|<!ENTITY|<!DOCTYPE/i.test(svg);
  }
  return false;
}

export const admissionDocumentSchema = z.object({
  label: z.enum(['শিক্ষার্থীর ছবি', 'জন্মনিবন্ধন']),
  name: z.string().trim().min(1).max(150),
  type: z.string().regex(/^(image\/[a-zA-Z0-9.+-]+|application\/pdf)$/),
  data: z.string().max(4 * Math.ceil(ADMISSION_FILE_MAX_BYTES / 3) + 256).regex(/^data:(image\/[a-zA-Z0-9.+-]+|application\/pdf);base64,[A-Za-z0-9+/]+={0,2}$/).refine((data) => {
    const base64 = data.slice(data.indexOf(',') + 1);
    const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
    return admissionFileSizeAllowed(base64.length * 3 / 4 - padding);
  }, 'প্রতিটি ফাইল ৫০ MB-এর মধ্যে হতে হবে।'),
});
const person = z.string().trim().min(2, 'পূর্ণ নাম লিখুন।').max(120);
const phone = z.string().trim().regex(/^[0-9]{11}$/, '১১ সংখ্যার সঠিক হোয়াটসঅ্যাপ নাম্বর দিন।');
export const admissionSchema = z.object({
  student_name_en: z.string().trim().min(2, 'শিক্ষার্থীর পূর্ণ নাম ইংরেজিতে লিখুন।').max(120).regex(/^[A-Za-z\s.'()\-]+$/, 'শিক্ষার্থীর পূর্ণ নাম ইংরেজি অক্ষরে লিখুন।'),
  previous_school: z.string().trim().max(200, 'প্রতিষ্ঠানের নাম ২০০ অক্ষরের মধ্যে লিখুন।').optional().default(''),
  residential_experience: z.enum(['yes', 'no'], { errorMap: () => ({ message: 'আবাসিকে পড়াশোনা করার অভ্যাস আছে কিনা নির্বাচন করুন।' }) }),
  birth_date: z.union([z.literal(''), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'জন্ম তারিখ দিন।').refine((value) => {
    const date = new Date(`${value}T00:00:00Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value && date <= new Date();
  }, 'সঠিক জন্ম তারিখ দিন।')]).optional().default(''),
  guardian_name: person,
  phone,
  mother_name: person,
  mother_phone: phone,
  guardian_note: z.string().trim().max(1000, 'মন্তব্য ১০০০ অক্ষরের মধ্যে লিখুন।').optional().default(''),
  program: z.string().trim().refine(isAdmissionProgram, 'শ্রেণি / বিভাগ নির্বাচন করুন।'),
  agreed: z.literal(true, { errorMap: () => ({ message: 'ভর্তির শর্তাবলিতে সম্মতি দিন।' }) }),
  documents: z.array(admissionDocumentSchema).min(1).max(2).superRefine((docs, ctx) => {
    const photo = docs.find((doc) => doc.label === 'শিক্ষার্থীর ছবি');
    if (!photo || !photo.type.startsWith('image/')) ctx.addIssue({ code: 'custom', message: 'শিক্ষার্থীর ছবি আবশ্যক।' });
    if (new Set(docs.map((doc) => doc.label)).size !== docs.length) ctx.addIssue({ code: 'custom', message: 'একই কাগজ একাধিকবার দেওয়া যাবে না।' });
    for (const doc of docs) {
      if (!doc.data.startsWith(`data:${doc.type};base64,`)) ctx.addIssue({ code: 'custom', message: 'ফাইলের ধরন সঠিক নয়।' });
    }
  }),
});
export type AdmissionDocument = z.infer<typeof admissionDocumentSchema>;