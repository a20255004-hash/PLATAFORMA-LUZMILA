import { useMemo, useState } from 'react'
import { irA } from '../App'
import { mascotaDice } from '../components/Mascota'
import { Anillo, decir, Hoja, Sube, Titulo3D } from '../components/ui'
import { CATS_ITEM, PLANTILLAS, TIPOS_EVENTO } from '../data/eventos'
import { bonita, dif, hoyISO, larga } from '../lib/fechas'
import { copiar } from '../lib/gente'
import { useDatos } from '../store'

const uid = () => Math.random().toString(36).slice(2, 9)
export const faltanDias = (e: any, hoy = hoyISO()) => dif(e.fecha, hoy)
/** Cosas que "tocan ya": no hechas y cuyo momento sugerido ya llegó. */
export const tocanYa = (e: any, hoy = hoyISO()) => { const f = faltanDias(e, hoy); return f < 0 ? [] : (e.items || []).filter((x: any) => !x.hecho && (x.diasAntes ?? 0) >= f) }

export default function Eventos() {
  const s = useDatos()
  const hoy = hoyISO()
  const [f, setF] = useState<any>(null)
  const [abierto, setAbierto] = useState<string | null>(null)
  const [nuevo, setNuevo] = useState<Record<string, { texto: string; cat: string }>>({})
  const [borrar, setBorrar] = useState<string | null>(null)
  const [vista, setVista] = useState<'proximos' | 'pasados'>('proximos')

  const todos: any[] = s.eventos
  const prox = useMemo(() => todos.filter((e) => faltanDias(e, hoy) >= 0).sort((a, b) => a.fecha.localeCompare(b.fecha)), [todos, hoy])
  const pasados = useMemo(() => todos.filter((e) => faltanDias(e, hoy) < 0).sort((a, b) => b.fecha.localeCompare(a.fecha)), [todos, hoy])
  const lista = vista === 'proximos' ? prox : pasados

  const nuevoEvento = (tipo = 'playa') => { const t = TIPOS_EVENTO.find((x) => x[0] === tipo)!; setF({ titulo: tipo === 'playa' ? 'Ir a la playa' : '', tipo, fecha: '', hora: '', lugar: '', con: [] as string[], plantilla: true, emoji: t[1] }) }
  const guardar = () => {
    if (!f.titulo?.trim()) return decir('¿Cómo se llama el plan? 🙂')
    if (!f.fecha) return decir('Ponle una fecha, aunque sea aproximada: así puedo contar los días 📅')
    const titulo = f.titulo.trim()
    if (f.id) {
      s.editar('eventos', f.id, { titulo, tipo: f.tipo, fecha: f.fecha, hora: f.hora, lugar: f.lugar, con: f.con })
      const e = todos.find((x) => x.id === f.id); if (e?.fechaId) s.editar('fechas', e.fechaId, { titulo, fecha: f.fecha, hora: f.hora || '' })
      setF(null); return decir('Plan actualizado ✓')
    }
    const items = f.plantilla ? (PLANTILLAS[f.tipo] || PLANTILLAS.otro).map(([texto, cat, diasAntes]) => ({ id: uid(), texto, cat, diasAntes, hecho: false })) : []
    const fechaId = s.agregar('fechas', { titulo, fecha: f.fecha, hora: f.hora || '', tipo: 'personal', nota: f.lugar ? `En ${f.lugar}` : '', hecha: false })
    const id = s.agregar('eventos', { titulo, tipo: f.tipo, fecha: f.fecha, hora: f.hora, lugar: f.lugar, con: f.con, items, nota: '', fechaId, creado: hoy })
    setF(null); setVista('proximos'); setAbierto(id)
    decir(<>Plan guardado 🏖️ Quedó en tu Agenda y armé una lista de cosas por alistar</>, true)
    mascotaDice(`“${titulo}” ya está en marcha 🎒 Revisa la lista y quita lo que no necesites; yo te aviso lo que toca ir resolviendo.`, 'feliz')
  }
  const items = (e: any, nuevos: any[]) => s.editar('eventos', e.id, { items: nuevos })
  const marcar = (e: any, id: string) => {
    const nuevos = e.items.map((x: any) => (x.id === id ? { ...x, hecho: !x.hecho } : x))
    items(e, nuevos)
    if (nuevos.length >= 3 && nuevos.every((x: any) => x.hecho) && !e.items.every((x: any) => x.hecho)) { decir(<>¡Todo listo para <b>{e.titulo}</b>! 🎒✨</>, true); mascotaDice('Todo alistado. Ahora solo queda disfrutarlo, sin culpa y sin prisa 🌅', 'fiesta') }
  }
  const agregarItem = (e: any) => { const n = nuevo[e.id]; if (!n?.texto?.trim()) return; items(e, [...e.items, { id: uid(), texto: n.texto.trim(), cat: n.cat || 'llevar', diasAntes: Math.min(7, Math.max(1, faltanDias(e, hoy))), hecho: false }]); setNuevo({ ...nuevo, [e.id]: { texto: '', cat: n.cat || 'llevar' } }) }
  const compartir = async (e: any) => {
    const llevar = e.items.filter((x: any) => x.cat === 'llevar').map((x: any) => `${x.hecho ? '✅' : '▫️'} ${x.texto}`).join('\n') || '—'
    const t = [`${TIPOS_EVENTO.find((x) => x[0] === e.tipo)?.[1] || '📌'} ${e.titulo}`, `📅 ${larga(e.fecha)}${e.hora ? ` · ${e.hora}` : ''}`, e.lugar ? `📍 ${e.lugar}` : '', '', 'Qué llevar:', llevar].filter((l, k) => l || k === 3).join('\n')
    decir((await copiar(t)) ? 'Copiado: pégalo en el grupo de WhatsApp 💬' : 'No pude copiar; mantén presionado el texto')
  }
  const comoEstuvo = (e: any) => {
    s.agregar('recuerdos', { titulo: e.titulo, texto: e.lugar ? `En ${e.lugar}.` : '', fecha: e.fecha, con: e.con || [], etiqueta: 'salida', privado: false })
    s.editar('eventos', e.id, { recuerdo: true }); decir('Quedó como recuerdo en Amigos 💞. Ahí puedes sumarle una foto', true); irA('amigos')
  }

  const Tarjeta = ({ e }: { e: any }) => {
    const falta = faltanDias(e, hoy), tipo = TIPOS_EVENTO.find((x) => x[0] === e.tipo) || TIPOS_EVENTO[5]
    const h = e.items.filter((x: any) => x.hecho).length, t = e.items.length
    const toca = tocanYa(e, hoy), amigos = (e.con || []).map((id: string) => s.amigos.find((a: any) => a.id === id)).filter(Boolean)
    const abierta = abierto === e.id, n = nuevo[e.id] || { texto: '', cat: 'llevar' }
    return (
      <article className="card pila evento" style={{ ['--borde' as any]: 'var(--celeste)' }}>
        <div className="fila" style={{ flexWrap: 'nowrap', alignItems: 'center', gap: 16 }}>
          <Anillo valor={t ? h / t : 0} tam={92} grosor={10} color="var(--titulo)"><span style={{ fontSize: 30 }} aria-hidden="true">{tipo[1]}</span></Anillo>
          <div className="pila-s crece">
            <span className="chico suave">{larga(e.fecha)}{e.hora ? ` · ${e.hora}` : ''}{e.lugar ? ` · 📍 ${e.lugar}` : ''}</span>
            <h3 className="h3">{e.titulo}</h3>
            <b className="display" style={{ fontSize: 'clamp(22px, 3.4vw, 34px)', color: 'var(--titulo)' }}>{falta < 0 ? 'Ya pasó' : falta === 0 ? '¡Es hoy! 🎉' : falta === 1 ? '¡Es mañana!' : `Faltan ${falta} días`}</b>
            {t > 0 && <span className="chico">🎒 Alistado {h}/{t}</span>}
            {amigos.length > 0 && <span className="chico suave">Con {amigos.map((a: any) => a.nombre.split(' ')[0]).join(', ')}</span>}
          </div>
        </div>
        {falta >= 0 && toca.length > 0 && (
          <div className="item siguiente"><span className="chico suave">Toca ir resolviendo ({toca.length})</span>
            {toca.slice(0, 3).map((x: any) => <label key={x.id} className="fila" style={{ flexWrap: 'nowrap', cursor: 'pointer' }}><input type="checkbox" checked={false} onChange={() => marcar(e, x.id)} style={{ width: 22, height: 22 }} /><b className="chico">{x.texto}</b></label>)}
            {toca.length > 3 && <span className="chico suave">y {toca.length - 3} más en la lista</span>}</div>
        )}
        {falta < 0 && !e.recuerdo && (
          <div className="item siguiente"><b>¿Cómo estuvo? 💛</b><span className="chico">Guárdalo mientras lo recuerdas bien.</span>
            <div className="fila"><button className="btn s" onClick={() => comoEstuvo(e)}>💞 Guardar como recuerdo</button><button className="btn claro s" onClick={() => irA('museo')}>📸 Subir fotos al museo</button><button className="btn claro s" onClick={() => irA('momentos')}>🍦 Anotar un momentito</button></div></div>
        )}
        <div className="fila"><button className="pill" aria-expanded={abierta} onClick={() => setAbierto(abierta ? null : e.id)}>{abierta ? 'Cerrar lista' : `Ver lista (${t})`}</button>{falta >= 0 && <button className="pill" onClick={() => compartir(e)}>💬 Copiar para el grupo</button>}</div>
        {abierta && (
          <div className="pila-s">
            {CATS_ITEM.map(([k, nombre]) => { const l = e.items.filter((x: any) => x.cat === k); if (!l.length) return null; return (
              <div key={k} className="pila-s"><span className="eyebrow">{nombre}</span>
                {l.map((x: any) => { const ya = !x.hecho && falta >= 0 && (x.diasAntes ?? 0) >= falta; return (
                  <div key={x.id} className={`tarea ${x.hecho ? 'hecha' : ''}`}>
                    <button className="chequeo" role="checkbox" aria-checked={!!x.hecho} aria-label={`Marcar “${x.texto}”`} onClick={() => marcar(e, x.id)}><span>{x.hecho ? '✓' : ''}</span></button>
                    <span className="crece"><b>{x.texto}</b>{ya && <span className="pill" style={{ background: 'var(--mostaza)', marginLeft: 8 }}>toca ya</span>}</span>
                    <button className="x" aria-label="Quitar" onClick={() => items(e, e.items.filter((y: any) => y.id !== x.id))}>✕</button>
                  </div>) })}
              </div>) })}
            <form className="fila" style={{ flexWrap: 'nowrap' }} onSubmit={(ev) => { ev.preventDefault(); agregarItem(e) }}>
              <select className="mini-select" aria-label="Tipo de cosa" value={n.cat} onChange={(ev) => setNuevo({ ...nuevo, [e.id]: { ...n, cat: ev.target.value } })}>{CATS_ITEM.map(([k, t2]) => <option key={k} value={k}>{t2}</option>)}</select>
              <input className="mini-input crece" aria-label="Agregar algo a la lista" placeholder="＋ Algo más por alistar" value={n.texto} maxLength={100} onChange={(ev) => setNuevo({ ...nuevo, [e.id]: { ...n, texto: ev.target.value } })} />
              <button className="btn s" type="submit">Agregar</button>
            </form>
            <label className="campo"><span>Notas del plan</span><textarea rows={2} value={e.nota || ''} placeholder="Punto de encuentro, presupuesto, ideas…" onChange={(ev) => s.editar('eventos', e.id, { nota: ev.target.value })} /></label>
            <div className="fila">
              <button className="btn claro s" onClick={() => setF({ id: e.id, titulo: e.titulo, tipo: e.tipo, fecha: e.fecha, hora: e.hora || '', lugar: e.lugar || '', con: e.con || [] })}>✏️ Editar</button>
              <button className="btn linea s" onClick={() => { if (borrar !== e.id) { setBorrar(e.id); setTimeout(() => setBorrar(null), 3000); return } if (e.fechaId) s.quitar('fechas', e.fechaId); s.quitar('eventos', e.id); setBorrar(null); decir('Plan borrado') }}>{borrar === e.id ? '¿Seguro? toca otra vez' : '🗑️ Borrar'}</button>
            </div>
          </div>
        )}
      </article>
    )
  }

  return (
    <div className="pagina">
      <header className="cabeza">
        <span className="eyebrow">Lo que viene, con todo lo que hay que alistar</span>
        <Titulo3D texto="PLANES" />
        <p className="serif" style={{ fontSize: 'clamp(22px, 3vw, 32px)', maxWidth: 720 }}>Guarda un evento futuro y arma dentro su lista de cosas por alistar. Te voy avisando lo que toca resolver según cuánto falta.</p>
        <div className="fila"><button className="btn" onClick={() => nuevoEvento()}>＋ Nuevo plan</button></div>
      </header>

      {(prox.length > 0 || pasados.length > 0) && (
        <nav className="fila salas" aria-label="Vista" style={{ marginBottom: 14 }}>
          <button className="pill" aria-pressed={vista === 'proximos'} onClick={() => setVista('proximos')}>📅 Próximos · {prox.length}</button>
          <button className="pill" aria-pressed={vista === 'pasados'} onClick={() => setVista('pasados')}>🕰️ Ya pasaron · {pasados.length}</button>
        </nav>
      )}

      {!todos.length ? (
        <Sube><div className="card pila" style={{ textAlign: 'center', justifyItems: 'center', padding: 34 }}>
          <span style={{ fontSize: 56 }} aria-hidden="true">🏖️</span>
          <h2 className="h2">¿Qué plan tienes por delante?</h2>
          <p style={{ maxWidth: 560 }}>Una playa, un viaje, una salida, un cumpleaños. Elige el tipo y ya te dejo una lista de lo que suele hacer falta; tú la ajustas.</p>
          <div className="fila" style={{ justifyContent: 'center' }}>{TIPOS_EVENTO.slice(0, 5).map(([k, e, t]) => <button key={k} className="pill" onClick={() => nuevoEvento(k)}>{e} {t}</button>)}</div>
        </div></Sube>
      ) : !lista.length ? (
        <div className="card pila" style={{ textAlign: 'center', justifyItems: 'center' }}><p>{vista === 'proximos' ? 'No tienes planes próximos.' : 'Aún no hay planes pasados.'}</p><button className="btn s" onClick={() => nuevoEvento()}>＋ Nuevo plan</button></div>
      ) : (
        <div className="proyectos">{lista.map((e, i) => <Sube key={e.id} d={Math.min(i, 5) * 0.04}><Tarjeta e={e} /></Sube>)}</div>
      )}

      <Hoja abierta={!!f} cerrar={() => setF(null)} titulo={f?.id ? 'Editar plan' : 'Nuevo plan'}>
        {f && (
          <form className="pila" onSubmit={(e) => { e.preventDefault(); guardar() }}>
            <div className="pila-s"><span className="chico"><b>¿Qué tipo de plan es?</b></span><div className="fila">{TIPOS_EVENTO.map(([k, em, t]) => <button type="button" key={k} className="pill" aria-pressed={f.tipo === k} onClick={() => setF({ ...f, tipo: k })}>{em} {t}</button>)}</div></div>
            <label className="campo"><span>Nombre del plan</span><input autoFocus value={f.titulo} maxLength={70} onChange={(e) => setF({ ...f, titulo: e.target.value })} placeholder="Ej. Playa con las chicas" /></label>
            <div className="fila"><label className="campo crece"><span>Fecha</span><input type="date" value={f.fecha} min={f.id ? undefined : hoy} onChange={(e) => setF({ ...f, fecha: e.target.value })} /></label>
              <label className="campo"><span>Hora (opcional)</span><input type="time" value={f.hora} onChange={(e) => setF({ ...f, hora: e.target.value })} /></label></div>
            <label className="campo"><span>Lugar (opcional)</span><input value={f.lugar} maxLength={70} onChange={(e) => setF({ ...f, lugar: e.target.value })} placeholder="Ej. Playa Boca del Río" /></label>
            {s.amigos.length > 0 && <div className="pila-s"><span className="chico"><b>¿Con quién?</b></span><div className="fila">{s.amigos.map((a: any) => <button type="button" key={a.id} className="pill" aria-pressed={f.con.includes(a.id)} onClick={() => setF({ ...f, con: f.con.includes(a.id) ? f.con.filter((x: string) => x !== a.id) : [...f.con, a.id] })}>{a.nombre.split(' ')[0]}</button>)}</div></div>}
            {!f.id && <label className="pill" style={{ cursor: 'pointer', justifySelf: 'start' }}><input type="checkbox" checked={f.plantilla} onChange={(e) => setF({ ...f, plantilla: e.target.checked })} style={{ marginRight: 6 }} />Armar la lista de cosas por alistar para este tipo de plan</label>}
            <div className="fila"><button className="btn" type="submit">{f.id ? 'Guardar cambios' : 'Crear plan'}</button><button className="btn claro s" type="button" onClick={() => setF(null)}>Cancelar</button></div>
          </form>
        )}
      </Hoja>
    </div>
  )
}
