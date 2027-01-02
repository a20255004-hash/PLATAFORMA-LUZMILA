import { useEffect, useMemo, useRef, useState } from 'react'
import { mascotaDice } from '../components/Mascota'
import { decir, Hoja, Sube, Titulo3D } from '../components/ui'
import { aFecha, bonita, dif, hoyISO } from '../lib/fechas'
import { adivinarTipo, colorMomento, emojiMomento, reducirFoto, TIPOS_MOMENTO } from '../lib/gente'
import { CLAVE_Q } from '../components/Buscador'
import { comoHoy, diasDelMes, sinTildes } from '../lib/diario'
import { guardarFotosRec, leerFotosRec, useDatos } from '../store'

const mesDe = (f: string) => { const t = aFecha(f).toLocaleDateString('es-PE', { month: 'long', year: 'numeric' }); return t.charAt(0).toUpperCase() + t.slice(1) }
const hace = (f: string, hoy: string) => { const n = dif(hoy, f); return n <= 0 ? 'hoy' : n === 1 ? 'ayer' : n < 14 ? `hace ${n} días` : n < 60 ? `hace ${Math.round(n / 7)} semanas` : n >= 365 ? (Math.floor(n / 365) === 1 ? 'hace 1 año' : `hace ${Math.floor(n / 365)} años`) : `hace ${Math.round(n / 30)} meses` }
const EJEMPLOS = ['Hoy me comí un heladito y me gustó 🍦', 'Me encontré una canción que me encantó', 'Mi mamá me hizo reír con algo tonto', 'Terminé algo que venía postergando']

