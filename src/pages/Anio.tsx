import { useEffect, useRef, useState } from 'react'
import { irA } from '../App'
import Fuegos from '../components/Fuegos'
import { mascotaDice } from '../components/Mascota'
import { decir, Hoja, Sube, Titulo3D } from '../components/ui'
import { METAS_2026 } from '../data/herramientas'
import { AREAS_ANIO, anioRitual, CUANDO_ANIO, enVentanaRitual, nuevaEntrada, PALABRAS } from '../lib/anio'
import { bonita, dif, hoyISO, sumar } from '../lib/fechas'
import { useDatos } from '../store'

const uid = () => Math.random().toString(36).slice(2, 9)
const nombreArea = (k: string) => AREAS_ANIO.find((a) => a[0] === k)?.[1] || ''
const PASOS = ['cierre', 'lograste', 'orgullo', 'aprendi', 'soltar', 'gracias', 'palabra', 'intenciones', 'carta', 'final'] as const

export default function Anio() {
  const s = useDatos()
  const hoy = hoyISO()
  const rit = anioRitual(hoy)
  const entradas: any[] = [...s.anios].sort((a, b) => b.anio - a.anio)
  const [ver, setVer] = useState<number>(() => (s.anios.some((a: any) => a.anio === rit) ? rit : entradas[0]?.anio ?? rit))
  const [ritual, setRitual] = useState(false)
  const [editI, setEditI] = useState<any>(null)
  const [carta, setCarta] = useState(false)
  const [nota, setNota] = useState('')
  const entrada = entradas.find((a) => a.anio === ver)

  const empezar = (anio: number) => {
    let e = s.anios.find((a: any) => a.anio === anio)
    if (!e) { s.agregar('anios', nuevaEntrada(anio)) }
    setVer(anio); setRitual(true)
  }
  const traer = (e: any, texto: string, area = 'yo') => { s.editar('anios', e.id, { intenciones: [...e.intenciones, { id: uid(), area, texto, como: '', cuando: 'anio', estado: 'curso', proyectoId: '', traida: true }] }); decir('La traje a este año 💜') }
  const ponerI = (e: any, id: string, cambio: any) => s.editar('anios', e.id, { intenciones: e.intenciones.map((x: any) => (x.id === id ? { ...x, ...cambio } : x)) })
  const estado = (e: any, i: any, st: string) => {
    ponerI(e, i.id, { estado: st })
    if (st === 'logrado') { decir(<>¡Lo lograste: <b>{i.texto}</b>! 🎉</>, true); mascotaDice('Eso estaba en tu lista de este año y lo lograste. Disfrútalo 🌟', 'fiesta') }
    else if (st === 'soltada') mascotaDice('Soltar también es decidir. Ya no cargas con eso 🌿', 'calma')
  }
  const aProyecto = (e: any, i: any) => {
    const id = s.agregar('proyectos', { titulo: i.texto, tipo: 'objetivo', area: i.area, porque: `Mi intención de ${e.anio}`, estado: 'marcha', limite: '', fechaId: '', pasos: i.como ? [{ id: uid(), texto: i.como, hecho: false }] : [], nota: '', creada: hoy })
    ponerI(e, i.id, { proyectoId: id }); decir('Ya es un proyecto con pasos 🧩', true)
  }
  const pasoHoy = (i: any) => { s.agregar('pendientes', { texto: i.como || `Dar un paso: ${i.texto}`, cuando: 'hoy', cat: 'yo', hecho: false, hechoEn: '', limite: '', fechaId: '', foco: true }); decir('Quedó en tus pendientes de hoy ⭐') }
  const marcada = (n: number) => (s.fasesChecks[`m${n}`] === undefined ? n === 6 : !!s.fasesChecks[`m${n}`])

  // lo que quedó pendiente del año anterior
  const previo = entrada ? entradas.find((a) => a.anio === entrada.anio - 1) : null
  const pendientesPrevios: { texto: string; area: string }[] = entrada ? [
    ...(previo?.intenciones || []).filter((x: any) => x.estado === 'curso').map((x: any) => ({ texto: x.texto, area: x.area })),
    ...(entrada.anio === 2027 ? METAS_2026.filter((m) => !marcada(m.n)).map((m) => ({ texto: m.texto, area: 'yo' })) : []),
  ].filter((p) => !entrada.intenciones.some((x: any) => x.texto === p.texto)) : []

  const cartaLista = entrada?.carta && entrada.cartaAbrir && entrada.cartaAbrir <= hoy

  return (
    <div className="pagina">
      <header className="cabeza">
        <span className="eyebrow">Cerrar una etapa, abrir otra con intención</span>
        <Titulo3D texto="MI AÑO" />
        <p className="serif" style={{ fontSize: 'clamp(22px, 3vw, 32px)', maxWidth: 720 }}>Un ritual para despedir el año, elegir pocas intenciones con su “cómo” y dejarte una carta. Y yo te recuerdo lo que dijiste que querías.</p>
        <div className="fila">
          {!entradas.some((a) => a.anio === rit && a.ritualHecho) && <button className="btn" onClick={() => empezar(rit)}>🎆 {entradas.some((a) => a.anio === rit) ? 'Seguir mi ritual' : `Empezar mi ritual de ${rit}`}</button>}
          {entradas.length > 0 && entradas.map((a) => <button key={a.anio} className="pill" aria-pressed={ver === a.anio} onClick={() => setVer(a.anio)}>{a.anio}</button>)}
        </div>
      </header>

      {!entrada ? (
        <Sube><div className="card color pila" style={{ ['--mundo' as any]: 'var(--lila)', position: 'relative', overflow: 'hidden', textAlign: 'center', justifyItems: 'center', padding: 34 }}>
          <Fuegos n={5} />
          <span style={{ fontSize: 56, position: 'relative' }} aria-hidden="true">🎆</span>
          <h2 className="h2" style={{ position: 'relative' }}>{enVentanaRitual(hoy) ? `Cierra ${rit - 1}, abre ${rit}` : `Tu ${rit}, con intención`}</h2>
          <p style={{ maxWidth: 580, position: 'relative' }}>Son unos 15 minutos, una pregunta a la vez. Puedes parar cuando quieras: se guarda solo y sigues después.</p>
          <button className="btn" style={{ position: 'relative' }} onClick={() => empezar(rit)}>Empezar el ritual</button>
        </div></Sube>
      ) : (
        <div className="pila">
          <Sube><div className="card color pila" style={{ ['--mundo' as any]: 'var(--lila)', position: 'relative', overflow: 'hidden' }}>
            {entrada.ritualHecho && <Fuegos n={4} />}
            <div className="pila-s" style={{ position: 'relative', zIndex: 1 }}><span className="eyebrow">Tu palabra de {entrada.anio}</span>
              <b className="display" style={{ fontSize: 'clamp(38px, 7vw, 76px)', lineHeight: 1 }}>{entrada.palabra || '—'}</b>
              {!entrada.ritualHecho && <span className="chico">Tu ritual está a medias. <button className="pill" onClick={() => setRitual(true)}>Seguir →</button></span>}</div>
          </div></Sube>

          {cartaLista && !entrada.cartaAbierta && <Sube><div className="sobre"><span className="e" aria-hidden="true">✉️</span><b className="h3">Te escribiste una carta</b><span className="chico">Ya llegó el día de abrirla.</span><button className="btn" onClick={() => setCarta(true)}>Abrir mi carta</button></div></Sube>}

          <Sube d={0.04}><div className="card pila">
            <div className="entre"><span className="eyebrow">🎯 Mis intenciones de {entrada.anio} · {entrada.intenciones.filter((x: any) => x.estado === 'curso').length} en curso</span><button className="btn s" onClick={() => setEditI({ e: entrada, area: 'yo', texto: '', como: '', cuando: 'anio' })}>＋ Intención</button></div>
            {!entrada.intenciones.length && <p className="chico">Aún no hay intenciones. Elige pocas y ponles su “cómo”.</p>}
            <div className="proyectos">{entrada.intenciones.map((i: any) => (
              <article key={i.id} className="card pila proyecto" style={{ ['--borde' as any]: 'var(--lila)', opacity: i.estado === 'soltada' ? 0.65 : 1 }}>
                <div className="fila"><span className="pill borde">{nombreArea(i.area)}</span><span className="pill borde">{CUANDO_ANIO.find((c) => c[0] === i.cuando)?.[1]}</span>{i.traida && <span className="pill borde">del año pasado</span>}</div>
                <h3 className="h3">{i.estado === 'logrado' ? '🏆 ' : ''}{i.texto}</h3>
                {i.como && <span className="chico">Cómo: <b>{i.como}</b></span>}
                <div className="fila">{[['curso', '🚀 En curso'], ['logrado', '🏆 Logrado'], ['soltada', '🌿 Soltada']].map(([k, t]) => <button key={k} className="pill" aria-pressed={i.estado === k} onClick={() => estado(entrada, i, k)}>{t}</button>)}</div>
                <div className="fila">
                  {i.estado === 'curso' && <button className="btn claro s" onClick={() => pasoHoy(i)}>☀️ Un paso hoy</button>}
                  {i.proyectoId ? <button className="btn claro s" onClick={() => irA('proyectos')}>🧩 Ver proyecto</button> : i.estado === 'curso' && <button className="btn claro s" onClick={() => aProyecto(entrada, i)}>🧩 Convertir en proyecto</button>}
                  <button className="x" aria-label="Editar" onClick={() => setEditI({ e: entrada, id: i.id, area: i.area, texto: i.texto, como: i.como, cuando: i.cuando })}>✏️</button>
                </div>
              </article>))}</div>
            {entrada.intenciones.filter((x: any) => x.estado === 'curso').length > 5 && <p className="nota-suave">Tienes varias en curso. A ti te funciona mejor sostener pocas: si quieres, suelta alguna con cariño 🌿</p>}
          </div></Sube>

          {pendientesPrevios.length > 0 && <Sube d={0.06}><div className="card pila"><span className="eyebrow">🕰️ Quedó del año pasado · ¿lo traes a {entrada.anio}?</span>
            <div className="pila-s">{pendientesPrevios.slice(0, 8).map((p) => <div key={p.texto} className="item" style={{ display: 'flex', gap: 12, justifyContent: 'space-between', alignItems: 'center' }}><span className="chico">{p.texto}</span><button className="pill" style={{ flex: 'none' }} onClick={() => traer(entrada, p.texto, p.area)}>Traer</button></div>)}</div>
            <p className="chico suave">No es una deuda: solo lo traes si todavía te importa. Si ya no, déjalo ir.</p></div></Sube>}

          <Sube d={0.08}><div className="card pila"><span className="eyebrow">🔎 Revisiones</span>
            <form className="fila" style={{ flexWrap: 'nowrap' }} onSubmit={(e) => { e.preventDefault(); if (!nota.trim()) return; s.editar('anios', entrada.id, { revisiones: [{ id: uid(), fecha: hoy, texto: nota.trim() }, ...entrada.revisiones] }); setNota(''); decir('Revisión guardada ✓') }}>
              <input className="mini-input crece" aria-label="Cómo voy" placeholder="¿Cómo voy con mis intenciones? Una línea basta" value={nota} onChange={(e) => setNota(e.target.value)} /><button className="btn s" type="submit">Guardar</button></form>
            {entrada.revisiones.map((r: any) => <div key={r.id} className="item"><span className="chico suave">{bonita(r.fecha)}</span><span>{r.texto}</span></div>)}
          </div></Sube>

          {(entrada.orgullo || entrada.aprendi || entrada.soltar || entrada.gracias || entrada.lograste || entrada.carta) && <Sube d={0.1}><div className="card pila"><span className="eyebrow">📖 Mi cierre de {entrada.anio - 1}</span>
            {[['lograste', '🏆 Lo que logré'], ['orgullo', '💛 Me siento orgullosa de'], ['aprendi', '🌱 Aprendí'], ['soltar', '🎈 Suelto'], ['gracias', '🙏 Gracias a']].map(([k, t]) => entrada[k] && <div key={k} className="item"><span className="chico suave">{t}</span><span style={{ whiteSpace: 'pre-wrap' }}>{entrada[k]}</span></div>)}
            {entrada.carta && <div className="item"><span className="chico suave">✉️ Mi carta · {entrada.cartaAbierta ? 'ya la abrí' : `se abre el ${bonita(entrada.cartaAbrir)}${entrada.cartaAbrir > hoy ? ` (faltan ${dif(entrada.cartaAbrir, hoy)} días)` : ''}`}</span>{entrada.cartaAbierta && <span style={{ whiteSpace: 'pre-wrap' }}>{entrada.carta}</span>}</div>}
          </div></Sube>}
        </div>
      )}

      {ritual && entrada && <Ritual key={entrada.id} entrada={entrada} traerPrevios={pendientesPrevios} marcada={marcada} cerrar={() => setRitual(false)} />}
      {ritual && !entrada && <p className="sr">Preparando tu ritual…</p>}

      <Hoja abierta={!!editI} cerrar={() => setEditI(null)} titulo={editI?.id ? 'Editar intención' : 'Nueva intención'}>
        {editI && <form className="pila" onSubmit={(ev) => {
          ev.preventDefault(); if (!editI.texto.trim()) return decir('¿Qué quieres lograr? 🙂')
          const datos = { area: editI.area, texto: editI.texto.trim(), como: editI.como.trim(), cuando: editI.cuando }
          if (editI.id) ponerI(editI.e, editI.id, datos); else s.editar('anios', editI.e.id, { intenciones: [...editI.e.intenciones, { id: uid(), ...datos, estado: 'curso', proyectoId: '', traida: false }] })
          setEditI(null); decir('Guardado ✓')
        }}>
          <label className="campo"><span>Quiero…</span><input autoFocus value={editI.texto} maxLength={120} onChange={(e) => setEditI({ ...editI, texto: e.target.value })} placeholder="Ej. Hablar inglés con más seguridad" /></label>
          <label className="campo"><span>¿Cómo lo voy a lograr? (si… entonces…)</span><input value={editI.como} maxLength={160} onChange={(e) => setEditI({ ...editI, como: e.target.value })} placeholder="Ej. Si termino de almorzar, entonces 15 min de inglés" /></label>
          <div className="fila">{AREAS_ANIO.map(([k, t]) => <button type="button" key={k} className="pill" aria-pressed={editI.area === k} onClick={() => setEditI({ ...editI, area: k })}>{t}</button>)}</div>
          <div className="fila">{CUANDO_ANIO.map(([k, t]) => <button type="button" key={k} className="pill" aria-pressed={editI.cuando === k} onClick={() => setEditI({ ...editI, cuando: k })}>{t}</button>)}</div>
          <div className="fila"><button className="btn" type="submit">Guardar</button>{editI.id && <button type="button" className="btn linea s" onClick={() => { s.editar('anios', editI.e.id, { intenciones: editI.e.intenciones.filter((x: any) => x.id !== editI.id) }); setEditI(null); decir('Intención borrada') }}>🗑️ Borrar</button>}</div>
        </form>}
      </Hoja>

      <Hoja abierta={carta} cerrar={() => setCarta(false)} titulo="Tu carta">
        {entrada && <div className="pila">
          <span className="chico suave">Escrita el {bonita(entrada.cartaEscrita || `${entrada.anio - 1}-12-31`)} para este día</span>
          <p className="serif" style={{ fontSize: 'clamp(20px, 3.4vw, 26px)', whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>{entrada.carta}</p>
          <div className="fila"><button className="btn" onClick={() => { s.editar('anios', entrada.id, { cartaAbierta: true }); setCarta(false); decir('Carta abierta 💌', true); mascotaDice('Qué bonito leerte desde el pasado. Mírate cuánto has caminado 🌟', 'feliz') }}>La leí 💌</button></div>
        </div>}
      </Hoja>
    </div>
  )
}

/** Ritual de año nuevo: una pregunta a la vez, con guardado automático. */
function Ritual({ entrada, traerPrevios, marcada, cerrar }: { entrada: any; traerPrevios: { texto: string; area: string }[]; marcada: (n: number) => boolean; cerrar: () => void }) {
  const s = useDatos()
  const hoy = hoyISO()
  const cierre = entrada.anio - 1
  const [d, setD] = useState<any>(entrada)
  const ref = useRef(d); ref.current = d
  const guardar = () => s.editar('anios', entrada.id, { ...ref.current })
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && (guardar(), cerrar())
    window.addEventListener('keydown', k); document.body.style.overflow = 'hidden'; document.body.classList.add('con-hoja')
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; document.body.classList.remove('con-hoja'); guardar() }
  }, [])
  const paso = Math.min(d.paso || 0, PASOS.length - 1)
  const ir = (n: number) => { const p = Math.max(0, Math.min(PASOS.length - 1, n)); setD((x: any) => ({ ...x, paso: p })); document.querySelector('.ritual')?.scrollTo({ top: 0 }) }
  const set = (k: string, v: any) => setD((x: any) => ({ ...x, [k]: v }))

  const delAnio = (f: string) => f.startsWith(String(cierre))
  const nums = [
    ['🔋', Object.keys(s.checkins).filter(delAnio).length, 'días con check-in'], ['🍦', s.momentos.filter((m: any) => delAnio(m.fecha || '')).length, 'momentitos bonitos'],
    ['💞', s.recuerdos.filter((m: any) => delAnio(m.fecha || '')).length, 'recuerdos con tu gente'], ['🧩', s.proyectos.filter((p: any) => p.estado === 'logrado' && delAnio(p.logradoEn || '')).length, 'proyectos logrados'],
    ['🏖️', s.eventos.filter((e: any) => delAnio(e.fecha || '')).length, 'planes'], ['🎯', cierre === 2026 ? METAS_2026.filter((m) => marcada(m.n)).length : 0, 'metas de tu lista'],
  ].filter((x) => (x[1] as number) > 0)
  const logradasPrevias = (entrada.anio - 1 === 2026) ? null : s.anios.find((a: any) => a.anio === cierre)

  const quitarI = (id: string) => set('intenciones', d.intenciones.filter((x: any) => x.id !== id))
  const [ni, setNi] = useState({ area: 'yo', texto: '', como: '', cuando: 'anio' })
  const sumarI = () => { if (!ni.texto.trim()) return decir('¿Qué quieres lograr? 🙂'); set('intenciones', [...d.intenciones, { id: uid(), ...ni, texto: ni.texto.trim(), como: ni.como.trim(), estado: 'curso', proyectoId: '', traida: false }]); setNi({ ...ni, texto: '', como: '' }) }
  const fechaCarta = (n: number | string) => typeof n === 'number' ? sumar(hoy, n) : n
  const terminar = () => {
    ref.current = { ...ref.current, ritualHecho: true, paso: PASOS.length - 1, cartaEscrita: ref.current.carta ? hoy : '' }
    s.editar('anios', entrada.id, ref.current)
    cerrar(); decir(<>Tu ritual de <b>{entrada.anio}</b> está completo 🎆</>, true); mascotaDice(`Feliz ${entrada.anio}, Luzmila 🎆 Pocas intenciones, con su cómo, y a tu ritmo. Aquí estaré para acordarte de ellas.`, 'fiesta')
  }
  const Pregunta = ({ k, titulo, sub, ph }: { k: string; titulo: string; sub: string; ph: string }) => (
    <><h2 className="ritual-titulo">{titulo}</h2><p className="serif" style={{ fontSize: 20 }}>{sub}</p><textarea className="captura-input" rows={5} autoFocus value={d[k] || ''} placeholder={ph} onChange={(e) => set(k, e.target.value)} style={{ resize: 'vertical' }} /></>
  )

  return (
    <div className="ritual" role="dialog" aria-modal="true" aria-label="Ritual de año nuevo">
      {paso === PASOS.length - 1 && <Fuegos n={9} />}
      <div style={{ position: 'relative', zIndex: 2 }}>
        <div className="entre"><span className="chico suave">Ritual de {entrada.anio} · paso {paso + 1} de {PASOS.length}</span><button className="btn claro s" onClick={() => { guardar(); cerrar() }}>Guardar y salir ✕</button></div>
        <div className="ritual-pasos" aria-hidden="true" style={{ marginTop: 10 }}>{PASOS.map((p, i) => <i key={p} className={i <= paso ? 'ya' : ''} />)}</div>
      </div>
      <div className="ritual-cuerpo" key={paso}>
        {paso === 0 && <><span style={{ fontSize: 56 }} aria-hidden="true">🌅</span><h2 className="ritual-titulo">Antes de abrir {entrada.anio}, miremos {cierre}</h2>
          <p className="serif" style={{ fontSize: 20 }}>Sin juzgar. Solo mirar lo que de verdad pasó.</p>
          {nums.length ? <div className="stats">{nums.map(([e, n, t]) => <div key={t as string} className="stat"><span aria-hidden="true">{e}</span><b>{n}</b><span className="chico">{t}</span></div>)}</div> : <p className="item">Quizá no lo anotaste todo en la plataforma, y está bien. Lo que importa es lo que viviste: sigamos.</p>}
          <p className="chico suave">Esto es lo que quedó registrado; seguro hiciste mucho más.</p></>}
        {paso === 1 && <><h2 className="ritual-titulo">¿Qué sí lograste en {cierre}?</h2>
          {cierre === 2026 ? <><p className="serif" style={{ fontSize: 20 }}>Tus metas de 2026. Marca lo que ya está hecho; lo demás no es fracaso, es información.</p>
            <div className="pila-s">{METAS_2026.map((m) => { const v = marcada(m.n); return <button key={m.n} type="button" className="item chico" aria-pressed={v} style={{ textAlign: 'left', background: v ? 'var(--menta)' : undefined }} onClick={() => s.poner('fasesChecks', { ...s.fasesChecks, [`m${m.n}`]: !v })}>{v ? '✔' : '○'} {m.texto}</button> })}</div></>
            : logradasPrevias?.intenciones?.length ? <div className="pila-s">{logradasPrevias.intenciones.map((i: any) => <div key={i.id} className="item fila"><span className="crece chico">{i.texto}</span>{[['logrado', '🏆'], ['curso', '🚀'], ['soltada', '🌿']].map(([k, t]) => <button key={k} type="button" className="pill" aria-pressed={i.estado === k} aria-label={k} onClick={() => s.editar('anios', logradasPrevias.id, { intenciones: logradasPrevias.intenciones.map((x: any) => (x.id === i.id ? { ...x, estado: k } : x)) })}>{t}</button>)}</div>)}</div> : <p className="serif" style={{ fontSize: 20 }}>No tengo metas guardadas de ese año. Cuéntame abajo lo que sí lograste.</p>}
          <label className="campo"><span>Algo más que lograste (aunque parezca chiquito)</span><textarea className="captura-input" rows={3} value={d.lograste || ''} onChange={(e) => set('lograste', e.target.value)} placeholder="Ej. Conseguí mis prácticas, hice nuevas amistades, aprendí a…" /></label></>}
        {paso === 2 && Pregunta({ k: "orgullo", titulo: "¿De qué te sientes orgullosa?", sub: "Aunque casi nunca lo digas en voz alta.", ph: "Estoy orgullosa de…" })}
        {paso === 3 && Pregunta({ k: "aprendi", titulo: "¿Qué aprendiste de ti?", sub: "Sobre lo que te hace bien, lo que no, cómo reaccionas, qué necesitas.", ph: "Aprendí que…" })}
        {paso === 4 && Pregunta({ k: "soltar", titulo: "¿Qué quieres soltar?", sub: "Una expectativa, un hábito, una culpa, una forma de hablarte. Hoy lo dejas aquí.", ph: "Suelto…" })}
        {paso === 5 && Pregunta({ k: "gracias", titulo: "¿A quién y a qué le dices gracias?", sub: "Personas, lugares, decisiones tuyas, cosas chiquitas que te sostuvieron.", ph: "Gracias a…" })}
        {paso === 6 && <><h2 className="ritual-titulo">Tu palabra para {entrada.anio}</h2><p className="serif" style={{ fontSize: 20 }}>Una sola, para volver a ella cuando dudes.</p>
          <div className="fila">{PALABRAS.map((p) => <button key={p} type="button" className="pill" aria-pressed={d.palabra === p} onClick={() => set('palabra', p)}>{p}</button>)}</div>
          <label className="campo"><span>O escribe la tuya</span><input className="captura-input" value={PALABRAS.includes(d.palabra) ? '' : d.palabra || ''} maxLength={24} onChange={(e) => set('palabra', e.target.value)} placeholder="Tu palabra" /></label></>}
        {paso === 7 && <><h2 className="ritual-titulo">Tus intenciones para {entrada.anio}</h2><p className="serif" style={{ fontSize: 20 }}>Pocas (3 a 5), claras, y cada una con su “cómo”. Menos es más.</p>
          {d.intenciones.map((i: any) => <div key={i.id} className="item fila" style={{ justifyContent: 'space-between' }}><span className="crece"><b>{i.texto}</b>{i.como && <span className="chico suave"> · {i.como}</span>}</span><button className="x" aria-label="Quitar" onClick={() => quitarI(i.id)}>✕</button></div>)}
          <div className="card pila"><label className="campo"><span>Quiero…</span><input value={ni.texto} maxLength={120} onChange={(e) => setNi({ ...ni, texto: e.target.value })} placeholder="Ej. Hablar inglés con más seguridad" /></label>
            <label className="campo"><span>¿Cómo? (si… entonces…)</span><input value={ni.como} maxLength={160} onChange={(e) => setNi({ ...ni, como: e.target.value })} placeholder="Ej. Si termino de almorzar, entonces 15 min de inglés" /></label>
            <div className="fila">{AREAS_ANIO.map(([k, t]) => <button type="button" key={k} className="pill" aria-pressed={ni.area === k} onClick={() => setNi({ ...ni, area: k })}>{t}</button>)}</div>
            <div className="fila">{CUANDO_ANIO.map(([k, t]) => <button type="button" key={k} className="pill" aria-pressed={ni.cuando === k} onClick={() => setNi({ ...ni, cuando: k })}>{t}</button>)}<button className="btn s" type="button" onClick={sumarI}>＋ Agregar</button></div></div>
          {traerPrevios.length > 0 && <div className="pila-s"><span className="chico suave">Del año pasado, ¿alguna sigue importando?</span><div className="fila">{traerPrevios.filter((p) => !d.intenciones.some((x: any) => x.texto === p.texto)).slice(0, 6).map((p) => <button key={p.texto} type="button" className="pill" onClick={() => set('intenciones', [...d.intenciones, { id: uid(), area: p.area, texto: p.texto, como: '', cuando: 'anio', estado: 'curso', proyectoId: '', traida: true }])}>＋ {p.texto.length > 48 ? p.texto.slice(0, 46) + '…' : p.texto}</button>)}</div></div>}
          {d.intenciones.length > 5 && <p className="nota-suave">Ya son {d.intenciones.length}. A ti te funciona mejor sostener pocas: puedes dejar algunas para después 🌿</p>}</>}
        {paso === 8 && <><span style={{ fontSize: 50 }} aria-hidden="true">✉️</span><h2 className="ritual-titulo">Una carta para tu yo del futuro</h2><p className="serif" style={{ fontSize: 20 }}>La guardo sellada y te la devuelvo el día que elijas. Cuéntale cómo estás hoy, qué esperas, qué le pides.</p>
          <textarea className="captura-input" rows={7} value={d.carta || ''} placeholder={'Querida yo del futuro:\n\nHoy estoy…'} onChange={(e) => set('carta', e.target.value)} style={{ resize: 'vertical' }} />
          <div className="fila"><span className="chico"><b>Se abre:</b></span>{[[90, 'En 3 meses'], [180, 'En 6 meses'], [`${entrada.anio}-12-31`, `31 dic ${entrada.anio}`]].map(([v, t]) => { const f = fechaCarta(v as any); return <button key={String(t)} type="button" className="pill" aria-pressed={d.cartaAbrir === f} onClick={() => set('cartaAbrir', f)}>{t as string}</button> })}
            <input type="date" className="mini-input" style={{ width: 'auto' }} aria-label="Otra fecha" min={sumar(hoy, 1)} value={d.cartaAbrir || ''} onChange={(e) => set('cartaAbrir', e.target.value)} /></div>
          {d.carta && !d.cartaAbrir && <span className="chico">Elige cuándo quieres abrirla ☝️</span>}</>}
        {paso === 9 && <div style={{ position: 'relative', zIndex: 2 }} className="pila"><span style={{ fontSize: 60 }} aria-hidden="true">🎆</span><h2 className="ritual-titulo">Feliz {entrada.anio}, Luzmila</h2>
          <div className="card pila"><span className="chico suave">Tu palabra</span><b className="display" style={{ fontSize: 40 }}>{d.palabra || '—'}</b>
            <span className="chico suave">Tus intenciones</span>{d.intenciones.length ? d.intenciones.map((i: any) => <span key={i.id}>🎯 {i.texto}</span>) : <span className="chico">Aún no pusiste intenciones; puedes sumarlas cuando quieras.</span>}
            {d.carta && <span className="chico">✉️ Tu carta se abrirá el {bonita(d.cartaAbrir || sumar(hoy, 180))}</span>}</div>
          <p className="serif" style={{ fontSize: 20 }}>Te recordaré tus intenciones de a poquito, sin presión, y haremos una revisión cada trimestre.</p></div>}
      </div>
      <div className="fila entre" style={{ position: 'relative', zIndex: 2, maxWidth: 760, width: '100%', margin: '0 auto' }}>
        <button className="btn claro" onClick={() => ir(paso - 1)} disabled={paso === 0}>← Atrás</button>
        {paso < PASOS.length - 1 ? <button className="btn" onClick={() => { if (paso === 8 && d.carta && !d.cartaAbrir) set('cartaAbrir', sumar(hoy, 180)); ir(paso + 1) }}>{paso === 0 ? 'Empezar' : 'Siguiente →'}</button> : <button className="btn" onClick={terminar}>Entrar a mi {entrada.anio} ✨</button>}
      </div>
    </div>
  )
}
