/** Segundos de emisión como mm:ss (los minutos pueden superar 59: «75:00»). */
export function formatoEmision(segundos: number): string {
  const total = Math.max(0, Math.floor(segundos));
  const mm = String(Math.floor(total / 60)).padStart(2, '0');
  return `${mm}:${String(total % 60).padStart(2, '0')}`;
}
