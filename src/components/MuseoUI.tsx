import { useEffect, useMemo, useRef, useState } from 'react'
import { irA } from '../App'
import { bonita, hoyISO } from '../lib/fechas'
import { elegirDelDia, Pieza, SALAS_BASE, useMuseo } from '../lib/museo'
import { useReserva } from '../lib/museoPool'
import { useDatos } from '../store'
import { decir, Hoja, Sube, Tilt } from './ui'

/** Salas del museo: las tuyas (o las de inicio) más cualquiera que traigan las fotos. */
export const useSalas = (): string[] => {
  const base: string[] = (useDatos((s) => (s.ajustes as any).museoSalas) as string[] | undefined) ?? SALAS_BASE
  const piezas = useMuseo((s) => s.piezas)
  return [...new Set([...base, ...piezas.map((p) => p.sala || '').filter(Boolean)])]
}

const placaTexto = (p: Pieza) => [p.fecha ? bonita(p.fecha) : '', p.nota].filter(Boolean).join(' · ')

/** Una obra: cuadro con marco, luz de galería y placa con título. */
export function Obra({ p, onClick, alto, giro = 0 }: { p: Pieza; onClick?: () => void; alto?: string; giro?: number }) {
  return (
    <figure className={`obra marco-${p.marco}`} style={{ ['--giro' as any]: `${giro}deg` }}>
      <button className="cuadro" onClick={onClick} aria-label={`Ver “${p.titulo || 'foto sin título'}” en grande`}>
        <span className="luz" aria-hidden="true" />
        <img src={p.src} alt={p.titulo || 'Una foto de tu museo'} loading="lazy" style={alto ? { height: alto } : undefined} />
      </button>
      <figcaption className="placa"><b>{p.titulo || 'Sin título'}</b>{placaTexto(p) && <span>{placaTexto(p)}</span>}</figcaption>
    </figure>
  )
}

/** Visor a pantalla completa: ver en grande, recorrer, visita guiada y editar la placa. */
export function Visor({ piezas, inicio, auto = false, cerrar }: { piezas: Pieza[]; inicio: number; auto?: boolean; cerrar: () => void }) {
  const [i, setI] = useState(inicio)
  const [play, setPlay] = useState(auto)
  const [edit, setEdit] = useState(false)
  const [seguro, setSeguro] = useState(false)
  const { actualizar, quitar } = useMuseo()
  const salas = useSalas()
  const p = piezas[Math.min(i, piezas.length - 1)]
  const n = piezas.length
  const ir = (d: number) => { setI((x) => (x + d + n) % n); setEdit(false); setSeguro(false) }
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (edit && e.key !== 'Escape') return; if (e.key === 'Escape') cerrar(); else if (e.key === 'ArrowRight') ir(1); else if (e.key === 'ArrowLeft') ir(-1); else if (e.key === ' ' && !edit) { e.preventDefault(); setPlay((x) => !x) } }
    window.addEventListener('keydown', k); document.body.style.overflow = 'hidden'; document.body.classList.add('con-hoja')
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; document.body.classList.remove('con-hoja') }
  }, [edit, n])
  useEffect(() => { if (!play || edit || n < 2) return; const t = setTimeout(() => ir(1), 6500); return () => clearTimeout(t) }, [play, i, edit, n])
  if (!p) return null
  const editable = p.origen === 'museo'
  return (
    <div className="visor" role="dialog" aria-modal="true" aria-label="Visor del museo">
      <div className="visor-barra">
        <span className="chico suave">{i + 1} de {n}</span>
        <div className="fila">
          {n > 1 && <button className="pill" aria-pressed={play} onClick={() => setPlay(!play)}>{play ? '⏸ Pausar visita' : '▶ Visita guiada'}</button>}
          {editable && <button className="pill" onClick={() => setEdit(!edit)}>✏️ Placa</button>}
          <button className="btn claro s" onClick={cerrar} aria-label="Cerrar visor">Cerrar ✕</button>
        </div>
      </div>
      {play && !edit && <div className="visor-prog" key={p.id + i}><i /></div>}
      <div className="visor-escena">
        {n > 1 && !edit && <button className="visor-flecha" aria-label="Foto anterior" onClick={() => ir(-1)}>‹</button>}
        <figure className={`obra grande marco-${p.marco}`} key={p.id}>
          <div className="cuadro" style={{ cursor: 'default' }}><span className="luz" aria-hidden="true" /><img src={p.src} alt={p.titulo || 'Foto del museo'} className={play ? 'kenburns' : ''} /></div>
          <figcaption className="placa"><b>{p.titulo || 'Sin título'}</b>{placaTexto(p) && <span>{placaTexto(p)}</span>}</figcaption>
        </figure>
        {n > 1 && !edit && <button className="visor-flecha" aria-label="Foto siguiente" onClick={() => ir(1)}>›</button>}
      </div>
      {edit && editable && (
        <div className="visor-editar card pila">
          <label className="campo"><span>Título de la obra</span><input value={p.titulo} maxLength={80} onChange={(e) => actualizar(p.id, { titulo: e.target.value })} autoFocus /></label>
          <label className="campo"><span>Nota (con quién, dónde, qué pasó)</span><input value={p.nota} maxLength={140} onChange={(e) => actualizar(p.id, { nota: e.target.value })} /></label>
          <div className="fila"><label className="campo"><span>Fecha</span><input type="date" value={p.fecha} onChange={(e) => actualizar(p.id, { fecha: e.target.value })} /></label>
            <div className="pila-s"><span className="chico"><b>Sala</b></span><div className="fila"><button className="pill" aria-pressed={!p.sala} onClick={() => actualizar(p.id, { sala: '' })}>Sin sala</button>{salas.map((x) => <button key={x} className="pill" aria-pressed={p.sala === x} onClick={() => actualizar(p.id, { sala: x })}>{x}</button>)}</div></div>
            <div className="pila-s"><span className="chico"><b>Marco</b></span><div className="fila">{[['oro', '🟡'], ['madera', '🟤'], ['blanco', '⚪'], ['menta', '🟢'], ['rosa', '🌸']].map(([k, e]) => <button key={k} className="pill" aria-pressed={p.marco === k} aria-label={`Marco ${k}`} onClick={() => actualizar(p.id, { marco: k })}>{e}</button>)}</div></div></div>
          <div className="fila"><button className="btn s" onClick={() => setEdit(false)}>Listo</button>
            <button className="btn linea s" onClick={() => { if (!seguro) { setSeguro(true); setTimeout(() => setSeguro(false), 3000); return } quitar(p.id); decir('Foto quitada del museo'); if (n <= 1) cerrar(); else { setI((x) => Math.min(x, n - 2)); setEdit(false); setSeguro(false) } }}>{seguro ? '¿Seguro? toca otra vez' : '🗑️ Quitar del museo'}</button></div>
        </div>
      )}
    </div>
  )
}

