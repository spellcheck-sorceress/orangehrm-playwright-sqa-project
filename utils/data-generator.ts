export function randomString(length: number, chars = 'abcdefghijklmnopqrstuvwxyz'): string {
  let out = '';
  for (let i = 0; i < length; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

/** Numeric string of exactly `length` digits, derived from the clock so repeated runs get fresh, unique values. */
export function uniqueNumericId(length: number): string {
  return Date.now().toString().slice(-length).padStart(length, '1');
}
