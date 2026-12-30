import { useMemo, useState } from 'react'
import { mascotaDice } from '../components/Mascota'
import { Anillo, Barra, Campo, decir, DeDonde, Sube, Tilt, Titulo3D, Vacio } from '../components/ui'
import { hoyISO, mesNombre } from '../lib/fechas'
import { soles } from '../lib/gente'
import { useDatos } from '../store'

const CATS: [string, string, string][] = [['comida', '🍽️', '#ffb35c'], ['transporte', '🚌', '#6cc3ff'], ['estudios', '📚', '#b79cff'], ['salidas', '🎉', '#ff8fbc'], ['compras', '🛍️', '#ffd25e'], ['salud', '💊', '#55d79a'], ['casa', '🏠', '#8fe3bd'], ['otros', '💡', '#a9b8b2']]
const nom = (k: string) => k.charAt(0).toUpperCase() + k.slice(1)
const num = (t: string) => { const n = Number(String(t).replace(',', '.').replace(/[^\d.]/g, '')); return isFinite(n) ? n : 0 }

export default function Plata() {
  const s = useDatos()
  const hoy = hoyISO()
  const [mes, setMes] = useState(hoy.slice(0, 7))
  const [tipo, setTipo] = useState<'gasto' | 'ingreso'>('gasto')
  const [monto, setMonto] = useState('')
  const [cat, setCat] = useState('comida')
  const [nota, setNota] = useState('')
  const [fecha, setFecha] = useState(hoy)
  const [foco, setFoco] = useState<string | null>(null)
  const [meta, setMeta] = useState({ nombre: '', meta: '' })
  const [aporte, setAporte] = useState<Record<string, string>>({})
  const P = s.plata

  const movs = useMemo(() => P.movs.filter((m: any) => (m.fecha || '').startsWith(mes)).sort((a: any, b: any) => b.fecha.localeCompare(a.fecha)), [P.movs, mes])
  const gastos = movs.filter((m: any) => m.tipo === 'gasto'), ingresos = movs.filter((m: any) => m.tipo === 'ingreso')
  const tg = gastos.reduce((a: number, m: any) => a + m.monto, 0), ti = ingresos.reduce((a: number, m: any) => a + m.monto, 0)
  const porCat = CATS.map(([k, e, c]) => ({ k, e, c, v: gastos.filter((m: any) => m.cat === k).reduce((a: number, m: any) => a + m.monto, 0) })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v)
  const usado = P.presupuesto > 0 ? tg / P.presupuesto : 0
  const [Y, M] = mes.split('-').map(Number)
  const mover = (n: number) => { const d = new Date(Y, M - 1 + n, 1); setMes(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`) }

  const anotar = () => {
    const v = num(monto)
    if (v <= 0) return decir('Pon un monto mayor a 0 🙂')
    s.poner('plata.movs', [{ id: Math.random().toString(36).slice(2, 9), tipo, monto: Math.round(v * 100) / 100, cat: tipo === 'gasto' ? cat : 'ingreso', nota: nota.trim(), fecha }, ...P.movs])
    setMonto(''); setNota('')
    decir(tipo === 'gasto' ? `Gasto anotado: ${soles(v)}` : `¡Ingreso anotado! ${soles(v)} 💚`, tipo === 'ingreso')
  }
  const addMeta = () => {
    const v = num(meta.meta)
    if (!meta.nombre.trim() || v <= 0) return decir('Ponle nombre y cuánto necesitas 🙂')
    s.poner('plata.metas', [{ id: Math.random().toString(36).slice(2, 9), nombre: meta.nombre.trim(), meta: v, ahorrado: 0 }, ...P.metas]); setMeta({ nombre: '', meta: '' })
    mascotaDice('Una meta con número se vuelve plan. ¡Vamos por ella! 💰', 'feliz')
  }
  const aportar = (m: any) => {
    const v = num(aporte[m.id] || '')
    if (v <= 0) return
    const nuevo = m.ahorrado + v
    s.poner('plata.metas', P.metas.map((x: any) => (x.id === m.id ? { ...x, ahorrado: nuevo } : x))); setAporte({ ...aporte, [m.id]: '' })
    if (m.ahorrado < m.meta && nuevo >= m.meta) { decir(<>¡Meta cumplida: <b>{m.nombre}</b>! 🎉</>, true); mascotaDice(`¡Lo lograste! ${m.nombre}: independencia, paso a paso 💰`, 'fiesta') } else decir(`Aporte de ${soles(v)} 🌱`)
  }

  // dona
  const R = 54, C = 2 * Math.PI * R
  let acum = 0

  return (
    <div className="pagina">
      <header className="cabeza">
        <span className="eyebrow">Tu plata, clara y sin estrés</span>
        <Titulo3D texto="PLATA" />
        <p className="serif" style={{ fontSize: 'clamp(22px, 3vw, 32px)', maxWidth: 720 }}>Anota lo que entra y lo que sale, mira a dónde se va y ahorra para lo que quieres. Es un mapa, no un juicio.</p>
      </header>

      <div className="fila" style={{ marginBottom: 16, justifyContent: 'space-between' }}>
        <div className="fila"><button className="btn claro s" onClick={() => mover(-1)} aria-label="Mes anterior">‹</button><b className="h3" style={{ minWidth: 150, textAlign: 'center', textTransform: 'capitalize' }}>{mesNombre(M - 1)} {Y}</b><button className="btn claro s" onClick={() => mover(1)} aria-label="Mes siguiente" disabled={mes >= hoy.slice(0, 7)}>›</button></div>
        {mes !== hoy.slice(0, 7) && <button className="pill" onClick={() => setMes(hoy.slice(0, 7))}>Volver a este mes</button>}
      </div>

      <div className="bento">
        <Sube className="c4"><Tilt className="color pila" style={{ height: '100%', ['--mundo' as any]: 'var(--menta)' }}>
          <span className="eyebrow">Este mes</span>
          <div className="pila-s"><span className="chico">Entró</span><span className="num" style={{ fontSize: 40 }}>{soles(ti)}</span></div>
          <div className="pila-s"><span className="chico">Salió</span><span className="num" style={{ fontSize: 40 }}>{soles(tg)}</span></div>
          <div className="pila-s"><span className="chico">Te queda</span><span className="num" style={{ fontSize: 40, color: ti - tg < 0 ? 'var(--ciruela)' : undefined }}>{soles(ti - tg)}</span></div>
          {ti - tg < 0 && <p className="chico">Salió más de lo que entró este mes. Es un dato, no un fallo: mira abajo a dónde se fue.</p>}
        </Tilt></Sube>

        <Sube className="c4" d={0.05}><Tilt className="pila" style={{ height: '100%' }}>
          <span className="eyebrow">Presupuesto del mes</span>
          <div style={{ display: 'grid', placeItems: 'center' }}>
            <Anillo valor={Math.min(usado, 1)} tam={132} color={usado > 1 ? 'var(--ciruela)' : 'var(--titulo)'}><div><div className="num" style={{ fontSize: 30 }}>{P.presupuesto ? `${Math.round(usado * 100)}%` : '—'}</div><div className="eyebrow">usado</div></div></Anillo>
          </div>
          <Campo label="Tu plan para gastar este mes (S/)"><input inputMode="decimal" value={P.presupuesto || ''} placeholder="Ej.: 800" onChange={(e) => s.poner('plata.presupuesto', num(e.target.value))} /></Campo>
          {P.presupuesto > 0 && <p className="chico suave">{usado <= 1 ? `Te quedan ${soles(P.presupuesto - tg)} para gastar.` : `Pasaste tu plan por ${soles(tg - P.presupuesto)}. Ajusta el plan o el gasto: está bien, solo hay que saberlo.`}</p>}
        </Tilt></Sube>

        <Sube className="c4" d={0.1}><Tilt className="pila" style={{ height: '100%' }}>
          <span className="eyebrow">¿A dónde se fue?</span>
          {porCat.length ? (
            <>
              <svg viewBox="0 0 140 140" width="100%" style={{ maxWidth: 190, margin: '0 auto', display: 'block' }} role="img" aria-label={`Gastos por categoría: ${porCat.map((x) => `${x.k} ${Math.round((x.v / tg) * 100)}%`).join(', ')}`}>
                <g transform="rotate(-90 70 70)">
                  {porCat.map((x) => { const largo = (x.v / tg) * C; const off = acum; acum += largo; return <circle key={x.k} cx="70" cy="70" r={R} fill="none" stroke={x.c} strokeWidth={foco === x.k ? 26 : 20} strokeDasharray={`${Math.max(largo - 2, 0)} ${C}`} strokeDashoffset={-off} style={{ transition: 'stroke-width .25s', cursor: 'pointer' }} onMouseEnter={() => setFoco(x.k)} onMouseLeave={() => setFoco(null)} /> })}
                </g>
                <text x="70" y="66" textAnchor="middle" fontSize="20" fontWeight="800" fontFamily="var(--display)" fill="#12302a">{foco ? CATS.find((c) => c[0] === foco)![1] : '💸'}</text>
                <text x="70" y="86" textAnchor="middle" fontSize="12" fontWeight="700" fill="#46665b">{foco ? soles(porCat.find((x) => x.k === foco)!.v) : soles(tg)}</text>
              </svg>
              <div className="pila-s">{porCat.map((x) => <button key={x.k} className="entre chico leyenda" onMouseEnter={() => setFoco(x.k)} onMouseLeave={() => setFoco(null)} onFocus={() => setFoco(x.k)} onBlur={() => setFoco(null)}><span><i className="punto" style={{ background: x.c }} /> {x.e} {nom(x.k)}</span><b>{Math.round((x.v / tg) * 100)}%</b></button>)}</div>
            </>
          ) : <Vacio>Cuando anotes gastos, aquí verás en qué se va tu plata.</Vacio>}
        </Tilt></Sube>

        <Sube className="c7"><Tilt className="pila" style={{ height: '100%' }}>
          <div className="entre"><span className="eyebrow">＋ Anotar</span>
            <div className="fila">{(['gasto', 'ingreso'] as const).map((t) => <button key={t} className="pill" aria-pressed={tipo === t} onClick={() => setTipo(t)}>{t === 'gasto' ? '💸 Gasté' : '💚 Me entró'}</button>)}</div></div>
          <form className="pila-s" onSubmit={(e) => { e.preventDefault(); anotar() }}>
            <div className="fila" style={{ flexWrap: 'nowrap' }}><input className="mini-input monto" inputMode="decimal" value={monto} onChange={(e) => setMonto(e.target.value)} placeholder="S/ 0.00" aria-label="Monto en soles" /><input className="mini-input" value={nota} onChange={(e) => setNota(e.target.value)} placeholder="¿En qué? (opcional)" aria-label="Nota" /></div>
            {tipo === 'gasto' && <div className="fila">{CATS.map(([k, e]) => <button key={k} type="button" className="pill" aria-pressed={cat === k} onClick={() => setCat(k)}>{e} {nom(k)}</button>)}</div>}
            <div className="fila"><label className="chico fila" style={{ gap: 6 }}>Fecha <input type="date" className="mini-input" style={{ width: 150 }} value={fecha} max={hoy} onChange={(e) => setFecha(e.target.value)} /></label><button className="btn s" type="submit" disabled={num(monto) <= 0}>Anotar</button></div>
          </form>
        </Tilt></Sube>

        <Sube className="c5" d={0.05}><div className="card pila" style={{ height: '100%' }}>
          <span className="eyebrow">Movimientos del mes · {movs.length}</span>
          {movs.length ? <div className="movs">{movs.slice(0, 40).map((m: any) => (
            <div key={m.id} className="mov"><span className="e" aria-hidden="true">{m.tipo === 'ingreso' ? '💚' : CATS.find((c) => c[0] === m.cat)?.[1]}</span><span className="pila-s crece"><b className="chico">{m.nota || (m.tipo === 'ingreso' ? 'Ingreso' : nom(m.cat))}</b><span className="chico suave">{m.fecha.slice(8)}/{m.fecha.slice(5, 7)}</span></span><b className="mono">{m.tipo === 'ingreso' ? '+' : '−'}{soles(m.monto)}</b><button className="x" aria-label="Borrar movimiento" onClick={() => s.poner('plata.movs', P.movs.filter((x: any) => x.id !== m.id))}>✕</button></div>
          ))}</div> : <Vacio>Nada anotado este mes.</Vacio>}
        </div></Sube>

        <Sube className="c12"><Tilt className="color pila" style={{ ['--mundo' as any]: 'var(--mostaza)' }}>
          <div className="entre"><span className="eyebrow">🎯 Metas de ahorro</span><span className="chico">Tu sueño de “ser independiente” se arma con montos chiquitos</span></div>
          <form className="fila" style={{ flexWrap: 'wrap' }} onSubmit={(e) => { e.preventDefault(); addMeta() }}><input className="mini-input" style={{ flex: '2 1 200px' }} value={meta.nombre} onChange={(e) => setMeta({ ...meta, nombre: e.target.value })} placeholder="¿Para qué? Ej.: laptop, viaje, fondo de emergencia" aria-label="Nombre de la meta" /><input className="mini-input monto" inputMode="decimal" value={meta.meta} onChange={(e) => setMeta({ ...meta, meta: e.target.value })} placeholder="Cuánto necesito S/" aria-label="Monto de la meta" /><button className="btn s" type="submit">＋ Crear meta</button></form>
          <div className="metas">{P.metas.map((m: any) => {
            const p = m.meta ? Math.min(m.ahorrado / m.meta, 1) : 0
            return (
              <div key={m.id} className="meta-card">
                <div className="entre"><b className="h3">{p >= 1 ? '🏆' : '🎯'} {m.nombre}</b><button className="x" aria-label="Borrar meta" onClick={() => s.poner('plata.metas', P.metas.filter((x: any) => x.id !== m.id))}>✕</button></div>
                <div className="chico">{soles(m.ahorrado)} de {soles(m.meta)} · <b>{Math.round(p * 100)}%</b></div>
                <Barra v={p} mundo />
                {p < 1 ? <form className="fila" style={{ flexWrap: 'nowrap' }} onSubmit={(e) => { e.preventDefault(); aportar(m) }}><input className="mini-input" inputMode="decimal" value={aporte[m.id] || ''} onChange={(e) => setAporte({ ...aporte, [m.id]: e.target.value })} placeholder="Aportar S/" aria-label={`Aportar a ${m.nombre}`} /><button className="btn claro s" type="submit">＋</button></form> : <span className="pill" style={{ background: 'var(--lima)' }}>¡Cumplida!</span>}
              </div>
            )
          })}</div>
          {!P.metas.length && <p className="chico">Aún no tienes metas. Empieza con una chiquita: “fondo de emergencia” o “lo que quiero comprarme”.</p>}
        </Tilt></Sube>
      </div>
      <DeDonde titulo="¿Y si quiero una regla simple?">Una guía común es 50/30/20: la mitad de lo que te entra para necesidades (pasajes, comida, estudios), 30% para gustos y 20% para ahorrar. No es una ley: ajústala a tu realidad de estudiante. Estos datos se quedan solo en este dispositivo.</DeDonde>
    </div>
  )
}
