import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultAdmissionTexts, resolveAdmissionTexts } from './admission-texts';

test('an admin-saved text replaces the bundled text', () => {
  assert.equal(resolveAdmissionTexts({ 'admission.notice.bn': 'নতুন লেখা' })['admission.notice.bn'], 'নতুন লেখা');
});
test('missing or blank saved text keeps the bundled text', () => {
  const texts = resolveAdmissionTexts({ 'admission.costs.bn': '   ' });
  assert.equal(texts['admission.costs.bn'], defaultAdmissionTexts['admission.costs.bn']);
  assert.equal(texts['admission.notice.en'], defaultAdmissionTexts['admission.notice.en']);
});
