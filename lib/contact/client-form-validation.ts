import {
  normalizeWebsiteLead,
  SubmissionValidationError,
} from './normalize.ts';

/** Stable id for client-side checks only; replaced on real submit. */
const CLIENT_VALIDATION_SUBMISSION_ID = 'clientvalidation0000000001';

export type ContactFormClientValues = Record<string, unknown> & {
  privacyConsent: boolean;
};

/**
 * Mirrors server rules in normalizeWebsiteLead before calling /api/contact.
 * Returns a user-facing error message or null when the payload is valid.
 */
export function validateContactFormClient(
  payload: ContactFormClientValues,
): string | null {
  try {
    normalizeWebsiteLead({
      submissionId: CLIENT_VALIDATION_SUBMISSION_ID,
      ...payload,
      originalAttribution: { landing: '/contactar-agencia-de-marketing-digital' },
      recentAttribution: { landing: '/contactar-agencia-de-marketing-digital' },
    });
    return null;
  } catch (error) {
    if (error instanceof SubmissionValidationError) {
      return error.message;
    }
    return 'Revisa los campos obligatorios antes de enviar.';
  }
}