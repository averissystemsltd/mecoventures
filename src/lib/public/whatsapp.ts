export function whatsAppHref(phone: string, message: string) {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '/contact';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
