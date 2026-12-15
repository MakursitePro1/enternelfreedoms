// The two text parts of the admission details view. Admin edits are stored as site settings;
// the bundled texts are the fallback until an admin saves a change.
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { admissionNoticeBn } from '@/lib/admission-notice';
import { admissionNoticeEn } from '@/lib/admission-notice-en';
import { admissionCostsBn, admissionCostsEn } from '@/lib/admission-costs';

export const ADMISSION_TEXT_MAX = 30000;
export const admissionTextKeys = ['admission.notice.bn', 'admission.notice.en', 'admission.costs.bn', 'admission.costs.en'] as const;
export type AdmissionTextKey = (typeof admissionTextKeys)[number];
export type AdmissionTexts = Record<AdmissionTextKey, string>;

export const defaultAdmissionTexts: AdmissionTexts = {
  'admission.notice.bn': admissionNoticeBn,
  'admission.notice.en': admissionNoticeEn,
  'admission.costs.bn': admissionCostsBn,
  'admission.costs.en': admissionCostsEn,
};

/** Saved values win over the bundled text; blank saved values fall back to the bundled text. */
export function resolveAdmissionTexts(saved: Record<string, string | undefined>): AdmissionTexts {
  const next = { ...defaultAdmissionTexts };
  for (const key of admissionTextKeys) { const value = saved[key]; if (value && value.trim()) next[key] = value; }
  return next;
}

const SETTINGS_CHANGED = 'ef-site-settings-changed';
let cache: AdmissionTexts | null = null;

export function useAdmissionTexts() {
  const [texts, setTexts] = useState<AdmissionTexts>(cache ?? defaultAdmissionTexts);
  useEffect(() => {
    let active = true;
    const refresh = async () => {
      const { data, error } = await supabase.from('site_settings').select('key,value').in('key', [...admissionTextKeys]);
      if (error || !active) return;
      cache = resolveAdmissionTexts(Object.fromEntries((data ?? []).map((row) => [row.key, row.value])));
      setTexts(cache);
    };
    const storageRefresh = (event: StorageEvent) => { if (event.key === SETTINGS_CHANGED) void refresh(); };
    void refresh();
    window.addEventListener(SETTINGS_CHANGED, refresh);
    window.addEventListener('storage', storageRefresh);
    return () => { active = false; window.removeEventListener(SETTINGS_CHANGED, refresh); window.removeEventListener('storage', storageRefresh); };
  }, []);
  return texts;
}
