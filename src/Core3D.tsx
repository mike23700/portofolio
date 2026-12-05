import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { LANG_COLORS, REPOS, STRATA } from './data/content'
import { scene, reducedMotion } from './store'

/* La carotte : un disque par dépôt, du plus récent (en haut) au plus ancien.
   Épaisseur = log de la taille du code ; couleur = langage. */

const GAP = 0.035
const RADIUS = 1

function stratumOf(name: string, created: string) {
  for (const s of STRATA) {
    if (s.projects.some((p) => p.repo === name || p.links?.includes(name))) return s.id
  }
  if (created >= '2026-06') return 'surface'
  if (created >= '2025-11') return 'sediment'
  return 'fondations'
}

type Disc = { name: string; color: THREE.Color; h: number; y: number; stratum: string }

function useDiscs() {
  return useMemo(() => {
    const sorted = [...REPOS].sort((a, b) => b[1].localeCompare(a[1]))
    const discs: Disc[] = []
    let y = 0
    for (const [name, created, lang, size] of sorted) {
      const h = 0.14 + Math.log10(size + 10) * 0.085
      discs.push({ name, color: new THREE.Color(LANG_COLORS[String(lang)]), h, y: y - h / 2, stratum: stratumOf(name, created) })
      y -= h + GAP
    }
    const total = -y
    for (const d of discs) d.y += total / 2 // centre la carotte sur l'origine
    return { discs, total }
  }, [])
}

function DiscMesh({ d }: { d: Disc }) {
  const ref = useRef<THREE.Mesh>(null)
  const mat = useRef<THREE.MeshStandardMaterial>(null)

  useFrame((_, dt) => {
    const m = ref.current
    const k = Math.min(1, dt * 6)
    if (!m || !mat.current) return
    const inStrata = scene.heroOut > 0.6
    const lit = inStrata && scene.active === d.stratum
    const hovered = scene.hover === d.name
    // Le disque survolé sort de la carotte, comme un échantillon qu'on extrait
    m.position.x += ((hovered ? 0.9 : 0) - m.position.x) * k
    const s = hovered ? 1.12 : 1
    m.scale.x += (s - m.scale.x) * k
    m.scale.z += (s - m.scale.z) * k
    const e = hovered ? 0.55 : lit ? 0.18 : 0
    mat.current.emissiveIntensity += (e - mat.current.emissiveIntensity) * k
    const o = !inStrata || lit || hovered ? 1 : 0.28
    mat.current.opacity += (o - mat.current.opacity) * k
  })

  return (
    <mesh ref={ref} position={[0, d.y, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[RADIUS, RADIUS, d.h, 64, 1]} />
      <meshStandardMaterial ref={mat} color={d.color} emissive={d.color} emissiveIntensity={0} roughness={0.82} metalness={0.05} transparent />
    </mesh>
  )
}

/* Tube technique en fil de fer autour de la carotte, et repères de profondeur */
function Casing({ total }: { total: number }) {
  const ticks = useMemo(() => {
    const pts: number[] = []
    const n = 24
    for (let i = 0; i <= n; i++) {
      const y = total / 2 - (i / n) * total
      const w = i % 4 === 0 ? 0.38 : 0.18
      pts.push(RADIUS + 0.28, y, 0, RADIUS + 0.28 + w, y, 0)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return g
  }, [total])

  return (
    <group>
      <mesh>
        <cylinderGeometry args={[RADIUS + 0.16, RADIUS + 0.16, total + 0.5, 28, 1, true]} />
        <meshBasicMaterial color="#17130f" wireframe transparent opacity={0.07} />
      </mesh>
      <lineSegments geometry={ticks}>
        <lineBasicMaterial color="#b8431a" transparent opacity={0.7} />
      </lineSegments>
    </group>
  )
}

function Rig() {
  const { discs, total } = useDiscs()
  const group = useRef<THREE.Group>(null)
  const spin = useRef<THREE.Group>(null)
  const { camera, viewport, size } = useThree()
  const still = reducedMotion()

  useFrame((_, dt) => {
    const g = group.current
    const sp = spin.current
    if (!g || !sp) return
    const t = THREE.MathUtils.smoothstep(scene.heroOut, 0, 1)
    const narrow = size.width < 720

    // Hero : couchée en diagonale ; strates : debout, dans la colonne de droite
    const rotZ = THREE.MathUtils.lerp(narrow ? -1.32 : -1.3, 0, t)
    const x = THREE.MathUtils.lerp(narrow ? 0 : viewport.width * 0.1, viewport.width * 0.29, t)
    const yHero = narrow ? -viewport.height * 0.36 : viewport.height * 0.04
    // En strates, la caméra descend le long de la carotte avec le défilement
    const yStrata = -(total / 2 - 1.2) + scene.progress * (total - 2.4)
    const y = THREE.MathUtils.lerp(yHero, yStrata, t)

    const k = Math.min(1, dt * 4)
    g.rotation.z += (rotZ - g.rotation.z) * k
    g.position.x += (x - g.position.x) * k
    g.position.y += (y - g.position.y) * k
    g.scale.setScalar(THREE.MathUtils.lerp(narrow ? 0.42 : 0.6, 1.05, t))

    if (!still) sp.rotation.y += dt * 0.18
    // Légère inclinaison qui suit la souris
    g.rotation.x += (scene.mouseY * 0.12 - g.rotation.x) * k
    camera.position.x += (scene.mouseX * 0.35 - camera.position.x) * k
    camera.lookAt(camera.position.x * 0.5, 0, 0)
  })

  return (
    <group ref={group}>
      <group ref={spin}>
        {discs.map((d) => (
          <DiscMesh key={d.name} d={d} />
        ))}
      </group>
      <Casing total={total} />
    </group>
  )
}

export default function Core3D() {
  return (
    <Canvas
      className="core3d"
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 14], fov: 32 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.9} color="#f3e8d6" />
      <directionalLight position={[4, 6, 6]} intensity={2.1} color="#fff1dc" />
      <directionalLight position={[-6, -2, 3]} intensity={0.6} color="#d9a441" />
      <Rig />
    </Canvas>
  )
}
