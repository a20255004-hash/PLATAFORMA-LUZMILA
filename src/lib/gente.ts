import { aFecha, dif, esISO, hoyISO, iso } from './fechas'

export const COLORES_AMIGOS = ['var(--rosa)', 'var(--lila)', 'var(--celeste)', 'var(--mostaza)', 'var(--menta)', 'var(--durazno)', 'var(--mandarina)']

/** Próxima vez que cae el cumpleaños (el año no importa). */
export const proximoCumple = (cumple: string, hoy = hoyISO()) => {
  if (!esISO(cumple)) return null
  const d = aFecha(cumple)
  const y = aFecha(hoy).getFullYear()
  let f = iso(new Date(y, d.getMonth(), d.getDate()))
  if (dif(f, hoy) < 0) f = iso(new Date(y + 1, d.getMonth(), d.getDate()))
  return { fecha: f, faltan: dif(f, hoy) }
}
export const proximosCumples = (amigos: any[], hoy = hoyISO()) =>
  (amigos || []).map((a) => ({ a, c: proximoCumple(a.cumple, hoy) })).filter((x) => x.c).map((x) => ({ amigo: x.a, ...x.c! })).sort((p, q) => p.faltan - q.faltan)

export const diasDesde = (f?: string, hoy = hoyISO()) => (esISO(f || '') ? dif(hoy, f!) : null)
export const haceCuanto = (n: number | null) => n === null ? 'sin registrar' : n <= 0 ? 'hoy' : n === 1 ? 'ayer' : n < 14 ? `hace ${n} días` : n < 60 ? `hace ${Math.round(n / 7)} semanas` : `hace ${Math.round(n / 30)} meses`
export const cuentaCumple = (n: number) => n === 0 ? '¡es hoy! 🎉' : n === 1 ? 'mañana' : `en ${n} días`

export const ETIQUETAS: [string, string, string][] = [['risa', '😂', 'Risa'], ['bonito', '🥹', 'Bonito'], ['salida', '✈️', 'Salida'], ['comida', '🍽️', 'Comida'], ['charla', '💬', 'Charla'], ['fiesta', '🎂', 'Celebración'], ['apoyo', '🫂', 'Apoyo'], ['agridulce', '🌧️', 'Agridulce']]
export const emojiEtiqueta = (k: string) => ETIQUETAS.find((e) => e[0] === k)?.[1] || '💞'

/** Un recuerdo agridulce o marcado "solo para mí" nunca sale solo en otras pantallas. */
export const esPrivado = (r: any) => !!r.privado || r.etiqueta === 'agridulce'

/** Ideas de mensaje armadas con lo que tú misma guardaste (no inventa nada sobre la persona). */
export const ideasMensaje = (a: any, recs: any[], hoy = hoyISO()): string[] => {
  const n = String(a.nombre || '').split(' ')[0]
  const out: string[] = []
  const suyos = recs.filter((r) => (r.con || []).includes(a.id) && !esPrivado(r))
  if (suyos.length) { const r = suyos[Math.floor(Math.random() * suyos.length)]; out.push(`Oye ${n}, me acordé de “${r.titulo}” ${emojiEtiqueta(r.etiqueta)} ¿te acuerdas?`) }
  const c = proximoCumple(a.cumple, hoy)
  if (c && c.faltan <= 14) out.push(c.faltan === 0 ? `¡Feliz cumpleaños, ${n}! 🎂 Gracias por existir en mi vida. Te quiero harto.` : `${n}, ya casi es tu cumple 🎂 ¿qué plan armamos?`)
  const gusto = String(a.gustos || '').split(/[,;\n]/).map((x) => x.trim()).filter(Boolean)[0]
  if (gusto) out.push(`${n}, vi algo de ${gusto} y pensé en ti 😊`)
  out.push(`${n}, pensé en ti hoy. ¿Cómo vas con todo? 💛`, `¿Un café de 30 minutos esta semana, ${n}? Tú eliges el lugar ☕`, `${n}, te mando un audio largo cuando pueda 🫂 ¿cómo estás de verdad?`)
  return out.slice(0, 4)
}

