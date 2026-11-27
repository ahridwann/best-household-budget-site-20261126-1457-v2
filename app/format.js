// Rupiah formatting helpers. One job: turn numbers into the strings
// the site shows, and turn what a person types back into a number.

export function formatRupiah(amount) {
  const value = Math.round(Number(amount) || 0);
  return 'Rp ' + value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatNumber(amount) {
  const value = Math.round(Number(amount) || 0);
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatShare(fraction) {
  const pct = (Number(fraction) || 0) * 100;
  return pct.toFixed(1).replace('.', ',') + '%';
}

export function formatSigned(amount) {
  const value = Math.round(Number(amount) || 0);
  if (value < 0) return '-Rp ' + formatNumber(-value);
  return 'Rp ' + formatNumber(value);
}

// Reads a typed amount: strips everything but digits, so "1.250.000",
// "Rp 1250000" and "1250000" all become 1250000.
export function parseAmount(text) {
  const digits = String(text ?? '').replace(/[^0-9]/g, '');
  if (digits === '') return 0;
  const value = Number(digits);
  return Number.isFinite(value) ? Math.floor(value) : 0;
}
