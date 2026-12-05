/* État partagé entre le DOM (GSAP / Lenis) et la scène 3D, lu à chaque image
   dans useFrame : un objet mutable, sans rendu React. */
export const scene = {
  heroOut: 0, // 0 = hero plein écran, 1 = hero quitté
  progress: 0, // avancement dans les strates (0 → 1)
  active: 'surface' as string,
  hover: null as string | null, // dépôt survolé dans la liste
  mouseX: 0,
  mouseY: 0,
  compact: false, // mobile : la carotte reste dans le hero
}

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
