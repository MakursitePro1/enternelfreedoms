import type { z } from 'zod';
import type { admissionSchema } from './admission-schema';
import { admissionPrograms } from './admission-programs';

type Application = z.infer<typeof admissionSchema>;

type ShareWindow = { navigate: (url: string) => void; close: () => void };

export async function saveAdmissionWithWhatsApp(options: {
  share: boolean;
  save: () => Promise<{ reference: string }>;
  open: () => ShareWindow | null;
  url: (reference: string) => string | null;
}) {
  // Reserve a blank tab during the click; do not disclose details until saving succeeds.
  let tab: ShareWindow | null = null;
  if (options.share) { try { tab = options.open(); } catch { /* The success screen provides a retry button. */ } }
  let saved: { reference: string };
  try { saved = await options.save(); }
  catch (error) { tab?.close(); throw error; }
  const url = options.share ? options.url(saved.reference) : null;
  if (tab && url) {
    try { tab.navigate(url); }
    catch { tab.close(); }
  } else { tab?.close(); }
  return saved;
}

export function admissionWhatsAppMessage(data: Application, reference: string, lang: 'bn' | 'en') {
  const c = (bn: string, en: string) => lang === 'en' ? en : bn;
  const program = lang === 'en' ? admissionPrograms.find(([name]) => name === data.program)?.[1] ?? data.program : data.program;
  const optional = c('দেওয়া হয়নি', 'Not provided');
  const line = (label: string, value: string) => `${label}: ${value || optional}`;
  return [
    '*Eternal Freedom Institute Al Islamia*',
    `*${c('ভর্তি আবেদন', 'Admission Application')}*`,
    line(c('আবেদন নম্বর', 'Application ID'), reference),
    '', `*${c('শিক্ষার্থীর তথ্য', 'Student Details')}*`,
    line(c('পূর্ণ নাম (ইংরেজিতে)', 'Full Name (in English)'), data.student_name_en),
    line(c('শ্রেণি / বিভাগ', 'Class / Department'), program),
    line(c('পূর্ববর্তী প্রতিষ্ঠান', 'Previous Institution'), data.previous_school),
    line(c('আবাসিকে পড়াশোনা করার অভ্যাস', 'Residential Study Experience'), data.residential_experience === 'yes' ? c('হ্যাঁ', 'Yes') : c('না', 'No')),
    '', `*${c('অভিভাবকের তথ্য', 'Parent Details')}*`,
    line(c('বাবার পূর্ণ নাম', 'Father’s Full Name'), data.guardian_name),
    line(c('বাবার হোয়াটসঅ্যাপ নাম্বর', 'Father’s WhatsApp Number'), data.phone),
    line(c('মায়ের পূর্ণ নাম', 'Mother’s Full Name'), data.mother_name),
    line(c('মায়ের হোয়াটসঅ্যাপ নাম্বর', 'Mother’s WhatsApp Number'), data.mother_phone),
    '', `*${c('অভিভাবকের মন্তব্য / নোট', 'Guardian’s Comments / Notes')}*`,
    data.guardian_note || optional,
    '', `*${c('জমা দেওয়া কাগজপত্র', 'Submitted Documents')}*`,
    ...data.documents.map((doc) => line(doc.label === 'শিক্ষার্থীর ছবি' ? c('শিক্ষার্থীর ছবি', 'Student’s Photograph') : c('জন্ম নিবন্ধনের কপি', 'Birth Registration Certificate'), doc.name)),
    '', c('ভর্তি ও প্রতিষ্ঠানের সকল শর্তাবলিতে সম্মতি: হ্যাঁ', 'Agreement to all admission and institution terms: Yes'),
    c('আবেদনটি ওয়েবসাইটে জমা দেওয়া হয়েছে। ছবি ও কাগজপত্র হোয়াটসঅ্যাপে আলাদাভাবে যুক্ত করুন।', 'The application has been submitted on the website. Attach the photograph and documents separately in WhatsApp.'),
  ].join('\n');
}

export function admissionWhatsAppUrl(link: string, message: string): string | null {
  try {
    const url = new URL(link);
    if (url.protocol !== 'https:' || url.hostname !== 'wa.me' || !/^\/[1-9][0-9]{6,14}\/?$/.test(url.pathname)) return null;
    url.search = '';
    url.hash = '';
    url.searchParams.set('text', message);
    return url.toString();
  } catch { return null; }
}