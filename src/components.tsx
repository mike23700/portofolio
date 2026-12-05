import { useEffect, useMemo, useRef, useState } from 'react'
import { LANG_COLORS, REPOS } from './data/content'
import { reducedMotion } from './store'

const langColor = (l: string | null) => LANG_COLORS[String(l)]
const fmtDate = (d: string) => new Intl.DateTimeFormat('fr-FR', { month: 'short', year: 'numeric' }).format(new Date(d))

/* ---------- Préchargement : « forage » de 0 à 100 m ---------- */
export function Preloader({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(0)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (reducedMotion()) {
      onDone()
      return
    }
    const start = performance.now()
    const D = 1400
    let raf = 0
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / D)
      setN(Math.round((1 - Math.pow(1 - p, 3)) * 100))
      if (p < 1) raf = requestAnimationFrame(tick)
      else {
        setLeaving(true)
        setTimeout(onDone, 750)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [onDone])

  return (
    <div className={`preloader${leaving ? ' is-leaving' : ''}`} aria-hidden="true">
      <div className="preloader__col">
        <span className="mono">Forage en cours · carotte n° 1</span>
        <span className="preloader__n">
          {String(n).padStart(3, '0')}
          <small>m</small>
        </span>
      </div>
      <div className="preloader__bar" style={{ transform: `scaleY(${n / 100})` }} />
    </div>
  )
}

