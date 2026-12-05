# Strates : portfolio de Michel Kengne (mike23700)

Portfolio en coupe géologique : chaque dépôt GitHub est une couche d'une carotte 3D, de la surface (2026) aux fondations (2025).

- React 19 + Vite + TypeScript
- Three.js via React Three Fiber (carotte 3D, chargée à part)
- GSAP ScrollTrigger + Lenis (défilement fluide, galerie horizontale)

## Développer

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # sortie dans dist/
```

## Modifier le contenu

Tout est dans `src/data/content.ts` :
- `CONFIG` : nom, rôle, lieu, e-mail, LinkedIn (vide = masqué) ;
- `STRATA` : projets mis en avant, par strate ;
- `REPOS` : les dépôts publics (sismographe, catalogue, carotte 3D) ;
- `SKILLS` : savoir-faire.

Les captures des sites en ligne sont dans `public/shots/` (WebP, 1440×900).

## Déploiement

Vercel détecte Vite automatiquement (build `npm run build`, sortie `dist`).
