import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { irA } from '../App'
import { MUNDOS, MundoId } from '../data/estructura'
import { sinTildes } from '../lib/diario'
import { bonita } from '../lib/fechas'
import { useDatos } from '../store'

/** Abre el buscador desde cualquier parte (botón del menú, atajo, etc.). */
export const abrirBuscador = () => window.dispatchEvent(new Event('luzmila-buscar'))
/** Lo que se buscó se pasa a la página destino (hoy: Momentitos la lee al abrirse). */
export const CLAVE_Q = 'luzmila-q'

type R = { id: string; grupo: string; emoji: string; titulo: string; sub?: string; ir: MundoId; q?: string }
const corto = (t: string, n: number) => (t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t)

export default function Buscador() {
  const [abierto, setAbierto] = useState(false)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const entrada = useRef<HTMLInputElement>(null)
  const previo = useRef<HTMLElement | null>(null)
  const s = useDatos()

  useEffect(() => {
    const abrir = () => { previo.current = document.activeElement as HTMLElement; setQ(''); setSel(0); setAbierto(true) }
    const tecla = (e: KeyboardEvent) => {
      const escribiendo = /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement)?.tagName || '') || (e.target as HTMLElement)?.isContentEditable
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); abrir() }
      else if (e.key === '/' && !escribiendo && !e.ctrlKey && !e.metaKey) { e.preventDefault(); abrir() }
    }
    window.addEventListener('luzmila-buscar', abrir); window.addEventListener('keydown', tecla)
    return () => { window.removeEventListener('luzmila-buscar', abrir); window.removeEventListener('keydown', tecla) }
  }, [])
  useEffect(() => { if (abierto) setTimeout(() => entrada.current?.focus(), 30) }, [abierto])

  const cerrar = () => { setAbierto(false); setTimeout(() => previo.current?.focus?.(), 0) }

  const resultados = useMemo<R[]>(() => {
    if (!abierto) return []
    const nq = sinTildes(q.trim())
    const ok = (...t: (string | undefined)[]) => !nq || sinTildes(t.filter(Boolean).join(' ')).includes(nq)
    const fuera: R[] = []
    const tope = (arr: R[], n: number) => arr.slice(0, n)
    const secciones = (Object.values(MUNDOS) as any[]).filter((m) => ok(m.nombre, m.frase)).map((m): R => ({ id: 'p-' + m.id, grupo: 'Ir a', emoji: m.emoji, titulo: m.nombre, sub: m.frase, ir: m.id }))
    fuera.push(...tope(secciones, nq ? 5 : 6))
    if (!nq) return fuera
    const moms = [...(s.momentos || [])].sort((a: any, b: any) => (b.fecha || '').localeCompare(a.fecha || ''))
      .filter((m: any) => ok(m.texto, m.analisis, m.entonces))
      .map((m: any): R => ({ id: 'm-' + m.id, grupo: 'Momentitos', emoji: m.privado ? '🔒' : '🍦', titulo: corto(m.texto, 110), sub: `${bonita(m.fecha)}${m.analisis ? ' · 🔎 ' + corto(m.analisis, 70) : ''}`, ir: 'momentos', q: q.trim() }))
    fuera.push(...tope(moms, 8))
    fuera.push(...tope((s.pendientes || []).filter((x: any) => ok(x.texto)).map((x: any): R => ({ id: 'pe-' + x.id, grupo: 'Pendientes', emoji: x.hecho ? '✔️' : '✅', titulo: corto(x.texto, 100), ir: 'pendientes' })), 4))
    fuera.push(...tope((s.proyectos || []).filter((x: any) => ok(x.titulo, x.porque)).map((x: any): R => ({ id: 'pr-' + x.id, grupo: 'Proyectos', emoji: '🧩', titulo: corto(x.titulo, 100), sub: x.porque ? corto(x.porque, 70) : undefined, ir: 'proyectos' })), 4))
    fuera.push(...tope((s.eventos || []).filter((x: any) => ok(x.titulo, x.lugar)).map((x: any): R => ({ id: 'ev-' + x.id, grupo: 'Planes', emoji: '🏖️', titulo: corto(x.titulo, 100), sub: [bonita(x.fecha), x.lugar].filter(Boolean).join(' · '), ir: 'eventos' })), 3))
    fuera.push(...tope((s.amigos || []).filter((x: any) => ok(x.nombre, x.vinculo)).map((x: any): R => ({ id: 'am-' + x.id, grupo: 'Amigos', emoji: '💞', titulo: x.nombre, sub: x.vinculo, ir: 'amigos' })), 4))
    fuera.push(...tope((s.lista || []).filter((x: any) => ok(x.titulo)).map((x: any): R => ({ id: 'li-' + x.id, grupo: 'Mi lista', emoji: '📚', titulo: corto(x.titulo, 100), ir: 'lista' })), 3))
    fuera.push(...tope((s.esencia || []).filter((x: any) => !x.sensible && ok(x.texto)).map((x: any): R => ({ id: 'es-' + x.id, grupo: 'Esencia', emoji: '💫', titulo: corto(x.texto, 110), ir: 'esencia' })), 3))
    return fuera
  }, [abierto, q, s.momentos, s.pendientes, s.proyectos, s.eventos, s.amigos, s.lista, s.esencia])

  useEffect(() => { setSel(0) }, [q])
  useEffect(() => { document.getElementById('bus-op-' + sel)?.scrollIntoView({ block: 'nearest' }) }, [sel])

  const ir = (r: R) => {
    if (r.q) sessionStorage.setItem(CLAVE_Q, r.q)
    setAbierto(false); irA(r.ir)
    // Si ya estoy en esa página, avisa para que lea la búsqueda sin recargar.
    if (r.q) setTimeout(() => window.dispatchEvent(new Event('luzmila-q')), 60)
  }
  const teclas = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((i) => Math.min(i + 1, resultados.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((i) => Math.max(i - 1, 0)) }
    else if (e.key === 'Enter' && resultados[sel]) { e.preventDefault(); ir(resultados[sel]) }
    else if (e.key === 'Escape') { e.preventDefault(); cerrar() }
    else if (e.key === 'Tab') { e.preventDefault() }   // el foco se queda en el buscador mientras está abierto
  }

  let grupoPrevio = ''
  return (
    <AnimatePresence>
      {abierto && (
        <motion.div className="buscador-velo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} onMouseDown={(e) => { if (e.target === e.currentTarget) cerrar() }}>
          <motion.div className="buscador" role="dialog" aria-modal="true" aria-label="Buscar en toda la plataforma" initial={{ y: -14, scale: 0.98, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: -10, opacity: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 32 }}>
            <div className="buscador-campo">
              <span aria-hidden="true">🔎</span>
              <input ref={entrada} role="combobox" aria-expanded="true" aria-controls="bus-lista" aria-activedescendant={resultados[sel] ? 'bus-op-' + sel : undefined} aria-label="Buscar" placeholder="Busca un recuerdo, un pendiente, una persona, una sección…" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={teclas} autoComplete="off" spellCheck={false} />
              <button className="pill" onClick={cerrar} aria-label="Cerrar buscador">Esc</button>
            </div>
            <ul id="bus-lista" role="listbox" aria-label="Resultados" className="buscador-lista">
              {resultados.map((r, i) => {
                const cab = r.grupo !== grupoPrevio; grupoPrevio = r.grupo
                return (
                  <li key={r.id} role="presentation">
                    {cab && <span className="buscador-grupo" aria-hidden="true">{r.grupo}</span>}
                    <div id={'bus-op-' + i} role="option" aria-selected={i === sel} className="buscador-op" onMouseEnter={() => setSel(i)} onClick={() => ir(r)}>
                      <span className="buscador-emoji" aria-hidden="true">{r.emoji}</span>
                      <span className="buscador-txt"><b>{r.titulo}</b>{r.sub && <span className="chico suave">{r.sub}</span>}</span>
                      <span className="chico suave buscador-ir" aria-hidden="true">{r.grupo === 'Ir a' ? '↵' : '→ ' + MUNDOS[r.ir].nombre}</span>
                    </div>
                  </li>
                )
              })}
              {q.trim() && !resultados.length && <li className="chico suave" style={{ padding: '18px 16px' }}>No encontré “{q.trim()}”. Prueba con otra palabra: busco también dentro de “Lo que muestra”.</li>}
            </ul>
            <p className="buscador-pie chico suave" aria-hidden="true"><kbd>↑</kbd> <kbd>↓</kbd> moverte · <kbd>↵</kbd> abrir · <kbd>Esc</kbd> cerrar · atajo: <kbd>Ctrl</kbd>+<kbd>K</kbd> o <kbd>/</kbd></p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
