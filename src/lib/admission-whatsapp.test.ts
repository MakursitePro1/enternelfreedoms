import { test } from 'node:test';
import assert from 'node:assert/strict';
import { admissionSchema } from './admission-schema';
import { admissionWhatsAppMessage, admissionWhatsAppUrl, saveAdmissionWithWhatsApp } from './admission-whatsapp';

const application = admissionSchema.parse({
  student_name_en: 'Test Student', guardian_name: 'Test Father', phone: '12345678901',
  mother_name: 'Test Mother', mother_phone: '98765432101', previous_school: 'Previous School',
  residential_experience: 'no', program: 'হিফজ বিভাগ', guardian_note: 'First line\nSecond line', agreed: true,
  documents: [
    { label: 'শিক্ষার্থীর ছবি', name: 'photo.png', type: 'image/png', data: 'data:image/png;base64,iVBORw0KGgo=' },
    { label: 'জন্মনিবন্ধন', name: 'certificate.pdf', type: 'application/pdf', data: 'data:application/pdf;base64,JVBERi0=' },
  ],
});

test('WhatsApp summary contains the complete submitted application and ID without file data', () => {
  const text = admissionWhatsAppMessage(application, 'EF-TEST123', 'bn');
  for (const value of ['EF-TEST123', 'Test Student', 'Test Father', '12345678901', 'Test Mother', '98765432101', 'Previous School', 'হিফজ বিভাগ', 'First line\nSecond line', 'photo.png', 'certificate.pdf', 'আবাসিকে পড়াশোনা করার অভ্যাস: না', 'সম্মতি: হ্যাঁ']) assert.ok(text.includes(value), value);
  assert.equal(text.includes('base64'), false);
  assert.equal(text.includes('জন্ম তারিখ'), false);
});

test('English summaries translate labels and preserve user-entered details', () => {
  const text = admissionWhatsAppMessage(application, 'EF-TEST123', 'en');
  assert.ok(text.includes('Class / Department: Hifz Department'));
  assert.ok(text.includes('Residential Study Experience: No'));
  assert.ok(text.includes('First line\nSecond line'));
  assert.ok(admissionWhatsAppMessage({ ...application, previous_school: '', guardian_note: '', residential_experience: 'yes' }, 'EF-TEST123', 'en').includes('Previous Institution: Not provided'));
});

test('WhatsApp links use only the configured safe recipient and preserve the whole message', () => {
  const message = admissionWhatsAppMessage(application, 'EF-TEST123', 'bn');
  const link = admissionWhatsAppUrl('https://wa.me/8801711022734?text=old', message);
  assert.ok(link);
  assert.equal(new URL(link).pathname, '/8801711022734');
  assert.equal(new URL(link).searchParams.get('text'), message);
  for (const invalid of ['', 'javascript:alert(1)', 'https://example.com/8801711022734', 'https://wa.me/abc', 'http://wa.me/8801711022734']) assert.equal(admissionWhatsAppUrl(invalid, message), null);
});

test('Either submission option saves once; only WhatsApp selection opens and navigates after saving', async () => {
  for (const share of [false, true]) {
    const events: string[] = [];
    const saved = await saveAdmissionWithWhatsApp({
      share,
      save: async () => { events.push('saved'); return { reference: 'EF-TEST123' }; },
      open: () => { events.push('open blank'); return { navigate: (url) => events.push(url), close: () => events.push('close') }; },
      url: (reference) => `https://wa.me/8801711022734?text=${reference}`,
    });
    assert.equal(saved.reference, 'EF-TEST123');
    assert.deepEqual(events, share ? ['open blank', 'saved', 'https://wa.me/8801711022734?text=EF-TEST123'] : ['saved']);
  }
});

test('Failed admission save closes the reserved tab and never shares any application details', async () => {
  const events: string[] = [];
  await assert.rejects(saveAdmissionWithWhatsApp({
    share: true,
    save: async () => { throw new Error('Save failed'); },
    open: () => ({ navigate: () => events.push('navigate'), close: () => events.push('close') }),
    url: () => { events.push('message'); return 'https://wa.me/8801711022734'; },
  }), /Save failed/);
  assert.deepEqual(events, ['close']);
});

test('Blocked popups and invalid recipients do not lose or resubmit a saved admission', async () => {
  for (const blocked of [true, false]) {
    let saves = 0;
    let closed = false;
    const saved = await saveAdmissionWithWhatsApp({
      share: true,
      save: async () => { saves++; return { reference: 'EF-TEST123' }; },
      open: () => blocked ? null : { navigate: () => assert.fail('Invalid destination must never open'), close: () => { closed = true; } },
      url: () => null,
    });
    assert.equal(saved.reference, 'EF-TEST123');
    assert.equal(saves, 1);
    assert.equal(closed, !blocked);
  }
});