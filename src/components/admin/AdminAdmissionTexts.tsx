import { useEffect, useState } from 'react';
import { FileText, Save, Upload, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ADMISSION_TEXT_MAX, resolveAdmissionTexts, type AdmissionTextKey, type AdmissionTexts } from '@/lib/admission-texts';

type Props = { settings: Record<string, string>; onSave: (values: AdmissionTexts, ok: string) => Promise<boolean> };

const parts: { title: string; note: string; icon: typeof FileText; bn: AdmissionTextKey; en: AdmissionTextKey }[] = [
  { title: 'প্রথম অংশ — ভর্তি ও প্রতিষ্ঠান সম্পর্কিত বিস্তারিত তথ্য', note: 'ভর্তি পাতার "বিস্তারিত জানুন" বাটনে প্রথমে যে লেখাটি দেখায়।', icon: FileText, bn: 'admission.notice.bn', en: 'admission.notice.en' },
  { title: 'দ্বিতীয় অংশ — আমাদের সার্ভিস ও মাসিক খরচের বিস্তারিত হিসাব', note: 'প্রথম লেখার নিচে যে লেখাটি দেখায়।', icon: Wallet, bn: 'admission.costs.bn', en: 'admission.costs.en' },
];
const area = 'mt-1.5 block min-h-72 w-full min-w-0 resize-y rounded-lg bg-secondary px-4 py-3 text-sm font-normal leading-7 text-foreground outline-none focus:ring-2 focus:ring-ring';

export function AdminAdmissionTexts({ settings, onSave }: Props) {
  const [draft, setDraft] = useState<AdmissionTexts>(() => resolveAdmissionTexts(settings));
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  useEffect(() => { setDraft(resolveAdmissionTexts(settings)); }, [settings]);

  async function fromFile(key: AdmissionTextKey, file?: File) {
    if (!file) return;
    setProblem('');
    if (!/\.txt$/i.test(file.name) && file.type !== 'text/plain') { setProblem('শুধু .txt লেখার ফাইল আপলোড করা যাবে।'); return; }
    const text = (await file.text()).trim();
    if (!text) { setProblem('ফাইলে কোনো লেখা পাওয়া যায়নি।'); return; }
    if (text.length > ADMISSION_TEXT_MAX) { setProblem('লেখাটি অনেক বড়। ছোট করে আবার দিন।'); return; }
    setDraft((previous) => ({ ...previous, [key]: text }));
  }
  async function save() {
    setProblem('');
    if (Object.values(draft).some((value) => !value.trim())) { setProblem('কোনো লেখার ঘর খালি রাখা যাবে না।'); return; }
    setBusy(true);
    try { await onSave(draft, 'ভর্তির বিস্তারিত লেখা সংরক্ষণ হয়েছে।'); } finally { setBusy(false); }
  }
  function box(key: AdmissionTextKey, label: string) {
    return <div className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={key} className="text-sm font-semibold text-primary">{label}</label>
        <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground"><Upload className="size-3.5 shrink-0" />ফাইল থেকে আপলোড (.txt)<input aria-label={`${label} — ফাইল আপলোড`} type="file" accept=".txt,text/plain" className="sr-only" onChange={(event) => { void fromFile(key, event.target.files?.[0]); event.target.value = ''; }} /></label>
      </div>
      <textarea id={key} data-no-translate maxLength={ADMISSION_TEXT_MAX} value={draft[key]} onChange={(event) => setDraft((previous) => ({ ...previous, [key]: event.target.value }))} className={area} />
    </div>;
  }
  return <div className="space-y-5">
    {parts.map((part) => <section key={part.bn} className="min-w-0 rounded-2xl bg-background p-5 shadow-elegant">
      <div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-gold"><part.icon className="size-5" /></span><div className="min-w-0"><h2 className="font-display text-lg font-bold text-primary">{part.title}</h2><p className="text-sm text-muted-foreground">{part.note}</p></div></div>
      <div className="mt-4 grid gap-5 xl:grid-cols-2">{box(part.bn, 'বাংলা লেখা')}{box(part.en, 'ইংরেজি লেখা (সাইট English করলে এটি দেখায়)')}</div>
    </section>)}
    {problem && <p role="alert" className="text-sm font-semibold text-destructive">{problem}</p>}
    <Button type="button" disabled={busy} onClick={() => void save()}><Save className="size-4" />{busy ? 'সংরক্ষণ হচ্ছে...' : 'লেখা সংরক্ষণ করুন'}</Button>
  </div>;
}
