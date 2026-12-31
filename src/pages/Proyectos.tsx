import { useEffect, useState } from 'react'
import { mascotaDice } from '../components/Mascota'
import { Anillo, decir, Hoja, Sube, Titulo3D } from '../components/ui'
import { bonita, dif, hoyISO } from '../lib/fechas'
import { useDatos } from '../store'

const TIPOS: [string, string, string][] = [['objetivo', '🎯', 'Objetivo'], ['proyecto', '🧩', 'Proyecto'], ['plan', '🗺️', 'Plan']]
const AREAS: [string, string][] = [['u', '🎓 Estudio'], ['trabajo', '💼 Trabajo'], ['yo', '🧍 Yo'], ['gente', '💞 Gente'], ['plata', '💰 Plata'], ['viaje', '✈️ Viaje'], ['bienestar', '🌿 Bienestar']]
const ESTADOS: [string, string][] = [['marcha', '🚀 En marcha'], ['sueno', '☁️ Soñando'], ['pausa', '⏸️ En pausa'], ['logrado', '🏆 Logrado']]
const EJEMPLOS = ['Mejorar mi inglés', 'Armar mi portafolio', 'Viaje a Cusco', 'Ordenar mi cuarto', 'Aprender a cocinar 5 platos', 'Ahorrar para mi laptop']
const uid = () => Math.random().toString(36).slice(2, 9)

