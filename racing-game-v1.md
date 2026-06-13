# Plan — Juego de conducción 3D (v1)

## Objetivo
Implementar la v1 según `docs/superpowers/specs/2026-06-10-juego-conduccion-3d-design.md`: conducción libre low-poly en navegador con rampas y rutas de checkpoints contrarreloj.

## Tareas
- [x] 1. Scaffold: Vite + TypeScript + deps (three, @dimforge/rapier3d-compat, vitest) → Verificar: `npm run dev` sirve la página
- [x] 2. `core/`: game loop con física a paso fijo + escena Three.js + mundo Rapier → Verificar: canvas renderiza suelo y cielo
- [x] 3. `input/`: teclado → comandos (WASD/flechas, espacio freno de mano, R reposicionar) → Verificar: typecheck + uso en juego
- [x] 4. `vehicle/`: raycast vehicle de Rapier + modelo visual low-poly con geometrías básicas → Verificar: el auto se conduce
- [x] 5. `world/`: mapa definido por datos (rampas, obstáculos, árboles) → Verificar: aparecen en escena con colisión
- [x] 6. `gameplay/`: rutas de checkpoints + cronómetro + mejores tiempos en localStorage → Verificar: `npm test` en verde
- [x] 7. `ui/` + cámara: HUD (velocímetro, cronómetro, mejores tiempos, mensajes) + cámara en tercera persona con suavizado → Verificar: HUD visible y actualizándose
- [x] 8. Verificación final: `npm test` + `npm run build` + dev server respondiendo

## Hecho cuando
- [x] Tests y build en verde; el juego corre en el navegador con conducción libre, saltos por rampas y contrarreloj contra el mejor tiempo.

## Notas
- Sin backend, sin assets externos, sin red (multi queda solo como separación input → comandos → física).
- "Game feel" (física/cámara) se valida jugando manualmente, como indica el diseño.
