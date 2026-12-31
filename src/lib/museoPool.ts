import { useEffect, useMemo } from 'react'
import { esPrivado } from './gente'
import { Pieza, useMuseo } from './museo'
import { leerFotosRec, useDatos } from '../store'

/** Todas las fotos que pueden salir en el museo del día: las que subiste + las de tus recuerdos que no son privados. */
export const useReserva = (): { pool: Pieza[]; listo: boolean } => {
  const s = useDatos()
  const { piezas, listo, cargar } = useMuseo()
  useEffect(() => { cargar() }, [])
  const pool = useMemo(() => {
    const fr = leerFotosRec()
    const rec: Pieza[] = s.recuerdos.filter((r: any) => fr[r.id] && !esPrivado(r)).map((r: any) => ({ id: 'rec-' + r.id, src: fr[r.id], titulo: r.titulo, nota: 'De tus recuerdos', fecha: r.fecha?.length === 10 ? r.fecha : '', marco: 'rosa', creada: 0, origen: 'recuerdo' as const }))
    const mom: Pieza[] = (s.momentos || []).filter((m: any) => fr['mo-' + m.id] && !m.privado).map((m: any) => ({ id: 'mo-' + m.id, src: fr['mo-' + m.id], titulo: String(m.texto).slice(0, 70), nota: 'Un momentito', fecha: m.fecha?.length === 10 ? m.fecha : '', marco: 'menta', creada: 0, origen: 'recuerdo' as const }))
    return [...piezas, ...rec, ...mom]
  }, [piezas, s.recuerdos, s.momentos])
  return { pool, listo }
}
