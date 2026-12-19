export const PAGE_SIZE = 10;

export function parsePage(p?: string) {
  const n = Number(p);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
}