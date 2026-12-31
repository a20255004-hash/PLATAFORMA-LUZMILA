import { adivinarCatEsencia, adivinarTipo, normaliza } from './gente'
import { hoyISO } from './fechas'

const uid = () => Math.random().toString(36).slice(2, 9)

/**
 * Suma datos de un archivo SIN borrar nada de lo que ya hay.
 * Acepta { esencia, proyectos, momentos }. Lo repetido se omite.
 */
export function sumarPaquete(s: any, json: any): { esencia: number; proyectos: number; momentos: number; enriquecidos: number } {
  let esencia = 0, proyectos = 0, momentos = 0, enriquecidos = 0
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
  const mIn = json?.momentos
  if (Array.isArray(mIn)) {
    const ya = new Set((s.momentos || []).map((x: any) => normaliza(x.texto) + (x.fecha || '')))
    const nuevos: any[] = []
    const cambios = new Map<string, any>() // un recuerdo que ya estaba: solo se le agrega el análisis / la nota de época si le faltaban
    const porClave = new Map<string, any>((s.momentos || []).map((x: any) => [normaliza(x.texto) + (x.fecha || ''), x]))
    for (const m of mIn) {
      const texto = String(m?.texto || '').trim(), fecha = String(m?.fecha || '').slice(0, 10), k = normaliza(texto) + fecha
      if (!texto) continue
      const analisis = m.analisis ? String(m.analisis) : '', entonces = m.entonces ? String(m.entonces) : ''
      const antes = m.fechaAntes ? normaliza(texto) + String(m.fechaAntes).slice(0, 10) : '' // corrige la fecha de un recuerdo guardado con otro día
      const e = ya.has(k) ? porClave.get(k) : antes && porClave.has(antes) ? porClave.get(antes) : null
      if (e) {
        const base = cambios.get(e.id) || e
        const nuevo = { ...base, fecha: antes && base.fecha !== fecha ? fecha : base.fecha, analisis: base.analisis || analisis, entonces: base.entonces || entonces }
        if (nuevo.fecha !== base.fecha || nuevo.analisis !== base.analisis || nuevo.entonces !== base.entonces) { cambios.set(e.id, nuevo); enriquecidos++ }
        ya.add(k); porClave.set(k, e)
        continue
      }
      if (ya.has(k)) continue
      ya.add(k)
      nuevos.push({ id: uid(), texto, tipo: m.tipo || adivinarTipo(texto), fecha: fecha || hoyISO(), privado: !!m.privado, fav: !!m.fav, entonces, analisis })
    }
    if (cambios.size || nuevos.length) {
      const lista = [...(s.momentos || []).map((x: any) => cambios.get(x.id) || x), ...nuevos]
      s.poner('momentos', lista.sort((a: any, b: any) => String(b.fecha).localeCompare(String(a.fecha))))
      momentos = nuevos.length
    }
  }
  return { esencia, proyectos, momentos, enriquecidos }
}
