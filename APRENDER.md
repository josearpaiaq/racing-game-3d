# Guía del proyecto — Cómo está hecho y cómo aprender con él

Este documento explica **qué se construyó**, **por qué está organizado así** y **cómo usar el
proyecto como material de estudio** para desarrollo de juegos 3D en la web.

---

## 1. Qué es este proyecto

Un juego de **conducción libre 3D en el navegador**, estilo low-poly, hecho con:

| Pieza | Para qué |
|---|---|
| **Vite + TypeScript** | Bundler y tipado estático. Recarga en caliente al desarrollar. |
| **Three.js** | Render 3D sobre WebGL (escena, cámara, luces, mallas). |
| **Rapier** (`@dimforge/rapier3d-compat`) | Motor de física en WebAssembly: choques, suspensión, vehículo. |
| **Vitest** | Tests unitarios de la lógica pura (sin navegador). |

Sin backend, sin assets externos: todo el coche y el mundo se construyen con geometrías
básicas (cajas, cilindros, conos) y los mejores tiempos se guardan en `localStorage`.

---

## 2. La idea clave de la arquitectura

Todo el diseño gira sobre una sola frase:

> **El vehículo no sabe que existe un teclado. Solo recibe _comandos_.**

```
Teclado  ──►  Comandos  ──►  Física del vehículo  ──►  Estado (posición/rotación)  ──►  Render
(input/)      (acelerar,     (vehicle/)                                                 (Three.js)
              girar, frenar)
```

Esa separación (`input → comandos → física → estado → render`) es lo que hace que un día
puedas alimentar un coche con comandos que **llegan por red** en vez de un teclado, sin
reescribir la física. Es el mismo patrón que usan los juegos multijugador reales.

### Mapa de carpetas

```
src/
├── core/        El "motor": game loop, cámara, y el ensamblador (Game.ts)
├── input/       Teclas → comandos del vehículo
├── vehicle/     Física del coche (Rapier) + su modelo visual (Three.js)
├── world/       El mapa como DATOS (mapData.ts) + el constructor de escenario
├── gameplay/    Checkpoints, cronómetro y mejores tiempos (lógica pura, testeada)
├── ui/          HUD en HTML/CSS sobre el canvas
├── style.css    Estilos del HUD
└── main.ts      Punto de entrada: inicializa Rapier y arranca el juego
```

---

## 3. Recorrido por cada módulo (qué leer y qué aprender)

Lee los archivos **en este orden**. Cada uno enseña un concepto distinto.

### 3.1 `core/GameLoop.ts` — el corazón de todo juego

El concepto más importante de un motor: **paso fijo de física, render variable**.

- La física avanza siempre en pasos de `1/60` de segundo (determinista, estable).
- El render dibuja tan rápido como pueda el monitor (60, 120, 144 Hz...).
- Entre dos pasos de física, el render **interpola** (`alpha`) para que se vea suave.

👉 *Aprendes:* por qué `requestAnimationFrame` solo no basta, qué es el "accumulator",
y por qué se limita el delta (`Math.min(..., 0.25)`) para que una pestaña en segundo plano
no provoque una avalancha de simulación.

### 3.2 `input/commands.ts` + `input/KeyboardInput.ts` — desacoplar la entrada

`VehicleCommands` es un objeto simple (`throttle`, `steering`, `handbrake`, `reset`).
`KeyboardInput` solo traduce teclas a ese objeto.

👉 *Aprendes:* a no acoplar la lógica del juego a un dispositivo concreto. El manejo del
`reset` como evento de una sola vez (one-shot) vs. teclas mantenidas es un detalle fino que
verás mucho en gamedev.

### 3.3 `vehicle/Vehicle.ts` — física de vehículos con Rapier

Un **raycast vehicle**: un chasis rígido + 4 ruedas que son rayos hacia el suelo con
resorte (suspensión). Aquí está casi toda la "sensación" del coche.

👉 *Aprendes:* fuerzas de motor/freno, dirección sensible a la velocidad, amortiguación,
y cómo guardar el estado anterior (`prevPosition`/`prevRotation`) para que el render pueda
interpolar. Las **constantes al inicio del archivo** (`ENGINE_FORCE`, `MAX_STEER`...) son tu
zona de juego para tunear el _game feel_.

### 3.4 `vehicle/VehicleVisual.ts` — modelar sin assets

El coche es solo cajas y cilindros de Three.js. Las ruedas giran y se mueven con la
suspensión leyendo el estado de la física.

👉 *Aprendes:* a separar el **cuerpo físico** (invisible, lo simula Rapier) de la **malla
visual** (lo que ves, lo dibuja Three.js), y a sincronizarlos cada frame.