export default function Momentos() {
  const s = useDatos()
  const hoy = hoyISO()
  const [txt, setTxt] = useState('')
  const [tipo, setTipo] = useState<string | null>(null)       // null = que lo adivine
  const [privado, setPrivado] = useState(false)
  const [fecha, setFecha] = useState(hoy)
  const [foto, setFoto] = useState('')
  const [fotos, setFotos] = useState<Record<string, string>>(leerFotosRec)
  const [filtro, setFiltro] = useState('todos')            // todos | fav | tipo
  const [q, setQ] = useState(() => sessionStorage.getItem(CLAVE_Q) || '')   // viene del buscador global
  const [azar, setAzar] = useState<string | null>(null)
  const [anio, setAnio] = useState<string | null>(null)   // filtro por año
  const [dia, setDia] = useState<string | null>(null)     // filtro por día (desde el mapa)
  const [mapa, setMapa] = useState(false)
  const [limite, setLimite] = useState(36)
  const [edit, setEdit] = useState<any>(null)
  const [borrar, setBorrar] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  const todos: any[] = s.momentos
  const anios = useMemo(() => [...new Set(todos.map((m) => (m.fecha || '').slice(0, 4)).filter(Boolean))].sort().reverse(), [todos])
  const visibles = useMemo(() => {
    const nq = sinTildes(q.trim())
    return todos
      .filter((m) => (filtro === 'todos' ? true : filtro === 'fav' ? m.fav : filtro === 'priv' ? m.privado : m.tipo === filtro))
      .filter((m) => !anio || (m.fecha || '').startsWith(anio))
      .filter((m) => !dia || m.fecha === dia)
      .filter((m) => !nq || sinTildes(`${m.texto} ${m.analisis || ''} ${m.entonces || ''}`).includes(nq))
      .sort((a, b) => (b.fecha || '').localeCompare(a.fecha || '') || 0)
  }, [todos, filtro, q, anio, dia])
  useEffect(() => { const t = setTimeout(() => sessionStorage.removeItem(CLAVE_Q), 2500); return () => clearTimeout(t) }, [])
  useEffect(() => { setLimite(36) }, [filtro, q, anio, dia])
  useEffect(() => { const f = () => { const v = sessionStorage.getItem(CLAVE_Q); if (v) { sessionStorage.removeItem(CLAVE_Q); setQ(v); setFiltro('todos'); setAnio(null); setDia(null) } }; window.addEventListener('luzmila-q', f); return () => window.removeEventListener('luzmila-q', f) }, [])
  const mostrados = useMemo(() => visibles.slice(0, limite), [visibles, limite])
  const deHoy = useMemo(() => comoHoy(todos, hoy, 2).slice(0, 3), [todos, hoy])
  const porDia = useMemo(() => { const r: Record<string, number> = {}; for (const m of todos) if (m.fecha) r[m.fecha] = (r[m.fecha] || 0) + 1; return r }, [todos])
  const anioMapa = Number(anio || anios[0] || hoy.slice(0, 4))
  const grupos = useMemo(() => { const g: [string, any[]][] = []; for (const m of mostrados) { const k = mesDe(m.fecha || hoy); const u = g[g.length - 1]; if (u && u[0] === k) u[1].push(m); else g.push([k, [m]]) } return g }, [mostrados])

  const esteMes = todos.filter((m) => (m.fecha || '').startsWith(hoy.slice(0, 7)))
  const porTipo = TIPOS_MOMENTO.map((t) => ({ t, n: esteMes.filter((m) => m.tipo === t[0]).length })).filter((x) => x.n).sort((a, b) => b.n - a.n)

  const guardar = () => {
    const t = txt.trim(); if (!t) return decir('Escribe aunque sea una frase 🙂')
    const k = tipo || adivinarTipo(t)
    const id = s.agregar('momentos', { texto: t, tipo: k, fecha: fecha || hoy, privado, fav: false })
    if (foto) { const m = { ...fotos, ['mo-' + id]: foto }; if (guardarFotosRec(m)) setFotos(m); else decir('La foto no cupo en este dispositivo, pero el momentito sí quedó 💛') }
    setTxt(''); setTipo(null); setFoto(''); setPrivado(false); setFecha(hoy)
    decir(<>Guardado {emojiMomento(k)} Qué bueno que lo anotaste</>, true)
    if (todos.length === 0) mascotaDice('Tu primer momentito 🍦 Anotar lo bueno entrena a tu cerebro a notarlo. Ya verás en un mes.', 'fiesta')
  }
  const elegirFoto = async (f?: File) => { if (!f) return; try { setFoto(await reducirFoto(f, 560, 0.72)) } catch { decir('Esa imagen no se pudo leer 🙂') } }
  const alAzar = () => {
    const seguros = todos.filter((m) => !m.privado)
    if (!seguros.length) return decir('Aún no hay momentitos para revivir. ¡Guarda el primero!')
    const m = seguros[Math.floor(Math.random() * seguros.length)]
    setFiltro('todos'); setQ(''); setAzar(m.id)
    setTimeout(() => document.getElementById('mo-' + m.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120)
    setTimeout(() => setAzar(null), 2800)
    mascotaDice(`${emojiMomento(m.tipo)} ${hace(m.fecha, hoy)}: “${m.texto}”. Qué lindo que quedó guardado.`, 'feliz')
  }
  const quitar = (id: string) => { s.quitar('momentos', id); const m = { ...fotos }; delete m['mo-' + id]; guardarFotosRec(m); setFotos(m) }
  const guardarEdicion = async () => {
    if (!edit.texto.trim()) return
    const { id, foto: nf, ...datos } = edit
    s.editar('momentos', id, { ...datos, texto: edit.texto.trim() })
    const m = { ...fotos }; if (nf === null) delete m['mo-' + id]; else if (nf) m['mo-' + id] = nf
    if (nf !== undefined) { if (guardarFotosRec(m)) setFotos(m) }
    setEdit(null); decir('Cambios guardados ✓')
  }

  return (
    <div className="pagina">
      <header className="cabeza">
        <span className="eyebrow">Cositas buenas, grandes o chiquitas</span>
        <Titulo3D texto="MOMENTITOS" largo />
        <p className="serif" style={{ fontSize: 'clamp(22px, 3vw, 32px)', maxWidth: 720 }}>Un heladito que te gustó, una canción, algo que te hizo reír. Anótalo en una línea; después te lo devuelvo cuando lo necesites.</p>
      </header>

      <Sube>
        <form className="card captura pila" onSubmit={(e) => { e.preventDefault(); guardar() }}>
          <label className="campo"><span className="eyebrow">¿Qué cosita bonita pasó?</span>
            <input ref={input} className="captura-input" value={txt} maxLength={280} placeholder="Hoy me comí un heladito y me gustó 🍦" onChange={(e) => setTxt(e.target.value)} />
          </label>
          <div className="fila">
            {TIPOS_MOMENTO.map(([k, e, t]) => <button type="button" key={k} className="pill" aria-pressed={(tipo || (txt.trim() ? adivinarTipo(txt) : '')) === k && true} onClick={() => setTipo(tipo === k ? null : k)} title={tipo ? '' : 'Lo adivino por lo que escribes; toca para elegir tú'}>{e} {t}</button>)}
          </div>
          <div className="fila">
            <label className="pill" style={{ cursor: 'pointer' }}>📷 {foto ? 'Foto lista' : 'Foto'}<input type="file" accept="image/*" className="sr" onChange={(e) => { elegirFoto(e.target.files?.[0]); e.target.value = '' }} /></label>
            <label className="pill" style={{ cursor: 'pointer' }}><input type="checkbox" checked={privado} onChange={(e) => setPrivado(e.target.checked)} style={{ marginRight: 6 }} />Solo para mí</label>
            <label className="pill" style={{ cursor: 'pointer' }}>📅 <input type="date" className="mini-input" style={{ width: 'auto', border: 0, background: 'transparent' }} aria-label="Fecha" value={fecha} max={hoy} onChange={(e) => setFecha(e.target.value || hoy)} /></label>
            <button className="btn" type="submit">Guardar ✨</button>
          </div>
          {foto && <img src={foto} alt="Vista previa" style={{ maxHeight: 120, borderRadius: 12, justifySelf: 'start' }} />}
        </form>
      </Sube>

      {todos.length > 0 && (
        <Sube d={0.05}>
          <div className="card color entre" style={{ ['--mundo' as any]: 'var(--mostaza)', marginTop: 14, flexWrap: 'wrap', gap: 14 }}>
            <div className="pila-s">
              <span className="eyebrow">☀️ Este mes</span>
              <b className="display" style={{ fontSize: 'clamp(28px, 4vw, 44px)' }}>{esteMes.length} cosita{esteMes.length !== 1 ? 's' : ''} buena{esteMes.length !== 1 ? 's' : ''}</b>
              <span className="chico">{porTipo.length ? porTipo.slice(0, 4).map((x) => `${x.t[1]} ${x.n}`).join('  ·  ') : 'Todavía no hay del mes: ¡el de hoy cuenta!'}</span>
              <span className="chico suave">Cada una es evidencia de que tus días tienen cosas lindas, aunque hayan sido pesados.</span>
            </div>
            <div className="fila"><button className="btn" onClick={alAzar}>🎲 Revivir uno al azar</button></div>
          </div>
        </Sube>
      )}

      {deHoy.length > 0 && !q && (
        <Sube d={0.08}>
          <section className="card color pila" aria-label="Un día como hoy" style={{ ['--mundo' as any]: 'var(--menta, #cfeee0)', marginTop: 14 }}>
            <span className="eyebrow">📅 Un día como hoy</span>
            <div className="como-hoy">
              {deHoy.map(({ m, años, dist }) => (
                <button key={m.id} type="button" className="item como-hoy-it" onClick={() => { setFiltro('todos'); setQ(''); setAnio(null); setDia(m.fecha); setTimeout(() => document.getElementById('lista-momentos')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80) }}>
                  <span className="chico suave">Hace {años} año{años > 1 ? 's' : ''}{dist ? ` · ${bonita(m.fecha)}` : ''}</span>
                  <span>{emojiMomento(m.tipo)} {m.texto}</span>
                  {m.analisis && <span className="chico analisis">🔎 {m.analisis}</span>}
                </button>
              ))}
            </div>
          </section>
        </Sube>
      )}

      {todos.length > 0 && (
        <div className="fila salas" style={{ margin: '16px 0 12px' }}>
          <button className="pill" aria-pressed={filtro === 'todos'} onClick={() => setFiltro('todos')}>Todos · {todos.length}</button>
          <button className="pill" aria-pressed={filtro === 'fav'} onClick={() => setFiltro('fav')}>⭐ Favoritos · {todos.filter((m) => m.fav).length}</button>
          {TIPOS_MOMENTO.filter((t) => todos.some((m) => m.tipo === t[0])).map(([k, e, t]) => <button key={k} className="pill" aria-pressed={filtro === k} onClick={() => setFiltro(k)}>{e} {t}</button>)}
          {todos.some((m) => m.privado) && <button className="pill" aria-pressed={filtro === 'priv'} onClick={() => setFiltro(filtro === 'priv' ? 'todos' : 'priv')}>🔒 Solo para mí · {todos.filter((m) => m.privado).length}</button>}
          <input className="mini-input" style={{ width: 170 }} type="search" aria-label="Buscar en lo que pasó y en lo que muestra" placeholder="🔎 Buscar" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      )}

      {anios.length > 1 && (
        <div className="fila salas" role="group" aria-label="Filtrar por año" style={{ margin: '0 0 12px' }}>
          <button className="pill" aria-pressed={!anio} onClick={() => { setAnio(null); setDia(null) }}>Todos los años</button>
          {anios.map((a) => <button key={a} className="pill" aria-pressed={anio === a} onClick={() => { setAnio(anio === a ? null : a); setDia(null) }}>{a} · {todos.filter((m) => (m.fecha || '').startsWith(a)).length}</button>)}
          <button className="pill tinta" aria-expanded={mapa} onClick={() => setMapa(!mapa)}>🗺️ {mapa ? 'Ocultar mapa de días' : 'Mapa de mis días'}</button>
          {dia && <button className="pill mundo" onClick={() => setDia(null)}>📍 {bonita(dia)} · quitar ✕</button>}
        </div>
      )}

      {mapa && (
        <Sube>
          <section className="card pila" aria-label={`Mapa de días de ${anioMapa}`} style={{ marginBottom: 14 }}>
            <div className="entre"><b className="h3">{anioMapa}</b><span className="chico suave">Cada cuadrito es un día con algo guardado. Toca uno para verlo.</span></div>
            <div className="mapa-dias-wrap">
              <div className="mapa-dias" role="group" aria-label="Días con recuerdos">
                {Array.from({ length: 12 }, (_, mi) => {
                  const n = diasDelMes(anioMapa, mi), nom = new Date(anioMapa, mi, 1).toLocaleDateString('es-PE', { month: 'short' }).replace('.', '')
                  return (
                    <div className="mapa-fila" key={mi}>
                      <span className="mapa-mes" aria-hidden="true">{nom}</span>
                      {Array.from({ length: 31 }, (_, di) => {
                        if (di >= n) return <span key={di} className="mapa-c vacio-fuera" aria-hidden="true" />
                        const f = `${anioMapa}-${String(mi + 1).padStart(2, '0')}-${String(di + 1).padStart(2, '0')}`, c = porDia[f] || 0
                        if (!c) return <span key={di} className="mapa-c" aria-hidden="true" />
                        return <button key={di} type="button" className="mapa-c on" data-n={Math.min(c, 4)} aria-pressed={dia === f} aria-label={`${di + 1} de ${nom}: ${c} recuerdo${c > 1 ? 's' : ''}`} onClick={() => { setDia(dia === f ? null : f); setFiltro('todos'); setQ(''); if (dia !== f) setTimeout(() => document.getElementById('lista-momentos')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80) }} />
                      })}
                    </div>
                  )
                })}
              </div>
            </div>
            <div className="fila chico suave" aria-hidden="true">menos <span className="mapa-c on" data-n="1" /><span className="mapa-c on" data-n="2" /><span className="mapa-c on" data-n="3" /><span className="mapa-c on" data-n="4" /> más</div>
          </section>
        </Sube>
      )}

      <span id="lista-momentos" />

      {!todos.length ? (
        <Sube><div className="card pila" style={{ textAlign: 'center', justifyItems: 'center', padding: 32, marginTop: 14 }}>
          <span style={{ fontSize: 54 }} aria-hidden="true">🍦</span>
          <h2 className="h2">Tu primer momentito está a una frase</h2>
          <p style={{ maxWidth: 540 }}>No tiene que ser importante. Lo bueno chiquito es justo lo que se olvida: anótalo y te lo guardo.</p>
          <div className="fila" style={{ justifyContent: 'center' }}>{EJEMPLOS.map((e) => <button key={e} className="pill" onClick={() => { setTxt(e); input.current?.focus() }}>{e}</button>)}</div>
        </div></Sube>
      ) : !visibles.length ? (
        <p className="chico" style={{ marginTop: 14 }}>Nada con ese filtro. <button className="pill" onClick={() => { setFiltro('todos'); setQ(''); setAnio(null); setDia(null) }}>Ver todos</button></p>
      ) : grupos.map(([mes, ms]) => (
        <section key={mes} aria-label={mes} style={{ marginTop: 14 }}>
          <h2 className="h3" style={{ marginBottom: 10 }}>{mes}</h2>
          <div className="momentos">
            {ms.map((m, i) => {
              const src = fotos['mo-' + m.id]
              return (
                <article key={m.id} id={'mo-' + m.id} className={`momento ${azar === m.id ? 'destello' : ''}`} style={{ ['--tono' as any]: colorMomento(m.tipo), ['--giro' as any]: `${[-1.2, 0.9, -0.6, 1.1][i % 4]}deg` }}>
                  {src && <img src={src} alt="" loading="lazy" />}
                  <p><span aria-hidden="true">{emojiMomento(m.tipo)}</span> {m.texto}</p>
                  {m.entonces && <span className="chico suave">🕰️ {m.entonces}</span>}
                  {m.analisis && <span className="chico analisis">🔎 <b>Lo que muestra:</b> {m.analisis}</span>}
                  <div className="entre"><span className="chico suave">{bonita(m.fecha)} · {hace(m.fecha, hoy)}{m.privado ? ' · 🔒' : ''}</span>
                    <span className="fila" style={{ gap: 4 }}>
                      <button className="estrellita" aria-pressed={!!m.fav} aria-label={m.fav ? 'Quitar de favoritos' : 'Marcar como favorito'} onClick={() => s.editar('momentos', m.id, { fav: !m.fav })}>{m.fav ? '⭐' : '☆'}</button>
                      <button className="x" aria-label="Editar" onClick={() => { setBorrar(false); setEdit({ id: m.id, texto: m.texto, tipo: m.tipo, fecha: m.fecha, privado: !!m.privado, fav: !!m.fav, analisis: m.analisis || '', entonces: m.entonces || '' }) }}>✏️</button>
                    </span></div>
                </article>
              )
            })}
          </div>
        </section>
      ))}

      {visibles.length > mostrados.length && (
        <div className="fila" style={{ justifyContent: 'center', margin: '18px 0' }}>
          <button className="btn" onClick={() => setLimite(limite + 36)}>Ver más · {visibles.length - mostrados.length} por mostrar</button>
          <button className="btn linea s" onClick={() => setLimite(visibles.length)}>Mostrar todos</button>
        </div>
      )}

      <p className="porque" style={{ marginTop: 22 }}>Los momentitos con foto pueden aparecer como obras del día en tu museo, y uno al azar te saluda en Hoy. Los marcados “solo para mí” nunca salen solos. Todo vive en este dispositivo y en tu respaldo.</p>

      <Hoja abierta={!!edit} cerrar={() => setEdit(null)} titulo="Editar momentito">
        {edit && (
          <form className="pila" onSubmit={(e) => { e.preventDefault(); guardarEdicion() }}>
            <label className="campo"><span>Lo que pasó</span><textarea rows={3} autoFocus value={edit.texto} maxLength={280} onChange={(e) => setEdit({ ...edit, texto: e.target.value })} /></label>
            <label className="campo"><span>🔎 Lo que muestra de ti (opcional)</span><textarea rows={2} value={edit.analisis || ''} maxLength={400} placeholder="Muestra que…" onChange={(e) => setEdit({ ...edit, analisis: e.target.value })} /></label>
            <label className="campo"><span>🕰️ Nota de época (opcional)</span><textarea rows={2} value={edit.entonces || ''} maxLength={300} placeholder="Eso era de esa etapa…" onChange={(e) => setEdit({ ...edit, entonces: e.target.value })} /></label>
            <div className="fila">{TIPOS_MOMENTO.map(([k, e, t]) => <button type="button" key={k} className="pill" aria-pressed={edit.tipo === k} onClick={() => setEdit({ ...edit, tipo: k })}>{e} {t}</button>)}</div>
            <label className="campo"><span>Fecha</span><input type="date" value={edit.fecha} max={hoy} onChange={(e) => setEdit({ ...edit, fecha: e.target.value || hoy })} /></label>
            <div className="fila">
              <label className="pill" style={{ cursor: 'pointer' }}><input type="checkbox" checked={edit.privado} onChange={(e) => setEdit({ ...edit, privado: e.target.checked })} style={{ marginRight: 6 }} />Solo para mí</label>
              <label className="pill" style={{ cursor: 'pointer' }}>📷 {fotos['mo-' + edit.id] || edit.foto ? 'Cambiar foto' : 'Agregar foto'}<input type="file" accept="image/*" className="sr" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) try { setEdit({ ...edit, foto: await reducirFoto(f, 560, 0.72) }) } catch { decir('Esa imagen no se pudo leer 🙂') } }} /></label>
              {(fotos['mo-' + edit.id] || edit.foto) && edit.foto !== null && <button type="button" className="pill" onClick={() => setEdit({ ...edit, foto: null })}>Quitar foto</button>}
            </div>
            <div className="fila"><button className="btn" type="submit">Guardar</button>
              <button type="button" className="btn linea s" onClick={() => { if (!borrar) { setBorrar(true); setTimeout(() => setBorrar(false), 3000); return } quitar(edit.id); setEdit(null); decir('Momentito borrado') }}>{borrar ? '¿Seguro? toca otra vez' : '🗑️ Borrar'}</button></div>
          </form>
        )}
      </Hoja>
    </div>
  )
}
