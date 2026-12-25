export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch('/api' + path, {
    method, credentials: 'same-origin',
    ...(method !== 'GET' ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body ?? {}) } : {}),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Sunucuya ulaşılamadı. Tekrar deneyin.');
  return data as T;
}
export const errorMessage = (error: unknown) => error instanceof Error ? error.message : 'İşlem tamamlanamadı.';
export const money = (n: number) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(n);
export const date = (s: string) => new Intl.DateTimeFormat('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(s));
export const dateTime = (s: string) => new Intl.DateTimeFormat('tr-TR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(s));
export const initials = (s: string) => s.split(' ').filter(Boolean).slice(0, 2).map(p => p[0]).join('').toLocaleUpperCase('tr-TR');
