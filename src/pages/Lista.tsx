import { useMemo, useState } from 'react'
import { mascotaDice } from '../components/Mascota'
import { decir, Sube, Tilt, Titulo3D, Vacio } from '../components/ui'
import { useDatos } from '../store'

const TIPOS: [string, string, string, string][] = [['libro', '📖', 'Libros', 'var(--lila)'], ['pelicula', '🎬', 'Series y pelis', 'var(--celeste)'], ['lugar', '📍', 'Lugares', 'var(--menta)'], ['receta', '🍲', 'Recetas', 'var(--mostaza)'], ['idea', '💡', 'Ideas', 'var(--rosa)']]
const ESTADOS: [string, string][] = [['por', 'Por empezar'], ['en', 'En curso'], ['listo', 'Listo']]

export default function Lista() {
  const s = useDatos()
  const [tipo, setTipo] = useState('libro')
  const [filtro, setFiltro] = useState('todos')
  const [titulo, setTitulo] = useState('')
  const [nota, setNota] = useState('')
  const [recom, setRecom] = useState('')
  const [rueda, setRueda] = useState<string | null>(null)
  const [girando, setGirando] = useState(false)

  const lista: any[] = s.lista
  const visibles = useMemo(() => lista.filter((x) => filtro === 'todos' || x.tipo === filtro), [lista, filtro])
  const porEmpezar = visibles.filter((x) => x.estado === 'por')
  const info = (k: string) => TIPOS.find((t) => t[0] === k)!

  const agregar = () => {
    if (!titulo.trim()) return
    s.agregar('lista', { tipo, titulo: titulo.trim(), nota: nota.trim(), estado: 'por', calif: 0, recom })
    setTitulo(''); setNota(''); setRecom(''); decir(`${info(tipo)[1]} Guardado en tu lista`)
  }
  const avanzar = (x: any) => {
    const i = ESTADOS.findIndex((e) => e[0] === x.estado)
    const sig = ESTADOS[(i + 1) % 3][0]
    s.editar('lista', x.id, { estado: sig })
    if (sig === 'listo') { decir(<>¡Terminaste <b>{x.titulo}</b>! Ponle tus estrellas ⭐</>, true); mascotaDice('Otra cosa de tu lista, tachada. ¡Qué bien! ✨', 'fiesta') }
  }
  const sorprender = () => {
    if (!porEmpezar.length) return decir('No tienes nada “por empezar” en este filtro 🙂')
    setGirando(true); let n = 0
    const id = setInterval(() => { setRueda(porEmpezar[Math.floor(Math.random() * porEmpezar.length)].id); n++; if (n > 12) { clearInterval(id); setGirando(false) } }, 90)
  }
  const elegida = lista.find((x) => x.id === rueda)

  return (
    <div className="pagina">
      <header className="cabeza">
        <span className="eyebrow">Todo lo que quieres descubrir</span>
        <Titulo3D texto="MI LISTA" chico />
        <p className="serif" style={{ fontSize: 'clamp(22px, 3vw, 32px)', maxWidth: 720 }}>Libros que quieres leer, series, lugares donde ir, recetas y ocurrencias. Cuando no sepas qué hacer con tu tiempo libre, la lista decide por ti.</p>
      </header>

      <div className="bento">
        <Sube className="c7"><Tilt className="pila" style={{ height: '100%' }}>
          <span className="eyebrow">＋ Agregar a tu lista</span>
          <div className="fila">{TIPOS.map(([k, e, t]) => <button key={k} className="pill" aria-pressed={tipo === k} onClick={() => setTipo(k)}>{e} {t}</button>)}</div>
          <form className="pila-s" onSubmit={(e) => { e.preventDefault(); agregar() }}>
            <div className="fila" style={{ flexWrap: 'nowrap' }}><input className="mini-input" value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder={tipo === 'libro' ? 'Título del libro' : tipo === 'lugar' ? 'Un lugar al que quieres ir' : tipo === 'receta' ? 'Una receta por probar' : 'Título'} aria-label="Título" /><button className="btn s" type="submit" disabled={!titulo.trim()}>Guardar</button></div>
            <div className="fila" style={{ flexWrap: 'nowrap' }}><input className="mini-input" value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Nota (autor, plataforma, por qué…)" aria-label="Nota" />
              {s.amigos.length > 0 && <select className="mini-select" value={recom} onChange={(e) => setRecom(e.target.value)} aria-label="Quién me lo recomendó"><option value="">¿Quién me lo recomendó?</option>{s.amigos.map((a: any) => <option key={a.id} value={a.id}>{a.nombre.split(' ')[0]}</option>)}</select>}</div>
          </form>
        </Tilt></Sube>

        <Sube className="c5" d={0.05}><Tilt className="color pila" style={{ height: '100%', textAlign: 'center', ['--mundo' as any]: 'var(--lila)' }}>
          <span className="eyebrow">🎲 ¿Qué hago hoy?</span>
          <div className={`sorteo ${girando ? 'gira-s' : ''}`} aria-live="polite">{elegida && rueda ? <><span style={{ fontSize: 40 }}>{info(elegida.tipo)[1]}</span><b className="h2">{elegida.titulo}</b>{elegida.nota && <span className="chico">{elegida.nota}</span>}</> : <span className="chico">Toca el botón y la lista elige por ti</span>}</div>
          <div><button className="btn" onClick={sorprender} disabled={girando}>🎲 Sorpréndeme</button></div>
        </Tilt></Sube>
      </div>

      <div className="fila" style={{ margin: '18px 0 12px' }}>
        <button className="pill" aria-pressed={filtro === 'todos'} onClick={() => setFiltro('todos')}>Todo ({lista.length})</button>
        {TIPOS.map(([k, e, t]) => <button key={k} className="pill" aria-pressed={filtro === k} onClick={() => setFiltro(k)}>{e} {t} ({lista.filter((x) => x.tipo === k).length})</button>)}
      </div>

      {visibles.length ? (
        <div className="lista-grid">
          {visibles.map((x, i) => {
            const [, e, , c] = info(x.tipo)
            const quien = s.amigos.find((a: any) => a.id === x.recom)
            return (
              <Sube key={x.id} d={Math.min(i, 8) * 0.03}>
                <article className={`card item-lista ${x.estado === 'listo' ? 'listo' : ''} ${rueda === x.id ? 'destello' : ''}`} style={{ ['--tipo' as any]: c }}>
                  <div className="entre"><span className="insignia" aria-hidden="true">{e}</span><button className="x" aria-label="Borrar" onClick={() => s.quitar('lista', x.id)}>✕</button></div>
                  <b className="h3" style={{ textDecoration: x.estado === 'listo' ? 'line-through' : undefined }}>{x.titulo}</b>
                  {x.nota && <span className="chico suave">{x.nota}</span>}
                  {quien && <span className="pill chico" style={{ background: quien.color }}>💞 Me lo recomendó {quien.nombre.split(' ')[0]}</span>}
                  <div className="fila"><button className="pill" aria-pressed={x.estado !== 'por'} onClick={() => avanzar(x)} title="Cambiar estado">{ESTADOS.find((s2) => s2[0] === x.estado)![1]} ↻</button>
                    {x.estado === 'listo' && <span className="estrellas" role="radiogroup" aria-label="Tu calificación">{[1, 2, 3, 4, 5].map((n) => <button key={n} role="radio" aria-checked={x.calif === n} aria-label={`${n} estrellas`} onClick={() => s.editar('lista', x.id, { calif: n })}>{n <= (x.calif || 0) ? '⭐' : '☆'}</button>)}</span>}</div>
                </article>
              </Sube>
            )
          })}
        </div>
      ) : <Vacio>Tu lista está vacía. Agrega el primer libro, serie o lugar que quieres descubrir ✨</Vacio>}
    </div>
  )
}
