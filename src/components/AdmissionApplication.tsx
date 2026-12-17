import { useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Copy, MessageCircle, Send, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useAdmissionTexts } from '@/lib/admission-texts';
import { AdmissionBoxTitle, AdmissionCostBox } from '@/components/AdmissionCostBox';
import { FileText } from 'lucide-react';
import { admissionSchema, admissionDocumentSchema, admissionFileSizeAllowed, type AdmissionDocument } from '@/lib/admission-schema';
import { submitAdmission } from '@/lib/platform.functions';
import { useLang } from '@/lib/i18n';
import { AdmissionProgramPicker } from '@/components/AdmissionProgramPicker';
import { AdmissionChoice } from '@/components/AdmissionChoice';
import { useSiteSettings } from '@/lib/site-settings';
import { admissionWhatsAppMessage, admissionWhatsAppUrl, saveAdmissionWithWhatsApp } from '@/lib/admission-whatsapp';
import type { z } from 'zod';
import campusLeft from '@/assets/campus-left.jpg';
import campusRight from '@/assets/campus-right.jpg';

const initial = { student_name_en: '', previous_school: '', residential_experience: '', birth_date: '', guardian_name: '', phone: '', mother_name: '', mother_phone: '', program: '', guardian_note: '' };
const labels = {
  student_name_en: ['শিক্ষার্থীর পূর্ণ নাম (ইংরেজিতে)', "Student’s Full Name (in English)"],
  birth_date: ['জন্ম তারিখ', 'Date of Birth'],
  guardian_name: ['বাবার পূর্ণ নাম', "Father’s Full Name"],
  phone: ['বাবার হোয়াটসঅ্যাপ নাম্বর', "Father’s WhatsApp Number"],
  mother_name: ['মায়ের পূর্ণ নাম', "Mother’s Full Name"],
  mother_phone: ['মায়ের হোয়াটসঅ্যাপ নাম্বর', "Mother’s WhatsApp Number"],
} as const;
const inputClass = 'mt-2 w-full min-w-0 rounded-xl border border-border bg-background px-4 py-3.5 text-base text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary';

function WhatsAppIcon() {
  return <svg aria-hidden="true" viewBox="0 0 448 512" className="size-4 shrink-0 fill-current text-primary"><path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z" /></svg>;
}

