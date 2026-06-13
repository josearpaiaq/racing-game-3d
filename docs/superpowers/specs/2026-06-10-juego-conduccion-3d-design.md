# Diseño — Juego de conducción libre 3D

**Fecha:** 2026-06-10
**Estado:** Pendiente de revisión final

## Concepto

Juego de conducción libre en navegador web, estilo low-poly colorido. El jugador conduce un vehículo por un mapa abierto con rampas para saltar y hacer acrobacias, y rutas de checkpoints que puede activar para correr contrarreloj contra su mejor tiempo.

- **Versión 1:** un solo jugador, sin backend.
- **Fase 2 (futura):** multijugador en línea. La arquitectura de v1 queda preparada, pero no se implementa nada de red.

## Decisiones tomadas

| Tema | Decisión |
|---|---|
| Género | Carreras / vehículos, estilo libre (mundo abierto) |
| Plataforma | Navegador web |
| Multijugador | Primero un jugador; multi en fase 2 |
| Estilo visual | Low-poly / colorido, sin assets externos |
| Actividades v1 | Conducción libre con rampas + checkpoints contrarreloj |
| Stack | Vite + TypeScript + Three.js + Rapier (opción A, aprobada) |

## Stack técnico

- **Vite + TypeScript** — base del proyecto y bundler.
- **Three.js** — render 3D. Librería web 3D más usada, comunidad enorme.
- **Rapier** (`@dimforge/rapier3d`) — motor de física en WebAssembly. Maneja la física del vehículo, rampas y saltos.
- **Vitest** — tests unitarios de la lógica pura.
- Sin backend ni base de datos en v1. Persistencia de mejores tiempos en `localStorage`.

## Arquitectura

Módulos con responsabilidades separadas:

### `core/`
Game loop con física a paso fijo y render a paso variable (interpolación). Gestión de la escena de Three.js y del mundo de Rapier.

### `vehicle/`
- Física del auto con el *raycast vehicle* de Rapier: un chasis rígido + 4 ruedas por raycast.
- Modelo visual low-poly construido con geometrías básicas de Three.js (cajas, cilindros) — sin modelos descargados.
- El vehículo recibe **comandos** (acelerar, girar, frenar), nunca eventos de teclado directos.

### `world/`
Terreno, rampas, obstáculos y decoración. El contenido del mapa se define en un **archivo de datos** (posiciones, tamaños, tipos), no hardcodeado en la lógica, para poder editar el mapa sin tocar código de sistemas.

### `gameplay/`
Sistema de checkpoints contrarreloj:
- Cada ruta tiene un checkpoint de inicio y una secuencia ordenada.
- Al cruzar el inicio arranca el cronómetro; al completar la secuencia se detiene.
- El mejor tiempo por ruta se guarda en `localStorage`.
- Salirse de la ruta no penaliza; los checkpoints deben cruzarse en orden.

### `input/`
Teclado: WASD / flechas para conducir, espacio para freno de mano. Desacoplado del vehículo: traduce teclas a comandos. **Clave para el multi futuro:** un vehículo remoto se alimentará de comandos que llegan por red usando la misma interfaz.

### `ui/`
HUD en HTML/CSS superpuesto al canvas: velocímetro, cronómetro de la ruta activa, mejores tiempos. Sin librerías de UI.

## Cámara

Tercera persona que sigue al vehículo con suavizado (lerp de posición y orientación).

## Preparación para multijugador (solo diseño, no implementación)

- Estado del vehículo serializable: posición, rotación, velocidades.
- Separación estricta input → comandos → física.
- Nada de WebSockets, servidor ni sincronización en v1.

## Pruebas

- **Vitest** para lógica pura: secuencia de checkpoints, cronómetro, guardado/lectura de mejores tiempos.
- Física, render y "game feel" se validan jugando manualmente.

## Fuera de alcance (v1)

- Multijugador (en línea o pantalla dividida).
- IA de oponentes.
- Misiones, coleccionables.
- Modelos 3D externos, texturas, audio.
- Soporte móvil / táctil.

## Próximo paso

Revisar este documento y, una vez aprobado, crear el plan de implementación detallado.
