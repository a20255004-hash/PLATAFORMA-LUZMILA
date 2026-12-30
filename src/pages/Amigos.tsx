import { useMemo, useRef, useState } from 'react'
import { mascotaDice } from '../components/Mascota'
import { Campo, decir, DeDonde, Hoja, Sube, Tilt, Titulo3D, Vacio } from '../components/ui'
import { bonita, hoyISO, larga } from '../lib/fechas'
import { COLORES_AMIGOS, copiar, cuentaCumple, diasDesde, emojiEtiqueta, ETIQUETAS, haceCuanto, ideasMensaje, proximosCumples, reducirFoto } from '../lib/gente'
import { guardarFotosRec, leerFotosRec, useDatos } from '../store'

const VINCULOS = ['Amiga/o', 'Familia', 'Compañera/o', 'Pareja', 'Otro']
const FRECUENCIAS: [number, string][] = [[0, 'Sin meta'], [7, 'Cada semana'], [14, 'Cada 2 semanas'], [30, 'Cada mes'], [60, 'Cada 2 meses']]

const Avatar = ({ a, tam = 56 }: { a: any; tam?: number }) => (
  <span className="avatar" style={{ width: tam, height: tam, background: a.color || 'var(--rosa)', fontSize: tam * 0.42 }} aria-hidden="true">
    {a.foto ? <img src={a.foto} alt="" /> : (a.nombre || '?').trim().charAt(0).toUpperCase()}
  </span>
)

