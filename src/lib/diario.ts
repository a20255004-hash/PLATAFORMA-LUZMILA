// Ayudas para navegar un diario largo: "un día como hoy" y el mapa de días.
const base = (f: string) => { const [, m, d] = f.split('-').map(Number); return Date.UTC(2000, m - 1, d) / 86400000 }   // 2000 es bisiesto: el 29/2 no rompe
export const sinTildes = (s: string) => (s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Recuerdos (no privados) de años anteriores cerca de este mismo día del año. */
export function comoHoy(momentos: any[], hoy: string, ventana = 2): { m: any; años: number; dist: number }[] {
  const y = Number(hoy.slice(0, 4)), b = base(hoy)
  return momentos
    .filter((m) => !m.privado && m.fecha && m.fecha < hoy && Number(m.fecha.slice(0, 4)) < y)
    .map((m) => { const d = Math.abs(base(m.fecha) - b); const dist = Math.min(d, 366 - d); return { m, años: y - Number(m.fecha.slice(0, 4)), dist } })
    .filter((x) => x.dist <= ventana)
    .sort((a, b) => a.dist - b.dist || (b.m.fav ? 1 : 0) - (a.m.fav ? 1 : 0) || b.m.fecha.localeCompare(a.m.fecha))
}

export const diasDelMes = (anio: number, mes0: number) => new Date(anio, mes0 + 1, 0).getDate()
