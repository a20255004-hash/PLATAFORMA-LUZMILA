import { useState } from 'react'
import { mascotaDice } from '../components/Mascota'
import { Anillo, decir, DeDonde, Sube, Tilt, Titulo3D, Vacio } from '../components/ui'
import { bonita, dif, hoyISO } from '../lib/fechas'
import { copiar } from '../lib/gente'
import { useDatos } from '../store'

const CUANDO: [string, string][] = [['hoy', '☀️ Hoy'], ['semana', '📆 Esta semana'], ['luego', '🌙 Algún día']]
const CATS: [string, string][] = [['u', '🎓 Estudio'], ['casa', '🏠 Casa'], ['gente', '💬 Gente'], ['yo', '🧍 Yo'], ['plata', '💰 Plata']]
const BASICOS = ['Pan', 'Huevos', 'Arroz', 'Fruta', 'Leche', 'Jabón', 'Agua', 'Papel higiénico']

export default function Pendientes() {
  const s = useDatos()
  const hoy = hoyISO()
  const [tab, setTab] = useState<'tareas' | 'compras'>('tareas')
  const [txt, setTxt] = useState('')
  const [cuando, setCuando] = useState('hoy')
  const [cat, setCat] = useState('u')
  const [limite, setLimite] = useState('')
  const [compra, setCompra] = useState('')
  const [verHechas, setVerHechas] = useState(false)

  const todas: any[] = s.pendientes
  const abiertas = todas.filter((x) => !x.hecho)
  const hechasHoy = todas.filter((x) => x.hecho && x.hechoEn === hoy).length
  const deHoy = abiertas.filter((x) => x.cuando === 'hoy')
  const totalHoy = deHoy.length + hechasHoy

  const agregar = () => {
    if (!txt.trim()) return
    let fechaId = ''
    if (limite) fechaId = s.agregar('fechas', { titulo: txt.trim(), fecha: limite, hora: '', tipo: cat === 'u' ? 'universidad' : 'personal', nota: '', hecha: false })
    s.agregar('pendientes', { texto: txt.trim(), cuando, cat, hecho: false, hechoEn: '', limite, fechaId, foco: false })
    setTxt(''); setLimite('')
    if (limite) decir('Guardado, y también quedó en tu Agenda como fecha límite 📌')
    else if (cuando === 'hoy' && deHoy.length >= 5) mascotaDice('Hoy ya tienes bastante. ¿Cuáles 3 son las que sí o sí? Marca ⭐ y el resto pasa a la semana 🌿', 'calma')
  }
  const hacer = (x: any) => {
    const nuevo = !x.hecho
    s.editar('pendientes', x.id, { hecho: nuevo, hechoEn: nuevo ? hoy : '' })
    if (x.fechaId) s.editar('fechas', x.fechaId, { hecha: nuevo })
    if (nuevo) {
      const quedan = deHoy.filter((d) => d.id !== x.id).length
      if (x.cuando === 'hoy' && quedan === 0 && totalHoy > 0) { decir(<>¡Cerraste <b>todo lo de hoy</b>! 🎉</>, true); mascotaDice('Todo lo de hoy, hecho. Ahora sí: descansa sin culpa 🌿', 'fiesta') }
      else decir('Hecho ✔ ' + (x.limite ? 'cumpliste una fecha 📌' : 'una menos'))
    }
  }
  const soloFocos = () => {
    deHoy.filter((x) => !x.foco).forEach((x) => s.editar('pendientes', x.id, { cuando: 'semana' }))
    decir('Listo: hoy te quedan solo tus ⭐ 🌿'); mascotaDice('Menos es más. Con tus tres de hoy es suficiente 🌿', 'calma')
  }
  const hoyLista = [...deHoy].sort((a, b) => Number(!!b.foco) - Number(!!a.foco))

  // compras
  const comprasAb = s.compras.filter((x: any) => !x.hecho)
  const agregarCompra = (t: string) => { if (t.trim()) { s.agregar('compras', { texto: t.trim(), hecho: false }); setCompra('') } }

  const Fila = ({ x }: { x: any }) => {
    const falta = x.limite ? dif(x.limite, hoy) : null
    return (
      <div className={`tarea ${x.hecho ? 'hecha' : ''}`}>
        <button className="chequeo" role="checkbox" aria-checked={!!x.hecho} aria-label={`Marcar “${x.texto}”`} onClick={() => hacer(x)}><span>{x.hecho ? '✓' : ''}</span></button>
        <span className="pila-s crece"><b>{x.texto}</b>
          <span className="chico suave">{CATS.find((c) => c[0] === x.cat)?.[1]}{falta !== null && ` · 📌 ${falta < 0 ? `pasó el ${bonita(x.limite)}` : falta === 0 ? 'es hoy' : falta === 1 ? 'mañana' : `en ${falta} días`}`}</span></span>
        {!x.hecho && x.cuando === 'hoy' && <button className="estrellita" aria-pressed={!!x.foco} aria-label="Marcar como una de mis 3 de hoy" onClick={() => s.editar('pendientes', x.id, { foco: !x.foco })}>{x.foco ? '⭐' : '☆'}</button>}
        {!x.hecho && <select className="mini-select" aria-label="Mover a" value={x.cuando} onChange={(e) => s.editar('pendientes', x.id, { cuando: e.target.value })}>{CUANDO.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>}
        <button className="x" aria-label="Borrar" onClick={() => s.quitar('pendientes', x.id)}>✕</button>
      </div>
    )
  }

  return (
    <div className="pagina">
      <header className="cabeza">
        <span className="eyebrow">Lo del día a día, sin que se te escape nada</span>
        <Titulo3D texto="PENDIENTES" chico />
        <p className="serif" style={{ fontSize: 'clamp(22px, 3vw, 32px)', maxWidth: 720 }}>Saca todo de tu cabeza y ponlo aquí: tareas, trámites y compras. Si tiene fecha límite, también queda en tu Agenda.</p>
      </header>

      <div className="fila" role="tablist" aria-label="Pendientes o compras" style={{ marginBottom: 16 }}>
        {([['tareas', `✅ Tareas (${abiertas.length})`], ['compras', `🛒 Compras (${comprasAb.length})`]] as const).map(([k, t]) => <button key={k} role="tab" aria-selected={tab === k} className="pill" aria-pressed={tab === k} onClick={() => setTab(k)}>{t}</button>)}
      </div>

      {tab === 'tareas' && (
        <div className="bento">
          <Sube className="c8"><Tilt className="pila" style={{ height: '100%' }}>
            <span className="eyebrow">＋ Nuevo pendiente</span>
            <form className="pila-s" onSubmit={(e) => { e.preventDefault(); agregar() }}>
              <div className="fila" style={{ flexWrap: 'nowrap' }}><input className="mini-input" value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Ej.: entregar el informe de Costos" aria-label="Nuevo pendiente" /><button className="btn s" type="submit" disabled={!txt.trim()}>Agregar</button></div>
              <div className="fila">{CUANDO.map(([k, t]) => <button key={k} type="button" className="pill" aria-pressed={cuando === k} onClick={() => setCuando(k)}>{t}</button>)}</div>
              <div className="fila">{CATS.map(([k, t]) => <button key={k} type="button" className="pill borde" aria-pressed={cat === k} onClick={() => setCat(k)}>{t}</button>)}
                <label className="chico fila" style={{ gap: 6 }}>📌 Fecha límite <input type="date" className="mini-input" style={{ width: 150 }} value={limite} min={hoy} onChange={(e) => setLimite(e.target.value)} /></label></div>
            </form>
          </Tilt></Sube>
          <Sube className="c4" d={0.05}><Tilt className="color pila" style={{ height: '100%', textAlign: 'center', ['--mundo' as any]: 'var(--celeste)' }}>
            <span className="eyebrow">Hoy</span>
            <div style={{ display: 'grid', placeItems: 'center' }}><Anillo valor={totalHoy ? hechasHoy / totalHoy : 0} tam={120} color="var(--titulo)"><div><div className="num" style={{ fontSize: 36 }}>{hechasHoy}/{totalHoy}</div></div></Anillo></div>
            <p className="chico">{!totalHoy ? 'Nada marcado para hoy' : hechasHoy === totalHoy ? '¡Todo hecho! 🎉' : `${deHoy.length} por hacer`}</p>
          </Tilt></Sube>

          {([['hoy', '☀️ Hoy'], ['semana', '📆 Esta semana'], ['luego', '🌙 Algún día']] as const).map(([k, t], i) => {
            const lista = k === 'hoy' ? hoyLista : abiertas.filter((x) => x.cuando === k)
            return (
              <Sube key={k} className={k === 'luego' ? 'c12' : 'c6'} d={i * 0.05}><div className="card pila" style={{ height: '100%' }}>
                <div className="entre"><span className="eyebrow">{t} · {lista.length}</span>{k === 'hoy' && deHoy.length > 3 && <button className="pill" onClick={soloFocos} disabled={!deHoy.some((x) => x.foco)} title="Marca ⭐ a tus 3 y el resto pasa a la semana">Dejar solo mis ⭐</button>}</div>
                {lista.length ? lista.map((x) => <Fila key={x.id} x={x} />) : <Vacio>{k === 'hoy' ? 'Nada para hoy. ¡O ya lo hiciste todo!' : k === 'semana' ? 'Sin pendientes esta semana.' : 'Aquí van las cosas que quieres hacer “algún día” sin presión.'}</Vacio>}
                {k === 'hoy' && deHoy.length > 5 && <p className="chico nota-suave">Son muchas para un día. ¿Cuáles 3 son las que sí o sí? Márcalas con ⭐.</p>}
              </div></Sube>
            )
          })}
          {todas.some((x) => x.hecho) && <Sube className="c12"><div className="card pila">
            <button className="entre" onClick={() => setVerHechas(!verHechas)} aria-expanded={verHechas}><span className="eyebrow">🏁 Hechas · {todas.filter((x) => x.hecho).length}</span><span className="chico suave">{verHechas ? 'ocultar' : 'ver'}</span></button>
            {verHechas && <>{todas.filter((x) => x.hecho).slice(0, 30).map((x) => <Fila key={x.id} x={x} />)}<div><button className="btn linea s" onClick={() => todas.filter((x) => x.hecho).forEach((x) => s.quitar('pendientes', x.id))}>Limpiar hechas</button></div></>}
          </div></Sube>}
        </div>
      )}

      {tab === 'compras' && (
        <div className="bento">
          <Sube className="c7"><Tilt className="pila" style={{ height: '100%' }}>
            <span className="eyebrow">🛒 Lista de compras</span>
            <form className="fila" style={{ flexWrap: 'nowrap' }} onSubmit={(e) => { e.preventDefault(); agregarCompra(compra) }}><input className="mini-input" value={compra} onChange={(e) => setCompra(e.target.value)} placeholder="Ej.: detergente" aria-label="Agregar a las compras" /><button className="btn s" type="submit" disabled={!compra.trim()}>Agregar</button></form>
            <div className="fila">{BASICOS.filter((b) => !s.compras.some((c: any) => !c.hecho && c.texto.toLowerCase() === b.toLowerCase())).map((b) => <button key={b} className="pill borde" onClick={() => agregarCompra(b)}>＋ {b}</button>)}</div>
            {s.compras.length ? [...s.compras].sort((a: any, b: any) => Number(a.hecho) - Number(b.hecho)).map((x: any) => (
              <div key={x.id} className={`tarea ${x.hecho ? 'hecha' : ''}`}>
                <button className="chequeo" role="checkbox" aria-checked={!!x.hecho} aria-label={`En el carrito: ${x.texto}`} onClick={() => s.editar('compras', x.id, { hecho: !x.hecho })}><span>{x.hecho ? '✓' : ''}</span></button>
                <b className="crece">{x.texto}</b><button className="x" aria-label="Borrar" onClick={() => s.quitar('compras', x.id)}>✕</button>
              </div>
            )) : <Vacio>Tu lista está vacía.</Vacio>}
          </Tilt></Sube>
          <Sube className="c5" d={0.05}><Tilt className="color pila" style={{ height: '100%', ['--mundo' as any]: 'var(--menta)' }}>
            <span className="eyebrow">Acciones</span>
            <button className="btn" disabled={!comprasAb.length} onClick={async () => decir((await copiar('🛒 Compras:\n' + comprasAb.map((x: any) => '• ' + x.texto).join('\n'))) ? 'Lista copiada 📋 pégala en WhatsApp' : 'No pude copiar')}>📋 Copiar lista para WhatsApp</button>
            <button className="btn linea" disabled={!s.compras.some((x: any) => x.hecho)} onClick={() => { s.compras.filter((x: any) => x.hecho).forEach((x: any) => s.quitar('compras', x.id)); decir('Quité lo ya comprado 🧺') }}>🧺 Quitar lo ya comprado</button>
            <DeDonde titulo="¿Para qué sirve?">Tener la lista a mano evita las compras por impulso y las idas de más. Los básicos de arriba se agregan con un toque.</DeDonde>
          </Tilt></Sube>
        </div>
      )}
    </div>
  )
}
