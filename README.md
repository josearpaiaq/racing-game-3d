# 🏎️ Racing Game 3D

Un juego de **conducción libre en 3D** que corre directamente en el navegador. Conduce un
coche low-poly por un mundo abierto, salta rampas, haz acrobacias y compite **contrarreloj
contra tu mejor tiempo** en rutas de checkpoints.

Sin instalaciones, sin cuentas, sin servidores: todo ocurre en tu navegador.

---

## 🎮 Para jugar (no necesitas saber programar)

1. Abre una terminal en la carpeta del proyecto.
2. La primera vez, instala lo necesario:
   ```bash
   npm install
   ```
3. Arranca el juego:
   ```bash
   npm run dev
   ```
4. Abre en tu navegador la dirección que aparece (normalmente **http://localhost:5173**).

### Controles

| Tecla | Acción |
|---|---|
| **W / ↑** | Acelerar |
| **S / ↓** | Frenar / marcha atrás |
| **A / ←** y **D / →** | Girar |
| **Espacio** | Freno de mano |
| **R** | Reposicionar el coche (si te volcaste o caíste) |

### Cómo se juega

- **Conducción libre:** explora el mapa, sube las rampas de colores y haz saltos.
- **Contrarreloj:** cada ruta tiene un **anillo de inicio** que brilla. Cruza ese anillo
  para arrancar el cronómetro y luego pasa por el resto de los anillos **en orden**. Al
  completar la ruta se guarda tu tiempo.
- **Tu récord** de cada ruta se conserva en el navegador (panel arriba a la derecha). Vuelve
  a intentarlo para batirlo. Cruzar el anillo de inicio otra vez reinicia el intento.

> Salirte de la ruta no penaliza; solo tienes que cruzar los anillos en el orden correcto.

---

## 🛠️ Para desarrolladores

### Stack técnico

| Tecnología | Rol |
|---|---|
| **[Vite](https://vitejs.dev/)** + **TypeScript** | Bundler, servidor de desarrollo y tipado estático. |
| **[Three.js](https://threejs.org/)** | Render 3D sobre WebGL: escena, cámara, luces y mallas. |
| **[Rapier](https://rapier.rs/)** (`@dimforge/rapier3d-compat`) | Motor de física en WebAssembly: colisiones, suspensión y vehículo. |
| **[Vitest](https://vitest.dev/)** | Tests unitarios de la lógica pura, sin navegador. |

No hay backend ni base de datos: los mejores tiempos se guardan en `localStorage`. Todos los
modelos (coche, rampas, árboles) se construyen con geometrías básicas — **sin assets externos**.

### Comandos

```bash
npm install      # Instalar dependencias (una vez)
npm run dev      # Servidor de desarrollo con recarga en caliente → http://localhost:5173
npm test         # Tests unitarios + smoke test de física
npm run build    # Typecheck (tsc) + build de producción a dist/
npm run preview  # Servir el build de producción localmente
```

### Arquitectura en una frase

> **El vehículo no conoce el teclado. Solo recibe _comandos_.**

```
Teclado  ──►  Comandos  ──►  Física (Rapier)  ──►  Estado  ──►  Render (Three.js)
(input/)      (acelerar,     (vehicle/)            (pos/rot)
              girar, frenar)
```

Esta separación `input → comandos → física → estado → render` mantiene el código desacoplado
y deja la puerta abierta a multijugador en el futuro (un coche remoto se alimentaría de
comandos llegados por red usando la misma interfaz).

### Estructura del proyecto

```
src/
├── core/        Game loop a paso fijo, cámara en 3ª persona y ensamblador (Game.ts)
├── input/       Traduce teclas a comandos del vehículo
├── vehicle/     Física del coche (raycast vehicle de Rapier) + modelo visual low-poly
├── world/       El mapa como DATOS (mapData.ts) + constructor de escenario y colisiones
├── gameplay/    Checkpoints, cronómetro y mejores tiempos (lógica pura, con tests)
├── ui/          HUD en HTML/CSS sobre el canvas
├── style.css    Estilos del HUD
└── main.ts      Punto de entrada: inicializa Rapier (WASM) y arranca el juego
```

### Detalles técnicos destacados

- **Game loop con paso fijo:** la física avanza en pasos de `1/60 s` (determinista) mientras
  el render interpola entre estados para verse suave a cualquier framerate. Ver
  `src/core/GameLoop.ts`.
- **Vehículo raycast:** chasis rígido + 4 ruedas por raycast con suspensión, dirección
  sensible a la velocidad y fuerzas de motor/freno. Las constantes de _game feel_ están al
  inicio de `src/vehicle/Vehicle.ts`.
- **Mundo data-driven:** todo el mapa vive en `src/world/mapData.ts`. Editar el nivel no
  requiere tocar código de sistemas.
- **Lógica testeable:** el módulo `gameplay/` está aislado del motor gráfico y usa inyección
  de dependencias (reloj y almacenamiento) para poder testearse sin navegador.

### Tests

```bash
npm test
```

Cubren la lógica pura de juego (secuencia de checkpoints, cronómetro, guardado/lectura de
mejores tiempos) y un *smoke test* que corre la física real de Rapier en modo headless para
verificar que el coche arranca, frena, gira y se reposiciona. El _game feel_ (sensación de
conducción y cámara) se valida jugando.

---

## 📚 Aprender con este proyecto

Si quieres usar el código como material de estudio de desarrollo de juegos 3D web, hay una
guía dedicada en **[`APRENDER.md`](./APRENDER.md)**: recorrido módulo por módulo, qué
concepto enseña cada archivo, en qué orden leerlos y ejercicios graduados.

## 🗺️ Alcance

**Incluido (v1):** un jugador, conducción libre, rampas, rutas de checkpoints contrarreloj y
persistencia de récords.

**Fuera de alcance (v1):** multijugador, IA de oponentes, misiones, audio, modelos 3D
externos y soporte móvil/táctil. La arquitectura queda preparada para multijugador, pero no
se implementa nada de red.
