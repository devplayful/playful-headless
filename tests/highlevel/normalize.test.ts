import assert from 'node:assert/strict';
import test from 'node:test';
import {
  normalizeWebsiteLead,
  SubmissionValidationError,
} from '../../lib/contact/normalize.ts';

test('normalizes identity and bounds attribution to a relative landing', () => {
  const result = normalizeWebsiteLead({
    submissionId: '00000000-0000-4000-8000-000000000000',
    name: '  Ada Lovelace  ',
    email: ' ADA@EXAMPLE.COM ',
    phone: '+34 (911) 111-111',
    business: ' Analytical Engines ',
    message: ' Necesitamos una tienda. ',
    decisionRole: 'owner',
    salesModel: 'd2c',
    monthlyRevenue: 'over_100k',
    projectTiming: '0_30_days',
    privacyConsent: true,
    marketingConsent: false,
    originalAttribution: {
      source: 'Google Ads',
      landing: 'https://evil.example/contacto?utm_source=google',
      formId: 'attacker-controlled',
    },
    recentAttribution: { source: '', landing: '/contacto' },
  }, new Date('2026-08-30T12:00:00.000Z'));

  assert.equal(result.email, 'ada@example.com');
  assert.equal(result.phone, '+34911111111');
  assert.equal(result.originalAttribution.source, 'google-ads');
  assert.equal(result.originalAttribution.landing, '/contacto?utm_source=google');
  assert.equal(result.originalAttribution.formId, 'website-contact');
  assert.equal(result.recentAttribution.source, 'sin-dato');
  assert.equal(result.recentAttribution.captured, false);
  assert.equal(result.consentCapturedAt, '2026-08-30T12:00:00.000Z');
  assert.equal(result.qualification.salesModel, 'd2c');
});

test('requires a clarification only when Otro is selected', () => {
  const base = {
    submissionId: '00000000-0000-4000-8000-000000000000',
    name: 'Ada',
    email: 'ada@example.com',
    message: 'Hola',
    privacyConsent: true,
    decisionRole: 'other',
    salesModel: 'marketplace_to_d2c',
    monthlyRevenue: 'over_100k',
    projectTiming: '0_30_days',
  };

  assert.throws(() => normalizeWebsiteLead(base), SubmissionValidationError);
  const result = normalizeWebsiteLead({ ...base, decisionRoleOther: 'Socia operativa' });
  assert.equal(result.qualification.decisionRoleOther, 'Socia operativa');
});

test('requires a country code for local phone numbers and stores E.164', () => {
  const base = {
    submissionId: '00000000-0000-4000-8000-000000000000',
    name: 'Ada',
    email: 'ada@example.com',
    phone: '658 093 580',
    message: 'Hola',
    privacyConsent: true,
    decisionRole: 'owner',
    salesModel: 'd2c',
    monthlyRevenue: 'over_100k',
    projectTiming: '0_30_days',
  };

  assert.throws(() => normalizeWebsiteLead(base), SubmissionValidationError);
  assert.equal(normalizeWebsiteLead({ ...base, phoneCountryCode: '+34' }).phone, '+34658093580');
  assert.equal(normalizeWebsiteLead({ ...base, phone: '0414 123 4567', phoneCountryCode: '+58' }).phone, '+584141234567');
  assert.throws(() => normalizeWebsiteLead({ ...base, phoneCountryCode: '+9999' }), SubmissionValidationError);
  assert.throws(() => normalizeWebsiteLead({ ...base, phone: '+0000000' }), SubmissionValidationError);
  assert.throws(() => normalizeWebsiteLead({ ...base, phone: '658A093580', phoneCountryCode: '+34' }), SubmissionValidationError);
  assert.throws(() => normalizeWebsiteLead({ ...base, phone: '+341234567890123456' }), SubmissionValidationError);
});

test('distinguishes a captured direct visit from missing attribution', () => {
  const base = {
    submissionId: '00000000-0000-4000-8000-000000000000',
    name: 'Ada',
    email: 'ada@example.com',
    message: 'Hola',
    privacyConsent: true,
    decisionRole: 'owner',
    salesModel: 'd2c',
    monthlyRevenue: 'over_100k',
    projectTiming: '0_30_days',
  };

  const captured = normalizeWebsiteLead({
    ...base,
    originalAttribution: { captured: true, landing: '/' },
    recentAttribution: { captured: true, landing: '/contactar-agencia-de-marketing-digital' },
  });
  assert.equal(captured.originalAttribution.source, 'direct');
  assert.equal(captured.originalAttribution.captured, true);

  const missing = normalizeWebsiteLead(base);
  assert.equal(missing.originalAttribution.source, 'sin-dato');
  assert.equal(missing.originalAttribution.captured, false);

  const withUtm = normalizeWebsiteLead({
    ...base,
    originalAttribution: {
      captured: true,
      utm_source: 'qa',
      gclid: 'QA-GCLID-TEST',
      fbclid: 'QA-FBCLID-TEST',
      referrer: 'https://www.google.com/',
      landing: '/?utm_source=qa',
    },
  });
  assert.equal(withUtm.originalAttribution.source, 'qa');
  assert.equal(withUtm.originalAttribution.gclid, 'QA-GCLID-TEST');
  assert.equal(withUtm.originalAttribution.fbclid, 'QA-FBCLID-TEST');
});

test('rejects a submission without the message field', () => {
  assert.throws(() => normalizeWebsiteLead({
    submissionId: '00000000-0000-4000-8000-000000000000',
    name: 'Ada',
    email: 'ada@example.com',
    message: '',
    privacyConsent: true,
    decisionRole: 'owner',
    salesModel: 'd2c',
    monthlyRevenue: 'over_100k',
    projectTiming: '0_30_days',
  }), SubmissionValidationError);
});

test('rejects a submission without explicit privacy consent', () => {
  assert.throws(() => normalizeWebsiteLead({
    submissionId: '00000000-0000-4000-8000-000000000000',
    name: 'Ada',
    email: 'ada@example.com',
    message: 'Hola',
    privacyConsent: false,
  }), SubmissionValidationError);
});
