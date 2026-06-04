/**
 * Builds a wa.me deep link from a phone number in any common format.
 */
export function buildWhatsAppLink(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '');
  return `https://wa.me/${digits}`;
}

/**
 * Builds a tel: link from a phone number.
 */
export function buildTelLink(raw: string): string {
  return `tel:${raw.replace(/\s+/g, '')}`;
}
