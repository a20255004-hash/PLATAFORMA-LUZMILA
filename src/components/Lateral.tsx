import { motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { irA } from '../App'
import { MUNDOS, MundoId } from '../data/estructura'
import { fotosGuardadas, nivelDe, puntosDia, racha, useDatos, xpLuzmila } from '../store'
import { hoyISO } from '../lib/fechas'
import { abrirBuscador } from './Buscador'
import { mascotaDice } from './Mascota'
import { Anillo } from './ui'

const GRUPOS: { t: string; e: string; m: MundoId[] }[] = [
  { t: 'Tu día', e: '☀️', m: ['hoy', 'agenda', 'pausa', 'camino'] },
  { t: 'Tu vida', e: '💞', m: ['momentos', 'amigos', 'museo', 'eventos', 'proyectos', 'pendientes', 'plata', 'lista'] },
  { t: 'Practicar', e: '💪', m: ['coach', 'habla', 'culta', 'zorro', 'voz', 'retos', 'puente'] },
  { t: 'Crecer', e: '🌱', m: ['anio', 'mapa', 'logros', 'tablero', 'expediente', 'patrones', 'bitacora', 'calendario'] },
  { t: 'Tú', e: '🔑', m: ['esencia', 'ajustes'] },
]

/** Menú lateral siempre visible: en el computador con nombres; en el celular, una barra de íconos que se abre con un toque. */
export default function Lateral({ ruta }: { ruta: MundoId }) {
  const s = useDatos()
  const [abierto, setAbierto] = useState(false)
  const hoy = hoyISO(), c = s.checkins[hoy] || {}
  const xp = xpLuzmila(s), niv = nivelDe(xp.total)
  const foto = useMemo(() => fotosGuardadas()[0], [s.cargado])
  const mods = s.modulos as any
  const oculto = (m: MundoId) => (m === 'culta' || m === 'zorro' || m === 'voz') && mods[m] === false

  useEffect(() => { setAbierto(false) }, [ruta])
  useEffect(() => { if (!abierto) return; const k = (e: KeyboardEvent) => e.key === 'Escape' && setAbierto(false); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [abierto])

  const marcar = (k: 'manana' | 'comida' | 'noche', txt: string) => {
    const era = !!c[k]
    const { retomo } = s.checkin(hoy, { [k]: !era })
    if (!era) mascotaDice(retomo ? '¡Volviste! Y volver vale +3 🛟' : puntosDia({ ...c, [k]: true }) === 3 ? '¡Tres de tres hoy! 🌟' : txt, retomo || puntosDia({ ...c, [k]: true }) === 3 ? 'fiesta' : 'feliz')
  }

  return (
    <>
      {abierto && <button className="lateral-velo" aria-label="Cerrar menú" onClick={() => setAbierto(false)} />}
      <nav className={`lateral ${abierto ? 'abierto' : ''}`} aria-label="Secciones">
        <button className="lat-toggle" aria-label={abierto ? 'Cerrar menú' : 'Abrir menú con nombres'} aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>{abierto ? '‹' : '›'}</button>

        <button className="lat-perfil" onClick={() => irA('hoy')} aria-label="Ir a Hoy">
          <Anillo valor={niv.progreso} tam={58} grosor={5} color="var(--titulo)">{foto ? <img src={foto} alt="" className="lat-foto" /> : <span aria-hidden="true">🦊</span>}</Anillo>
          <span className="lat-texto"><b>{s.perfil.nombre}</b><span className="chico suave">{niv.actual.emoji} {niv.actual.nombre}</span><span className="chico suave">{xp.total} XP · racha {racha(s)}</span></span>
        </button>

        <div className="lat-hoy lat-texto" role="group" aria-label="Tu día en tres toques">
          {([['manana', '🌅', 'Mañana', '¡Modo Poderosa activado! 🌅'], ['comida', '🍽️', 'Comida', 'Comida ancla, hecha 🍽️'], ['noche', '✈️', 'Noche', 'Celular afuera, descanso adentro ✈️']] as const).map(([k, e, t, m]) => (
            <button key={k} aria-pressed={!!c[k]} onClick={() => marcar(k, m)} title={`${t}: ${c[k] ? 'hecho' : 'marcar'}`}><span aria-hidden="true">{e}</span><span>{t}</span></button>
          ))}
        </div>

        <button className="lat-buscar" onClick={abrirBuscador} aria-label="Buscar en toda la plataforma (Ctrl+K)" title="Buscar (Ctrl+K o /)"><span aria-hidden="true">🔎</span><span className="lat-texto">Buscar…<kbd>Ctrl K</kbd></span></button>

        <div className="lat-lista">
          {GRUPOS.map((g) => (
            <div key={g.t} className="lat-grupo">
              <span className="lat-titulo lat-texto">{g.e} {g.t}</span>
              {g.m.filter((m) => !oculto(m)).map((m, i) => (
                <motion.button key={m} className="lat-item" aria-current={ruta === m ? 'page' : undefined} style={{ ['--mundo' as any]: MUNDOS[m].color }} onClick={() => irA(m)} title={MUNDOS[m].nombre} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03, duration: 0.35 }}>
                  <span className="lat-emoji" aria-hidden="true">{MUNDOS[m].emoji}</span>
                  <span className="lat-texto lat-nombre"><b>{MUNDOS[m].nombre}</b><small>{MUNDOS[m].frase}</small></span>
                </motion.button>
              ))}
            </div>
          ))}
        </div>
      </nav>
    </>
  )
}