export default function Proyectos() {
  const s = useDatos()
  const hoy = hoyISO()
  const [filtro, setFiltro] = useState<string>('marcha')
  const [f, setF] = useState<any>(null)            // formulario (nuevo o edición)
  const [abierto, setAbierto] = useState<string | null>(null)
  const [paso, setPaso] = useState<Record<string, string>>({})
  const [borrar, setBorrar] = useState<string | null>(null)

  const todos: any[] = s.proyectos
  // Si cerraste en Pendientes el paso que mandaste a “hoy”, aquí se marca solo.
  useEffect(() => {
    for (const p of todos) {
      const hechos = (p.pasos || []).filter((x: any) => !x.hecho && x.pendId && s.pendientes.some((q: any) => q.id === x.pendId && q.hecho))
      if (hechos.length) { poner(p, p.pasos.map((x: any) => (hechos.some((h: any) => h.id === x.id) ? { ...x, hecho: true, hechoEn: hoy } : x))); break }
    }
  }, [s.pendientes, s.proyectos])
  const cuenta = (k: string) => (k === 'todos' ? todos.length : todos.filter((p) => p.estado === k).length)
  const lista = todos.filter((p) => filtro === 'todos' || p.estado === filtro)
  const enMarcha = cuenta('marcha')
  const avance = (p: any) => { const t = (p.pasos || []).length, h = (p.pasos || []).filter((x: any) => x.hecho).length; return { t, h, v: t ? h / t : 0 } }

  const nuevo = (titulo = '') => setF({ titulo, tipo: 'proyecto', area: 'yo', porque: '', limite: '', pasos: '', estado: 'marcha' })
  const guardar = () => {
    if (!f.titulo?.trim()) return decir('¿Cómo se llama? Con dos o tres palabras basta 🙂')
    const titulo = f.titulo.trim()
    if (f.id) {
      s.editar('proyectos', f.id, { titulo, tipo: f.tipo, area: f.area, porque: f.porque || '', limite: f.limite || '' })
      const p = todos.find((x) => x.id === f.id)
      if (p?.fechaId) s.editar('fechas', p.fechaId, { titulo, fecha: f.limite || p.limite })
      setF(null); return decir('Cambios guardados ✓')
    }
    const pasos = String(f.pasos || '').split('\n').map((t) => t.trim()).filter(Boolean).slice(0, 30).map((texto) => ({ id: uid(), texto, hecho: false }))
    let fechaId = ''
    if (f.limite) fechaId = s.agregar('fechas', { titulo, fecha: f.limite, hora: '', tipo: f.area === 'u' ? 'universidad' : 'personal', nota: '', hecha: false })
    const id = s.agregar('proyectos', { titulo, tipo: f.tipo, area: f.area, porque: f.porque || '', estado: f.estado, limite: f.limite || '', fechaId, pasos, nota: '', creada: hoy })
    setF(null); setFiltro(f.estado); setAbierto(id)
    decir(f.limite ? 'Proyecto creado, y la fecha quedó en tu Agenda 📌' : 'Proyecto creado 🧩', true)
    if (!pasos.length) mascotaDice('Ahora ponle un primer paso chiquito: de 15 minutos. Lo que tiene pasos, avanza 🌱', 'calma')
  }

  const poner = (p: any, pasos: any[]) => {
    const t = pasos.length, h = pasos.filter((x) => x.hecho).length
    const cambio: any = { pasos }
    if (t > 0 && h === t && p.estado !== 'logrado') {
      cambio.estado = 'logrado'; cambio.logradoEn = hoy
      if (p.fechaId) s.editar('fechas', p.fechaId, { hecha: true })
      decir(<>¡Lo lograste: <b>{p.titulo}</b>! 🏆</>, true); mascotaDice(`“${p.titulo}”, terminado. Mira todo lo que cabe en tus ganas 🌟`, 'fiesta')
    } else if (p.estado === 'logrado' && h < t) { cambio.estado = 'marcha'; if (p.fechaId) s.editar('fechas', p.fechaId, { hecha: false }) }
    s.editar('proyectos', p.id, cambio)
  }
  const marcar = (p: any, id: string) => {
    const pasos = p.pasos.map((x: any) => (x.id === id ? { ...x, hecho: !x.hecho, hechoEn: !x.hecho ? hoy : '' } : x))
    const era = p.pasos.find((x: any) => x.id === id)
    poner(p, pasos)
    if (!era.hecho && pasos.some((x: any) => !x.hecho)) decir('Paso hecho ✔ Uno menos 🌱')
  }
  const sumarPaso = (p: any) => { const t = (paso[p.id] || '').trim(); if (!t) return; poner(p, [...p.pasos, { id: uid(), texto: t, hecho: false }]); setPaso({ ...paso, [p.id]: '' }) }
  const hoyMismo = (p: any, x: any) => {
    const id = s.agregar('pendientes', { texto: `${p.titulo}: ${x.texto}`, cuando: 'hoy', cat: p.area === 'u' ? 'u' : 'yo', hecho: false, hechoEn: '', limite: '', fechaId: '', foco: true })
    s.editar('proyectos', p.id, { pasos: p.pasos.map((y: any) => (y.id === x.id ? { ...y, pendId: id } : y)) })
    decir('Quedó en tus pendientes de hoy ⭐')
  }
  const estado = (p: any, e: string) => {
    s.editar('proyectos', p.id, { estado: e, ...(e === 'logrado' ? { logradoEn: hoy } : {}) })
    if (p.fechaId) s.editar('fechas', p.fechaId, { hecha: e === 'logrado' })
    if (e === 'logrado') { decir(<>¡<b>{p.titulo}</b>, logrado! 🏆</>, true); mascotaDice('Eso se celebra. Tómate un momento para sentirlo 🎉', 'fiesta') }
    else if (e === 'pausa') mascotaDice('Pausar no es fallar: es elegir. Aquí te espera 🌿', 'calma')
  }

  const Tarjeta = ({ p }: { p: any }) => {
    const a = avance(p), sig = (p.pasos || []).find((x: any) => !x.hecho)
    const falta = p.limite ? dif(p.limite, hoy) : null
    const tipo = TIPOS.find((t) => t[0] === p.tipo) || TIPOS[1]
    const abierta = abierto === p.id
    const yaHoy = sig && sig.pendId && s.pendientes.some((x: any) => x.id === sig.pendId && !x.hecho)
    return (
      <article className={`card pila proyecto ${p.estado === 'logrado' ? 'logrado' : ''}`} style={{ ['--borde' as any]: 'var(--mandarina)' }}>
        <div className="fila" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
          <Anillo valor={a.v} tam={78} grosor={9} color={p.estado === 'logrado' ? 'var(--fuerte)' : 'var(--titulo)'}>{p.estado === 'logrado' ? <span style={{ fontSize: 26 }} aria-label="Logrado">🏆</span> : <b className="mono chico">{a.t ? `${a.h}/${a.t}` : '—'}</b>}</Anillo>
          <div className="pila-s crece">
            <div className="fila"><span className="pill borde">{tipo[1]} {tipo[2]}</span><span className="pill borde">{AREAS.find((x) => x[0] === p.area)?.[1]}</span></div>
            <h3 className="h3">{p.titulo}</h3>
            {p.porque && <span className="chico suave">Para qué: {p.porque}</span>}
            {falta !== null && p.estado !== 'logrado' && <span className="chico">📌 {falta < 0 ? `La fecha pasó el ${bonita(p.limite)}; puedes moverla` : falta === 0 ? 'Es hoy' : falta === 1 ? 'Es mañana' : `Faltan ${falta} días (${bonita(p.limite)})`}</span>}
          </div>
        </div>
        {sig && p.estado === 'marcha' && (
          <div className="item siguiente">
            <span className="chico suave">Siguiente paso</span><b>{sig.texto}</b>
            <div className="fila"><button className="btn s" onClick={() => marcar(p, sig.id)}>✓ Hecho</button>
              {yaHoy ? <span className="pill" style={{ background: 'var(--mostaza)' }}>⭐ Está en tus pendientes de hoy</span> : <button className="btn claro s" onClick={() => hoyMismo(p, sig)}>☀️ Hacerlo hoy</button>}</div>
          </div>
        )}
        {!sig && p.estado === 'marcha' && !a.t && <p className="chico nota-suave">Aún sin pasos. Ponle uno chiquito, de 15 minutos: lo que se parte en pasos, avanza.</p>}
        <div className="fila">
          <button className="pill" aria-expanded={abierta} onClick={() => setAbierto(abierta ? null : p.id)}>{abierta ? 'Cerrar' : `Ver pasos (${a.t})`}</button>
          <select className="mini-select" aria-label="Cambiar estado" value={p.estado} onChange={(e) => estado(p, e.target.value)}>{ESTADOS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
        </div>
        {abierta && (
          <div className="pila-s">
            {(p.pasos || []).map((x: any) => (
              <div key={x.id} className={`tarea ${x.hecho ? 'hecha' : ''}`}>
                <button className="chequeo" role="checkbox" aria-checked={!!x.hecho} aria-label={`Marcar “${x.texto}”`} onClick={() => marcar(p, x.id)}><span>{x.hecho ? '✓' : ''}</span></button>
                <span className="crece"><b>{x.texto}</b></span>
                <button className="x" aria-label="Quitar paso" onClick={() => poner(p, p.pasos.filter((y: any) => y.id !== x.id))}>✕</button>
              </div>
            ))}
            <form className="fila" style={{ flexWrap: 'nowrap' }} onSubmit={(e) => { e.preventDefault(); sumarPaso(p) }}>
              <input className="mini-input crece" aria-label="Agregar un paso" placeholder="＋ Otro paso (algo de 15 minutos)" value={paso[p.id] || ''} maxLength={120} onChange={(e) => setPaso({ ...paso, [p.id]: e.target.value })} />
              <button className="btn s" type="submit">Agregar</button>
            </form>
            <label className="campo"><span>Nota libre</span><textarea rows={2} value={p.nota || ''} placeholder="Ideas, links, lo que aprendiste…" onChange={(e) => s.editar('proyectos', p.id, { nota: e.target.value })} /></label>
            <div className="fila">
              <button className="btn claro s" onClick={() => setF({ id: p.id, titulo: p.titulo, tipo: p.tipo, area: p.area, porque: p.porque || '', limite: p.limite || '' })}>✏️ Editar</button>
              <button className="btn linea s" onClick={() => { if (borrar !== p.id) { setBorrar(p.id); setTimeout(() => setBorrar(null), 3000); return } if (p.fechaId) s.quitar('fechas', p.fechaId); s.quitar('proyectos', p.id); setBorrar(null); decir('Proyecto borrado') }}>{borrar === p.id ? '¿Seguro? toca otra vez' : '🗑️ Borrar'}</button>
            </div>
          </div>
        )}
      </article>
    )
  }

  return (
    <div className="pagina">
      <header className="cabeza">
        <span className="eyebrow">Lo que quieres lograr, en pasos chiquitos y con fecha</span>
        <Titulo3D texto="PROYECTOS" />
        <p className="serif" style={{ fontSize: 'clamp(22px, 3vw, 32px)', maxWidth: 720 }}>Objetivos, proyectos y planes en un solo lugar. Cada uno con su “para qué” y su siguiente paso.</p>
        <div className="fila"><button className="btn" onClick={() => nuevo()}>＋ Nuevo</button></div>
      </header>

      {todos.length > 0 && (
        <nav className="fila salas" aria-label="Filtrar por estado" style={{ marginBottom: 14 }}>
          {ESTADOS.map(([k, t]) => <button key={k} className="pill" aria-pressed={filtro === k} onClick={() => setFiltro(k)}>{t} · {cuenta(k)}</button>)}
          <button className="pill" aria-pressed={filtro === 'todos'} onClick={() => setFiltro('todos')}>Todos · {cuenta('todos')}</button>
        </nav>
      )}
      {enMarcha > 3 && filtro === 'marcha' && <p className="nota-suave" style={{ marginBottom: 14 }}>Tienes {enMarcha} en marcha. A ti te funciona mejor sostener pocas cosas a la vez: si quieres, pasa algunas a “Soñando” o “En pausa”. Pausar no es fallar, es elegir 🌿</p>}

      {!todos.length ? (
        <Sube>
          <div className="card pila" style={{ textAlign: 'center', justifyItems: 'center', padding: 36 }}>
            <span style={{ fontSize: 56 }} aria-hidden="true">🧩</span>
            <h2 className="h2">Aún no hay nada aquí</h2>
            <p style={{ maxWidth: 560 }}>Piensa en algo que quieras lograr, aunque sea grande o difuso. Lo partimos en pasos chiquitos y, si le pones fecha, también queda en tu Agenda.</p>
            <div className="fila" style={{ justifyContent: 'center' }}>{EJEMPLOS.map((e) => <button key={e} className="pill" onClick={() => nuevo(e)}>{e}</button>)}</div>
            <button className="btn" onClick={() => nuevo()}>＋ Empezar el primero</button>
          </div>
        </Sube>
      ) : !lista.length ? (
        <div className="card pila" style={{ textAlign: 'center', justifyItems: 'center' }}><p>Nada en “{ESTADOS.find((e) => e[0] === filtro)?.[1] || 'esta vista'}” por ahora.</p><div className="fila"><button className="btn s" onClick={() => nuevo()}>＋ Nuevo</button><button className="pill" onClick={() => setFiltro('todos')}>Ver todos</button></div></div>
      ) : (
        <div className="proyectos">{lista.map((p, i) => <Sube key={p.id} d={Math.min(i, 6) * 0.04}><Tarjeta p={p} /></Sube>)}</div>
      )}

      <p className="porque" style={{ marginTop: 22 }}>Las metas de <b>Logros</b> son acciones concretas con plan “si… entonces…” y suman XP. Aquí van los proyectos más grandes, con varios pasos. No se mezclan: puedes usar ambos.</p>

      <Hoja abierta={!!f} cerrar={() => setF(null)} titulo={f?.id ? 'Editar' : 'Nuevo proyecto'}>
        {f && (
          <form className="pila" onSubmit={(e) => { e.preventDefault(); guardar() }}>
            <label className="campo"><span>¿Qué quieres lograr?</span><input autoFocus value={f.titulo} maxLength={80} onChange={(e) => setF({ ...f, titulo: e.target.value })} placeholder="Ej. Armar mi portafolio" /></label>
            <div className="pila-s"><span className="chico"><b>Tipo</b></span><div className="fila">{TIPOS.map(([k, e, t]) => <button type="button" key={k} className="pill" aria-pressed={f.tipo === k} onClick={() => setF({ ...f, tipo: k })}>{e} {t}</button>)}</div></div>
            <div className="pila-s"><span className="chico"><b>Área</b></span><div className="fila">{AREAS.map(([k, t]) => <button type="button" key={k} className="pill" aria-pressed={f.area === k} onClick={() => setF({ ...f, area: k })}>{t}</button>)}</div></div>
            <label className="campo"><span>¿Para qué? (tu motivo, en una línea)</span><input value={f.porque} maxLength={140} onChange={(e) => setF({ ...f, porque: e.target.value })} placeholder="Ej. Para postular a prácticas con confianza" /></label>
            <label className="campo"><span>Fecha objetivo (opcional · también va a tu Agenda)</span><input type="date" value={f.limite} onChange={(e) => setF({ ...f, limite: e.target.value })} /></label>
            {!f.id && <>
              <label className="campo"><span>Primeros pasos (uno por línea, chiquitos)</span><textarea rows={4} value={f.pasos} onChange={(e) => setF({ ...f, pasos: e.target.value })} placeholder={'Escribir qué quiero mostrar\nElegir 3 trabajos\nPedir una opinión'} /></label>
              <div className="pila-s"><span className="chico"><b>¿Cómo está hoy?</b></span><div className="fila">{ESTADOS.filter((e) => e[0] !== 'logrado').map(([k, t]) => <button type="button" key={k} className="pill" aria-pressed={f.estado === k} onClick={() => setF({ ...f, estado: k })}>{t}</button>)}</div></div>
            </>}
            <div className="fila"><button className="btn" type="submit">{f.id ? 'Guardar cambios' : 'Crear'}</button><button className="btn claro s" type="button" onClick={() => setF(null)}>Cancelar</button></div>
          </form>
        )}
      </Hoja>
    </div>
  )
}
