import { adivinarCatEsencia, normaliza } from './gente'
import { hoyISO } from './fechas'

const uid = () => Math.random().toString(36).slice(2, 9)

/**
 * Suma datos de un archivo SIN borrar nada de lo que ya hay.
 * Acepta { esencia: [...], proyectos: [...] }. Lo repetido se omite.
 */
export function sumarPaquete(s: any, json: any): { esencia: number; proyectos: number } {
  let esencia = 0, proyectos = 0
  const eIn = Array.isArray(json) ? json : json?.esencia || json?.items
  if (Array.isArray(eIn)) {
    const ya = new Set((s.esencia || []).map((x: any) => normaliza(x.texto)))
    let n = Math.max(0, ...(s.esencia || []).map((x: any) => x.n || 0)) + 1
    const nuevas: any[] = []
    for (const x of eIn) {
      const texto = String(typeof x === 'string' ? x : x?.texto || '').trim(), k = normaliza(texto)
      if (!texto || ya.has(k)) continue
      ya.add(k)
      nuevas.push({ id: uid(), texto, cat: (typeof x === 'object' && x.cat) || adivinarCatEsencia(texto), sensible: !!(typeof x === 'object' && x.sensible), n: n++, fecha: '', pregunta: '' })
    }
    if (nuevas.length) { s.poner('esencia', [...(s.esencia || []), ...nuevas]); esencia = nuevas.length }
  }
  const pIn = json?.proyectos
  if (Array.isArray(pIn)) {
    const ya = new Set((s.proyectos || []).map((x: any) => normaliza(x.titulo)))
    const nuevos: any[] = []
    for (const p of pIn) {
      const titulo = String(p?.titulo || '').trim(), k = normaliza(titulo)
      if (!titulo || ya.has(k)) continue
      ya.add(k)
      nuevos.push({ id: uid(), titulo, tipo: p.tipo || 'objetivo', area: p.area || 'yo', porque: p.porque || '', estado: p.estado || 'sueno', limite: '', fechaId: '', pasos: [], nota: p.nota || '', creada: hoyISO() })
    }
    if (nuevos.length) { s.poner('proyectos', [...nuevos, ...(s.proyectos || [])]); proyectos = nuevos.length }
  }
  return { esencia, proyectos }
}
