import { motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { irA } from '../App'
import { FASES } from '../data/estructura'
import { hoyISO, sumar } from '../lib/fechas'
import { puntosDia, useDatos } from '../store'
import { Hoja, sinMovimiento, Tilt } from './ui'

/** Constelación: tus 19 fases como estrellas en un camino; se encienden según el estado que tú les pones. */
export function Constelacion() {
  const s = useDatos()
  const [foco, setFoco] = useState<number | null>(null)
  const estado = (id: number) => s.fasesEstado[id] || (id <= 4 ? 'En pausa' : 'Aún no empieza')
  const W = 640, H = 230
  const pts = useMemo(() => FASES.map((f, i) => ({ f, x: 34 + (i * (W - 68)) / (FASES.length - 1), y: H / 2 + Math.sin(i * 0.62) * 62 + Math.cos(i * 1.3) * 14 })), [])
  const col = (e: string) => (e === 'Viva' || e === 'Hecha' ? 'var(--lima)' : e === 'En pausa' ? 'var(--mostaza)' : '#fff')
  const vivas = FASES.filter((f) => ['Viva', 'Hecha'].includes(estado(f.id))).length
  const sel = FASES.find((f) => f.id === foco) || null
  return (
    <Tilt className="pila" style={{ height: '100%' }}>
      <div className="entre"><span className="eyebrow">✨ Tu constelación · {vivas} de {FASES.length} encendidas</span><button className="pill" onClick={() => irA('mapa')}>Mapa →</button></div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" className="constela" role="group" aria-label="Constelación de tus 19 fases. Cada estrella abre el Mapa.">
        <path d={pts.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(' ')} fill="none" stroke="#12302a" strokeOpacity=".18" strokeWidth="2" strokeDasharray="3 8" strokeLinecap="round" />
        {pts.slice(1).map((p, i) => ['Viva', 'Hecha'].includes(estado(pts[i].f.id)) && ['Viva', 'Hecha'].includes(estado(p.f.id)) ? <line key={p.f.id} x1={pts[i].x} y1={pts[i].y} x2={p.x} y2={p.y} stroke="var(--titulo)" strokeWidth="3" strokeLinecap="round" /> : null)}
        {pts.map((p, i) => {
          const e = estado(p.f.id), viva = e === 'Viva' || e === 'Hecha'
          return (
            <g key={p.f.id} transform={`translate(${p.x} ${p.y})`} className={`estrella-f ${viva ? 'viva' : ''}`} role="button" tabIndex={0} aria-label={`Fase ${p.f.id}: ${p.f.nombre}. ${e}`}
              onMouseEnter={() => setFoco(p.f.id)} onFocus={() => setFoco(p.f.id)} onMouseLeave={() => setFoco(null)} onBlur={() => setFoco(null)}
              onClick={() => irA('mapa')} onKeyDown={(ev) => (ev.key === 'Enter' || ev.key === ' ') && irA('mapa')}>
              {viva && <circle r="22" fill="var(--lima)" fillOpacity=".3" className="halo" style={{ animationDelay: `${i * 0.15}s` }} />}
              <circle r="15" fill={col(e)} stroke="#12302a" strokeOpacity={viva ? 0.5 : 0.28} strokeWidth="2" strokeDasharray={e === 'Aún no empieza' ? '3 3' : undefined} />
              <text textAnchor="middle" y="5" fontSize="13" fontWeight="800" fill="#12302a" fillOpacity=".75" fontFamily="var(--display)">{p.f.id}</text>
            </g>
          )
        })}
      </svg>
      <div className="chico" style={{ minHeight: 44 }} aria-live="polite">
        {sel ? <><b>{sel.emoji} Fase {sel.id}: {sel.nombre}</b> · <span className="suave">{estado(sel.id)} — {sel.objetivo}</span></> : <span className="suave">Pasa el cursor (o enfoca con el teclado) una estrella. <b style={{ color: 'var(--titulo)' }}>Verde</b> = viva · <b style={{ color: '#9a7500' }}>amarillo</b> = en pausa · punteada = aún no empieza. El estado lo decides tú en el Mapa.</span>}
      </div>
    </Tilt>
  )
}

/** Tu semana en barras: cuántos de los 3 rituales hiciste cada día (sin rojos, sin "fallaste"). */
export function SemanaViva() {
  const s = useDatos()
  const hoy = hoyISO()
  const dias = useMemo(() => Array.from({ length: 7 }).map((_, i) => {
    const f = sumar(hoy, i - 6)
    return { f, p: puntosDia(s.checkins[f] || {}), hum: s.animo?.[f]?.humor as number | undefined, d: new Date(f + 'T12:00:00').toLocaleDateString('es', { weekday: 'short' }).replace('.', '') }
  }), [s.checkins, s.animo, hoy])
  const quieto = sinMovimiento()
  const total = dias.reduce((a, d) => a + d.p, 0)
  const rostros = ['😣', '😕', '😐', '🙂', '😄']
  return (
    <Tilt className="pila" style={{ height: '100%' }}>
      <div className="entre"><span className="eyebrow">📊 Tu semana</span><span className="chico suave">{total} de 21 puntos</span></div>
      <div className="semana" role="img" aria-label={`Últimos 7 días: ${dias.map((d) => `${d.d} ${d.p} de 3`).join(', ')}`}>
        {dias.map((d, i) => (
          <div key={d.f} className={`col ${d.f === hoy ? 'hoy' : ''}`}>
            <span className="rostro" aria-hidden="true">{d.hum ? rostros[d.hum - 1] : ''}</span>
            <div className="pista"><motion.i initial={quieto ? false : { height: 0 }} animate={{ height: `${Math.max(d.p, 0) / 3 * 100}%` }} transition={{ duration: 0.8, delay: 0.1 + i * 0.07, ease: [0.22, 1, 0.36, 1] }} className={`p${d.p}`} />{d.p === 0 && <span className="cero" aria-hidden="true" />}</div>
            <b>{d.d}</b>
          </div>
        ))}
      </div>
      <p className="chico suave">Un día en cero no es una falla: es un dato. Lo que cuenta es lo rápido que vuelves.</p>
    </Tilt>
  )
}

const PIES = ['con calma y con risa', 'culta y alturada', 'camino con desvíos', 'hermana mayor', 'tú, completa']
const ROT = [-5, 3, -2, 5, -4]
/** Galería de polaroids: se enderezan al pasar el cursor y se amplían al tocarlas. */
export function Galeria({ fotos }: { fotos: string[] }) {
  const [ver, setVer] = useState<number | null>(null)
  if (!fotos.length) return null
  return (
    <>
      <Tilt className="color pila" style={{ ['--mundo' as any]: 'var(--rosa)' }}>
        <div className="entre"><span className="eyebrow">📸 Tu galería</span><span className="chico">toca una foto para verla grande</span></div>
        <div className="polaroids">
          {fotos.slice(0, 5).map((f, i) => (
            <button key={i} className="polaroid" style={{ ['--r' as any]: `${ROT[i % 5]}deg`, animationDelay: `${i * 0.35}s` }} onClick={() => setVer(i)} aria-label={`Ver foto ${i + 1}: ${PIES[i % 5]}`}>
              <img src={f} alt="" loading="lazy" /><span>{PIES[i % 5]}</span>
            </button>
          ))}
        </div>
      </Tilt>
      <Hoja abierta={ver !== null} cerrar={() => setVer(null)} titulo={ver !== null ? PIES[ver % 5] : ''}>
        {ver !== null && <img src={fotos[ver]} alt="" style={{ width: '100%', maxHeight: '68dvh', objectFit: 'contain', borderRadius: 18 }} />}
      </Hoja>
    </>
  )
}
