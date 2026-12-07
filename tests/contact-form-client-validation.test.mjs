import assert from 'node:assert/strict';
import test from 'node:test';

import { validateContactFormClient } from '../lib/contact/client-form-validation.ts';

const validBase = {
  name: 'Keimary',
  email: 'lead@example.com',
  phone: '',
  phoneCountryCode: '',
  business: 'Acme',
  decisionRole: 'owner',
  decisionRoleOther: '',
  salesModel: 'd2c',
  salesModelOther: '',
  secondaryMarketplaces: '',
  monthlyRevenue: '10k_50k',
  monthlyRevenueOther: '',
  projectTiming: 'evaluating',
  projectTimingOther: '',
  message: 'Quiero mejorar conversión en mi tienda.',
  privacyConsent: true,
  marketingConsent: false,
};

test('validateContactFormClient accepts a complete payload', () => {
  assert.equal(validateContactFormClient(validBase), null);
});

test('validateContactFormClient rejects an empty message (same rule as server)', () => {
  const error = validateContactFormClient({ ...validBase, message: '   ' });
  assert.match(error, /message/i);
});

test('validateContactFormClient rejects missing privacy consent', () => {
  const error = validateContactFormClient({ ...validBase, privacyConsent: false });
  assert.match(error, /Privacidad/i);
});