export const soles = (n: number) => `S/ ${(Number(n) || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export const reducirFoto = (f: File, max = 520, calidad = 0.72): Promise<string> => new Promise((ok, no) => {
  const r = new FileReader()
  r.onload = () => { const img = new Image(); img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', calidad)) }; img.onerror = no; img.src = String(r.result) }
  r.onerror = no; r.readAsDataURL(f)
})
export const copiar = async (t: string) => { try { await navigator.clipboard.writeText(t); return true } catch { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); return true } catch { return false } finally { a.remove() } } }

/** Tres mensajes de cumpleaños (tierno, divertido, corto), usando solo lo que tú guardaste. */
export const mensajesCumple = (a: any, recs: any[]): string[] => {
  const n = String(a.nombre || '').split(' ')[0]
  const suyos = (recs || []).filter((r) => (r.con || []).includes(a.id) && !esPrivado(r))
  const r = suyos.length ? suyos[Math.floor(Math.random() * suyos.length)] : null
  const tierno = r
    ? `¡Feliz cumpleaños, ${n}! 🎂 Hoy me acordé de “${r.titulo}” ${emojiEtiqueta(r.etiqueta)} y de lo bonito que es tenerte en mi vida. Que este año te devuelva todo lo que das. Te quiero harto 💛`
    : `¡Feliz cumpleaños, ${n}! 🎂 Gracias por estar, por escucharme y por hacer mis días más livianos. Que este año te abrace con cosas bonitas. Te quiero harto 💛`
  const divertido = `${n}, hoy se celebra a una de mis personas favoritas 🎉 Feliz cumple. Exijo foto, torta y que me cuentes todo después 😄`
  const corto = `¡Feliz cumple, ${n}! 🎂✨ Que sea un día lindo, de los que se recuerdan.`
  return [tierno, divertido, corto]
}

/** Momentitos: cositas buenas, grandes o chiquitas. */
export const TIPOS_MOMENTO: [string, string, string, string][] = [
  ['comida', '🍦', 'Rico', 'var(--mostaza)'], ['lugar', '📍', 'Lugar', 'var(--celeste)'], ['musica', '🎵', 'Música', 'var(--lila)'], ['gente', '💞', 'Gente', 'var(--rosa)'],
  ['logro', '🌟', 'Logro chiquito', 'var(--lima)'], ['idea', '💡', 'Idea', 'var(--durazno)'], ['gracias', '🙏', 'Gracias', 'var(--menta)'], ['random', '✨', 'Random', 'var(--mandarina)'],
]
export const emojiMomento = (k: string) => TIPOS_MOMENTO.find((t) => t[0] === k)?.[1] || '✨'
export const colorMomento = (k: string) => TIPOS_MOMENTO.find((t) => t[0] === k)?.[3] || 'var(--mandarina)'
/** Adivina el tipo por lo que escribiste, para que no tengas que elegir nada. */
export const adivinarTipo = (t: string): string => {
  const x = t.toLowerCase()
  const reglas: [string, RegExp][] = [
    ['comida', /helad|comí|comida|almorc|cené|desayun|café|cafe|pizza|postre|torta|rico|delicios|sabros|jugo|chocolate|snack/],
    ['musica', /canci|música|musica|cancion|playlist|concierto|bail|cant[eéó]/],
    ['gente', /mi (mamá|mama|papá|papa|herman|amig|prim|abuel|tía|tia|tío|tio)|amig[ao]s?|familia|abraz|llam[oó]|conversa|charla/],
    ['logro', /logr[eé]|termin[eé]|aprob|pas[eé] |consegu[ií]|me sali[óo]|por fin|entreg[uü]é|cumpl[ií]/],
    ['gracias', /agradec|gracias|afortunad|bendec/],
    ['lugar', /parque|playa|plaza|mirador|cafetería|cafeteria|caminé|camine|paseo|viaj|conoc[ií]|lugar|vista|atardecer|amanecer/],
    ['idea', /idea|se me ocurri|pensé|pense|quiero probar|descubr/],
  ]
  return reglas.find(([, r]) => r.test(x))?.[0] || 'random'
}
