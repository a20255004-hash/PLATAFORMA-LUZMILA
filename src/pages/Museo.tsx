import { useEffect, useRef, useState } from 'react'
import { Obra, useSalas, Visor } from '../components/MuseoUI'
import { decir, Sube, Titulo3D } from '../components/ui'
import { useMuseo } from '../lib/museo'
import { useDatos } from '../store'

export default function Museo() {
  const s = useDatos()
  const { piezas, listo, error, cargar, subir, actualizar } = useMuseo()
  const [modo, setModo] = useState<'sala' | 'pasillo'>('sala')
  const [ver, setVer] = useState<{ ids: string[]; i: number; auto: boolean } | null>(null)
  const [sala, setSala] = useState<string>('*')   // '*' todas · '-' sin sala · o el nombre de una sala
  const [nueva, setNueva] = useState<string | null>(null)
  const [seguroSala, setSeguroSala] = useState(false)
  const salas = useSalas()
  const [prog, setProg] = useState<{ n: number; t: number } | null>(null)
  const [arrastra, setArrastra] = useState(false)
  const visibles = piezas.filter((p) => sala === '*' ? true : sala === '-' ? !p.sala : p.sala === sala)
  const cuenta = (k: string) => piezas.filter((p) => k === '*' ? true : k === '-' ? !p.sala : p.sala === k).length
  const guardarSalas = (l: string[]) => s.poner('ajustes.museoSalas', l)
  const crearSala = () => { const n = (nueva || '').trim().slice(0, 24); setNueva(null); if (!n) return; if (!salas.some((x) => x.toLowerCase() === n.toLowerCase())) guardarSalas([...salas, n]); setSala(salas.find((x) => x.toLowerCase() === n.toLowerCase()) || n); decir(<>Sala “{n}” lista 🏛️</>, true) }
  const quitarSala = () => {
    if (!seguroSala) { setSeguroSala(true); setTimeout(() => setSeguroSala(false), 3000); return }
    piezas.filter((p) => p.sala === sala).forEach((p) => actualizar(p.id, { sala: '' }))
    guardarSalas(salas.filter((x) => x !== sala)); setSala('*'); setSeguroSala(false); decir('Sala cerrada. Sus fotos siguen en tu museo, sin sala 🙂')
  }
  const pasillo = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => { cargar() }, [])

  const recibir = async (lista: FileList | File[] | null) => {
    const fotos = Array.from(lista || []).filter((f) => f.type.startsWith('image/'))
    if (!fotos.length) return
    setProg({ n: 0, t: fotos.length })
    const ok = await subir(fotos, (n, t) => setProg({ n, t }), sala !== '*' && sala !== '-' ? sala : '')
    setProg(null)
    decir(ok ? <>{ok} foto{ok > 1 ? 's' : ''} colgada{ok > 1 ? 's' : ''} en {sala !== '*' && sala !== '-' ? <>la sala <b>{sala}</b></> : 'tu museo'} 🏛️</> : 'No pude leer esas imágenes 🙂', ok > 0)
    if (ok < fotos.length && ok > 0) decir(`${fotos.length - ok} no se pudo${fotos.length - ok > 1 ? 'ieron' : ''} subir`)
  }
  const mover = (d: number) => pasillo.current?.scrollBy({ left: d * Math.max(260, pasillo.current.clientWidth * 0.8), behavior: 'smooth' })

  return (
    <div className="pagina" onDragOver={(e) => { e.preventDefault(); setArrastra(true) }} onDragLeave={(e) => { if (e.currentTarget === e.target) setArrastra(false) }} onDrop={(e) => { e.preventDefault(); setArrastra(false); recibir(e.dataTransfer.files) }}>
      <header className="cabeza">
        <span className="eyebrow">Tus fotos, colgadas como en una galería</span>
        <Titulo3D texto="MUSEO" />
        <p className="serif" style={{ fontSize: 'clamp(22px, 3vw, 32px)', maxWidth: 720 }}>Sube las fotos que quieres conservar. Cada día, al entrar, te recibo con algunas elegidas al azar, como las obras del día.</p>
        <div className="fila">
          <button className="btn" onClick={() => input.current?.click()} disabled={!!prog}>📷 {prog ? `Subiendo ${prog.n}/${prog.t}…` : 'Subir fotos'}</button>
          <input ref={input} type="file" accept="image/*" multiple className="sr" onChange={(e) => { recibir(e.target.files); e.target.value = '' }} />
          {visibles.length > 1 && <button className="btn claro s" onClick={() => setVer({ ids: visibles.map((p) => p.id), i: 0, auto: true })}>🎞️ Visita guiada{sala !== '*' ? ` de ${sala === '-' ? 'sin sala' : sala}` : ''}</button>}
          <label className="pill" style={{ cursor: 'pointer' }}><input type="checkbox" checked={(s.ajustes as any).museoBienvenida !== false} onChange={(e) => s.poner('ajustes.museoBienvenida', e.target.checked)} style={{ marginRight: 6 }} />Mostrar una obra al entrar cada día</label>
        </div>
      </header>

      {error && <p className="porque">Este navegador no permite guardar fotos aquí (¿navegación privada?). Prueba en una ventana normal.</p>}
      {prog && <div className="barra" aria-label="Subiendo fotos"><i style={{ width: `${(prog.n / prog.t) * 100}%` }} /></div>}

      {listo && !piezas.length ? (
        <Sube><button className={`zona ${arrastra ? 'activa' : ''}`} onClick={() => input.current?.click()}>
          <span style={{ fontSize: 56 }} aria-hidden="true">🖼️</span>
          <b className="h2">Tu museo está vacío</b>
          <span>Arrastra aquí tus fotos o toca para elegirlas. Se guardan solo en este dispositivo (y en tu respaldo).</span>
        </button></Sube>
      ) : (
        <>
          <nav className="fila salas" aria-label="Salas del museo" style={{ marginBottom: 10 }}>
            <button className="pill" aria-pressed={sala === '*'} onClick={() => setSala('*')}>🏛️ Todas · {cuenta('*')}</button>
            {salas.map((x) => <button key={x} className="pill" aria-pressed={sala === x} onClick={() => setSala(x)}>{x} · {cuenta(x)}</button>)}
            {cuenta('-') > 0 && cuenta('-') < piezas.length && <button className="pill" aria-pressed={sala === '-'} onClick={() => setSala('-')}>Sin sala · {cuenta('-')}</button>}
            {nueva === null
              ? <button className="pill borde" onClick={() => setNueva('')}>＋ Nueva sala</button>
              : <form className="fila" onSubmit={(e) => { e.preventDefault(); crearSala() }}><input className="mini-input" style={{ width: 150 }} autoFocus value={nueva} maxLength={24} placeholder="Ej. Cumpleaños" aria-label="Nombre de la nueva sala" onChange={(e) => setNueva(e.target.value)} /><button className="btn s" type="submit">Crear</button><button className="btn claro s" type="button" onClick={() => setNueva(null)}>✕</button></form>}
          </nav>
          <div className="fila" style={{ marginBottom: 14 }}>
            {([['sala', '🏛️ Sala'], ['pasillo', '🚶 Pasillo']] as const).map(([k, t]) => <button key={k} className="pill" aria-pressed={modo === k} onClick={() => setModo(k)}>{t}</button>)}
            <span className="chico suave">{visibles.length} obra{visibles.length !== 1 ? 's' : ''}{sala !== '*' && sala !== '-' ? ` en “${sala}” · las fotos nuevas irán aquí` : ' · arrastra más fotos a cualquier parte de la página'}</span>
            {sala !== '*' && sala !== '-' && <button className="pill borde" onClick={quitarSala}>{seguroSala ? '¿Seguro? toca otra vez' : '🗑️ Cerrar esta sala'}</button>}
          </div>
          {!visibles.length ? (
            <button className={`zona ${arrastra ? 'activa' : ''}`} onClick={() => input.current?.click()}><span style={{ fontSize: 44 }} aria-hidden="true">🖼️</span><b className="h2">Esta sala aún está vacía</b><span>Sube fotos aquí o muévelas desde el visor (✏️ Placa → Sala).</span></button>
          ) : modo === 'sala' ? (
            <div className={`pared sala ${arrastra ? 'soltar' : ''}`}>
              {visibles.map((p, i) => <Sube key={p.id} d={Math.min(i, 8) * 0.04}><Obra p={p} giro={[-1, 0.8, -0.5, 1.1][i % 4]} onClick={() => setVer({ ids: visibles.map((x) => x.id), i, auto: false })} /></Sube>)}
            </div>
          ) : (
            <div className="pasillo-wrap">
              <button className="visor-flecha izq" aria-label="Avanzar a la izquierda" onClick={() => mover(-1)}>‹</button>
              <div className="pared pasillo" ref={pasillo} tabIndex={0} aria-label="Pasillo del museo, desplázate de lado">
                {visibles.map((p, i) => <Obra key={p.id} p={p} alto="min(52dvh, 440px)" onClick={() => setVer({ ids: visibles.map((x) => x.id), i, auto: false })} />)}
              </div>
              <button className="visor-flecha der" aria-label="Avanzar a la derecha" onClick={() => mover(1)}>›</button>
            </div>
          )}
        </>
      )}
      <p className="porque" style={{ marginTop: 22 }}>Tus fotos no se suben a internet: viven en este dispositivo. Para pasarlas a otro, usa el respaldo (Datos → Descargar respaldo); el archivo puede pesar bastante si tienes muchas fotos. Las fotos de tus recuerdos de Amigos también pueden aparecer como obras del día, excepto las privadas o agridulces.</p>
      {ver && <Visor piezas={ver.ids.map((id) => piezas.find((p) => p.id === id)).filter(Boolean) as any} inicio={ver.i} auto={ver.auto} cerrar={() => setVer(null)} />}
    </div>
  )
}
