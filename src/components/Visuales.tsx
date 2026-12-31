import { motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { irA } from '../App'
import { FASES } from '../data/estructura'
import { dif, hoyISO, sumar } from '../lib/fechas'
import { adivinarTipo, colorMomento, copiar, cuentaCumple, emojiMomento, diasDesde, emojiEtiqueta, esPrivado, haceCuanto, mensajesCumple, proximosCumples, soles } from '../lib/gente'
import { puntosDia, useDatos } from '../store'
import { decir, Hoja, sinMovimiento, Tilt } from './ui'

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
            <button key={i} className="pola-g" style={{ ['--r' as any]: `${ROT[i % 5]}deg`, animationDelay: `${i * 0.35}s` }} onClick={() => setVer(i)} aria-label={`Ver foto ${i + 1}: ${PIES[i % 5]}`}>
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

/** Tu gente en Hoy: próximo cumple, a quién escribirle y un recuerdo (nunca uno privado o agridulce). */
export function TarjetaGente() {
  const s = useDatos()
  const hoy = hoyISO()
  const cum = proximosCumples(s.amigos, hoy)[0]
  const toca = s.amigos.filter((a: any) => a.cada > 0).map((a: any) => ({ a, d: diasDesde(a.ultimo, hoy) })).filter((x: any) => x.d === null || x.d > x.a.cada).sort((p: any, q: any) => (q.d ?? 999) - (p.d ?? 999))[0]
  const seguros = s.recuerdos.filter((r: any) => !esPrivado(r))
  const rec = seguros.length ? seguros[Number(hoy.replaceAll('-', '')) % seguros.length] : null
  const con = rec ? (rec.con || []).map((id: string) => s.amigos.find((a: any) => a.id === id)).filter(Boolean) : []
  return (
    <Tilt className="color pila" style={{ height: '100%', ['--mundo' as any]: 'var(--rosa)' }}>
      <div className="entre"><span className="eyebrow">💞 Tu gente</span><button className="pill" style={{ background: 'rgba(255,255,255,.8)' }} onClick={() => irA('amigos')}>Abrir →</button></div>
      {!s.amigos.length && !s.recuerdos.length ? (
        <><p className="serif" style={{ fontSize: 22 }}>¿Qué recuerdo bonito tienes hoy con alguien que quieres?</p><div><button className="btn" onClick={() => irA('amigos')}>Guardar un recuerdo 💞</button></div></>
      ) : (
        <>
          {rec && <div className="item" style={{ background: 'rgba(255,255,255,.7)' }}><span className="chico suave">{emojiEtiqueta(rec.etiqueta)} Un recuerdo para hoy</span><b>{rec.titulo}</b>{con.length > 0 && <span className="chico">con {con.map((a: any) => a.nombre.split(' ')[0]).join(', ')}</span>}</div>}
          {cum && cum.faltan <= 30 && <div className="item chico" style={{ background: 'rgba(255,255,255,.7)' }}>🎂 Cumple de <b>{cum.amigo.nombre.split(' ')[0]}</b> · {cuentaCumple(cum.faltan)}</div>}
          {toca && <div className="item chico" style={{ background: 'rgba(255,255,255,.7)' }}>💌 Cuando puedas, escríbele a <b>{toca.a.nombre.split(' ')[0]}</b> ({haceCuanto(toca.d)} sin hablar). Con un audio corto basta.</div>}
        </>
      )}
    </Tilt>
  )
}

/** Resumen cotidiano: pendientes de hoy, compras y plata del mes. */
export function TarjetaVida() {
  const s = useDatos()
  const hoy = hoyISO()
  const hoyP = s.pendientes.filter((x: any) => !x.hecho && x.cuando === 'hoy')
  const compras = s.compras.filter((x: any) => !x.hecho).length
  const mes = s.plata.movs.filter((m: any) => (m.fecha || '').startsWith(hoy.slice(0, 7)))
  const gasto = mes.filter((m: any) => m.tipo === 'gasto').reduce((a: number, m: any) => a + m.monto, 0)
  const fila = (e: string, t: string, ruta: any, sub: string) => <button className="vida-fila" onClick={() => irA(ruta)}><span className="e" aria-hidden="true">{e}</span><span className="pila-s crece"><b>{t}</b><span className="chico suave">{sub}</span></span><span aria-hidden="true">›</span></button>
  return (
    <Tilt className="pila" style={{ height: '100%' }}>
      <span className="eyebrow">🧺 Tu vida cotidiana</span>
      {fila('✅', hoyP.length ? `${hoyP.length} pendiente${hoyP.length > 1 ? 's' : ''} hoy` : 'Sin pendientes hoy', 'pendientes', hoyP[0]?.texto || 'Agrega lo que no quieres olvidar')}
      {fila('🛒', compras ? `${compras} cosa${compras > 1 ? 's' : ''} por comprar` : 'Lista de compras vacía', 'pendientes', 'Tu lista, lista para WhatsApp')}
      {fila('💰', s.plata.presupuesto ? `${soles(gasto)} de ${soles(s.plata.presupuesto)}` : `${soles(gasto)} gastados este mes`, 'plata', s.plata.presupuesto ? `Te quedan ${soles(Math.max(0, s.plata.presupuesto - gasto))}` : 'Pon un plan de gasto y míralo avanzar')}
      {fila('🧩', (s.proyectos || []).filter((p: any) => p.estado === 'marcha').length ? `${(s.proyectos || []).filter((p: any) => p.estado === 'marcha').length} proyecto${(s.proyectos || []).filter((p: any) => p.estado === 'marcha').length > 1 ? 's' : ''} en marcha` : 'Tus proyectos y planes', 'proyectos', ((s.proyectos || []).filter((p: any) => p.estado === 'marcha').map((p: any) => (p.pasos || []).find((x: any) => !x.hecho)).filter(Boolean)[0]?.texto) || 'Un objetivo, partido en pasos chiquitos')}
      {fila('📚', s.lista.filter((x: any) => x.estado === 'por').length ? `${s.lista.filter((x: any) => x.estado === 'por').length} cosas por descubrir` : 'Tu lista de descubrimientos', 'lista', 'Libros, series, lugares, recetas')}
    </Tilt>
  )
}


/** El día del cumpleaños de alguien de tu gente: mensajes listos, idea de regalo y un cierre bonito. Los días previos, un aviso suave. */
export function CumpleHoy() {
  const s = useDatos()
  const hoy = hoyISO(), anio = hoy.slice(0, 4)
  const [msgs, setMsgs] = useState<Record<string, string[]>>({})
  const lista = proximosCumples(s.amigos || [], hoy).filter((x) => x.faltan <= 3)
  const hoyC = lista.filter((x) => x.faltan === 0 && x.amigo.felicitado !== anio)
  const pronto = lista.filter((x) => x.faltan > 0)
  if (!hoyC.length && !pronto.length) return null
  const felicitar = (a: any) => { s.editar('amigos', a.id, { felicitado: anio, ultimo: hoy }); decir(<>Felicitaste a <b>{a.nombre.split(' ')[0]}</b> 🎂 Ese detalle se queda en la memoria.</>, true) }
  const pedir = (a: any) => setMsgs((m) => ({ ...m, [a.id]: mensajesCumple(a, s.recuerdos) }))
  const copia = async (t: string) => decir((await copiar(t)) ? 'Mensaje copiado: pégalo en WhatsApp 💬' : 'No pude copiar, mantén presionado el texto')
  return (
    <div className="pila" style={{ marginTop: 18 }}>
      {hoyC.map(({ amigo: a }) => {
        const n = a.nombre.split(' ')[0], m = msgs[a.id]
        return (
          <Tilt key={a.id} className="color pila cumple-hoy" style={{ ['--mundo' as any]: 'var(--mostaza)' }}>
            <span className="confeti" aria-hidden="true">{['🎉', '🎂', '✨', '🎈', '💛', '🎁'].map((e, i) => <i key={i} style={{ ['--i' as any]: i }}>{e}</i>)}</span>
            <div className="entre" style={{ position: 'relative', zIndex: 2 }}>
              <div className="pila-s"><span className="eyebrow">🎂 Un día para celebrar a alguien que quieres</span><h2 className="display" style={{ fontSize: 'clamp(30px, 5vw, 52px)' }}>Hoy cumple {n}</h2></div>
              {a.foto ? <img className="avatar" src={a.foto} alt="" style={{ width: 72, height: 72 }} /> : <span className="avatar" style={{ width: 72, height: 72, background: a.color, display: 'grid', placeItems: 'center', fontSize: 30 }} aria-hidden="true">{n[0]}</span>}
            </div>
            <p style={{ maxWidth: 620, position: 'relative', zIndex: 2 }}>Un mensaje tuyo, aunque sea cortito, pesa más de lo que crees. Te armé tres con lo que tú misma guardaste.</p>
            {a.regalos && <p className="chico" style={{ position: 'relative', zIndex: 2 }}>🎁 Tus notas de regalo: <b>{a.regalos}</b></p>}
            <div className="fila" style={{ position: 'relative', zIndex: 2 }}>
              {!m && <button className="btn" onClick={() => pedir(a)}>💌 Ver mensajes para {n}</button>}
              {m && <button className="btn claro s" onClick={() => pedir(a)}>🔀 Otros mensajes</button>}
              <button className="btn claro s" onClick={() => felicitar(a)}>✓ Ya la felicité</button>
              <button className="pill" onClick={() => irA('amigos')}>Ver recuerdos →</button>
            </div>
            {m && <div className="pila-s" style={{ position: 'relative', zIndex: 2 }}>{m.map((t, i) => <div key={i} className="item" style={{ background: 'rgba(255,255,255,.82)', display: 'flex', gap: 12, justifyContent: 'space-between', alignItems: 'flex-start' }}><span className="chico crece">{t}</span><button className="pill" style={{ flex: 'none' }} aria-label={`Copiar mensaje ${i + 1}`} onClick={() => copia(t)}>Copiar</button></div>)}</div>}
          </Tilt>
        )
      })}
      {pronto.map(({ amigo: a, faltan }) => (
        <div key={a.id} className="item" style={{ background: 'var(--mostaza)', display: 'flex', gap: 12, justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="chico">🎂 El cumple de <b>{a.nombre.split(' ')[0]}</b> es {cuentaCumple(faltan)}.{a.regalos ? <> Idea de regalo: <b>{a.regalos}</b>.</> : ' ¿Ya pensaste un detallito?'}</span>
          <button className="pill" onClick={() => irA('amigos')}>Preparar →</button>
        </div>
      ))}
    </div>
  )
}


/** Captura rápida de un momentito + uno de tus momentos bonitos, elegido por día. */
export function TarjetaMomento() {
  const s = useDatos()
  const hoy = hoyISO()
  const [t, setT] = useState('')
  const seguros = (s.momentos || []).filter((m: any) => !m.privado)
  const m = seguros.length ? seguros[Number(hoy.replaceAll('-', '')) % seguros.length] : null
  const guardar = () => {
    const x = t.trim(); if (!x) return
    const k = adivinarTipo(x); s.agregar('momentos', { texto: x, tipo: k, fecha: hoy, privado: false, fav: false }); setT('')
    decir(<>Guardado {emojiMomento(k)} Qué bueno que lo anotaste</>, true)
  }
  const falta = m ? dif(hoy, m.fecha) : 0
  return (
    <Tilt className="color pila" style={{ ['--mundo' as any]: 'var(--mostaza)' }}>
      <div className="entre"><span className="eyebrow">🍦 Una cosita buena de hoy</span><button className="pill" style={{ background: 'rgba(255,255,255,.8)' }} onClick={() => irA('momentos')}>Momentitos →</button></div>
      <form className="fila" style={{ flexWrap: 'nowrap' }} onSubmit={(e) => { e.preventDefault(); guardar() }}>
        <input className="captura-input crece" aria-label="Escribe una cosita buena de hoy" placeholder="Hoy me comí un heladito y me gustó 🍦" maxLength={280} value={t} onChange={(e) => setT(e.target.value)} />
        <button className="btn" type="submit">Guardar</button>
      </form>
      {m && <div className="item" style={{ background: 'rgba(255,255,255,.7)', borderLeft: `6px solid ${colorMomento(m.tipo)}` }}><span className="chico suave">Para recordar · {falta <= 0 ? 'de hoy' : falta === 1 ? 'de ayer' : falta < 30 ? `hace ${falta} días` : (Math.max(1, Math.round(falta / 30)) === 1 ? 'hace 1 mes' : `hace ${Math.round(falta / 30)} meses`)}</span><b>{emojiMomento(m.tipo)} {m.texto}</b></div>}
    </Tilt>
  )
}