### 3.5 `world/mapData.ts` — el mapa como datos, no como código

Rampas, obstáculos, árboles y rutas son **datos** (posición, tamaño, color), no código.
`world/buildWorld.ts` los lee y crea las mallas y los colisionadores.

👉 *Aprendes:* el patrón **data-driven**. Puedes editar el mundo entero sin tocar lógica de
sistemas — la base de cualquier editor de niveles.

### 3.6 `gameplay/` — la lógica pura y testeable

- `RouteTracker.ts` — máquina de estados de los checkpoints (cruzar en orden, reiniciar...).
- `Stopwatch.ts` — cronómetro sobre un reloj externo (no usa `Date.now()` por dentro).
- `bestTimes.ts` — guardar/leer mejores tiempos y formatear `m:ss.mmm`.
- `CheckpointSystem.ts` — pega lo anterior con la escena y el HUD.

👉 *Aprendes:* a **separar la lógica de juego del motor gráfico** para poder testearla sin
navegador. Fíjate cómo `Stopwatch` recibe el tiempo como parámetro y `bestTimes` recibe un
`KeyValueStore`: eso es **inyección de dependencias** para que los tests usen un reloj y un
almacenamiento falsos. Mira los `.test.ts` al lado de cada archivo.

### 3.7 `core/ChaseCamera.ts` — cámara en tercera persona

Sigue al coche por detrás con suavizado exponencial (`1 - exp(-k·dt)`), y solo copia el
giro horizontal (yaw) para que los saltos y vuelcos no mareen.

👉 *Aprendes:* suavizado independiente del framerate (clave: usar `dt`, no un factor fijo).

### 3.8 `ui/Hud.ts` — interfaz sin librerías

HUD en HTML/CSS encima del canvas, manipulando el DOM directamente.

👉 *Aprendes:* que no necesitas React para un HUD; a veces el DOM plano es lo correcto.

### 3.9 `core/Game.ts` + `main.ts` — el ensamblador

`Game.ts` crea el renderer, la escena, las luces, la física y conecta todo en el game loop.
`main.ts` inicializa Rapier (es WASM, requiere `await RAPIER.init()`) y arranca.

👉 *Aprendes:* cómo se cablea un juego completo y el orden de inicialización.

---

## 4. Cómo trabajar con el proyecto

```bash
npm install        # instalar dependencias (una vez)
npm run dev        # servidor de desarrollo → http://localhost:5173
npm test           # tests unitarios + smoke test de física
npm run build      # typecheck + build de producción
```

**Controles:** WASD / flechas para conducir, Espacio = freno de mano, R = reposicionar.

---

## 5. Ejercicios para aprender (de fácil a difícil)

Cada uno toca un módulo concreto. El orden sube en dificultad.

1. **Tunear el coche** (`vehicle/Vehicle.ts`): cambia `ENGINE_FORCE`, `MAX_STEER` o
   `MAX_SPEED` y siente la diferencia. *Concepto: game feel.*
2. **Editar el mundo** (`world/mapData.ts`): añade una rampa gigante o una ruta nueva de
   checkpoints. No tocas código de sistemas. *Concepto: data-driven design.*
3. **Repintar el coche** (`vehicle/VehicleVisual.ts`): cambia colores, añade un alerón
   (otra caja). *Concepto: composición de mallas.*
4. **Nuevo comando** (`input/`): añade un "boost" (turbo) — primero el campo en
   `VehicleCommands`, luego la tecla, luego la fuerza extra en `Vehicle`. *Concepto: por qué
   el flujo input→comando→física hace fácil añadir acciones.*
5. **Mini-mapa o cuentavueltas** (`gameplay/` + `ui/`): añade lógica nueva con su test en
   Vitest antes de tocar la parte visual. *Concepto: TDD de lógica de juego.*
6. **Cámara alternativa** (`core/ChaseCamera.ts`): una tecla que cambie entre cámara
   cercana y lejana, o una vista cenital. *Concepto: interpolación y suavizado.*

> Regla de oro de este proyecto: **si algo se puede testear sin navegador, va en `gameplay/`
> con su `.test.ts`. Si necesita pintar o simular física, se valida jugando.**

---

## 6. Para profundizar

- **Three.js** — manual oficial (Fundamentals) y los ejemplos de three.js.
- **Rapier** — guía de "Vehicle controller" y "Rigid bodies / Colliders".
- **Game loop / fixed timestep** — el artículo clásico *"Fix Your Timestep!"* de Glenn
  Fiedler explica exactamente lo que hace `core/GameLoop.ts`.
- **Hacia multijugador (fase 2)** — busca *client-side prediction* y *server reconciliation*;
  verás por qué este proyecto ya separa `input → comandos → física`.
