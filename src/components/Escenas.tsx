import type { ReactElement } from 'react'
import { MundoId } from '../data/estructura'

/**
 * Una ilustración animada por sección (tonos claros, trazo fino, colores del tema).
 * Se coloca detrás de la cabecera de cada página; es decoración (aria-hidden).
 */
const T = '#12302a' // trazo
const L = { fill: 'none', stroke: T, strokeOpacity: 0.5, strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
const B = '#ffffff'

const Estrella = ({ x, y, s = 1, d = 0, c = '#fff' }: { x: number; y: number; s?: number; d?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path className="e-brilla" style={{ animationDelay: `${d}s` }} d="M0-12C1-4 4-1 12 0 4 1 1 4 0 12-1 4-4 1-12 0-4-1-1-4 0-12Z" fill={c} /></g>
)
const Nube = ({ x, y, s = 1, d = 0 }: { x: number; y: number; s?: number; d?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><g className="e-flota" style={{ animationDelay: `${d}s` }}><path d="M0 28c-14 0-14-22 2-22 4-14 28-14 32 0 18-4 22 22 4 22Z" fill={B} fillOpacity=".9" /></g></g>
)

const ESCENAS: Record<MundoId, () => ReactElement> = {
  hoy: () => (
    <>
      <g transform="translate(290 78)"><g className="e-giro">{Array.from({ length: 12 }).map((_, i) => <rect key={i} x="-3" y="-64" width="6" height="18" rx="3" fill="var(--mostaza)" transform={`rotate(${i * 30})`} />)}</g><circle r="38" fill="var(--mostaza)" /><circle r="38" fill="url(#brillo)" /></g>
      <path d="M0 250C60 170 130 170 200 214S330 190 400 150V260H0Z" fill="var(--lima)" fillOpacity=".75" />
      <path d="M0 260C80 205 170 215 250 238S350 225 400 205V260Z" fill="var(--menta)" />
      <Nube x={30} y={40} d={0.4} /><Nube x={150} y={96} s={0.7} d={1.2} />
      <g className="e-flota" style={{ animationDelay: '.6s' }}><path d="M118 70q10-12 20 0q10-12 20 0" {...L} /></g>
      <Estrella x={230} y={34} d={0.2} s={0.7} /><Estrella x={64} y={120} d={1} s={0.6} />
    </>
  ),
  coach: () => (
    <>
      <g className="e-flota"><path d="M60 40h170a22 22 0 0 1 22 22v44a22 22 0 0 1-22 22H128l-34 28v-28H60a22 22 0 0 1-22-22V62a22 22 0 0 1 22-22Z" fill="var(--lila)" /><g>{[0, 1, 2].map((i) => <circle key={i} className="e-punto" style={{ animationDelay: `${i * 0.18}s` }} cx={100 + i * 34} cy="84" r="9" fill={B} />)}</g></g>
      <g className="e-flota" style={{ animationDelay: '1s' }}><path d="M190 150h130a20 20 0 0 1 20 20v34a20 20 0 0 1-20 20h-26v24l-30-24h-74a20 20 0 0 1-20-20v-34a20 20 0 0 1 20-20Z" fill={B} fillOpacity=".92" /><path d="M214 178h96M214 198h62" {...L} /></g>
      <g transform="translate(330 50)"><g className="e-late"><circle r="26" fill="var(--mostaza)" /><path d="M-8 22h16M-6 30h12" {...L} /><path d="M-8 6c0-12 16-12 16 0" {...L} /></g></g>
      <Estrella x={30} y={150} d={0.5} /><Estrella x={360} y={140} d={1} s={0.6} />
    </>
  ),
  agenda: () => (
    <>
      <g transform="translate(30 36)" className="e-flota"><rect width="190" height="170" rx="22" fill={B} fillOpacity=".95" /><path d="M0 22a22 22 0 0 1 22-22h146a22 22 0 0 1 22 22v28H0Z" fill="var(--mostaza)" />
        {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={30 + (i % 4) * 44} cy={78 + Math.floor(i / 4) * 32} r="8" fill={i === 6 ? 'var(--lima)' : i === 9 ? 'var(--rosa)' : 'var(--crema-2)'} />)}
        <rect x="46" y="-8" width="10" height="26" rx="5" fill={T} fillOpacity=".5" /><rect x="134" y="-8" width="10" height="26" rx="5" fill={T} fillOpacity=".5" /></g>
      <g transform="translate(300 92)"><circle r="62" fill={B} /><circle r="62" {...L} /><g className="e-giro" style={{ animationDuration: '24s' }}><path d="M0 0V-38" {...L} strokeWidth={4} /></g><g className="e-giro" style={{ animationDuration: '2s' }}><path d="M0 0V-50" stroke="var(--mandarina)" strokeWidth="3" strokeLinecap="round" /></g><circle r="5" fill={T} fillOpacity=".6" /></g>
      <g transform="translate(350 30)"><g className="e-campana"><path d="M0 0c-14 0-18 20-18 34h36C18 20 14 0 0 0Z" fill="var(--mandarina)" /><circle cy="40" r="5" fill="var(--mandarina)" /></g></g>
    </>
  ),
  puente: () => (
    <>
      <path d="M0 222c90-120 220-120 400 0" {...L} strokeWidth={5} strokeOpacity={0.4} />
      <path d="M40 200c70-70 150-70 240 0" {...L} strokeDasharray="2 10" />
      {[70, 130, 200, 270, 330].map((x, i) => <path key={i} d={`M${x} ${196 - Math.abs(200 - x) * 0.08 - 40 + (i % 2) * 6}V222`} {...L} strokeOpacity={0.3} />)}
      <rect x="0" y="216" width="400" height="14" rx="7" fill="var(--celeste)" />
      <path d="M0 250c40-12 80 12 120 0s80-12 120 0 80 12 160 0V260H0Z" fill="var(--celeste)" fillOpacity=".7" />
      <g className="e-viaja"><g transform="translate(40 60)"><rect width="64" height="44" rx="8" fill={B} /><path d="M2 4l30 22L62 4" {...L} /></g></g>
      <Nube x={250} y={30} s={0.8} d={0.5} /><Estrella x={36} y={150} d={0.3} s={0.6} />
    </>
  ),
  habla: () => (
    <>
      <g transform="translate(200 120)">
        {[1, 2, 3].map((i) => <circle key={i} className="e-onda" style={{ animationDelay: `${i * 0.5}s` }} r={34 + i * 22} fill="none" stroke="var(--rosa)" strokeWidth="3" />)}
        <g className="e-late"><rect x="-26" y="-70" width="52" height="86" rx="26" fill={B} /><rect x="-26" y="-70" width="52" height="86" rx="26" {...L} />
          {[-14, -2, 10].map((y) => <path key={y} d={`M-12 ${y - 10}h24`} {...L} strokeOpacity={0.3} />)}
          <path d="M-42 -8a42 42 0 0 0 84 0M0 34v28M-20 62h40" {...L} /></g>
      </g>
      <g transform="translate(40 150)">{[16, 34, 22, 44, 14, 30].map((h, i) => <rect key={i} className="e-barra" style={{ animationDelay: `${i * 0.12}s` }} x={i * 14} y={-h} width="8" height={h * 2} rx="4" fill="var(--lila)" />)}</g>
      <g transform="translate(300 160)">{[22, 40, 16, 36, 26, 14].map((h, i) => <rect key={i} className="e-barra" style={{ animationDelay: `${i * 0.15}s` }} x={i * 14} y={-h} width="8" height={h * 2} rx="4" fill="var(--mostaza)" />)}</g>
    </>
  ),
  camino: () => (
    <>
      <path d="M-10 230C60 130 120 250 190 160S300 150 410 60" fill="none" stroke={B} strokeWidth="26" strokeLinecap="round" />
      <path className="e-trazo" d="M-10 230C60 130 120 250 190 160S300 150 410 60" fill="none" stroke={T} strokeOpacity=".45" strokeWidth="3" strokeDasharray="3 14" strokeLinecap="round" />
      {[[66, 168, 'var(--lima)'], [190, 160, 'var(--mostaza)'], [300, 128, 'var(--rosa)']].map(([x, y, c], i) => <g key={i} transform={`translate(${x} ${y})`}><g className="e-flota" style={{ animationDelay: `${i * 0.5}s` }}><path d="M0 0c-14-18-18-26-18-34a18 18 0 0 1 36 0c0 8-4 16-18 34Z" fill={c as string} transform="translate(0 -4)" /><circle cy="-38" r="6" fill={B} /></g></g>)}
      <g transform="translate(350 62)"><g className="e-flota"><path d="M0 0V-46" {...L} strokeWidth={3} /><path d="M0-46h34l-8 12 8 12H0Z" fill="var(--mandarina)" /></g></g>
      <Estrella x={50} y={50} d={0.4} /><Nube x={100} y={30} s={0.7} d={0.8} />
    </>
  ),
  pausa: () => (
    <>
      <circle cx="300" cy="80" r="46" fill="var(--mostaza)" fillOpacity=".9" /><circle cx="318" cy="68" r="40" fill="var(--celeste)" />
      <g transform="translate(130 140)"><circle className="e-respira" r="70" fill="var(--celeste)" fillOpacity=".5" /><circle className="e-respira" style={{ animationDelay: '.6s' }} r="48" fill={B} fillOpacity=".85" /><circle className="e-respira" style={{ animationDelay: '1.2s' }} r="26" fill="var(--menta)" /></g>
      <Nube x={250} y={150} d={0.2} /><Nube x={20} y={30} s={0.8} d={1} /><Estrella x={230} y={34} s={0.7} d={0.6} /><Estrella x={370} y={160} s={0.6} d={1.2} />
    </>
  ),
  tablero: () => (
    <>
      <rect x="30" y="30" width="340" height="200" rx="18" fill={B} fillOpacity=".55" /><rect x="30" y="30" width="340" height="200" rx="18" {...L} strokeOpacity={0.25} />
      {[[60, 56, -6, 'var(--rosa)'], [160, 70, 5, 'var(--lima)'], [262, 54, -3, 'var(--mostaza)'], [110, 132, 4, 'var(--celeste)'], [220, 138, -5, 'var(--lila)']].map(([x, y, r, c], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><g className="e-flota" style={{ animationDelay: `${i * 0.4}s` }}><rect width="86" height="92" rx="6" fill={B} /><rect x="8" y="8" width="70" height="56" rx="4" fill={c as string} /><circle cx="43" cy="-2" r="5" fill="var(--mandarina)" /></g></g>
      ))}
      <Estrella x={350} y={140} d={0.3} />
    </>
  ),
  retos: () => (
    <>
      <g transform="translate(130 150)"><g className="e-flota"><path d="M-70 -20a40 40 0 0 1 40-30h60a40 40 0 0 1 40 30l16 56a22 22 0 0 1-38 14l-14-18h-68l-14 18a22 22 0 0 1-38-14Z" fill="var(--mostaza)" /><path d="M-70 -20a40 40 0 0 1 40-30h60a40 40 0 0 1 40 30l16 56a22 22 0 0 1-38 14l-14-18h-68l-14 18a22 22 0 0 1-38-14Z" {...L} />
        <path d="M-38 -10v22M-49 1h22" stroke={T} strokeOpacity=".6" strokeWidth="5" strokeLinecap="round" /><circle cx="34" cy="-4" r="7" fill="var(--rosa)" /><circle cx="52" cy="8" r="7" fill="var(--lila)" /></g></g>
      <g transform="translate(300 80)"><g className="e-rueda"><rect x="-30" y="-30" width="60" height="60" rx="14" fill={B} /><rect x="-30" y="-30" width="60" height="60" rx="14" {...L} />{[[-12, -12], [12, 12], [0, 0], [12, -12], [-12, 12]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.5" fill={T} fillOpacity=".6" />)}</g></g>
      <Estrella x={40} y={50} d={0.1} /><Estrella x={350} y={190} d={0.7} s={0.7} /><Estrella x={230} y={40} d={1.2} s={0.6} />
    </>
  ),
  mapa: () => (
    <>
      <g transform="translate(30 40) rotate(-4)"><path d="M0 8l90-12 100 16 100-16v170l-100 16-100-16-90 12Z" fill={B} fillOpacity=".95" /><path d="M90-4v170M190 12v170" {...L} strokeOpacity={0.18} />
        <path className="e-trazo" d="M30 130C60 70 110 140 150 80S230 40 260 110" fill="none" stroke="var(--mandarina)" strokeWidth="4" strokeDasharray="2 12" strokeLinecap="round" /><path d="M250 98l20 24M270 98l-20 24" stroke="var(--rosa)" strokeWidth="6" strokeLinecap="round" /><circle cx="30" cy="130" r="8" fill="var(--lima)" /></g>
      <g transform="translate(330 70)"><g className="e-brujula"><circle r="40" fill={B} /><circle r="40" {...L} /><path d="M0-30l10 30-10 30-10-30Z" fill="var(--mandarina)" /><path d="M0 30l-10-30h20Z" fill="var(--celeste)" /></g></g>
    </>
  ),
  culta: () => (
    <>
      <g transform="translate(60 150)">{[['var(--lila)', 0, 230], ['var(--mostaza)', -34, 210], ['var(--rosa)', -68, 240], ['var(--lima)', -102, 200]].map(([c, y, w], i) => <g key={i} className="e-flota" style={{ animationDelay: `${i * 0.3}s` }}><rect x={(240 - (w as number)) / 2} y={y as number} width={w as number} height="30" rx="8" fill={c as string} /><path d={`M${(240 - (w as number)) / 2 + 16} ${(y as number) + 10}h${(w as number) * 0.5}`} stroke={B} strokeWidth="3" strokeLinecap="round" /></g>)}</g>
      <g transform="translate(300 60)"><g className="e-flota" style={{ animationDelay: '.5s' }}><path d="M0 0l62 24-62 24-62-24Z" fill={T} fillOpacity=".55" /><path d="M-34 36v22c20 16 48 16 68 0V36" fill="var(--lila)" /><path d="M62 24v34" {...L} strokeWidth={3} /></g></g>
      <Estrella x={40} y={50} d={0.2} /><Estrella x={350} y={190} d={0.9} s={0.7} /><Estrella x={180} y={30} d={0.5} s={0.6} />
    </>
  ),
  zorro: () => (
    <>
      <g transform="translate(200 128)"><g className="e-late">
        <path d="M-78 -10L-92 -78 -36 -46Z" fill="var(--mandarina)" /><path d="M78 -10L92 -78 36 -46Z" fill="var(--mandarina)" /><path d="M-74 -26l-8-38 30 18ZM74 -26l8-38-30 18Z" fill={B} fillOpacity=".7" />
        <path d="M-84 -14C-60 -56 60 -56 84 -14 80 30 30 76 0 82-30 76-80 30-84-14Z" fill="var(--mandarina)" /><path d="M-62 14C-30 6-12 30 0 82-30 76-60 50-62 14ZM62 14C30 6 12 30 0 82 30 76 60 50 62 14Z" fill={B} />
        <circle cx="-30" cy="-6" r="7" fill={T} fillOpacity=".7" /><circle cx="30" cy="-6" r="7" fill={T} fillOpacity=".7" /><circle cx="0" cy="62" r="8" fill={T} fillOpacity=".7" /></g></g>
      {['JA', 'JE', 'HA'].map((t, i) => <g key={t} transform={`translate(${[50, 330, 300][i]} ${[70, 60, 190][i]})`}><g className="e-flota" style={{ animationDelay: `${i * 0.5}s` }}><rect x="-26" y="-18" width="52" height="34" rx="14" fill={B} /><text textAnchor="middle" y="6" fontWeight="800" fontSize="18" fill={T} fillOpacity=".6" fontFamily="var(--display)">{t}</text></g></g>)}
    </>
  ),
  voz: () => (
    <>
      <g className="e-flota"><path d="M40 50h150a20 20 0 0 1 20 20v40a20 20 0 0 1-20 20H90l-26 24v-24H40a20 20 0 0 1-20-20V70a20 20 0 0 1 20-20Z" fill="var(--celeste)" /><text x="115" y="104" textAnchor="middle" fontWeight="800" fontSize="40" fill={B} fontFamily="var(--display)">abc</text></g>
      <g className="e-flota" style={{ animationDelay: '.8s' }}><path d="M210 130h150a20 20 0 0 1 20 20v36a20 20 0 0 1-20 20h-24v22l-28-22H210a20 20 0 0 1-20-20v-36a20 20 0 0 1 20-20Z" fill={B} /><text x="285" y="178" textAnchor="middle" fontWeight="800" fontSize="34" fill="var(--ciruela)" fillOpacity=".7" fontFamily="var(--display)">“ ”</text></g>
      <Estrella x={360} y={50} d={0.1} /><Estrella x={30} y={200} d={0.8} s={0.7} />
    </>
  ),
  calendario: () => (
    <>
      <g transform="translate(60 30)" className="e-flota"><rect width="280" height="200" rx="24" fill={B} fillOpacity=".95" /><path d="M0 24a24 24 0 0 1 24-24h232a24 24 0 0 1 24 24v26H0Z" fill="var(--menta)" />
        {Array.from({ length: 21 }).map((_, i) => <circle key={i} cx={32 + (i % 7) * 36} cy={84 + Math.floor(i / 7) * 36} r="11" fill={[3, 5, 10, 12, 17].includes(i) ? 'var(--mandarina)' : [1, 8, 15].includes(i) ? 'var(--lila)' : 'var(--crema-2)'} fillOpacity={[3, 5, 10, 12, 17, 1, 8, 15].includes(i) ? 1 : 0.6} />)}
        <circle className="e-late" cx={32 + 3 * 36} cy="156" r="16" fill="none" stroke="var(--ciruela)" strokeWidth="3" /></g>
    </>
  ),
  bitacora: () => (
    <>
      <g transform="translate(60 60)"><g className="e-flota"><path d="M0 10Q60-10 130 12V176Q60 158 0 178Z" fill={B} /><path d="M260 10Q200-10 130 12V176Q200 158 260 178Z" fill="var(--durazno)" fillOpacity=".7" />
        {[40, 62, 84, 106].map((y, i) => <path key={y} d={`M18 ${y}Q60 ${y - 12} ${110 + (i % 2) * 6} ${y - 4}`} {...L} strokeOpacity={0.25} />)}
        <path className="e-trazo" d="M150 50Q190 38 238 48M150 72Q196 60 230 70" fill="none" stroke="var(--ciruela)" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" strokeDasharray="90" /></g></g>
      <g transform="translate(300 70)"><g className="e-escribe"><path d="M0 0l16 6-70 96-14-4Z" fill="var(--mostaza)" /><path d="M-68 102l14 4-10 14Z" fill={T} fillOpacity=".5" /></g></g>
      <Estrella x={40} y={50} d={0.2} s={0.7} />
    </>
  ),
  expediente: () => (
    <>
      <g transform="translate(40 70)"><g className="e-flota"><path d="M0 24a16 16 0 0 1 16-16h60l16 18h132a16 16 0 0 1 16 16v110a16 16 0 0 1-16 16H16a16 16 0 0 1-16-16Z" fill="var(--rosa)" /><rect x="14" y="44" width="220" height="100" rx="10" fill={B} /><path d="M32 74h140M32 98h100M32 122h120" {...L} strokeOpacity={0.25} /></g></g>
      <g transform="translate(290 120)"><g className="e-lupa"><circle r="44" fill={B} fillOpacity=".55" /><circle r="44" {...L} strokeWidth={6} strokeOpacity={0.55} /><path d="M32 32l40 44" {...L} strokeWidth={10} strokeOpacity={0.55} /><path d="M-22-14a30 30 0 0 1 24-14" stroke={B} strokeWidth="6" strokeLinecap="round" fill="none" /></g></g>
      <Estrella x={360} y={40} d={0.3} />
    </>
  ),
  patrones: () => (
    <>
      <path className="e-trazo" d="M24 190L90 130 150 160 220 70 290 112 370 40" fill="none" stroke="var(--ciruela)" strokeOpacity=".5" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="520" />
      {[[24, 190], [90, 130], [150, 160], [220, 70], [290, 112], [370, 40]].map(([x, y], i) => <circle key={i} className="e-late" style={{ animationDelay: `${i * 0.25}s` }} cx={x} cy={y} r="11" fill={['var(--celeste)', 'var(--lima)', 'var(--mostaza)', 'var(--rosa)', 'var(--lila)', 'var(--mandarina)'][i]} stroke={B} strokeWidth="4" />)}
      <g transform="translate(120 70)" className="e-flota">{[0, 1, 2, 3].map((i) => <rect key={i} x={i * 22} y={50 - [16, 30, 22, 40][i]} width="14" height={[16, 30, 22, 40][i]} rx="5" fill={B} fillOpacity=".85" />)}</g>
      <Estrella x={330} y={190} d={0.5} s={0.7} />
    </>
  ),
  logros: () => (
    <>
      <g transform="translate(200 140)"><g className="e-flota"><path d="M-50 -90h100v46c0 34-22 56-50 62-28-6-50-28-50-62Z" fill="var(--mostaza)" /><path d="M-50 -76h-30c-4 30 8 46 32 50M50 -76h30c4 30-8 46-32 50" {...L} strokeWidth={5} /><rect x="-12" y="14" width="24" height="34" fill="var(--mostaza)" /><rect x="-38" y="46" width="76" height="20" rx="8" fill="var(--mandarina)" /><path d="M-24 -66v34" stroke={B} strokeWidth="8" strokeLinecap="round" /></g></g>
      {[[50, 70, 'var(--lila)'], [350, 80, 'var(--rosa)'], [70, 190, 'var(--celeste)'], [340, 190, 'var(--lima)']].map(([x, y, c], i) => <g key={i} transform={`translate(${x} ${y})`}><g className="e-late" style={{ animationDelay: `${i * 0.3}s` }}><circle r="24" fill={c as string} /><circle r="24" {...L} strokeOpacity={0.2} /><path d="M0-12l4 9 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1Z" fill={B} /></g></g>)}
      <Estrella x={120} y={30} d={0.1} /><Estrella x={290} y={30} d={0.7} s={0.7} />
    </>
  ),
  amigos: () => (
    <>
      <g transform="translate(130 150)"><g className="e-flota"><circle r="52" fill="var(--rosa)" /><path d="M-52 -6c0-40 32-62 52-62s52 22 52 62c-14-26-34-34-52-34s-38 8-52 34Z" fill={T} fillOpacity=".5" /><circle cx="-18" cy="6" r="5" fill={T} fillOpacity=".7" /><circle cx="18" cy="6" r="5" fill={T} fillOpacity=".7" /><path d="M-14 26q14 14 28 0" {...L} strokeOpacity={0.7} strokeWidth={3} /><circle cx="-34" cy="22" r="8" fill="var(--mandarina)" fillOpacity=".35" /><circle cx="34" cy="22" r="8" fill="var(--mandarina)" fillOpacity=".35" /></g></g>
      <g transform="translate(262 158)"><g className="e-flota" style={{ animationDelay: '.7s' }}><circle r="46" fill="var(--lila)" /><path d="M-46 4c-6-44 20-60 46-60s52 16 46 60c-10-30-26-36-46-36s-36 6-46 36Z" fill={T} fillOpacity=".5" /><circle cx="-15" cy="8" r="4.5" fill={T} fillOpacity=".7" /><circle cx="15" cy="8" r="4.5" fill={T} fillOpacity=".7" /><path d="M-12 24q12 12 24 0" {...L} strokeOpacity={0.7} strokeWidth={3} /></g></g>
      <g transform="translate(196 62)"><g className="e-late"><path d="M0 28C-34 4-30-22-12-22c8 0 12 4 12 10 0-6 4-10 12-10 18 0 22 26-12 50Z" fill="var(--mandarina)" /></g></g>
      <g transform="translate(330 56)"><g className="e-flota" style={{ animationDelay: '1s' }}><rect x="-30" y="-20" width="60" height="38" rx="14" fill={B} /><path d="M-8 18l-8 12 18-12" fill={B} />{[-12, 0, 12].map((x) => <circle key={x} className="e-punto" style={{ animationDelay: `${x / 40 + 0.4}s` }} cx={x} cy="-1" r="3.5" fill={T} fillOpacity=".45" />)}</g></g>
      <Estrella x={40} y={60} d={0.2} /><Estrella x={60} y={210} d={0.9} s={0.6} /><Estrella x={370} y={170} d={0.5} s={0.7} />
    </>
  ),
  pendientes: () => (
    <>
      <g transform="translate(90 26)"><g className="e-flota"><rect width="190" height="216" rx="22" fill={B} fillOpacity=".95" /><rect x="58" y="-12" width="74" height="30" rx="12" fill="var(--celeste)" />
        {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(26 ${48 + i * 40})`}><rect width="26" height="26" rx="8" fill={i < 2 ? 'var(--lima)' : 'none'} stroke={T} strokeOpacity={i < 2 ? 0 : 0.35} strokeWidth="2.5" />{i < 2 && <path className="e-trazo" d="M6 13l6 6 10-12" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="40" />}<path d={`M40 13h${[96, 80, 110, 70][i]}`} {...L} strokeOpacity={i < 2 ? 0.2 : 0.35} strokeWidth={4} /></g>)}</g></g>
      <g transform="translate(320 150)"><g className="e-late"><path d="M-34-26h72l-10 42h-52Z" fill="var(--mostaza)" /><path d="M-48-38h14l8 12" {...L} strokeWidth={4} /><circle cx="-16" cy="30" r="7" fill={T} fillOpacity=".5" /><circle cx="26" cy="30" r="7" fill={T} fillOpacity=".5" /></g></g>
      <Estrella x={50} y={60} d={0.3} /><Estrella x={350} y={50} d={0.8} s={0.7} />
    </>
  ),
  plata: () => (
    <>
      <g transform="translate(110 120)"><g className="e-flota"><path d="M-70 -10c0-48 34-72 78-72 36 0 66 18 72 52l24 4v34l-26 2c-6 18-18 30-30 36v28h-30v-18c-14 3-28 3-42 0v18h-30v-30c-12-10-16-24-16-38Z" fill="var(--rosa)" /><circle cx="26" cy="-34" r="6" fill={T} fillOpacity=".6" /><rect x="-12" y="-86" width="42" height="9" rx="4.5" fill={T} fillOpacity=".35" /><path d="M-70 -20q-24-4-30 14 8 14 30 8" fill="var(--rosa)" /></g></g>
      {[[260, 70, 0], [300, 110, 0.4], [282, 168, 0.8]].map(([x, y, d], i) => <g key={i} transform={`translate(${x} ${y})`}><g className="e-flota" style={{ animationDelay: `${d}s` }}><circle r="26" fill="var(--mostaza)" /><circle r="19" {...L} strokeOpacity={0.3} /><text textAnchor="middle" y="8" fontWeight="800" fontSize="22" fill={T} fillOpacity=".55" fontFamily="var(--display)">S/</text></g></g>)}
      <g transform="translate(330 190)"><g className="e-late"><path d="M0 0v-40" {...L} strokeWidth={3} /><path d="M0-30c-24-4-30-20-28-30 22 0 30 12 28 30ZM0-24c20-2 30-14 28-26-18 0-28 8-28 26Z" fill="var(--lima)" /></g></g>
      <Estrella x={40} y={50} d={0.1} /><Estrella x={220} y={30} d={0.9} s={0.6} />
    </>
  ),
  lista: () => (
    <>
      <g transform="translate(70 40)"><g className="e-flota"><rect width="170" height="200" rx="18" fill={B} fillOpacity=".95" />
        {[['var(--lila)', '📖'], ['var(--celeste)', '🎬'], ['var(--menta)', '📍'], ['var(--mostaza)', '🍲']].map(([c], i) => <g key={i} transform={`translate(20 ${24 + i * 42})`}><circle cx="14" cy="14" r="14" fill={c as string} /><path d={`M42 14h${[92, 70, 104, 80][i]}`} {...L} strokeOpacity={0.3} strokeWidth={4} /></g>)}
        <path d="M130 0v46l14-12 14 12V0Z" fill="var(--mandarina)" /></g></g>
      <g transform="translate(310 90)"><g className="e-rueda"><rect x="-32" y="-32" width="64" height="64" rx="16" fill="var(--lila)" />{[[-13, -13], [13, 13], [0, 0], [13, -13], [-13, 13]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill={B} />)}</g></g>
      <g transform="translate(300 192)"><g className="e-late"><path d="M0 0c-22-24-30-38-30-52a30 30 0 0 1 60 0c0 14-8 28-30 52Z" fill="var(--rosa)" /><circle cy="-52" r="10" fill={B} /></g></g>
      <Estrella x={40} y={70} d={0.2} /><Estrella x={350} y={30} d={0.7} s={0.7} />
    </>
  ),
  museo: () => (
    <>
      <path d="M40 80L200 22l160 58Z" fill={B} /><path d="M40 80L200 22l160 58Z" {...L} />
      <rect x="50" y="80" width="300" height="14" rx="4" fill="var(--durazno)" />
      {[78, 140, 202, 264, 316].map((x, i) => <rect key={i} x={x - 8} y="94" width="16" height="116" rx="5" fill={B} fillOpacity=".95" />)}
      <rect x="36" y="210" width="328" height="22" rx="8" fill="var(--durazno)" /><rect x="22" y="232" width="356" height="16" rx="8" fill="var(--mostaza)" fillOpacity=".7" />
      {[[100, 108, 'var(--rosa)'], [172, 118, 'var(--celeste)'], [244, 108, 'var(--lima)']].map(([x, y, c], i) => <g key={i} transform={`translate(${x} ${y})`}><g className="e-flota" style={{ animationDelay: `${i * 0.5}s` }}><rect width="52" height="64" rx="4" fill="var(--mostaza)" /><rect x="6" y="6" width="40" height="52" rx="2" fill={c as string} /><circle cx="26" cy="26" r="9" fill={B} fillOpacity=".8" /><path d="M10 52l14-16 10 10 8-8 4 14Z" fill={B} fillOpacity=".7" /></g></g>)}
      <circle cx="200" cy="52" r="12" fill="var(--mostaza)" /><Estrella x={50} y={40} d={0.3} /><Estrella x={352} y={52} d={0.9} s={0.7} />
    </>
  ),
  proyectos: () => (
    <>
      <path d="M14 244 120 104l52 72 62-110 124 178Z" fill={B} fillOpacity=".95" /><path d="M234 66l-24 40 18-8 12 16 12-20 14 14Z" fill="var(--celeste)" fillOpacity=".7" />
      <path d="M56 238C110 214 140 220 176 178S228 130 234 70" fill="none" stroke={T} strokeOpacity=".45" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" />
      {[[84, 226], [150, 206], [196, 160]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><circle r="11" fill="var(--lima)" /><path d="M-5 0l4 4 7-8" {...L} stroke="#12302a" strokeOpacity={0.8} strokeWidth={3} /></g>)}
      <g transform="translate(234 66)"><path d="M0 0V-52" {...L} strokeWidth={4} /><g className="e-flota"><path d="M0-52h38l-10 13 10 13H0Z" fill="var(--mandarina)" /></g></g>
      <g transform="translate(320 110)"><g className="e-flota" style={{ animationDelay: '.6s' }}><rect width="46" height="54" rx="8" fill={B} /><path d="M10 18h26M10 28h26M10 38h16" {...L} /></g></g>
      <Estrella x={46} y={52} d={0.3} /><Estrella x={354} y={50} d={0.9} s={0.7} />
    </>
  ),
  momentos: () => (
    <>
      <g transform="translate(176 22)"><g className="e-flota">
        <path d="M-46 96 0 222 46 96Z" fill="var(--mostaza)" /><path d="M-34 110l54 24M-22 138l46 20M-12 166l30 14M30 108l-48 22M20 140l-34 16" {...L} />
        <circle cx="0" cy="70" r="48" fill="var(--rosa)" /><circle cx="-6" cy="30" r="40" fill={B} fillOpacity=".97" />
        <circle cx="-18" cy="22" r="5" fill="var(--mandarina)" /><circle cx="10" cy="40" r="4" fill="var(--lila)" /><circle cx="-4" cy="58" r="4" fill="var(--mostaza)" /><circle cx="18" cy="14" r="4" fill="var(--celeste)" />
        <circle cx="4" cy="-14" r="11" fill="var(--lima)" /><path d="M4-24V-38" {...L} strokeWidth={4} />
      </g></g>
      <g transform="translate(300 120) rotate(8)"><g className="e-flota" style={{ animationDelay: '.5s' }}><rect width="64" height="76" rx="6" fill={B} /><rect x="6" y="6" width="52" height="52" rx="3" fill="var(--celeste)" /><circle cx="24" cy="26" r="8" fill="var(--mostaza)" /><path d="M6 58 22 40l12 12 8-8 16 14Z" fill="var(--menta)" /></g></g>
      <g transform="translate(70 170)"><g className="e-late"><path d="M0 12C-16-4-6-22 0-10 6-22 16-4 0 12Z" fill="var(--rosa)" transform="scale(1.6)" /></g></g>
      <Estrella x={60} y={56} d={0.2} s={1.2} /><Estrella x={340} y={44} d={0.7} /><Estrella x={110} y={230} d={1.1} s={0.7} />
    </>
  ),
  eventos: () => (
    <>
      <circle cx="318" cy="64" r="30" fill="var(--mostaza)" /><g className="e-giro" style={{ transformOrigin: '318px 64px' }}>{Array.from({ length: 10 }).map((_, i) => <rect key={i} x="316" y="14" width="4" height="12" rx="2" fill="var(--mostaza)" transform={`rotate(${i * 36} 318 64)`} />)}</g>
      <path d="M0 196c30-16 60-16 90 0s60 16 90 0 60-16 90 0 60 16 90 0 40-10 40-10v74H0Z" fill="var(--celeste)" fillOpacity=".75" /><path d="M0 222c30-12 60-12 90 0s60 12 90 0 60-12 90 0 60 12 90 0 40-8 40-8v52H0Z" fill="var(--menta)" fillOpacity=".7" />
      <g transform="translate(96 40)"><path d="M0 0v168" {...L} strokeWidth={5} /><g className="e-flota"><path d="M-62 56C-58 6 58 6 62 56Z" fill="var(--mandarina)" /><path d="M-62 56C-40 40-20 40 0 56 20 40 40 40 62 56" fill="none" stroke={B} strokeWidth="4" /></g></g>
      <g transform="translate(236 150)"><g className="e-flota" style={{ animationDelay: '.7s' }}><rect width="78" height="58" rx="10" fill={B} /><rect x="26" y="-12" width="26" height="14" rx="6" fill="none" stroke={T} strokeOpacity=".5" strokeWidth="4" /><path d="M24 0v58M54 0v58" {...L} /><rect x="30" y="22" width="18" height="12" rx="3" fill="var(--rosa)" /></g></g>
      <Nube x={30} y={36} s={0.9} /><Estrella x={196} y={30} d={0.4} />
    </>
  ),
  anio: () => (
    <>
      {[[90, 70, 'var(--rosa)', 0], [200, 44, 'var(--mostaza)', 0.7], [316, 84, 'var(--celeste)', 1.3], [150, 150, 'var(--lila)', 0.4]].map(([x, y, c, d], i) => <g key={i} transform={`translate(${x} ${y})`}>{Array.from({ length: 12 }).map((_, k) => <g key={k} transform={`rotate(${k * 30})`}><rect className="e-brilla" style={{ animationDelay: `${d}s` }} x="-2.5" y="-44" width="5" height="22" rx="2.5" fill={c as string} /><circle className="e-brilla" style={{ animationDelay: `${Number(d) + 0.15}s` }} cy="-54" r="3.5" fill={c as string} /></g>)}<circle r="6" fill={B} /></g>)}
      <g transform="translate(262 150)"><g className="e-flota"><circle r="42" fill={B} fillOpacity=".95" /><path d="M0-30v30l20 12" {...L} strokeWidth={4} /><circle r="3" fill={T} fillOpacity=".6" /></g></g>
      <Estrella x={40} y={40} d={0.2} s={1.2} /><Estrella x={360} y={30} d={0.9} /><Estrella x={60} y={210} d={0.5} s={0.8} />
    </>
  ),
  esencia: () => (
    <>
      <g transform="translate(200 128)"><g className="e-flota"><path d="M0-96 24-30 94-24 40 20 58 90 0 52-58 90-40 20-94-24-24-30Z" fill="var(--mostaza)" fillOpacity=".92" /><path d="M0-96 24-30 94-24 40 20 58 90 0 52-58 90-40 20-94-24-24-30Z" {...L} /></g>
        <g className="e-late"><path d="M0 24C-30-4-12-34 0-14 12-34 30-4 0 24Z" fill="var(--rosa)" transform="scale(1.3)" /></g></g>
      {[[60, 70], [340, 90], [80, 200], [330, 210], [200, 20]].map(([x, y], i) => <Estrella key={i} x={x} y={y} d={i * 0.3} s={0.8 + (i % 3) * 0.2} />)}
      <circle cx="50" cy="140" r="7" fill="var(--lila)" fillOpacity=".7" /><circle cx="356" cy="152" r="9" fill="var(--celeste)" fillOpacity=".8" />
    </>
  ),
  ajustes: () => (
    <>
      <g transform="translate(150 120)"><g className="e-giro" style={{ animationDuration: '16s' }}>{Array.from({ length: 10 }).map((_, i) => <rect key={i} x="-9" y="-72" width="18" height="24" rx="5" fill="var(--menta)" transform={`rotate(${i * 36})`} />)}<circle r="58" fill="var(--menta)" /><circle r="26" fill="var(--crema)" /></g></g>
      <g transform="translate(280 70)"><g className="e-giro" style={{ animationDuration: '11s', animationDirection: 'reverse' }}>{Array.from({ length: 8 }).map((_, i) => <rect key={i} x="-7" y="-46" width="14" height="18" rx="4" fill="var(--mostaza)" transform={`rotate(${i * 45})`} />)}<circle r="34" fill="var(--mostaza)" /><circle r="14" fill="var(--crema)" /></g></g>
      <g transform="translate(300 190)"><g className="e-giro" style={{ animationDuration: '9s' }}>{Array.from({ length: 6 }).map((_, i) => <rect key={i} x="-6" y="-32" width="12" height="14" rx="4" fill="var(--rosa)" transform={`rotate(${i * 60})`} />)}<circle r="22" fill="var(--rosa)" /><circle r="9" fill="var(--crema)" /></g></g>
    </>
  ),
}

export default function Escena({ ruta }: { ruta: MundoId }) {
  const E = ESCENAS[ruta]
  return (
    <div className="escena" aria-hidden="true" key={ruta}>
      <svg viewBox="0 0 400 260" width="100%" height="100%" preserveAspectRatio="xMidYMin meet" role="presentation" focusable="false">
        <defs><radialGradient id="brillo" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#fff" stopOpacity=".7" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient></defs>
        <E />
      </svg>
    </div>
  )
}
