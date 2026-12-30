import { create } from 'zustand'
import { esISO, iso } from './fechas'

/** Las fotos del museo viven en IndexedDB (mucho más espacio que localStorage), solo en este dispositivo. */
const DB = 'luzmila-museo', ST = 'piezas'
export type Pieza = { id: string; src: string; titulo: string; nota: string; fecha: string; marco: string; creada: number; sala?: string; origen?: 'museo' | 'recuerdo' }

const abrir = (): Promise<IDBDatabase> => new Promise((ok, no) => {
  if (typeof indexedDB === 'undefined') return no(new Error('sin IndexedDB'))
  const r = indexedDB.open(DB, 1)
  r.onupgradeneeded = () => { r.result.createObjectStore(ST, { keyPath: 'id' }) }
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error)
})
const pedir = async <T,>(modo: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> => {
  const db = await abrir()
  return new Promise((ok, no) => {
    const t = db.transaction(ST, modo); const q = f(t.objectStore(ST))
    t.oncomplete = () => { db.close(); ok(q ? (q as IDBRequest<T>).result : undefined) }; t.onerror = () => { db.close(); no(t.error) }; t.onabort = () => { db.close(); no(t.error) }
  })
}

export const SALAS_BASE = ['Viajes', 'Familia', 'Universidad', 'Amigas']
export const MARCOS = ['oro', 'madera', 'blanco', 'menta', 'rosa']
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4)

export const prepararFoto = (f: File, max = 1500, calidad = 0.82): Promise<string> => new Promise((ok, no) => {
  const url = URL.createObjectURL(f); const img = new Image()
  img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', calidad)) }
  img.onerror = () => { URL.revokeObjectURL(url); no(new Error('imagen no legible')) }; img.src = url
})

type E = { piezas: Pieza[]; listo: boolean; error: boolean; cargar: () => Promise<void>; subir: (files: File[], progreso?: (n: number, total: number) => void, sala?: string) => Promise<number>; actualizar: (id: string, cambio: Partial<Pieza>) => Promise<void>; quitar: (id: string) => Promise<void>; reemplazar: (lista: Pieza[]) => Promise<void> }
export const useMuseo = create<E>((set, get) => ({
  piezas: [], listo: false, error: false,
  cargar: async () => {
    if (get().listo) return
    try { const todas = ((await pedir<Pieza[]>('readonly', (s) => s.getAll())) || []).sort((a, b) => b.creada - a.creada); set({ piezas: todas, listo: true }) } catch { set({ listo: true, error: true }) }
  },
  subir: async (files, progreso, sala = '') => {
    let n = 0
    for (const f of files) {
      try {
        const src = await prepararFoto(f)
        const fecha = f.lastModified ? iso(new Date(f.lastModified)) : ''
        const p: Pieza = { id: uid(), src, titulo: '', nota: '', fecha: esISO(fecha) ? fecha : '', marco: MARCOS[Math.floor(Math.random() * MARCOS.length)], creada: Date.now() + n, sala, origen: 'museo' }
        await pedir('readwrite', (s) => s.put(p)); set({ piezas: [p, ...get().piezas] }); n++
      } catch { /* se salta esa foto */ }
      progreso?.(n, files.length)
    }
    return n
  },
  actualizar: async (id, cambio) => {
    const p = get().piezas.find((x) => x.id === id); if (!p) return
    const nueva = { ...p, ...cambio }; set({ piezas: get().piezas.map((x) => (x.id === id ? nueva : x)) })
    try { await pedir('readwrite', (s) => s.put(nueva)) } catch { /* sin espacio */ }
  },
  quitar: async (id) => { set({ piezas: get().piezas.filter((x) => x.id !== id) }); try { await pedir('readwrite', (s) => s.delete(id)) } catch { /* nada */ } },
  reemplazar: async (lista) => {
    try { await pedir('readwrite', (s) => { s.clear(); lista.forEach((p) => s.put(p)) }) } catch { /* nada */ }
    set({ piezas: [...lista].sort((a, b) => b.creada - a.creada), listo: true })
  },
}))

export const exportarMuseo = async (): Promise<Pieza[]> => { await useMuseo.getState().cargar(); return useMuseo.getState().piezas }
export const importarMuseo = async (lista: any) => {
  if (!Array.isArray(lista)) return
  const ok = lista.filter((p) => p && typeof p.src === 'string' && p.src.startsWith('data:image')).map((p) => ({ id: p.id || uid(), src: p.src, titulo: p.titulo || '', nota: p.nota || '', fecha: p.fecha || '', marco: p.marco || 'oro', creada: p.creada || Date.now(), sala: typeof p.sala === 'string' ? p.sala : '', origen: 'museo' as const }))
  await useMuseo.getState().reemplazar(ok)
}
export const borrarMuseo = async () => { await useMuseo.getState().reemplazar([]) }

/** Mezcla estable por fecha: la misma tanda todo el día, otra distinta cada día. */
export const elegirDelDia = <T extends { id: string }>(pool: T[], semilla: string, n: number): T[] => {
  let h = 2166136261; for (const ch of semilla) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) }
  const rnd = () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const a = [...pool].sort((x, y) => x.id.localeCompare(y.id))
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a.slice(0, n)
}
