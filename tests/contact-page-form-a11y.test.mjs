import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../app/(frontend)/contactar-agencia-de-marketing-digital/ContactPageClient.tsx', import.meta.url),
  'utf8',
);

test('contact page marks core required fields with aria-required', () => {
  for (const id of ['name', 'email', 'message', 'decisionRole', 'salesModel', 'monthlyRevenue', 'projectTiming']) {
    const block = new RegExp(`id="${id}"[\\s\\S]{0,900}aria-required="true"`);
    assert.match(page, block, id);
  }
  assert.match(page, /id="privacyConsent"[\s\S]{0,400}aria-required="true"/);
});

test('contact page validates with validateContactFormClient before submit', () => {
  assert.match(page, /validateContactFormClient/);
  assert.match(page, /submissionAction === 'submit'/);
});