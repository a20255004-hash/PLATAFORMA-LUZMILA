import { aFecha, hoyISO } from './fechas'

export const AREAS_ANIO: [string, string][] = [['u', '🎓 Estudio'], ['trabajo', '💼 Trabajo'], ['yo', '🧍 Yo'], ['gente', '💞 Gente'], ['plata', '💰 Plata'], ['viaje', '✈️ Viaje'], ['bienestar', '🌿 Bienestar']]
export const CUANDO_ANIO: [string, string][] = [['anio', 'Todo el año'], ['t1', '1.er trimestre'], ['t2', '2.º trimestre'], ['t3', '3.er trimestre'], ['t4', '4.º trimestre']]
export const PALABRAS = ['Confianza', 'Constancia', 'Calma', 'Valentía', 'Disfrute', 'Orden', 'Gratitud', 'Ligereza', 'Presencia', 'Crecer', 'Amor propio', 'Descanso']

const partes = (hoy: string) => { const d = aFecha(hoy); return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() } }
/** El año que se planea: desde diciembre ya miramos el siguiente. */
export const anioRitual = (hoy = hoyISO()) => { const { y, m } = partes(hoy); return m === 12 ? y + 1 : y }
/** Del 15 de diciembre al 31 de enero se invita al ritual de año nuevo. */
export const enVentanaRitual = (hoy = hoyISO()) => { const { m, d } = partes(hoy); return (m === 12 && d >= 15) || m === 1 }
/** Revisión de trimestre: la semana en que cierra marzo, junio o septiembre. */
export const periodoRevision = (hoy = hoyISO()): string | null => {
  const { y, m, d } = partes(hoy)
  if ((m === 3 && d >= 28) || (m === 4 && d <= 3)) return `${y}-T1`
  if ((m === 6 && d >= 27) || (m === 7 && d <= 3)) return `${y}-T2`
  if ((m === 9 && d >= 27) || (m === 10 && d <= 3)) return `${y}-T3`
  return null
}
export const nuevaEntrada = (anio: number) => ({ anio, palabra: '', lograste: '', orgullo: '', aprendi: '', soltar: '', gracias: '', intenciones: [] as any[], carta: '', cartaAbrir: '', cartaAbierta: false, ritualHecho: false, paso: 0, revisiones: [] as any[] })
/** Una intención del año, distinta cada día, para recordarte lo que dijiste que querías. */
export const intencionDelDia = (anios: any[], hoy = hoyISO()) => {
  const e = (anios || []).find((a) => a.anio === partes(hoy).y)
  const l = (e?.intenciones || []).filter((x: any) => x.estado === 'curso')
  if (!l.length) return null
  return { entrada: e, intencion: l[Number(hoy.replaceAll('-', '')) % l.length] }
}
