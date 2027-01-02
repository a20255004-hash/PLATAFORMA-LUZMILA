import { AnimatePresence, motion } from 'motion/react'
import { Component, lazy, ReactNode, Suspense, useEffect, useRef, useState } from 'react'
import { Arcade } from './components/Juegos'
import Decor from './components/Decor'
import Escena from './components/Escenas'
import { MuseoBienvenida } from './components/MuseoUI'
import QuizModal from './components/QuizModal'
import Mascota from './components/Mascota'
import Buscador from './components/Buscador'
import Lateral from './components/Lateral'
import { letraDe } from './data/letras'
import { Avisos, sinMovimiento } from './components/ui'
import { MUNDOS, MundoId, ORDEN } from './data/estructura'
import { useDatos } from './store'
import Hoy from './pages/Hoy'

const PAGINAS: Record<MundoId, any> = {
  hoy: Hoy,
  agenda: lazy(() => import('./pages/Agenda')),
  coach: lazy(() => import('./pages/Coach')),
  habla: lazy(() => import('./pages/Habla')),
  camino: lazy(() => import('./pages/Camino')),
  pausa: lazy(() => import('./pages/Pausa')),
  tablero: lazy(() => import('./pages/Tablero')),
  puente: lazy(() => import('./pages/Puente')),
  retos: lazy(() => import('./pages/Retos')),
  mapa: lazy(() => import('./pages/Mapa')),
  culta: lazy(() => import('./pages/Culta')),
  zorro: lazy(() => import('./pages/Zorro')),
  voz: lazy(() => import('./pages/Voz')),
  calendario: lazy(() => import('./pages/Calendario')),
  bitacora: lazy(() => import('./pages/Bitacora')),
  expediente: lazy(() => import('./pages/Expediente')),
  patrones: lazy(() => import('./pages/Patrones')),
  logros: lazy(() => import('./pages/Logros')),
  amigos: lazy(() => import('./pages/Amigos')),
  museo: lazy(() => import('./pages/Museo')),
  pendientes: lazy(() => import('./pages/Pendientes')),
  plata: lazy(() => import('./pages/Plata')),
  lista: lazy(() => import('./pages/Lista')),
  proyectos: lazy(() => import('./pages/Proyectos')),
  momentos: lazy(() => import('./pages/Momentos')),
  eventos: lazy(() => import('./pages/Eventos')),
  anio: lazy(() => import('./pages/Anio')),
  esencia: lazy(() => import('./pages/Esencia')),
  ajustes: lazy(() => import('./pages/Ajustes')),
}
const leerRuta = (): MundoId => { const h = location.hash.replace('#/', '').replace('#', '') as MundoId; return ORDEN.includes(h) ? h : 'hoy' }

class Red extends Component<{ children: ReactNode }, { e: any }> {
  state = { e: null as any }
  static getDerivedStateFromError(e: any) { return { e } }
  render() {
    if (this.state.e) return <div className="pagina"><div className="card pila"><h2 className="h2">Ups, algo se cruzó 🌀</h2><p className="suave">Tus datos están a salvo en este dispositivo. Recarga la página; si sigue, exporta tu respaldo desde Datos.</p><button className="btn" onClick={() => location.reload()}>Recargar</button></div></div>
    return this.props.children
  }
}

export let irA: (m: MundoId, e?: { clientX: number; clientY: number }) => void = () => {}

export default function App() {
  const [ruta, setRuta] = useState<MundoId>(leerRuta())
  const [telon, setTelon] = useState<{ m: MundoId; x: number; y: number; k: number } | null>(null)
  const mods = useDatos((s) => s.modulos)
  const origen = useRef({ x: 0, y: 0 })
  const letraT = useDatos((s) => (s.ajustes as any).letraTitulos)
  const letraN = useDatos((s) => (s.ajustes as any).letraNombre)

  useEffect(() => { document.documentElement.style.setProperty('--display', letraDe(letraT || 'condensada').css) }, [letraT])
  useEffect(() => { document.documentElement.style.setProperty('--nombre-font', letraDe(letraN).css) }, [letraN])
  // Brillo que sigue al cursor sobre las tarjetas
  useEffect(() => {
    const m = (e: PointerEvent) => {
      const c = (e.target as HTMLElement)?.closest?.('.card') as HTMLElement | null
      if (!c) return
      const r = c.getBoundingClientRect()
      c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px')
    }
    window.addEventListener('pointermove', m, { passive: true }); return () => window.removeEventListener('pointermove', m)
  }, [])

  useEffect(() => { const h = () => setRuta(leerRuta()); window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h) }, [])
  useEffect(() => { document.documentElement.style.setProperty('--mundo', MUNDOS[ruta].color); window.scrollTo({ top: 0 }) }, [ruta])
  useEffect(() => { const p = (e: PointerEvent) => { origen.current = { x: e.clientX, y: e.clientY } }; window.addEventListener('pointerdown', p, true); return () => window.removeEventListener('pointerdown', p, true) }, [])

  irA = (m) => {
    if (m === ruta) return
    if (sinMovimiento()) { location.hash = '/' + m; return }
    const { x, y } = origen.current
    setTelon({ m, x: x || innerWidth / 2, y: y || innerHeight / 2, k: Date.now() })
    setTimeout(() => { location.hash = '/' + m }, 430)
    setTimeout(() => setTelon(null), 520)
  }

  const Pag = PAGINAS[ruta]

  return (
    <Red>
      <a href="#contenido" className="sr">Saltar al contenido</a>
      <Decor />
      <Avisos />
      <Arcade />
      <QuizModal />
      <Mascota />
      <MuseoBienvenida ruta={ruta} />
      <Lateral ruta={ruta} />
      <Buscador />

      <main id="contenido" className="contenido">
        <AnimatePresence mode="wait">
          <motion.div key={ruta} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
            {ruta !== 'hoy' && <Escena ruta={ruta} />}
            <Suspense fallback={<div className="pagina"><p className="serif" style={{ fontSize: 28 }}>Un segundito…</p></div>}><Pag /></Suspense>
          </motion.div>
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {telon && (
          <motion.div key={telon.k} className="telon" style={{ background: MUNDOS[telon.m].color }} aria-hidden="true"
            initial={{ clipPath: `circle(0px at ${telon.x}px ${telon.y}px)` }} animate={{ clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${telon.x}px ${telon.y}px)` }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: [0.65, 0, 0.35, 1] }} />
        )}
      </AnimatePresence>
    </Red>
  )
}