/** Tu museo en Hoy: tres obras distintas cada día, elegidas al azar entre tus fotos y recuerdos. */
export function MuseoHoy() {
  const { pool, listo } = useReserva()
  const [semilla, setSemilla] = useState(hoyISO())
  const [ver, setVer] = useState<number | null>(null)
  const obras = useMemo(() => elegirDelDia(pool, semilla, 3), [pool, semilla])
  if (!listo) return null
  if (!pool.length) {
    return (
      <Tilt className="color pila museo-vacio" style={{ ['--mundo' as any]: 'var(--durazno)' }}>
        <span className="eyebrow">🏛️ Tu museo</span>
        <h2 className="h2">Cuelga tus primeras fotos</h2>
        <p style={{ maxWidth: 560 }}>Sube tus fotos y recuerdos y cada día te recibo con algunas elegidas al azar, como obras de una galería. Solo tú las ves.</p>
        <div><button className="btn" onClick={() => irA('museo')}>📷 Abrir mi museo</button></div>
      </Tilt>
    )
  }
  return (
    <div className="card museo-hoy">
      <div className="entre" style={{ position: 'relative', zIndex: 2 }}>
        <div><span className="eyebrow">🏛️ Hoy en tu museo</span><h2 className="h2">Obras del día</h2></div>
        <div className="fila"><button className="pill" onClick={() => setSemilla(hoyISO() + Math.random())}>🔀 Otras obras</button><button className="pill" onClick={() => irA('museo')}>Entrar al museo →</button></div>
      </div>
      <div className="pared sala-hoy">{obras.map((p, i) => <Obra key={p.id + semilla} p={p} giro={[-1.2, 0.8, -0.6][i]} alto="clamp(150px, 24vw, 250px)" onClick={() => setVer(i)} />)}</div>
      {ver !== null && <Visor piezas={obras} inicio={ver} cerrar={() => setVer(null)} />}
    </div>
  )
}

/** La primera vez que entras cada día: una obra grande elegida al azar. */
export function MuseoBienvenida({ ruta }: { ruta: string }) {
  const s = useDatos()
  const { pool, listo } = useReserva()
  const [abierta, setAbierta] = useState(false)
  const [obra, setObra] = useState<Pieza | null>(null)
  const decidido = useRef(false)
  useEffect(() => {
    // Solo al entrar a la plataforma: si subes fotos después, no te interrumpe.
    if (decidido.current || !listo || !s.cargado) return
    decidido.current = true
    if (!pool.length || (s.ajustes as any).museoBienvenida === false || ruta === 'museo') return
    const hoy = hoyISO()
    try { if (localStorage.getItem('luzmila-museo-dia') === hoy) return; localStorage.setItem('luzmila-museo-dia', hoy) } catch { return }
    const t = setTimeout(() => { setObra(elegirDelDia(pool, hoy + 'bienvenida', 1)[0]); setAbierta(true) }, 900)
    return () => clearTimeout(t)
  }, [listo, s.cargado])
  return (
    <Hoja abierta={abierta && !!obra} cerrar={() => setAbierta(false)} titulo="Hoy en tu museo 🏛️">
      {obra && (
        <div className="pila">
          <div className="pared bienvenida"><Obra key={obra.id} p={obra} alto="min(46dvh, 380px)" /></div>
          <div className="fila"><button className="btn" onClick={() => { setAbierta(false); irA('museo') }}>Entrar al museo</button>
            <button className="pill" onClick={() => setObra(elegirDelDia(pool.filter((x) => x.id !== obra.id), String(Math.random()), 1)[0] || obra)}>🔀 Otra obra</button>
            <button className="btn linea s" onClick={() => setAbierta(false)}>Seguir a Hoy</button></div>
          <p className="chico suave">Una sorpresa distinta cada día. Puedes apagarla en la sección Museo.</p>
        </div>
      )}
    </Hoja>
  )
}
export { Sube }
