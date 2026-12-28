export function stringToColour(string: string): string {
  let h = 0;
  for (const c of string) h = (h * 31 + c.charCodeAt(0)) | 0;
  const rgb = (Math.imul(h, 0x9e3779b1) >>> 8) & 0x7f7f7f;
  return rgb.toString(16).padStart(6, '0');
}
