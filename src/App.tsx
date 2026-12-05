import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { CONFIG, LANG_COLORS, REPOS, SKILLS, STRATA, type Project } from './data/content'
import { Catalogue, Cursor, Marquee, Preloader, Seismograph, langStats } from './components'
import { scene, reducedMotion } from './store'

gsap.registerPlugin(ScrollTrigger)
const Core3D = lazy(() => import('./Core3D'))

const LIVE = STRATA.flatMap((s) => s.projects).filter((p) => p.live)
const months = Math.round((Date.now() - new Date(CONFIG.since).getTime()) / (30.44 * 864e5))

export default function App() {
  const [ready, setReady] = useState(false)
  const done = useCallback(() => setReady(true), [])
  const lenisRef = useRef<Lenis | null>(null)

  /* Défilement fluide (Lenis) synchronisé avec GSAP */
  useEffect(() => {
    if (reducedMotion()) return
    const lenis = new Lenis({ lerp: 0.09 })
    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (t: number) => lenis.raf(t * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
    }
  }, [])

  /* Ancres internes via Lenis */
  useEffect(() => {
    const click = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]')
      if (!a) return
      const id = a.getAttribute('href')!
      const el = id === '#top' ? document.body : document.querySelector(id)
      if (!el) return
      e.preventDefault()
      if (lenisRef.current) lenisRef.current.scrollTo(el as HTMLElement, { offset: id === '#top' ? 0 : -70 })
      else (el as HTMLElement).scrollIntoView()
      ;(el as HTMLElement).focus?.({ preventScroll: true })
    }
    document.addEventListener('click', click)
    return () => document.removeEventListener('click', click)
  }, [])

  /* Barre du haut et jauge : teinte claire ou sombre selon la section qui passe dessous */
  useEffect(() => {
    let raf = 0
    const check = () => {
      raf = 0
      const bar = document.querySelector('.topbar')
      const under = document.elementsFromPoint(innerWidth / 2, 72).find((el) => !el.closest('.topbar, .core3d-wrap, .cursor-ring, .cursor-dot'))
      const dark = !!under?.closest('.stratum--fondations, .seismo-band, .footer')
      bar?.classList.toggle('is-dark', dark)
      bar?.classList.toggle('is-scrolled', scrollY > 40)
      const mid = document.elementsFromPoint(innerWidth - 30, innerHeight / 2).find((el) => !el.closest('.gauge, .core3d-wrap, .cursor-ring, .cursor-dot'))
      document.querySelector('.gauge')?.classList.toggle('is-dark', !!mid?.closest('.stratum--fondations, .seismo-band, .footer'))
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(check)
    }
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    on()
    return () => {
      removeEventListener('scroll', on)
      removeEventListener('resize', on)
    }
  }, [ready])

  /* Souris → inclinaison de la carotte */
  useEffect(() => {
    const m = (e: PointerEvent) => {
      scene.mouseX = (e.clientX / innerWidth) * 2 - 1
      scene.mouseY = (e.clientY / innerHeight) * 2 - 1
    }
    addEventListener('pointermove', m)
    return () => removeEventListener('pointermove', m)
  }, [])

  /* Chorégraphie au défilement */
  useLayoutEffect(() => {
    if (!ready) return
    const still = reducedMotion()
    const ctx = gsap.context(() => {
      // Titre du hero : les lignes se déposent comme des sédiments
      if (!still) {
        gsap.from('.hero__line > span', { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.09 })
        gsap.from('.hero__fade', { opacity: 0, y: 20, duration: 1, ease: 'power3.out', delay: 0.5, stagger: 0.08 })
      }

      ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom 30%', scrub: true, onUpdate: (s) => (scene.heroOut = s.progress) })
      ScrollTrigger.create({ trigger: '#strates', start: 'top top', end: 'bottom bottom', onUpdate: (s) => (scene.progress = s.progress) })
      gsap.utils.toArray<HTMLElement>('.stratum').forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (s) => {
            if (!s.isActive) return
            scene.active = el.dataset.id!
            const g = document.querySelector<HTMLElement>('.gauge__value')
            if (g) g.textContent = el.dataset.depth!
          },
        })
      })

      // La carotte 3D s'efface quand on quitte les strates (et dès le hero sur mobile)
      const mm = gsap.matchMedia()
      mm.add('(min-width: 721px)', () => {
        gsap.to('.core3d-wrap', { autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: '#strates', start: 'bottom 90%', end: 'bottom 50%', scrub: true } })
      })
      mm.add('(max-width: 720px)', () => {
        gsap.to('.core3d-wrap', { autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'bottom 80%', end: 'bottom 30%', scrub: true } })
      })

      // Jauge de profondeur
      gsap.to('.gauge__fill', { height: '100%', ease: 'none', scrollTrigger: { trigger: 'main', start: 'top top', end: 'bottom bottom', scrub: true } })


      if (!still) {
        // Galerie horizontale épinglée
        const track = document.querySelector<HTMLElement>('.gallery__track')
        if (track && innerWidth > 720) {
          gsap.to(track, {
            x: () => -(track.scrollWidth - innerWidth),
            ease: 'none',
            scrollTrigger: { trigger: '.gallery', start: 'top top', end: () => `+=${track.scrollWidth - innerWidth}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
          })
        }

        gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) => {
          gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } })
        })
        gsap.utils.toArray<HTMLElement>('.split').forEach((el) => {
          gsap.from(el.querySelectorAll('.w > span'), {
            yPercent: 105,
            duration: 1,
            ease: 'expo.out',
            stagger: 0.04,
            scrollTrigger: { trigger: el, start: 'top 85%' },
          })
        })
        // Compteurs
        gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
          const o = { v: 0 }
          gsap.to(o, {
            v: Number(el.dataset.count),
            duration: 1.6,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 90%' },
            onUpdate: () => (el.textContent = String(Math.round(o.v))),
          })
        })
      }
    })
    requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => ctx.revert()
  }, [ready])

  const stats = langStats()

  return (
    <>
      {!ready && <Preloader onDone={done} />}
      <Cursor />
      <a className="skip" href="#contenu">
        Aller au contenu
      </a>

      <header className="topbar">
        <a className="topbar__id" href="#top" aria-label="Retour en haut">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2 5h20M2 10h20M2 15h20M2 20h20" />
          </svg>
          <span>{CONFIG.handle}</span>
        </a>
        <nav aria-label="Sections">
          <ul>
            <li><a href="#strates">Strates</a></li>
            <li><a href="#en-ligne">En ligne</a></li>
            <li><a href="#activite">Activité</a></li>
            <li><a href="#catalogue">Catalogue</a></li>
            <li><a href="#contact" className="topbar__cta">Contact</a></li>
          </ul>
        </nav>
      </header>

      <div className="gauge" aria-hidden="true">
        <span>prof.</span>
        <div className="gauge__track">
          <div className="gauge__fill" />
        </div>
        <span className="gauge__value">2026.12</span>
      </div>

      <div className="core3d-wrap" aria-hidden="true">
        <Suspense fallback={null}>{ready && <Core3D />}</Suspense>
      </div>

      <main id="contenu" tabIndex={-1}>
        {/* ================= HERO ================= */}
        <section className="hero" id="top">
          <p className="hero__kicker mono hero__fade">
            <span>{CONFIG.role}</span>
            <i aria-hidden="true">/</i>
            {CONFIG.location && <span>{CONFIG.location}</span>}
          </p>
          <h1 className="hero__title">
            <span className="hero__line"><span>Je construis</span></span>
            <span className="hero__line"><span>des logiciels</span></span>
            <span className="hero__line hero__line--accent"><span><em>couche</em> par couche.</span></span>
          </h1>
          <div className="hero__aside hero__fade">
            <p className="hero__lede">
              Je m’appelle <strong>{CONFIG.name}</strong>. Des sites livrés à des clients de Douala à Québec, des API Laravel, du mobile en Flutter, et une
              obsession : que le code tienne quand on creuse dessous.
            </p>
            <div className="hero__actions">
              <a className="btn btn--solid" href="#strates">
                Descendre dans les strates <span aria-hidden="true">↓</span>
              </a>
              <a className="btn btn--ghost" href={CONFIG.github} rel="noopener">
                GitHub <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
          {CONFIG.available && (
            <a className="stamp hero__fade" href="#contact">
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <defs>
                  <path id="circ" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
                </defs>
                <text>
                  <textPath href="#circ">disponible pour missions · disponible pour missions · </textPath>
                </text>
              </svg>
              <span className="stamp__core" aria-hidden="true">↘</span>
              <span className="visually-hidden">Disponible pour des missions : me contacter</span>
            </a>
          )}
          <div className="hero__legend mono hero__fade">
            <p>Carotte n° 1 · un disque par dépôt · épaisseur = taille du code</p>
            <ul>
              {stats.map(([l, n]) => (
                <li key={l}>
                  <i style={{ background: LANG_COLORS[l] }} />
                  {l === 'null' ? 'Autre' : l} <sup>{n}</sup>
                </li>
              ))}
            </ul>
          </div>
          <dl className="stats hero__fade">
            <div><dt>dépôts publics</dt><dd data-count={REPOS.length}>{REPOS.length}</dd></div>
            <div><dt>langages</dt><dd data-count={stats.filter(([l]) => l !== 'null').length}>{stats.filter(([l]) => l !== 'null').length}</dd></div>
            <div><dt>mois de code</dt><dd data-count={months}>{months}</dd></div>
            <div><dt>projets en ligne</dt><dd data-count={LIVE.length}>{LIVE.length}</dd></div>
          </dl>
        </section>

        <Marquee items={['Laravel', 'React 19', 'PostgreSQL', 'Vue 3', 'Flutter', 'TypeScript', 'Java EE', 'Docker', 'Sécurité applicative', 'Astro']} />

        {/* ================= STRATES ================= */}
        <div id="strates">
          {STRATA.map((s, si) => (
            <section key={s.id} id={`strate-${s.id}`} className={`stratum stratum--${s.id}`} data-id={s.id} data-depth={s.depth} aria-labelledby={`t-${s.id}`}>
              <div className="stratum__inner">
                <header className="stratum__head">
                  <span className="stratum__num" aria-hidden="true">0{si + 1}</span>
                  <h2 id={`t-${s.id}`} className="stratum__title split">
                    <small className="mono">Strate 0{si + 1} · {s.period} · prof. −{s.depth}</small>
                    <span className="w"><span>{s.label}</span></span>
                  </h2>
                  <p className="stratum__intro reveal">{s.intro}</p>
                </header>
                {s.projects.map((p, i) => (
                  <ProjectRow key={p.repo} p={p} idx={`${si + 1}.${String(i + 1).padStart(2, '0')}`} />
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* ================= EN LIGNE (galerie horizontale) ================= */}
        <section className="gallery" id="en-ligne" aria-labelledby="t-live">
          <div className="gallery__track">
            <header className="gallery__intro">
              <p className="mono">Hors-sol</p>
              <h2 id="t-live">
                En ligne,
                <br />
                <em>maintenant.</em>
              </h2>
              <p>Ce qui a quitté le dépôt pour vivre sur le web. Faites défiler →</p>
            </header>
            {LIVE.map((p, i) => (
              <a key={p.repo} className="panel" href={p.live} rel="noopener" data-cursor="Visiter ↗">
                <span className="panel__num mono">0{i + 1}</span>
                <div className="panel__frame">
                  <div className="panel__bar mono">
                    <i /><i /><i />
                    <span>{p.live!.replace('https://', '').replace(/\/$/, '')}</span>
                  </div>
                  {p.shot ? (
                    <img src={p.shot} alt={`Page d’accueil de ${p.title}`} loading="lazy" width={1440} height={900} />
                  ) : (
                    <div className="panel__code">
                      <code>
                        dependencies:
                        <br />
                        &nbsp;&nbsp;{p.repo}: ^1.0.0
                      </code>
                    </div>
                  )}
                </div>
                <h3 className="panel__title">{p.title}</h3>
                <p className="panel__kind mono">{p.kind}</p>
              </a>
            ))}
          </div>
        </section>

        {/* ================= SISMOGRAPHE ================= */}
        <div className="seismo-band">
          <section className="seismo" id="activite" aria-labelledby="t-seismo">
            <header className="section-head">
              <p className="mono section-head__num">04</p>
              <h2 id="t-seismo" className="split"><span className="w"><span>Sismographe</span></span></h2>
              <p className="section-head__lede reveal">Chaque trait est un dépôt, posé à sa date de création. Sa hauteur suit la taille du code. Survolez ou tabulez pour lire.</p>
            </header>
            <Seismograph />
          </section>
        </div>

        {/* ================= CATALOGUE ================= */}
        <section className="catalogue" id="catalogue" aria-labelledby="t-cat">
          <header className="section-head">
            <p className="mono section-head__num">05</p>
            <h2 id="t-cat" className="split"><span className="w"><span>Catalogue</span></span> <span className="w"><span>raisonné</span></span></h2>
            <p className="section-head__lede reveal">Les {REPOS.length} dépôts, sans tri flatteur : les exercices côtoient les livraisons. Filtrez par langage.</p>
          </header>
          <Catalogue />
        </section>

        {/* ================= SAVOIR-FAIRE ================= */}
        <section className="skills" id="savoir-faire" aria-labelledby="t-skills">
          <header className="section-head">
            <p className="mono section-head__num">06</p>
            <h2 id="t-skills" className="split"><span className="w"><span>Savoir-faire</span></span></h2>
            <p className="section-head__lede reveal">Tout ce qui suit apparaît dans au moins un dépôt. Rien n’est listé « pour le CV ».</p>
          </header>
          <div className="skills__grid">
            {SKILLS.map((g, i) => (
              <div key={g.group} className="skill reveal">
                <h3>
                  <span className="mono">0{i + 1}</span>
                  {g.group}
                </h3>
                <ul>
                  {g.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ================= CONTACT ================= */}
        <section className="contact" id="contact" aria-labelledby="t-contact">
          <Marquee items={['Creusons ensemble', 'Un site à livrer', 'Une API à durcir', 'Une app à finir']} reverse />
          <div className="contact__inner">
            <p className="mono contact__kicker">07 · Contact</p>
            <h2 id="t-contact" className="contact__title split">
              <span className="w"><span>Creusons</span></span>
              <br />
              <span className="w"><span><em>ensemble.</em></span></span>
            </h2>
            <p className="contact__lede reveal">Écrivez-moi : je réponds avec un plan, pas avec un devis vague.</p>
            <div className="contact__links reveal">
              {CONFIG.email && (
                <a className="btn btn--solid btn--big" href={`mailto:${CONFIG.email}`}>
                  {CONFIG.email} <span aria-hidden="true">→</span>
                </a>
              )}
              <a className="btn btn--solid btn--big" href={CONFIG.github} rel="noopener">
                github.com/{CONFIG.handle} <span aria-hidden="true">↗</span>
              </a>
              {CONFIG.linkedin && (
                <a className="btn btn--ghost btn--big" href={CONFIG.linkedin} rel="noopener">
                  LinkedIn <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer__col">
          <p className="mono footer__label">Coupe</p>
          <ul>
            {STRATA.map((s) => (
              <li key={s.id}>
                <a href={`#strate-${s.id}`}>
                  {s.label} : {s.period}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="footer__col">
          <p className="mono footer__label">En ligne</p>
          <ul>
            {LIVE.map((p) => (
              <li key={p.repo}>
                <a href={p.live} rel="noopener">
                  {p.title} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="footer__col">
          <p className="mono footer__label">Colophon</p>
          <p>
            React, Three.js (React Three Fiber), GSAP et Lenis. Big Shoulders Display, Newsreader, JetBrains Mono. Aucun traqueur. Données tirées de l’API
            GitHub publique.
          </p>
        </div>
        <p className="footer__base mono">
          © {new Date().getFullYear()} {CONFIG.name} · fait main, couche par couche
        </p>
      </footer>
    </>
  )
}

function ProjectRow({ p, idx }: { p: Project; idx: string }) {
  const enter = () => (scene.hover = p.repo)
  const leave = () => (scene.hover = null)
  const href = p.private && p.live ? p.live : `https://github.com/mike23700/${p.repo}`
  return (
    <article className={`project${p.featured ? ' project--featured' : ''} reveal`} onMouseEnter={enter} onMouseLeave={leave} onFocus={enter} onBlur={leave}>
      <span className="project__idx mono">{idx}</span>
      <div className="project__main">
        <p className="project__kind mono">{p.kind}</p>
        <h3 className="project__title">
          <a href={p.live ?? href} rel="noopener" data-cursor={p.live ? 'Visiter ↗' : 'Code ↗'}>
            {p.title}
          </a>
        </h3>
      </div>
      <div className="project__body">
        <p className="project__summary">{p.summary}</p>
        {p.facts && (
          <dl className="facts">
            {p.facts.map(([n, l]) => (
              <div key={l}>
                <dd data-count={n}>{n}</dd>
                <dt>{l}</dt>
              </div>
            ))}
          </dl>
        )}
        <ul className="project__stack">
          {p.stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <div className="project__links">
          {(p.private ? [] : (p.links ?? [p.repo])).map((r) => (
            <a key={r} href={`https://github.com/mike23700/${r}`} rel="noopener">
              {p.links ? r : 'Voir le code'} ↗
            </a>
          ))}
          {p.live && (
            <a className="project__live" href={p.live} rel="noopener">
              {p.live.includes('play.google.com') ? 'Google Play ↗' : 'En ligne ↗'}
            </a>
          )}
        </div>
      </div>
      {p.featured && (
        <div className="ledger" aria-label="Extrait fictif du grand livre SecureBank">
          <div className="ledger__row"><span>tx 4812 · 1/4</span><span>wallet EUR (client)</span><span className="dr">− 150,00 EUR</span></div>
          <div className="ledger__row"><span>tx 4812 · 2/4</span><span>wallet EUR (exchange)</span><span className="cr">+ 150,00 EUR</span></div>
          <div className="ledger__row"><span>tx 4812 · 3/4</span><span>wallet XAF (exchange)</span><span className="dr">− 98 393 XAF</span></div>
          <div className="ledger__row"><span>tx 4812 · 4/4</span><span>wallet XAF (client)</span><span className="cr">+ 98 393 XAF</span></div>
          <div className="ledger__row"><span>Σ par devise</span><span>contrainte différée PostgreSQL</span><span>= 0 ✓</span></div>
        </div>
      )}
    </article>
  )
}