/* ---------- Curseur : point + anneau, étiquette sur [data-cursor] ---------- */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState('')

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    document.documentElement.classList.add('has-cursor')
    let x = innerWidth / 2,
      y = innerHeight / 2,
      rx = x,
      ry = y,
      raf = 0
    const move = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      const t = (e.target as HTMLElement).closest<HTMLElement>('[data-cursor]')
      setLabel(t?.dataset.cursor ?? '')
      ring.current?.classList.toggle('is-link', !!(e.target as HTMLElement).closest('a,button'))
    }
    const loop = () => {
      rx += (x - rx) * 0.18
      ry += (y - ry) * 0.18
      if (dot.current) dot.current.style.transform = `translate3d(${x}px,${y}px,0)`
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`
      raf = requestAnimationFrame(loop)
    }
    addEventListener('pointermove', move)
    raf = requestAnimationFrame(loop)
    return () => {
      removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
      document.documentElement.classList.remove('has-cursor')
    }
  }, [])

  return (
    <>
      <div ref={ring} className={`cursor-ring${label ? ' has-label' : ''}`} aria-hidden="true">
        <span>{label}</span>
      </div>
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  )
}

/* ---------- Carotte 2D (barre) + légende ---------- */
export function langStats() {
  const counts = new Map<string, number>()
  for (const r of REPOS) counts.set(String(r[2]), (counts.get(String(r[2])) ?? 0) + 1)
  return [...counts.entries()].sort((a, b) => b[1] - a[1])
}

/* ---------- Sismographe ---------- */
export function Seismograph() {
  const [tip, setTip] = useState<{ x: number; y: number; r: (typeof REPOS)[number] } | null>(null)
  const W = 1200,
    H = 320,
    base = H - 50,
    padX = 30
  const t0 = new Date('2025-05-01').getTime(),
    t1 = new Date('2027-01-01').getTime()
  const X = (d: string) => padX + ((new Date(d).getTime() - t0) / (t1 - t0)) * (W - padX * 2)

  const ticks = useMemo(() => {
    const byDay = new Map<string, number>()
    return REPOS.map((r) => {
      const k = r[1]
      const stack = byDay.get(k) ?? 0
      byDay.set(k, stack + 1)
      const h = 26 + Math.log10(r[3] + 10) * 38
      return { r, x: X(k) + stack * 7, h }
    })
  }, [])

  const months = useMemo(() => {
    const out: { x: number; label: string; year: boolean }[] = []
    for (let d = new Date('2025-06-01'); d < new Date('2027-01-01'); d.setMonth(d.getMonth() + 1)) {
      const iso = d.toISOString().slice(0, 10)
      out.push({ x: X(iso), label: d.getMonth() === 0 ? String(d.getFullYear()) : String(d.getMonth() + 1).padStart(2, '0'), year: d.getMonth() === 0 })
    }
    return out
  }, [])

  const trace = useMemo(() => {
    const sorted = [...ticks].sort((a, b) => a.x - b.x)
    let d = `M${padX},${base}`
    for (const t of sorted) d += ` L${t.x - 5},${base} L${t.x},${base - t.h * 0.55} L${t.x + 4},${base + 10} L${t.x + 8},${base}`
    return d + ` L${W - padX},${base}`
  }, [ticks])

  return (
    <div className="seismo__plot">
      <svg className="seismo__svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="Chronologie des 34 dépôts, de mai 2025 à décembre 2026">
        <g className="axis">
          {months.map((m) => (
            <g key={m.x}>
              <line x1={m.x} x2={m.x} y1={base + 8} y2={m.year ? 20 : base + 16} strokeDasharray={m.year ? '2 4' : undefined} />
              <text x={m.x} y={H - 12} textAnchor="middle" className={m.year ? 'is-year' : ''}>
                {m.label}
              </text>
            </g>
          ))}
        </g>
        <path className="trace" d={trace} />
        <line className="baseline" x1={padX} x2={W - padX} y1={base} y2={base} />
        {ticks.map(({ r, x, h }) => (
          <g
            key={r[0]}
            className="tick"
            tabIndex={0}
            role="button"
            aria-label={`${r[0]}, ${r[2] ?? 'langage inconnu'}, créé en ${fmtDate(r[1])}`}
            onMouseEnter={() => setTip({ x, y: base - h, r })}
            onFocus={() => setTip({ x, y: base - h, r })}
            onMouseLeave={() => setTip(null)}
            onBlur={() => setTip(null)}
          >
            <line x1={x} x2={x} y1={base} y2={base - h} stroke={langColor(r[2])} />
            <circle cx={x} cy={base - h} r={4} fill={langColor(r[2])} />
            <rect x={x - 6} y={base - h - 8} width={12} height={h + 8} fill="transparent" />
          </g>
        ))}
      </svg>
      <div
        className={`seismo__tip mono${tip ? ' is-on' : ''}`}
        style={tip ? { left: `${(tip.x / W) * 100}%`, top: `${(tip.y / H) * 100}%` } : undefined}
        role="status"
      >
        {tip && (
          <>
            <b>{tip.r[0]}</b>
            {tip.r[4]}
            <br />
            {tip.r[2] ?? 'Sans langage'} · {fmtDate(tip.r[1])} · {tip.r[3].toLocaleString('fr-FR')} Ko
          </>
        )}
      </div>
    </div>
  )
}

/* ---------- Catalogue filtrable ---------- */
export function Catalogue() {
  const [lang, setLang] = useState<string>('Tous')
  const stats = useMemo(langStats, [])
  const rows = useMemo(() => [...REPOS].sort((a, b) => b[1].localeCompare(a[1])), [])

  return (
    <>
      <div className="filters" role="group" aria-label="Filtrer par langage">
        {[['Tous', REPOS.length] as const, ...stats].map(([l, n]) => (
          <button key={l} type="button" className="filter" aria-pressed={lang === l} onClick={() => setLang(l)}>
            {l !== 'Tous' && <i style={{ background: langColor(l === 'null' ? null : l) }} />}
            {l === 'null' ? 'Autre' : l}
            <sup>{n}</sup>
          </button>
        ))}
      </div>
      <div className="table-wrap">
        <table className="cat">
          <caption className="visually-hidden">Liste des {REPOS.length} dépôts publics</caption>
          <thead>
            <tr>
              <th scope="col">N°</th>
              <th scope="col">Dépôt</th>
              <th scope="col">Note</th>
              <th scope="col">Langage</th>
              <th scope="col">Créé</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r[0]} hidden={lang !== 'Tous' && String(r[2]) !== lang}>
                <td>{String(rows.length - i).padStart(2, '0')}</td>
                <td>
                  <a href={`https://github.com/mike23700/${r[0]}`} rel="noopener" data-cursor="Code ↗">
                    {r[0]}
                  </a>
                </td>
                <td>{r[4]}</td>
                <td>
                  <span className="lang">
                    <i style={{ background: langColor(r[2]) }} />
                    {r[2] ?? 'Autre'}
                  </span>
                </td>
                <td>{fmtDate(r[1])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

/* ---------- Bandeau défilant ---------- */
export function Marquee({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  const row = (
    <span className="marquee__row">
      {items.map((t) => (
        <span key={t}>
          {t}
          <i aria-hidden="true">✦</i>
        </span>
      ))}
    </span>
  )
  return (
    <div className={`marquee${reverse ? ' marquee--rev' : ''}`} aria-hidden="true">
      <div className="marquee__track">
        {row}
        {row}
      </div>
    </div>
  )
}
