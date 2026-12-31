import { useMemo, useRef, useState } from 'react'
import { mascotaDice } from '../components/Mascota'
import { Anillo, decir, Hoja, Sube, Titulo3D } from '../components/ui'
import { adivinarCatEsencia, CATS_ESENCIA, emojiEsencia, normaliza, parsearLista, PREGUNTAS_ESENCIA } from '../lib/gente'
import { sumarPaquete } from '../lib/sumar'
import { useDatos } from '../store'

const uid = () => Math.random().toString(36).slice(2, 9)
const barajar = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5)

export default function Esencia() {
  const s = useDatos()
  const [txt, setTxt] = useState('')
  const [cat, setCat] = useState<string | null>(null)
  const [sensible, setSensible] = useState(false)
  const [pregunta, setPregunta] = useState('')
  const [sug, setSug] = useState(() => barajar(PREGUNTAS_ESENCIA).slice(0, 3))
  const [vista, setVista] = useState<'categorias' | 'lista'>('categorias')
  const [filtro, setFiltro] = useState('todas')
  const [q, setQ] = useState('')
  const [edit, setEdit] = useState<any>(null)
  const [borrar, setBorrar] = useState(false)
  const [importar, setImportar] = useState(false)
  const [pegado, setPegado] = useState('')
  const [azar, setAzar] = useState<any>(null)
  const input = useRef<HTMLInputElement>(null)

  const todas: any[] = useMemo(() => [...s.esencia].sort((a, b) => (a.n || 0) - (b.n || 0)), [s.esencia])
  const siguiente = (todas[todas.length - 1]?.n || todas.length) + 1
  const visibles = todas.filter((x) => (filtro === 'todas' || x.cat === filtro) && (!q.trim() || x.texto.toLowerCase().includes(q.trim().toLowerCase())))
  const meta = Math.max(50, Math.ceil((todas.length + 1) / 10) * 10)

  const guardar = () => {
    const t = txt.trim(); if (!t) return decir('Escribe una cosa sobre ti, la que sea 🙂')
    if (todas.some((x) => normaliza(x.texto) === normaliza(t))) return decir('Esa ya la tienes guardada 💫')
    const k = cat || adivinarCatEsencia(t)
    s.agregar('esencia', { texto: t, cat: k, sensible, n: siguiente, fecha: new Date().toISOString().slice(0, 10), pregunta: pregunta || '' })
    setTxt(''); setCat(null); setSensible(false); setPregunta('')
    const n = todas.length + 1
    decir(n === 50 ? <>¡Llegaste a <b>50</b> cosas sobre ti! 🌟</> : <>Guardado {emojiEsencia(k)} Ya son <b>{n}</b></>, n === 50)
    if (n === 50) mascotaDice('Cincuenta cosas sobre ti. Y la lista no se cierra: sigue creciendo contigo 💫', 'fiesta')
  }
  const alAzar = () => { const l = todas.filter((x) => !x.sensible); if (!l.length) return decir('Aún no hay cosas para mostrar'); setAzar(l[Math.floor(Math.random() * l.length)]) }

  // Importar: pegado desde Notion o archivo
  const candidatas = useMemo(() => {
    const ya = new Set(todas.map((x) => normaliza(x.texto)))
    const vistas = new Set<string>(); const nuevas: string[] = []; let repetidas = 0
    for (const l of parsearLista(pegado)) { const k = normaliza(l); if (ya.has(k) || vistas.has(k)) { repetidas++; continue } vistas.add(k); nuevas.push(l) }
    return { nuevas, repetidas }
  }, [pegado, todas])
  const sumarImport = (frases: { texto: string; cat?: string; sensible?: boolean }[]) => {
    const ya = new Set(todas.map((x) => normaliza(x.texto))); let n = siguiente; const nuevas: any[] = []
    for (const f of frases) { const k = normaliza(f.texto); if (!f.texto || ya.has(k)) continue; ya.add(k); nuevas.push({ id: uid(), texto: f.texto.trim(), cat: f.cat || adivinarCatEsencia(f.texto), sensible: !!f.sensible, n: n++, fecha: '', pregunta: '' }) }
    if (!nuevas.length) return decir('No había nada nuevo que sumar 🙂')
    s.poner('esencia', [...s.esencia, ...nuevas]); setImportar(false); setPegado(''); decir(<>Sumé <b>{nuevas.length}</b> cosas a tu esencia 💫</>, true)
  }
  const leerArchivo = async (f?: File) => {
    if (!f) return
    try {
      const r = sumarPaquete(s, JSON.parse(await f.text()))
      if (!r.esencia && !r.proyectos && !r.momentos) return decir('No había nada nuevo que sumar 🙂')
      setImportar(false); decir(<>Sumé <b>{r.esencia}</b> cosas a tu esencia{r.proyectos ? <> y <b>{r.proyectos}</b> a Proyectos</> : null} 💫</>, true)
    } catch { decir('Ese archivo no parece ser de Luzmila 🙈 Prueba pegando el texto') }
  }
  const guardarEdicion = () => { if (!edit.texto.trim()) return; s.editar('esencia', edit.id, { texto: edit.texto.trim(), cat: edit.cat, sensible: edit.sensible }); setEdit(null); decir('Cambios guardados ✓') }

  const Cartas = ({ lista }: { lista: any[] }) => (
    <div className="esencias">{lista.map((x, i) => (
      <article key={x.id} className={`esencia ${x.sensible ? 'sensible' : ''}`} style={{ ['--giro' as any]: `${[-0.8, 0.6, -0.4, 0.9][i % 4]}deg` }}>
        <span className="num mono">{x.n}</span>
        <p><span aria-hidden="true">{emojiEsencia(x.cat)}</span> {x.texto}</p>
        {x.pregunta && <span className="chico suave">Respuesta a: {x.pregunta}</span>}
        <div className="entre"><span className="chico suave">{x.sensible ? '🔒 sensible · no sale sola' : CATS_ESENCIA.find((c) => c[0] === x.cat)?.[2]}</span>
          <button className="x" aria-label="Editar" onClick={() => { setBorrar(false); setEdit({ id: x.id, texto: x.texto, cat: x.cat, sensible: !!x.sensible }) }}>✏️</button></div>
      </article>))}</div>
  )

  return (
    <div className="pagina">
      <header className="cabeza">
        <span className="eyebrow">Quién eres, contado por ti</span>
        <Titulo3D texto="ESENCIA" />
        <p className="serif" style={{ fontSize: 'clamp(22px, 3vw, 32px)', maxWidth: 720 }}>Tus 50 cosas sobre ti, y todas las que se te vayan ocurriendo. Esta lista no se cierra: crece contigo.</p>
        <div className="fila"><button className="btn" onClick={() => input.current?.focus()}>＋ Sumar una</button><button className="btn claro s" onClick={alAzar}>🎴 Una al azar</button><button className="btn claro s" onClick={() => setImportar(true)}>📥 Importar de Notion</button></div>
      </header>

      <Sube>
        <div className="bento">
          <div className="card color pila c4" style={{ ['--mundo' as any]: 'var(--rosa)', alignItems: 'center', justifyItems: 'center', textAlign: 'center' }}>
            <Anillo valor={Math.min(1, todas.length / meta)} tam={150} grosor={14}><div className="pila-s" style={{ justifyItems: 'center' }}><b className="display" style={{ fontSize: 40 }}>{todas.length}</b><span className="chico">de {meta}</span></div></Anillo>
            <span className="chico">{todas.length >= 50 ? '¡Pasaste las 50! Sigue sumando 💫' : `Te faltan ${50 - todas.length} para las 50`}</span>
          </div>
          <form className="card pila c8" onSubmit={(e) => { e.preventDefault(); guardar() }}>
            <label className="campo"><span className="eyebrow">{pregunta ? `💭 ${pregunta}` : `Cosa n.º ${siguiente}`}</span>
              <input ref={input} className="captura-input" value={txt} maxLength={400} placeholder={pregunta ? 'Cuéntalo con tus palabras…' : 'Algo sobre ti: un gusto, un miedo, un sueño, una manía…'} onChange={(e) => setTxt(e.target.value)} /></label>
            <div className="fila">{CATS_ESENCIA.map(([k, e, t]) => <button type="button" key={k} className="pill" aria-pressed={(cat || (txt.trim() ? adivinarCatEsencia(txt) : '')) === k} onClick={() => setCat(cat === k ? null : k)}>{e} {t}</button>)}</div>
            <div className="fila"><label className="pill" style={{ cursor: 'pointer' }} title="Las cosas sensibles solo las ves tú aquí; nunca salen solas en Hoy"><input type="checkbox" checked={sensible} onChange={(e) => setSensible(e.target.checked)} style={{ marginRight: 6 }} />🔒 Es sensible</label><button className="btn" type="submit">Guardar 💫</button></div>
            <div className="pila-s"><span className="chico suave">¿No sabes qué escribir? Prueba con una pregunta:</span>
              <div className="fila">{sug.map((p) => <button type="button" key={p} className="pill" aria-pressed={pregunta === p} onClick={() => { setPregunta(pregunta === p ? '' : p); input.current?.focus() }}>{p}</button>)}<button type="button" className="pill borde" onClick={() => setSug(barajar(PREGUNTAS_ESENCIA).slice(0, 3))}>🔀 Otras</button></div></div>
          </form>
        </div>
      </Sube>

      {todas.length > 0 && (
        <div className="fila salas" style={{ margin: '18px 0 12px' }}>
          {([['categorias', '🗂️ Por temas'], ['lista', '🔢 Numerada']] as const).map(([k, t]) => <button key={k} className="pill" aria-pressed={vista === k} onClick={() => setVista(k)}>{t}</button>)}
          <button className="pill" aria-pressed={filtro === 'todas'} onClick={() => setFiltro('todas')}>Todas · {todas.length}</button>
          {CATS_ESENCIA.filter((c) => todas.some((x) => x.cat === c[0])).map(([k, e, t]) => <button key={k} className="pill" aria-pressed={filtro === k} onClick={() => setFiltro(k)}>{e} {t} · {todas.filter((x) => x.cat === k).length}</button>)}
          <input className="mini-input" style={{ width: 150 }} type="search" aria-label="Buscar" placeholder="🔎 Buscar" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      )}

      {!todas.length ? (
        <div className="card pila" style={{ textAlign: 'center', justifyItems: 'center', padding: 30, marginTop: 16 }}>
          <span style={{ fontSize: 52 }} aria-hidden="true">💫</span><h2 className="h2">Tu esencia está por escribirse</h2>
          <p style={{ maxWidth: 540 }}>Si ya tienes tu lista de “50 cosas sobre mí” en Notion, impórtala y sigue desde ahí.</p>
          <button className="btn" onClick={() => setImportar(true)}>📥 Importar de Notion</button></div>
      ) : !visibles.length ? <p className="chico">Nada con ese filtro. <button className="pill" onClick={() => { setFiltro('todas'); setQ('') }}>Ver todas</button></p>
        : vista === 'lista' ? <ol className="esencia-lista">{visibles.map((x) => <li key={x.id} value={x.n}><span>{emojiEsencia(x.cat)} {x.texto}{x.sensible ? ' 🔒' : ''}</span><button className="x" aria-label="Editar" onClick={() => { setBorrar(false); setEdit({ id: x.id, texto: x.texto, cat: x.cat, sensible: !!x.sensible }) }}>✏️</button></li>)}</ol>
        : filtro === 'todas' && !q.trim() ? CATS_ESENCIA.filter((c) => visibles.some((x) => x.cat === c[0])).map(([k, e, t]) => <section key={k} style={{ marginTop: 18 }} aria-label={t}><h2 className="h3" style={{ marginBottom: 10 }}>{e} {t}</h2><Cartas lista={visibles.filter((x) => x.cat === k)} /></section>)
        : <Cartas lista={visibles} />}

      <p className="porque" style={{ marginTop: 22 }}>Solo tú ves esto, y vive en este dispositivo y en tu respaldo. Las cosas marcadas 🔒 nunca aparecen solas en Hoy ni en “una al azar”. Atoq usa lo que escribes aquí para acompañarte con más cariño.</p>

      <Hoja abierta={importar} cerrar={() => setImportar(false)} titulo="Importar tu lista">
        <div className="pila">
          <p className="chico">Abre tu página de Notion, copia la lista y pégala aquí (con números, viñetas o una por línea). Solo se suman las que aún no tienes.</p>
          <label className="campo"><span>Pega tu lista</span><textarea rows={7} value={pegado} placeholder={'1. Mi nombre es…\n2. Me encantan las películas…'} onChange={(e) => setPegado(e.target.value)} /></label>
          {pegado.trim() && <span className="chico"><b>{candidatas.nuevas.length}</b> nuevas{candidatas.repetidas ? ` · ${candidatas.repetidas} ya estaban` : ''}</span>}
          <div className="fila"><button className="btn" disabled={!candidatas.nuevas.length} onClick={() => sumarImport(candidatas.nuevas.map((texto) => ({ texto })))}>Sumar {candidatas.nuevas.length || ''}</button>
            <label className="btn claro s" style={{ cursor: 'pointer' }}>📄 O cargar un archivo<input type="file" accept="application/json,.json" className="sr" onChange={(e) => { leerArchivo(e.target.files?.[0]); e.target.value = '' }} /></label></div>
        </div>
      </Hoja>

      <Hoja abierta={!!edit} cerrar={() => setEdit(null)} titulo="Editar">
        {edit && <form className="pila" onSubmit={(e) => { e.preventDefault(); guardarEdicion() }}>
          <label className="campo"><span>Cosa sobre ti</span><textarea rows={3} autoFocus value={edit.texto} maxLength={400} onChange={(e) => setEdit({ ...edit, texto: e.target.value })} /></label>
          <div className="fila">{CATS_ESENCIA.map(([k, e, t]) => <button type="button" key={k} className="pill" aria-pressed={edit.cat === k} onClick={() => setEdit({ ...edit, cat: k })}>{e} {t}</button>)}</div>
          <label className="pill" style={{ cursor: 'pointer', justifySelf: 'start' }}><input type="checkbox" checked={edit.sensible} onChange={(e) => setEdit({ ...edit, sensible: e.target.checked })} style={{ marginRight: 6 }} />🔒 Es sensible</label>
          <div className="fila"><button className="btn" type="submit">Guardar</button>
            <button type="button" className="btn linea s" onClick={() => { if (!borrar) { setBorrar(true); setTimeout(() => setBorrar(false), 3000); return } s.quitar('esencia', edit.id); setEdit(null); decir('Borrada') }}>{borrar ? '¿Seguro? toca otra vez' : '🗑️ Borrar'}</button></div>
        </form>}
      </Hoja>

      <Hoja abierta={!!azar} cerrar={() => setAzar(null)} titulo="Una cosa sobre ti">
        {azar && <div className="pila" style={{ textAlign: 'center', justifyItems: 'center' }}>
          <span style={{ fontSize: 54 }} aria-hidden="true">{emojiEsencia(azar.cat)}</span>
          <p className="serif" style={{ fontSize: 'clamp(22px, 4vw, 30px)' }}>“{azar.texto}”</p>
          <span className="chico suave">Cosa n.º {azar.n}</span>
          <div className="fila"><button className="btn" onClick={alAzar}>🎴 Otra</button><button className="btn claro s" onClick={() => setAzar(null)}>Cerrar</button></div>
        </div>}
      </Hoja>
    </div>
  )
}