export function AdmissionApplication() {
  const { lang, t } = useLang();
  const texts = useAdmissionTexts();
  const settings = useSiteSettings();
  const [submitted, setSubmitted] = useState<z.infer<typeof admissionSchema> | null>(null);
  const [view, setView] = useState<'notice' | 'form' | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [form, setForm] = useState(initial);
  const [documents, setDocuments] = useState<AdmissionDocument[]>([]);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [reference, setReference] = useState('');
  const [copied, setCopied] = useState(false);
  async function copyReference() { try { await navigator.clipboard.writeText(reference); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); } }
  const send = useServerFn(submitAdmission);
  const copy = (bn: string, en: string) => lang === 'en' ? en : bn;

  async function upload(label: AdmissionDocument['label'], file?: File) {
    if (!file) return;
    setError('');
    if (!admissionFileSizeAllowed(file.size)) { setError(copy('প্রতিটি ফাইল ৫০ MB-এর মধ্যে হতে হবে।', 'Each file must be no larger than 50 MB.')); return; }
    const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
    const imageTypes: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', bmp: 'image/bmp', tif: 'image/tiff', tiff: 'image/tiff', ico: 'image/x-icon', avif: 'image/avif', heic: 'image/heic', heif: 'image/heif', svg: 'image/svg+xml' };
    const type = file.type || imageTypes[extension] || (extension === 'pdf' ? 'application/pdf' : '');
    if (!/^(image\/[a-zA-Z0-9.+-]+|application\/pdf)$/.test(type) || (label === 'শিক্ষার্থীর ছবি' && !type.startsWith('image/'))) { setError(copy('সঠিক ছবি বা PDF ফাইল দিন।', 'Choose a valid image or PDF file.')); return; }
    setUploading(true);
    try {
      const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('ফাইল পড়া যায়নি।'));
        reader.readAsDataURL(file);
      });
      const doc = admissionDocumentSchema.parse({ label, name: file.name, type, data: `data:${type};base64,${data.slice(data.indexOf(',') + 1)}` });
      setDocuments((previous) => [...previous.filter((item) => item.label !== label), doc]);
    } catch { setError(copy('ফাইল পড়া যায়নি। আবার দিন।', 'Unable to read the file. Please try again.')); }
    finally { setUploading(false); }
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || uploading) return;
    const result = admissionSchema.safeParse({ ...form, agreed, documents });
    if (!result.success) { setError(t(result.error.issues[0]?.message ?? 'সকল তথ্য পূরণ করুন।')); return; }
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const share = submitter instanceof HTMLButtonElement && submitter.value === 'whatsapp';
    setBusy(true); setError('');
    try {
      const saved = await saveAdmissionWithWhatsApp({
        share,
        save: () => send({ data: result.data }),
        open: () => {
          const tab = window.open('about:blank', '_blank');
          if (!tab) return null;
          tab.opener = null;
          return { navigate: (url) => { tab.location.replace(url); }, close: () => tab.close() };
        },
        url: (id) => admissionWhatsAppUrl(settings.whatsapp, admissionWhatsAppMessage(result.data, id, lang)),
      });
      setSubmitted(result.data); setReference(saved.reference);
    }
    catch (err) { setError(t(err instanceof Error ? err.message : 'আবেদন জমা দেওয়া যায়নি।')); }
    finally { setBusy(false); }
  }
  function field(name: keyof typeof labels) {
    const label = labels[name];
    const type = name.endsWith('phone') || name === 'phone' ? 'tel' : 'text';
    const isBirth = name === 'birth_date';
    const isWhatsApp = type === 'tel';
    return <label key={name} className="block min-w-0 text-sm font-semibold text-foreground"><span className="flex items-center gap-2">{isWhatsApp && <WhatsAppIcon />}{copy(label[0], label[1])} *</span>
      <input aria-label={copy(label[0], label[1])} required type={type} inputMode={isWhatsApp || isBirth ? 'numeric' : undefined} placeholder={isBirth ? '2015-01-01' : undefined} maxLength={isWhatsApp ? 11 : isBirth ? 10 : 120} pattern={isWhatsApp ? '[0-9]{11}' : isBirth ? '\\d{4}-\\d{2}-\\d{2}' : undefined} value={form[name]} onChange={(event) => { const value = isWhatsApp ? event.target.value.replace(/[^0-9]/g, '').slice(0, 11) : event.target.value; setForm((previous) => ({ ...previous, [name]: value })); }} className={inputClass} />
    </label>;
  }
  const whatsappMessage = submitted && reference ? admissionWhatsAppMessage(submitted, reference, lang) : '';
  const whatsappUrl = whatsappMessage ? admissionWhatsAppUrl(settings.whatsapp, whatsappMessage) : null;
  function docField(label: AdmissionDocument['label']) {
            const doc = documents.find((item) => item.label === label);
            const name = label === 'শিক্ষার্থীর ছবি' ? copy('শিক্ষার্থীর ছবি', 'Student’s Photograph') : copy('জন্ম নিবন্ধনের কপি (ঐচ্ছিক)', 'Birth Registration Certificate (Optional)');
            return <div key={label} className="min-w-0 rounded-lg border border-dashed border-border p-4">
              <p className="text-sm font-semibold text-foreground">{name}{label === 'শিক্ষার্থীর ছবি' ? ' *' : ''}</p>
              <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-primary"><Upload className="size-4 shrink-0" />{copy('ফাইল নির্বাচন করুন', 'Choose File')}<input aria-label={name} disabled={uploading || busy} type="file" accept={label === 'শিক্ষার্থীর ছবি' ? 'image/*,.heic,.heif,.avif,.tif,.tiff' : 'image/*,.heic,.heif,.avif,.tif,.tiff,application/pdf'} className="sr-only" onChange={(event) => { void upload(label, event.target.files?.[0]); event.target.value = ''; }} /></label>
              {doc && <div className="mt-3 flex min-w-0 items-center justify-between gap-2"><span data-no-translate className="truncate text-xs text-muted-foreground">{doc.name}</span><Button type="button" size="icon" variant="ghost" aria-label={copy('ফাইল সরান', 'Remove File')} onClick={() => setDocuments((previous) => previous.filter((item) => item.label !== label))}><X className="size-4" /></Button></div>}
            </div>;
  }
  function openView(next: 'notice' | 'form' | null) {
    setView(next);
    setError('');
    document.getElementById('apply')?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }
  return <section id="apply" aria-label={copy('অনলাইন ভর্তি', 'Online Admission')} className="relative isolate scroll-mt-28 overflow-hidden px-3 py-6 font-teacher sm:px-5 sm:py-8">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10"><img src={campusLeft} alt="" className="absolute inset-y-0 left-0 h-full w-1/2 object-cover object-left" /><img src={campusRight} alt="" className="absolute inset-y-0 right-0 h-full w-1/2 object-cover object-right" /><div className="absolute inset-0 bg-background/40" /></div>
    <h1 className="sr-only">{copy('অনলাইন ভর্তি', 'Online Admission')}</h1>
    <div className="mx-auto w-full max-w-7xl">
      {view === null && !reference && <AdmissionChoice copy={copy} onOpen={openView} />}
      {(view !== null || reference) && <div className="mb-4"><Button type="button" variant="outline" disabled={busy} onClick={() => { setReference(''); openView(null); }}><ArrowLeft className="size-4" />{copy('পেছনে', 'Back')}</Button></div>}
      {reference ? <div role="status" className="rounded-[1.25rem] border border-border bg-card px-5 py-12 text-center shadow-sm">
        <CheckCircle2 className="mx-auto size-14 text-primary" />
        <h2 className="mt-5 font-display text-2xl font-bold text-primary">{copy('আবেদন সফলভাবে জমা হয়েছে!', 'Application Submitted Successfully!')}</h2>
        <p className="mt-3 text-muted-foreground">{copy('তোমার ভর্তি আবেদন গ্রহণ করা হয়েছে।', 'Your admission application has been received.')}</p>
        <div className="mx-auto mt-6 flex max-w-md flex-col items-center gap-3 rounded-2xl border-2 border-gold bg-card px-4 py-4 sm:flex-row sm:justify-between sm:px-6">
          <p data-no-translate className="select-all break-all font-display text-2xl font-bold text-primary sm:text-3xl">{reference}</p>
          <Button type="button" onClick={() => void copyReference()} className="shrink-0">{copied ? <Check className="size-4" /> : <Copy className="size-4" />}{copied ? copy('কপি হয়েছে', 'Copied') : copy('কপি করুন', 'Copy')}</Button>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">{copy('ভবিষ্যতে যোগাযোগের জন্য আবেদন নম্বরটি সংরক্ষণ করুন।', 'Please keep your application ID for future reference.')}</p>
        <div className="mx-auto mt-6 max-w-2xl border-t border-border pt-6">
          <h3 className="text-lg font-bold text-primary">{copy('আবেদনটি হোয়াটসঅ্যাপেও পাঠান', 'Send the Application on WhatsApp Too')}</h3>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">{copy('আবেদনটি অ্যাডমিন প্যানেলে জমা হয়েছে। নিচের বাটনে চাপলে আবেদন নম্বরসহ সম্পূর্ণ তথ্য প্রতিষ্ঠানের হোয়াটসঅ্যাপে খুলবে। সেখানে পাঠানোর বাটনে চাপুন।', 'Your application has been submitted to the admin panel. The button below opens all details, including the application ID, in the institution’s WhatsApp chat. Press Send there.')}</p>
          <Button type="button" disabled={!whatsappUrl} variant="outline" className="mt-4 h-auto min-h-12 w-full gap-2 whitespace-normal border-primary px-4 py-3 font-bold text-primary sm:w-auto" onClick={() => { if (whatsappUrl) window.open(whatsappUrl, '_blank', 'noopener,noreferrer'); }}><WhatsAppIcon />{copy('হোয়াটসঅ্যাপে সম্পূর্ণ আবেদন পাঠান', 'Send Full Application on WhatsApp')}</Button>
          {!whatsappUrl && <p className="mt-2 text-sm text-destructive">{copy('প্রতিষ্ঠানের হোয়াটসঅ্যাপ লিংক বর্তমানে উপলব্ধ নেই। আবেদনটি জমা আছে।', 'The institution’s WhatsApp link is currently unavailable. Your application remains submitted.')}</p>}
          <p className="mt-3 text-xs leading-6 text-muted-foreground">{copy('ছবি ও জন্ম নিবন্ধনের কপি হোয়াটসঅ্যাপের মেসেজে নিজে যুক্ত করতে হবে; ওয়েবসাইটে জমা দেওয়া কাগজপত্র অ্যাডমিন প্যানেলে থাকবে।', 'Attach the photograph and birth certificate yourself in WhatsApp; documents submitted on the website remain in the admin panel.')}</p>
        </div>
      </div> : view === 'notice' ? <>
        <div className="overflow-hidden rounded-lg border border-border bg-secondary"><AdmissionBoxTitle icon={<FileText className="size-6" />} title={copy('ভর্তি ও প্রতিষ্ঠান সম্পর্কিত বিস্তারিত তথ্য', 'Admission and Institution Details')} subtitle="Eternal Freedom Institute Al Islamia" /><div data-no-translate className="whitespace-pre-wrap p-5 text-base leading-9 text-foreground [overflow-wrap:anywhere] sm:p-10 sm:text-lg sm:leading-10">{texts[lang === 'en' ? 'admission.notice.en' : 'admission.notice.bn'].split(/(https?:\/\/[^\s]+)/g).map((part, i) => /^https?:\/\//.test(part) ? <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="break-all font-semibold text-primary underline decoration-gold decoration-2 underline-offset-4 hover:text-gold">{part}</a> : part)}</div></div>
        <AdmissionCostBox lang={lang} text={texts[lang === 'en' ? 'admission.costs.en' : 'admission.costs.bn']} />
        <div className="mt-5 flex justify-end"><Button type="button" size="lg" onClick={() => openView('form')} className="h-14 w-full gap-3 bg-gold px-7 text-base font-bold text-primary hover:bg-gold-light sm:w-auto">{copy('এপ্লাই এডমিশন', 'Apply Admission')}<ArrowRight className="size-5 shrink-0" /></Button></div>
      </> : view === 'form' ? <form onSubmit={submit} className="rounded-lg border border-border bg-card p-5 shadow-sm sm:p-8">
        <h2 className="mb-6 font-display text-2xl font-bold text-primary">{copy('শিক্ষার্থীর তথ্য', 'Student Details')}</h2>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {field('student_name_en')}
          {docField('শিক্ষার্থীর ছবি')}
          {field('guardian_name')}
          {field('phone')}
          {field('mother_name')}
          {field('mother_phone')}
          {docField('জন্মনিবন্ধন')}
          <label className="block min-w-0 text-sm font-semibold text-foreground">{copy('পূর্ববর্তী প্রতিষ্ঠানের নাম (ঐচ্ছিক)', 'Previous Institution Name (Optional)')}
            <input aria-label={copy('পূর্ববর্তী প্রতিষ্ঠানের নাম (ঐচ্ছিক)', 'Previous Institution Name (Optional)')} type="text" maxLength={200} value={form.previous_school} onChange={(event) => setForm((previous) => ({ ...previous, previous_school: event.target.value }))} placeholder={copy('আগে কোথাও পড়ালেখা করলে প্রতিষ্ঠানের নাম লিখুন', 'If previously studied, write the institution name')} className={inputClass} />
          </label>
          <fieldset className="min-w-0 sm:col-span-2 xl:col-span-1">
            <legend className="text-sm font-semibold text-foreground">{copy('আবাসিকে পড়াশোনা করার অভ্যাস আছে?', 'Has experience studying in a residential setting?')} *</legend>
            <div role="radiogroup" aria-label={copy('আবাসিকে পড়াশোনা করার অভ্যাস আছে?', 'Has experience studying in a residential setting?')} className="mt-2 grid grid-cols-2 gap-3">{(['yes', 'no'] as const).map((value) => { const active = form.residential_experience === value; const text = value === 'yes' ? copy('হ্যাঁ', 'Yes') : copy('না', 'No'); return <button key={value} type="button" role="radio" aria-checked={active} onClick={() => setForm((previous) => ({ ...previous, residential_experience: value }))} className={`flex min-h-[3.25rem] items-center justify-center gap-2 rounded-xl border-2 px-4 text-base font-bold transition-colors ${active ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background text-foreground hover:border-primary'}`}><span className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${active ? 'border-gold bg-gold text-primary' : 'border-border'}`}>{active && <Check className="size-3" />}</span>{text}</button>; })}</div>
          </fieldset>
          <AdmissionProgramPicker value={form.program} copy={copy} onChange={(program) => setForm((previous) => ({ ...previous, program }))} />
          <label className="block min-w-0 text-sm font-semibold text-foreground sm:col-span-2 xl:col-span-3">{copy('অভিভাবকের মন্তব্য / নোট (ঐচ্ছিক)', 'Guardian’s Comments / Notes (Optional)')}
            <textarea aria-label={copy('অভিভাবকের মন্তব্য / নোট (ঐচ্ছিক)', 'Guardian’s Comments / Notes (Optional)')} rows={4} maxLength={1000} value={form.guardian_note} onChange={(event) => setForm((previous) => ({ ...previous, guardian_note: event.target.value }))} placeholder={copy('কোনো মন্তব্য বা বিশেষ তথ্য থাকলে এখানে লিখুন', 'Write any comments or special information here')} className={`${inputClass} resize-y`} />
          </label>
        </div>
        {error && <p role="alert" className="mt-5 text-sm text-destructive">{error}</p>}
        <div className="mt-6 flex items-start gap-3 rounded-lg border border-border bg-secondary p-4">
          <Checkbox id="admission-agreement" checked={agreed} onCheckedChange={(value) => setAgreed(value === true)} className="mt-1 shrink-0" />
          <label htmlFor="admission-agreement" className="min-w-0 cursor-pointer text-sm leading-7 text-foreground">{copy('আমি সম্পূর্ণ নোটিশটি পড়েছি এবং ভর্তি ও প্রতিষ্ঠানের সকল শর্তাবলিতে সম্মত আছি।', 'I have read the complete notice and agree to all admission and institution terms and conditions.')}</label>
        </div>
        <div className="mx-auto mt-6 grid w-full max-w-3xl gap-4 sm:gap-5">
          <Button type="submit" name="submission" value="website" aria-label={copy('আবেদন জমা দিন', 'Submit Application')} disabled={busy || uploading || !agreed} className="h-auto min-h-28 w-full flex-col gap-3 rounded-[1.25rem] border-2 border-primary bg-primary px-4 py-6 whitespace-normal text-primary-foreground sm:min-h-32 sm:px-6">
            <span className="flex items-center justify-center gap-3 text-xl font-bold sm:text-2xl"><Send className="size-6 shrink-0" />{busy ? copy('আবেদন জমা হচ্ছে...', 'Submitting Application...') : copy('আবেদন জমা দিন', 'Submit Application')}<ArrowRight className="size-5 shrink-0" /></span>
            <span className="text-center text-sm font-normal leading-6 sm:text-base">{copy('ওয়েবসাইটের মাধ্যমে আবেদন সম্পন্ন করুন', 'Complete your application through the website')}</span>
          </Button>
          <Button type="submit" name="submission" value="whatsapp" aria-label={copy('WhatsApp-এ আবেদন পাঠান', 'Send Application on WhatsApp')} variant="outline" disabled={busy || uploading || !agreed} className="h-auto min-h-28 w-full flex-col gap-3 rounded-[1.25rem] border-2 border-primary bg-card px-4 py-6 whitespace-normal text-foreground sm:min-h-32 sm:px-6">
            <span className="flex items-center justify-center gap-3 text-xl font-bold sm:text-2xl"><MessageCircle className="size-7 shrink-0 text-primary" />{busy ? copy('আবেদন জমা হচ্ছে...', 'Submitting Application...') : copy('WhatsApp-এ আবেদন পাঠান', 'Send Application on WhatsApp')}</span>
            <span className="text-center text-sm font-normal leading-6 text-muted-foreground sm:text-base">{copy('WhatsApp-এর মাধ্যমে আবেদনটির কপি পাঠানোর বিকল্প ব্যবস্থা', 'An alternative way to send a copy of your application via WhatsApp')}</span>
          </Button>
        </div>
        <p className="mx-auto mt-3 max-w-3xl text-center text-sm leading-7 text-muted-foreground">{copy('দুই বাটনেই আবেদন অ্যাডমিন প্যানেলে জমা হবে। WhatsApp-এর বাটনে চাপলে জমা হওয়ার পর সাজানো মেসেজ খুলবে; সেখানে পাঠানোর বাটনে চাপুন।', 'Both buttons submit your application to the admin panel. The WhatsApp button then opens the formatted message; press Send there.')}</p>
      </form> : null}
    </div>
  </section>;
}
