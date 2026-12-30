import { useEffect, useRef, useState } from 'react'
import { Obra, Visor } from '../components/MuseoUI'
import { decir, Sube, Titulo3D } from '../components/ui'
import { useMuseo } from '../lib/museo'
import { useDatos } from '../store'

export default function Museo() {
  const s = useDatos()
  const { piezas, listo, error, cargar, subir } = useMuseo()
  const [modo, setModo] = useState<'sala' | 'pasillo'>('sala')
  const [ver, setVer] = useState<{ i: number; auto: boolean } | null>(null)
  const [prog, setProg] = useState<{ n: number; t: number } | null>(null)
  const [arrastra, setArrastra] = useState(false)
  const pasillo = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => { cargar() }, [])

  const recibir = async (lista: FileList | File[] | null) => {
    const fotos = Array.from(lista || []).filter((f) => f.type.startsWith('image/'))
    if (!fotos.length) return
    setProg({ n: 0, t: fotos.length })
    const ok = await subir(fotos, (n, t) => setProg({ n, t }))
    setProg(null)
    decir(ok ? <>{ok} foto{ok > 1 ? 's' : ''} colgada{ok > 1 ? 's' : ''} en tu museo 🏛️</> : 'No pude leer esas imágenes 🙂', ok > 0)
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
          {piezas.length > 1 && <button className="btn claro s" onClick={() => setVer({ i: 0, auto: true })}>🎞️ Visita guiada</button>}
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
          <div className="fila" style={{ marginBottom: 14 }}>
            {([['sala', '🏛️ Sala'], ['pasillo', '🚶 Pasillo']] as const).map(([k, t]) => <button key={k} className="pill" aria-pressed={modo === k} onClick={() => setModo(k)}>{t}</button>)}
            <span className="chico suave">{piezas.length} obra{piezas.length !== 1 ? 's' : ''} · arrastra más fotos a cualquier parte de la página</span>
          </div>
          {modo === 'sala' ? (
            <div className={`pared sala ${arrastra ? 'soltar' : ''}`}>
              {piezas.map((p, i) => <Sube key={p.id} d={Math.min(i, 8) * 0.04}><Obra p={p} giro={[-1, 0.8, -0.5, 1.1][i % 4]} onClick={() => setVer({ i, auto: false })} /></Sube>)}
            </div>
          ) : (
            <div className="pasillo-wrap">
              <button className="visor-flecha izq" aria-label="Avanzar a la izquierda" onClick={() => mover(-1)}>‹</button>
              <div className="pared pasillo" ref={pasillo} tabIndex={0} aria-label="Pasillo del museo, desplázate de lado">
                {piezas.map((p, i) => <Obra key={p.id} p={p} alto="min(52dvh, 440px)" onClick={() => setVer({ i, auto: false })} />)}
              </div>
              <button className="visor-flecha der" aria-label="Avanzar a la derecha" onClick={() => mover(1)}>›</button>
            </div>
          )}
        </>
      )}
      <p className="porque" style={{ marginTop: 22 }}>Tus fotos no se suben a internet: viven en este dispositivo. Para pasarlas a otro, usa el respaldo (Datos → Descargar respaldo); el archivo puede pesar bastante si tienes muchas fotos. Las fotos de tus recuerdos de Amigos también pueden aparecer como obras del día, excepto las privadas o agridulces.</p>
      {ver && <Visor piezas={piezas} inicio={ver.i} auto={ver.auto} cerrar={() => setVer(null)} />}
    </div>
  )
}