export default function Amigos() {
  const s = useDatos()
  const hoy = hoyISO()
  const [tab, setTab] = useState<'recuerdos' | 'gente'>('recuerdos')
  const [filtro, setFiltro] = useState<string>('todos')
  const [fotos, setFotos] = useState<Record<string, string>>(leerFotosRec)
  const [rec, setRec] = useState<any | null>(null) // recuerdo en edición (null = cerrado)
  const [ami, setAmi] = useState<any | null>(null) // amigo en edición
  const [msg, setMsg] = useState<{ a: any; ideas: string[] } | null>(null)
  const [azar, setAzar] = useState<string | null>(null)
  const [abierto, setAbierto] = useState<string | null>(null)
  const [borrar, setBorrar] = useState<string | null>(null)

  const amigos: any[] = s.amigos
  const nombre = (id: string) => amigos.find((a) => a.id === id)
  const recuerdos = useMemo(() => [...s.recuerdos].sort((a: any, b: any) => (b.fecha || '').localeCompare(a.fecha || '')).filter((r: any) => filtro === 'todos' || (r.con || []).includes(filtro)), [s.recuerdos, filtro])
  const cumples = proximosCumples(amigos, hoy)

  const nuevoRec = () => setRec({ titulo: '', texto: '', fecha: hoy, con: filtro !== 'todos' ? [filtro] : [], etiqueta: 'bonito', privado: false, foto: '' })
  const nuevoAmi = () => setAmi({ nombre: '', vinculo: 'Amiga/o', cumple: '', gustos: '', regalos: '', notas: '', cada: 0, foto: '' })

  const guardarRec = () => {
    if (!rec.titulo.trim() && !rec.texto.trim()) return decir('Escribe al menos un título o unas líneas del recuerdo 🙂')
    const { foto, id, ...datos } = rec
    const cuerpo = { ...datos, titulo: rec.titulo.trim() || rec.texto.trim().slice(0, 48) }
    const rid = id || s.agregar('recuerdos', cuerpo)
    if (id) s.editar('recuerdos', id, cuerpo)
    const mapa = { ...fotos }
    if (foto === null) delete mapa[rid]; else if (foto) mapa[rid] = foto
    if (foto !== '' && !guardarFotosRec(mapa)) decir('La foto no cupo en este dispositivo, pero el recuerdo sí quedó guardado 💛')
    else setFotos(mapa)
    setRec(null)
    if (!id) { decir(<>Recuerdo guardado 💞 <b>{cuerpo.titulo}</b></>, true); mascotaDice('Qué lindo recuerdo. Ya tiene su lugar para siempre 💞', 'fiesta') } else decir('Recuerdo actualizado ✏️')
  }
  const quitarRec = (id: string) => {
    if (borrar !== id) { setBorrar(id); setTimeout(() => setBorrar(null), 3000); return }
    s.quitar('recuerdos', id); const m = { ...fotos }; delete m[id]; guardarFotosRec(m); setFotos(m); setBorrar(null); decir('Recuerdo borrado')
  }
  const guardarAmi = () => {
    if (!ami.nombre.trim()) return decir('Ponle al menos un nombre 🙂')
    const { id, ...datos } = ami
    if (id) s.editar('amigos', id, { ...datos, nombre: ami.nombre.trim() })
    else s.agregar('amigos', { ...datos, nombre: ami.nombre.trim(), color: COLORES_AMIGOS[amigos.length % COLORES_AMIGOS.length], ultimo: '' })
    setAmi(null); decir(id ? 'Datos actualizados ✏️' : <>Ya está <b>{ami.nombre.trim()}</b> en tu gente 💞</>, !id)
  }
  const hablamos = (a: any) => { s.editar('amigos', a.id, { ultimo: hoy }); decir(<>Anotado: hablaste con <b>{a.nombre}</b> hoy 💬</>, true); mascotaDice(`Hablar con ${a.nombre.split(' ')[0]} suma a tu día más de lo que parece 🫶`, 'feliz') }
  const quitarAmi = (id: string) => {
    if (borrar !== id) { setBorrar(id); setTimeout(() => setBorrar(null), 3000); return }
    s.quitar('amigos', id); setAmi(null); setBorrar(null); if (filtro === id) setFiltro('todos'); decir('Persona quitada (sus recuerdos se quedan)')
  }
  const revivir = () => {
    if (!s.recuerdos.length) return
    const r = s.recuerdos[Math.floor(Math.random() * s.recuerdos.length)]
    setAzar(r.id); setTab('recuerdos'); setFiltro('todos'); setAbierto(r.id)
    setTimeout(() => document.getElementById('rec-' + r.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120)
    setTimeout(() => setAzar(null), 2600)
  }

  const subirFoto = async (f: File | undefined, destino: 'rec' | 'ami') => {
    if (!f) return
    try {
      const src = await reducirFoto(f, destino === 'ami' ? 200 : 560, destino === 'ami' ? 0.75 : 0.72)
      destino === 'rec' ? setRec((r: any) => ({ ...r, foto: src })) : setAmi((a: any) => ({ ...a, foto: src }))
    } catch { decir('Esa imagen no se pudo leer 🙂') }
  }
  const archivoRec = useRef<HTMLInputElement>(null), archivoAmi = useRef<HTMLInputElement>(null)
  const fotoRecVista = rec ? (rec.foto === null ? '' : rec.foto || (rec.id ? fotos[rec.id] : '') || '') : ''

  return (
    <div className="pagina">
      <header className="cabeza">
        <span className="eyebrow">Tu gente, sus recuerdos y los detalles que importan</span>
        <Titulo3D texto="AMIGOS" />
        <p className="serif" style={{ fontSize: 'clamp(22px, 3vw, 32px)', maxWidth: 720 }}>Un lugar para guardar lo que viviste con quienes quieres, y para acordarte de ellos con cariño: cumpleaños, gustos, ideas de regalo y un mensajito a tiempo.</p>
        <div className="fila">
          <button className="btn" onClick={nuevoRec}>💞 Guardar un recuerdo</button>
          <button className="btn claro s" onClick={nuevoAmi}>＋ Agregar a alguien</button>
          {s.recuerdos.length > 1 && <button className="pill" onClick={revivir}>🎲 Revivir uno al azar</button>}
        </div>
      </header>

      <div className="fila" role="tablist" aria-label="Secciones de Amigos" style={{ marginBottom: 16 }}>
        {([['recuerdos', `💞 Recuerdos (${s.recuerdos.length})`], ['gente', `🫂 Mi gente (${amigos.length})`]] as const).map(([k, t]) => <button key={k} role="tab" aria-selected={tab === k} className="pill" aria-pressed={tab === k} onClick={() => setTab(k)}>{t}</button>)}
      </div>

      {tab === 'recuerdos' && (
        <>
          {amigos.length > 0 && (
            <div className="fila" style={{ marginBottom: 14 }} aria-label="Filtrar por persona">
              <button className="pill" aria-pressed={filtro === 'todos'} onClick={() => setFiltro('todos')}>Todos</button>
              {amigos.map((a) => <button key={a.id} className="pill" aria-pressed={filtro === a.id} onClick={() => setFiltro(a.id)}><span className="punto" style={{ background: a.color }} />{a.nombre.split(' ')[0]}</button>)}
            </div>
          )}
          {!recuerdos.length ? (
            <Sube><Tilt className="color pila" style={{ ['--mundo' as any]: 'var(--rosa)', textAlign: 'center', padding: 34 }}>
              <span style={{ fontSize: 52 }} aria-hidden="true">💞</span>
              <h2 className="h2">{filtro === 'todos' ? 'Aquí van a vivir tus recuerdos' : 'Aún no hay recuerdos con esta persona'}</h2>
              <p style={{ maxWidth: 520, margin: '0 auto' }}>Una risa, una conversación que te quedó, una salida, algo que te dijo. Escríbelo ahora que lo recuerdas: con una frase basta, y puedes agregar una foto.</p>
              <div><button className="btn" onClick={nuevoRec}>Guardar mi primer recuerdo</button></div>
            </Tilt></Sube>
          ) : (
            <div className="recuerdos">
              {recuerdos.map((r: any, i: number) => {
                const con = (r.con || []).map(nombre).filter(Boolean)
                const foto = fotos[r.id]
                const largo = (r.texto || '').length > 150
                const abierta = abierto === r.id
                return (
                  <Sube key={r.id} d={Math.min(i, 6) * 0.04}>
                    <article id={'rec-' + r.id} className={`card recuerdo ${azar === r.id ? 'destello' : ''}`} style={{ ['--borde' as any]: con[0]?.color || 'var(--rosa)' }}>
                      {foto && <button className="recuerdo-foto" onClick={() => setAbierto(abierta ? null : r.id)} aria-label="Ver foto"><img src={foto} alt="" loading="lazy" /></button>}
                      <div className="pila-s">
                        <div className="entre"><span className="pill" style={{ background: 'var(--crema)' }}>{emojiEtiqueta(r.etiqueta)} {ETIQUETAS.find((e) => e[0] === r.etiqueta)?.[2] || 'Recuerdo'}</span><span className="chico suave">{r.fecha ? (r.fecha.length === 10 ? larga(r.fecha) : r.fecha) : ''}</span></div>
                        <h2 className="h3" style={{ fontSize: 22 }}>{r.titulo}</h2>
                        {r.texto && <p className={`chico ${abierta || !largo ? '' : 'recorta'}`} style={{ whiteSpace: 'pre-wrap' }}>{r.texto}</p>}
                        {largo && <button className="chico suave" style={{ textAlign: 'left', textDecoration: 'underline' }} onClick={() => setAbierto(abierta ? null : r.id)}>{abierta ? 'ver menos' : 'leer completo'}</button>}
                        <div className="fila">{con.map((a: any) => <span key={a.id} className="pill" style={{ background: a.color }}>{a.nombre.split(' ')[0]}</span>)}{r.privado && <span className="pill borde chico">🔒 solo para mí</span>}</div>
                        <div className="fila" style={{ marginTop: 4 }}>
                          <button className="btn claro s" onClick={() => setRec({ ...r, foto: '' })}>✏️ Editar</button>
                          <button className="btn linea s" onClick={() => quitarRec(r.id)}>{borrar === r.id ? '¿Seguro? toca otra vez' : '🗑️'}</button>
                        </div>
                      </div>
                    </article>
                  </Sube>
                )
              })}
            </div>
          )}
          <p className="porque" style={{ marginTop: 22 }}>Los recuerdos con la etiqueta 🌧️ Agridulce, o marcados “solo para mí”, no aparecen solos en ninguna otra pantalla: solo los ves tú, aquí, cuando quieras. Todo se guarda únicamente en este dispositivo.</p>
        </>
      )}

      {tab === 'gente' && (
        <>
          {cumples.length > 0 && (
            <Sube><Tilt className="color pila" style={{ ['--mundo' as any]: 'var(--mostaza)', marginBottom: 16 }}>
              <span className="eyebrow">🎂 Próximos cumpleaños</span>
              <div className="fila">{cumples.slice(0, 5).map((c) => <button key={c.amigo.id} className="pill" style={{ background: 'rgba(255,255,255,.85)' }} onClick={() => setAmi({ ...c.amigo })}><b>{c.amigo.nombre.split(' ')[0]}</b> · {bonita(c.fecha).replace(/ \d{4}$/, '')} · {cuentaCumple(c.faltan)}</button>)}</div>
            </Tilt></Sube>
          )}
          {!amigos.length ? (
            <Vacio>Todavía no agregaste a nadie. Con “＋ Agregar a alguien” guardas su nombre, cumpleaños, gustos y qué le podrías regalar.</Vacio>
          ) : (
            <div className="gente">
              {amigos.map((a, i) => {
                const d = diasDesde(a.ultimo, hoy)
                const toca = a.cada > 0 && (d === null || d > a.cada)
                const rs = s.recuerdos.filter((r: any) => (r.con || []).includes(a.id)).length
                const pc = proximosCumples([a], hoy)[0]
                return (
                  <Sube key={a.id} d={Math.min(i, 8) * 0.04}>
                    <Tilt className="pila" style={{ height: '100%' }}>
                      <button className="entre" style={{ textAlign: 'left', gap: 12, justifyContent: 'flex-start' }} onClick={() => setAmi({ ...a })} aria-label={`Abrir datos de ${a.nombre}`}>
                        <Avatar a={a} /><span className="pila-s"><b className="h3">{a.nombre}</b><span className="chico suave">{a.vinculo}{rs ? ` · ${rs} recuerdo${rs > 1 ? 's' : ''}` : ''}</span></span>
                      </button>
                      <div className="chico">💬 Última vez: <b>{haceCuanto(d)}</b>{pc && pc.faltan <= 45 && <> · 🎂 {cuentaCumple(pc.faltan)}</>}</div>
                      {toca && <p className="chico nota-suave">Hace un ratito que no hablan. Un audio de 20 segundos ya cuenta 💌</p>}
                      <div className="fila">
                        <button className="btn mundo s" style={{ ['--mundo' as any]: a.color }} onClick={() => hablamos(a)}>Hablamos hoy ✓</button>
                        <button className="btn claro s" onClick={() => setMsg({ a, ideas: ideasMensaje(a, s.recuerdos, hoy) })}>💌 Ideas de mensaje</button>
                      </div>
                    </Tilt>
                  </Sube>
                )
              })}
            </div>
          )}
          <DeDonde titulo="¿Cómo funciona “Hablamos hoy”?">Es solo un recordatorio amable. Si le pones una frecuencia a alguien (por ejemplo, cada mes), la tarjeta te lo recuerda con calma cuando pase ese tiempo. No resta nada ni se vuelve rojo: las amistades no son una tarea ni una racha.</DeDonde>
        </>
      )}

      {/* ───── Recuerdo: nuevo / editar ───── */}
      <Hoja abierta={!!rec} cerrar={() => setRec(null)} titulo={rec?.id ? 'Editar recuerdo' : 'Guardar un recuerdo'}>
        {rec && (
          <div className="pila">
            <Campo label="¿Qué fue? (un título corto)"><input value={rec.titulo} maxLength={90} placeholder="El día que nos perdimos en el centro…" onChange={(e) => setRec({ ...rec, titulo: e.target.value })} /></Campo>
            <Campo label="Cuéntalo como lo recuerdas (opcional)"><textarea value={rec.texto} placeholder="Lo que pasó, lo que se dijeron, cómo te sentiste…" onChange={(e) => setRec({ ...rec, texto: e.target.value })} /></Campo>
            <div className="pila-s"><span className="chico"><b>¿Con quién?</b></span>
              <div className="fila">
                {amigos.map((a) => <button key={a.id} type="button" className="pill" aria-pressed={(rec.con || []).includes(a.id)} onClick={() => setRec({ ...rec, con: (rec.con || []).includes(a.id) ? rec.con.filter((x: string) => x !== a.id) : [...(rec.con || []), a.id] })}><span className="punto" style={{ background: a.color }} />{a.nombre.split(' ')[0]}</button>)}
              </div>
              <NuevoRapido onCrear={(n) => { const id = s.agregar('amigos', { nombre: n, vinculo: 'Amiga/o', cumple: '', gustos: '', regalos: '', notas: '', cada: 0, foto: '', ultimo: '', color: COLORES_AMIGOS[amigos.length % COLORES_AMIGOS.length] }); setRec((r: any) => ({ ...r, con: [...(r.con || []), id] })); decir(<>Agregaste a <b>{n}</b> a tu gente 💞</>) }} />
            </div>
            <div className="fila" style={{ alignItems: 'end' }}>
              <Campo label="¿Cuándo pasó?"><input type="date" value={rec.fecha?.length === 10 ? rec.fecha : ''} max={hoy} onChange={(e) => setRec({ ...rec, fecha: e.target.value })} /></Campo>
            </div>
            <div className="pila-s"><span className="chico"><b>¿Cómo lo sientes?</b></span>
              <div className="fila">{ETIQUETAS.map(([k, e, t]) => <button key={k} type="button" className="pill" aria-pressed={rec.etiqueta === k} onClick={() => setRec({ ...rec, etiqueta: k })}>{e} {t}</button>)}</div>
            </div>
            <div className="fila" style={{ alignItems: 'center' }}>
              <button type="button" className="btn claro s" onClick={() => archivoRec.current?.click()}>📷 {fotoRecVista ? 'Cambiar foto' : 'Agregar foto'}</button>
              <input ref={archivoRec} type="file" accept="image/*" className="sr" onChange={(e) => { subirFoto(e.target.files?.[0], 'rec'); e.target.value = '' }} />
              {fotoRecVista && <><img src={fotoRecVista} alt="Vista previa" style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 12 }} /><button type="button" className="pill" onClick={() => setRec({ ...rec, foto: null })}>Quitar foto</button></>}
            </div>
            <label className="fila chico" style={{ cursor: 'pointer' }}><input type="checkbox" checked={!!rec.privado} onChange={(e) => setRec({ ...rec, privado: e.target.checked })} /> 🔒 Solo para mí (no lo muestres en otras pantallas)</label>
            <div className="fila"><button className="btn" onClick={guardarRec}>Guardar</button><button className="btn linea" onClick={() => setRec(null)}>Cancelar</button></div>
          </div>
        )}
      </Hoja>

      {/* ───── Persona: nueva / editar ───── */}
      <Hoja abierta={!!ami} cerrar={() => setAmi(null)} titulo={ami?.id ? ami.nombre || 'Persona' : 'Agregar a alguien'}>
        {ami && (
          <div className="pila">
            <div className="fila" style={{ alignItems: 'center' }}>
              <Avatar a={ami} tam={72} />
              <button type="button" className="btn claro s" onClick={() => archivoAmi.current?.click()}>📷 Foto</button>
              {ami.foto && <button type="button" className="pill" onClick={() => setAmi({ ...ami, foto: '' })}>Quitar</button>}
              <input ref={archivoAmi} type="file" accept="image/*" className="sr" onChange={(e) => { subirFoto(e.target.files?.[0], 'ami'); e.target.value = '' }} />
            </div>
            <Campo label="Nombre"><input value={ami.nombre} onChange={(e) => setAmi({ ...ami, nombre: e.target.value })} /></Campo>
            <div className="fila">
              <Campo label="Vínculo"><select value={ami.vinculo} onChange={(e) => setAmi({ ...ami, vinculo: e.target.value })}>{VINCULOS.map((v) => <option key={v}>{v}</option>)}</select></Campo>
              <Campo label="Cumpleaños" ayuda="El año da igual"><input type="date" value={ami.cumple || ''} onChange={(e) => setAmi({ ...ami, cumple: e.target.value })} /></Campo>
              <Campo label="Hablar con calma…"><select value={ami.cada || 0} onChange={(e) => setAmi({ ...ami, cada: Number(e.target.value) })}>{FRECUENCIAS.map(([n, t]) => <option key={n} value={n}>{t}</option>)}</select></Campo>
            </div>
            <Campo label="Lo que le gusta"><textarea value={ami.gustos || ''} style={{ minHeight: 64 }} placeholder="Su comida favorita, su música, lo que la hace feliz…" onChange={(e) => setAmi({ ...ami, gustos: e.target.value })} /></Campo>
            <Campo label="Ideas de regalo 🎁"><textarea value={ami.regalos || ''} style={{ minHeight: 64 }} placeholder="Cosas que mencionó, que le faltan o que le encantarían…" onChange={(e) => setAmi({ ...ami, regalos: e.target.value })} /></Campo>
            <Campo label="Notas para acordarte"><textarea value={ami.notas || ''} style={{ minHeight: 64 }} placeholder="Lo que está viviendo, algo que quieres preguntarle…" onChange={(e) => setAmi({ ...ami, notas: e.target.value })} /></Campo>
            {ami.id && (() => { const rs = s.recuerdos.filter((r: any) => (r.con || []).includes(ami.id)); return rs.length ? <div className="pila-s"><span className="eyebrow">Sus recuerdos contigo</span>{rs.slice(0, 5).map((r: any) => <div key={r.id} className="item chico">{emojiEtiqueta(r.etiqueta)} <b>{r.titulo}</b></div>)}</div> : null })()}
            <div className="fila"><button className="btn" onClick={guardarAmi}>Guardar</button>{ami.id && <button className="btn claro s" onClick={() => { hablamos(ami); setAmi(null) }}>Hablamos hoy ✓</button>}{ami.id && <button className="btn linea s" onClick={() => quitarAmi(ami.id)}>{borrar === ami.id ? '¿Seguro? toca otra vez' : '🗑️ Quitar'}</button>}</div>
          </div>
        )}
      </Hoja>

      {/* ───── Ideas de mensaje ───── */}
      <Hoja abierta={!!msg} cerrar={() => setMsg(null)} titulo={msg ? `Para escribirle a ${msg.a.nombre.split(' ')[0]}` : ''}>
        {msg && (
          <div className="pila">
            <p className="chico suave">Armadas con lo que tú guardaste. Elige una, cámbiala a tu estilo y pégala donde conversen.</p>
            {msg.ideas.map((t) => <div key={t} className="item"><span>{t}</span><div><button className="pill" onClick={async () => decir((await copiar(t)) ? 'Copiado 📋 pégalo en tu chat' : 'No pude copiar, selecciónalo a mano')}>📋 Copiar</button></div></div>)}
            <button className="btn linea s" onClick={() => setMsg({ ...msg, ideas: ideasMensaje(msg.a, s.recuerdos, hoy).sort(() => Math.random() - 0.5) })}>🔀 Otras ideas</button>
          </div>
        )}
      </Hoja>
    </div>
  )
}

function NuevoRapido({ onCrear }: { onCrear: (n: string) => void }) {
  const [n, setN] = useState('')
  const ok = () => { if (n.trim()) { onCrear(n.trim()); setN('') } }
  return (
    <div className="fila" style={{ flexWrap: 'nowrap' }}>
      <input className="mini-input" value={n} placeholder="＋ Alguien nuevo: escribe su nombre" aria-label="Nombre de alguien nuevo" onChange={(e) => setN(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ok() } }} />
      <button type="button" className="btn claro s" onClick={ok} disabled={!n.trim()}>Agregar</button>
    </div>
  )
}
