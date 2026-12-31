import { useMemo } from 'react'

const COLORES = ['#ff9cc0', '#ffd166', '#9fe3c0', '#a9c8ff', '#c9b6ff', '#ffb38a']
/** Fuegos artificiales en CSS: puro adorno, se apagan con "reducir movimiento". */
export default function Fuegos({ n = 7 }: { n?: number }) {
  const rafagas = useMemo(() => Array.from({ length: n }).map((_, i) => ({ x: 8 + ((i * 83) % 84), y: 10 + ((i * 37) % 42), d: i * 0.55, c: COLORES[i % COLORES.length] })), [n])
  return (
    <div className="fuegos" aria-hidden="true">
      {rafagas.map((r, i) => (
        <span key={i} className="rafaga" style={{ left: `${r.x}%`, top: `${r.y}%`, ['--c' as any]: r.c, ['--d' as any]: `${r.d}s` }}>
          {Array.from({ length: 14 }).map((_, k) => <i key={k} style={{ ['--a' as any]: `${k * (360 / 14)}deg` }} />)}
        </span>
      ))}
    </div>
  )
}
