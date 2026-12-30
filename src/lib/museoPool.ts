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
    return [...piezas, ...rec]
  }, [piezas, s.recuerdos])
  return { pool, listo }
}
