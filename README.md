<h1 align="center">Anatomy</h1>

<p align="center"><b>Una skill de Claude que explica una idea construyéndola como un objeto real y funcional.</b><br>También corre en Antigravity, OpenCode, Codex y MiniMax Code.<br>Figuras isométricas interactivas y cuidadas, con muchas piezas pequeñas y precisas, en SVG, WebGL y 3D.</p>

<p align="center">
  <a href="https://code.claude.com/docs/en/skills"><img src="https://img.shields.io/badge/Claude_Code-skill-1b1b19?style=flat-square&logo=claude&logoColor=white" alt="Skill de Claude Code"></a>
  <a href="https://agentskills.io"><img src="https://img.shields.io/badge/Agent_Skills-compatible-1b1b19?style=flat-square" alt="Compatible con Agent Skills"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-1b1b19?style=flat-square" alt="Licencia MIT"></a>
  <a href="#requisitos"><img src="https://img.shields.io/badge/node-%E2%89%A5%2020.10-1b1b19?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node 20.10 o superior"></a>
  <a href="#requisitos"><img src="https://img.shields.io/badge/dependencies-0-1b1b19?style=flat-square" alt="Sin dependencias"></a>
  <a href="https://github.com/Meiklabs/anatomy/actions/workflows/ci.yml"><img src="https://github.com/Meiklabs/anatomy/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
</p>

<p align="center">
  <a href="https://skills.wheresryan.sh/anatomy"><img src="https://img.shields.io/badge/Website-skills.wheresryan.sh%2Fanatomy-1b1b19?style=for-the-badge" alt="Sitio web: skills.wheresryan.sh/anatomy"></a>
  &nbsp;
  <a href="https://github.com/Meiklabs/anatomy/archive/refs/heads/main.zip"><img src="https://img.shields.io/badge/Download-ZIP-1b1b19?style=for-the-badge&logo=github&logoColor=white" alt="Descargar ZIP"></a>
  &nbsp;
  <a href="#instalación"><img src="https://img.shields.io/badge/Install-npx_skills_add-d7d7d0?style=for-the-badge&labelColor=1b1b19&logo=npm&logoColor=white" alt="Instalar con npx"></a>
</p>

<p align="center">
  <a href="#inicio-rápido">Inicio rápido</a> ·
  <a href="#galería">Galería</a> ·
  <a href="#qué-genera">Qué genera</a> ·
  <a href="#instalación">Instalación</a> ·
  <a href="#uso">Uso</a> ·
  <a href="#ejemplos">Ejemplos</a> ·
  <a href="#cómo-funciona">Cómo funciona</a> ·
  <a href="#límites">Límites</a>
</p>

<p align="center">
  <img src=".github/assets/raptor-engine-firing.webp" width="640" alt="Dibujo isométrico de un motor cohete Raptor 2 colgado en un banco de pruebas, encendido: una pluma de escape roja, dibujada con un shader WebGL, cae sobre la placa base del banco. La tarjeta dice Fig 1, banco de pruebas Raptor 2, Pc 300 bar, 230 tf.">
</p>

<p align="center"><sub><code>examples/raptor-engine</code>, tema claro, encendido. El motor y el banco son SVG; la pluma es un shader WebGL en la misma cámara isométrica.</sub></p>

---

Pídele a Claude una figura que explique una idea técnica y Anatomy hace que invente una cosa física cuyo funcionamiento *es* el concepto. Una clave de caché que se salta el trabajo cuando nada cambió se convierte en una cerradura de pines que solo gira cuando todos los pines coinciden. Un solo contexto de GPU que atiende muchos canvas se convierte en un plotter de pórtico cuyo único cabezal de impresión visita 16 pocillos.

Después Claude construye esa cosa con decenas de piezas sólidas, pequeñas y sombreadas, la pone en una tarjeta enmarcada con título, pista y lectura en vivo, hace que se mueva con calma bajo el puntero y el teclado, y revisa su propio trabajo haciendo zoom en cada unión. Cada número que muestra la figura sale del mismo modelo pequeño que mueve sus piezas.

## Inicio rápido

```sh
npx skills add Meiklabs/anatomy -g
```

La CLI pregunta qué agentes configurar (Claude Code, Antigravity, OpenCode, Codex, MiniMax Code). Para saltarte la pregunta, agrega `-a claude-code`, `-a antigravity`, `-a opencode`, `-a codex` o `-a minimax-code`.

Luego, en Claude Code:

```text
/anatomy explain how a token bucket rate limiter works, interactive
```

Para Antigravity, OpenCode, Codex o MiniMax Code, apunta a ese agente: `-a antigravity`, `-a opencode`, `-a codex` o `-a minimax-code`. Antigravity, OpenCode y MiniMax Code aceptan el mismo comando `/anatomy`; en Codex escribe `$anatomy`.

Eso es todo. Sin claves de API y nada que `npm install`: el kit usa solo módulos integrados de Node.

## Galería

<table>
  <tr>
    <td width="50%"><img src=".github/assets/raptor-engine-apart.webp" alt="El motor Raptor 2 desarmado en su banco de pruebas: sus ensambles, tuberías y arnés quedan separados entre los postes del banco."></td>
    <td width="50%"><img src=".github/assets/ripple-tank.webp" alt="Un tanque de ondas escolar sobre cuatro patas altas, con una lámpara en un brazo por encima. Dos agitadores sobre una barra vibrante generan ondas que interfieren, y sus cáusticas se proyectan sobre la pantalla de papel bajo el tanque."></td>
  </tr>
  <tr>
    <td><sub><b>raptor-engine</b>: pasa el puntero para desarmarlo en 11 ensambles. Una auditoría demuestra que ninguna tubería atraviesa nada, en reposo, desarmado y en cada cuadro intermedio.</sub></td>
    <td><sub><b>ripple-tank</b>: aparato en SVG sobre dos capas WebGL (luz de la lámpara y cáusticas sobre el papel, reflejos en el agua), manejadas por un modelo de dispersión y óptica.</sub></td>
  </tr>
  <tr>
    <td><img src=".github/assets/turning-dial.webp" alt="Un dial de combinación sobre una placa de puerta elevada. Una pequeña mano robótica de oro y cromo descansa sobre el dial y gira con él; una luz verde brilla bajo una yema del dedo."></td>
    <td><img src=".github/assets/dial-indicator.webp" alt="Un indicador de carátula sobre un soporte por encima de una placa base con una regla. Su palpador se apoya en uno de tres bloques patrón sobre un carro deslizante."></td>
  </tr>
  <tr>
    <td><sub><b>turning-dial</b>: el modo 3D (beta). Unas 90 piezas se reproyectan y se vuelven a sombrear en cada cuadro mientras arrastras el dial.</sub></td>
    <td><sub><b>dial-indicator</b>: el ejemplo más pequeño, unas 300 líneas. Pasa el puntero para deslizar el carro; la aguja lee cada bloque.</sub></td>
  </tr>
</table>

Todas las capturas son del tema claro de una página en [`examples/`](examples), tomadas con el propio [`scripts/capture.mjs`](scripts/capture.mjs) y [`scripts/drive.mjs`](scripts/drive.mjs) de la skill. Las páginas ya compiladas están en el repositorio: abre cualquier `.html` de `examples/` para probarlo.

## Qué genera

Tres tipos de figura. Los tres comparten un mismo kit, una misma cámara y un mismo conjunto de reglas de oficio.

| Tipo | Qué es | Ejemplo |
|---|---|---|
| **SVG** | El núcleo. Piezas isométricas sólidas con sombreado de cuatro tonos, pintadas de atrás hacia adelante, en una tarjeta con lectura en vivo y movimiento suavizado. Se entrega como página HTML autónoma, como archivo `.svg` suelto con sus estilos embebidos, o como componentes de React/Next.js. | `dial-indicator`, `desk-computer`, `arcade-cabinet`, `test-rig` |
| **SVG + WebGL** | Para lo que las líneas no pueden dibujar: fuego, escape, agua, cáusticas, luz de lámpara, brillo, vapor. El shader corre en un canvas entre un SVG trasero y uno delantero, en la propia cámara isométrica de la figura, así que queda dentro del dibujo. El SVG se sigue leyendo sin WebGL. | `raptor-engine`, `ripple-tank` |
| **3D** <sup>beta</sup> | Piezas que giran en 3D real: un dial o un plato giratorio que da vueltas, dedos que se flexionan, una pieza que se desprende y cae. Las piezas móviles se reproyectan y se vuelven a sombrear con las reglas del kit en cada cuadro; el resto de la figura queda como arte estático. | `turning-dial` |

Cada figura es clara u oscura. Claro es el tema para el que la skill diseña primero, shaders incluidos.

### OVA: la figura como objeto de aprendizaje

Pide un OVA (objeto virtual de aprendizaje), un learning object o algo para subir a Moodle, y la skill envuelve una figura terminada en una página didáctica: objetivos, la figura interactiva, 2–4 secciones de contenido, una actividad hecha con los propios controles de la figura y una autoevaluación de 3–5 preguntas con retroalimentación en cada opción. La página encuentra sola la API del LMS y reporta puntaje, estado e interacciones; `scripts/ova.mjs` escribe el manifiesto SCORM 1.2 con sus metadatos LOM y un zip que el LMS importa.

```js
const html = ovaPage({ meta, plate: figure.body, script: figure.script, intro, objectives, sections, activity, quiz });
writeOva({ dir: "ova", meta, files: [{ name: "index.html", content: html }] });
```

`examples/ova-dial-indicator/` es un OVA completo en español sobre el indicador de carátula, y `references/ova.md` tiene las reglas.

## Instalación

Anatomy es una [Agent Skill](https://agentskills.io) estándar: una carpeta con un `SKILL.md` en la raíz. Este repositorio es esa carpeta. Elige una forma de entrada:

| | Comando | Se instala en |
|---|---|---|
| **CLI de skills**, para ti (Claude Code) | `npx skills add Meiklabs/anatomy -g -a claude-code` | `~/.claude/skills/anatomy` |
| **CLI de skills**, para ti (Antigravity) | `npx skills add Meiklabs/anatomy -g -a antigravity` | `~/.gemini/antigravity/skills/anatomy` |
| **CLI de skills**, para ti (OpenCode) | `npx skills add Meiklabs/anatomy -g -a opencode` | `~/.config/opencode/skills/anatomy` |
| **CLI de skills**, para ti (Codex) | `npx skills add Meiklabs/anatomy -g -a codex` | `~/.agents/skills/anatomy` |
| **CLI de skills**, para ti (MiniMax Code) | `npx skills add Meiklabs/anatomy -g -a minimax-code` | `~/.minimax/skills/anatomy` |
| **CLI de skills**, para un proyecto | `npx skills add Meiklabs/anatomy` | `.claude/skills/anatomy` para Claude Code, `.agents/skills/anatomy` para Antigravity, OpenCode y Codex, `.minimax/skills/anatomy` para MiniMax Code |
| **git**, para ti (Claude Code) | `git clone https://github.com/Meiklabs/anatomy.git ~/.claude/skills/anatomy` | `~/.claude/skills/anatomy` |
| **git**, para ti (Antigravity) | `git clone https://github.com/Meiklabs/anatomy.git ~/.gemini/antigravity/skills/anatomy` | `~/.gemini/antigravity/skills/anatomy` |
| **git**, para ti (OpenCode) | `git clone https://github.com/Meiklabs/anatomy.git ~/.config/opencode/skills/anatomy` | `~/.config/opencode/skills/anatomy` |
| **git**, para ti (Codex) | `git clone https://github.com/Meiklabs/anatomy.git ~/.agents/skills/anatomy` | `~/.agents/skills/anatomy` |
| **git**, para ti (MiniMax Code) | `git clone https://github.com/Meiklabs/anatomy.git ~/.minimax/skills/anatomy` | `~/.minimax/skills/anatomy` |
| **git**, para un proyecto | `git clone https://github.com/Meiklabs/anatomy.git .claude/skills/anatomy` | `.claude/skills/anatomy` (Claude Code y OpenCode) o `.agents/skills/anatomy` (Antigravity, OpenCode, Codex y MiniMax Code) |
| **Descarga**, sin git | ver abajo | cualquiera de las carpetas de arriba |

<details>
<summary><b>Con la CLI de skills</b></summary>

<br>

La CLI de [`skills`](https://github.com/vercel-labs/skills) encuentra el `SKILL.md` en la raíz de este repositorio y lo instala como `anatomy`. Por defecto se instala en el proyecto actual y pregunta qué agentes configurar. `-g` la instala para tu usuario y `-a claude-code` configura solo Claude Code. Usa `-a antigravity`, `-a opencode`, `-a codex` o `-a minimax-code` para configurar solo Antigravity, OpenCode, Codex o MiniMax Code.

La CLI copia todo el repositorio, ejemplos incluidos (unos 27 MB). Necesita un Node.js reciente: la versión 1.7.1 de la CLI pide 22.20 o superior.

</details>

<details>
<summary><b>Con git</b></summary>

<br>

Clona el repositorio dentro de una de las carpetas de skills, de modo que `SKILL.md` quede en `<carpeta de skills>/anatomy/SKILL.md`. Para Claude Code usa `~/.claude/skills/anatomy` o `.claude/skills/anatomy`. Para Antigravity usa `~/.gemini/antigravity/skills/anatomy` o `.agents/skills/anatomy`. Para OpenCode usa `~/.config/opencode/skills/anatomy` o `.opencode/skills/anatomy`; OpenCode también lee las carpetas de Claude Code y `.agents`. Para Codex usa `~/.agents/skills/anatomy` o `.agents/skills/anatomy`. Para MiniMax Code usa `~/.minimax/skills/anatomy` (o `$MINIMAX_DATA_DIR/skills/anatomy` si moviste su carpeta de datos) o `.minimax/skills/anatomy`; MiniMax Code también lee las carpetas de Claude Code, Codex y `.agents`. En una instalación por proyecto, commitea la carpeta para que tu equipo también la tenga. Para actualizar más adelante, haz `git pull` dentro de esa carpeta.

</details>

<details>
<summary><b>Descarga, sin git</b></summary>

<br>

[Descarga el ZIP](https://github.com/Meiklabs/anatomy/archive/refs/heads/main.zip), descomprímelo, renombra la carpeta de `anatomy-main` a `anatomy` y muévela a `~/.claude/skills/` (Claude Code), `~/.gemini/antigravity/skills/` (Antigravity), `~/.config/opencode/skills/` (OpenCode), `~/.agents/skills/` (Codex) o `~/.minimax/skills/` (MiniMax Code).

O en una línea, en macOS o Linux:

```sh
mkdir -p ~/.claude/skills/anatomy && curl -L https://github.com/Meiklabs/anatomy/archive/refs/heads/main.tar.gz | tar -xz --strip-components=1 -C ~/.claude/skills/anatomy
```

Para Antigravity, OpenCode, Codex o MiniMax Code, pon los mismos archivos en `~/.gemini/antigravity/skills/anatomy`, `~/.config/opencode/skills/anatomy`, `~/.agents/skills/anatomy` o `~/.minimax/skills/anatomy`:

```sh
mkdir -p ~/.gemini/antigravity/skills/anatomy && curl -L https://github.com/Meiklabs/anatomy/archive/refs/heads/main.tar.gz | tar -xz --strip-components=1 -C ~/.gemini/antigravity/skills/anatomy
```

```sh
mkdir -p ~/.config/opencode/skills/anatomy && curl -L https://github.com/Meiklabs/anatomy/archive/refs/heads/main.tar.gz | tar -xz --strip-components=1 -C ~/.config/opencode/skills/anatomy
```

</details>

Claude Code detecta las skills nuevas en una sesión abierta. Si la carpeta `skills` no existía cuando empezó la sesión, ejecuta `/reload-skills`. Antigravity y OpenCode la listan como `/anatomy` en su chat; reinicia si no aparece. Codex la lista en `/skills` y la ejecuta con `$anatomy`; reinicia Codex si no aparece. MiniMax Code la lista como `/anatomy`; reinicia `mcode` si no aparece.

<details>
<summary><b>Codex: si los checks de navegador están bloqueados</b></summary>

<br>

La skill revisa sus propias figuras levantando Chrome headless, que escribe un perfil temporal y se comunica con él por un puerto local. Codex ejecuta los comandos en un sandbox, y ese sandbox puede frenar Chrome. La figura se construye igual; solo fallan sus checks. En orden de preferencia:

1. Cuando Codex pida ejecutar un check fuera del sandbox, apruébalo para ese comando. Esto requiere el `approval_policy = "on-request"` por defecto.
2. O permítelo una vez en `~/.codex/config.toml`:

   ```toml
   approval_policy = "on-request"
   sandbox_mode = "workspace-write"

   [sandbox_workspace_write]
   network_access = true
   writable_roots = ["/tmp"]
   ```

   Las versiones más nuevas de Codex pueden nombrar estas opciones de otra forma; revisa la referencia de configuración de tu versión.
3. O ejecuta tú mismo el check en una terminal normal, por ejemplo `node scripts/capture.mjs page.html --out shots/page.png`.

Iniciar Codex con `--sandbox danger-full-access` también funciona, pero levanta todos los límites de esa sesión, así que resérvalo para proyectos en los que confías.

</details>

## Uso

Escribe `/anatomy` (en Codex, `$anatomy`) y di qué debería explicar la figura:

```text
/anatomy explain how a token bucket rate limiter works, interactive
```

No hace falta nombrar la skill. Claude también la carga cuando pides una ilustración isométrica, una figura explicativa para documentación, un blog post o una landing page, o un explicador interactivo. Antigravity, OpenCode, Codex y MiniMax Code hacen lo mismo.

Si el pedido no dice dónde va la figura, con qué tema, si la quieres imprimible o en un OVA, cuánto debe abarcar o qué números reales mostrar, Anatomy lo pregunta una sola vez: en Claude Code con el selector de preguntas y en los demás agentes con una lista corta en el chat, siempre con una opción recomendada y una salida tipo "tú decides". Nunca pregunta qué máquina inventar. Si el dato ya está en tu pedido, o si corre sin poder preguntar, construye con los valores por defecto y los nombra en una línea. Los detalles están en [`references/brief.md`](references/brief.md).

<details>
<summary><b>Más prompts</b>, tomados de los <a href="evals/evals.json">evals</a> de la skill</summary>

<br>

```text
/anatomy a figure for our Next.js docs on database connection pooling: a pool of 10 connections, requests borrow one and give it back, and when all 10 are busy new requests wait in a queue. A React component plus a static HTML preview, dark theme.
```

```text
/anatomy an isometric SVG explaining how a CDN edge cache works, cache hit vs miss, TTL of 60 s, for a dark landing page. Just the SVG file and a PNG preview.
```

```text
/anatomy a Bunsen burner on a lab bench: opening the air collar turns the lazy yellow flame into a roaring blue cone. WebGL for the flame, one HTML file, dark theme.
```

```text
/anatomy a heat-exchanger espresso machine with the side panel off: boiler, heat-exchanger tube, group head, pump, steam wand and gauge. Show the water flowing when you pull a shot. Standalone HTML, light theme.
```

</details>

Tres hábitos consiguen las mejores figuras:

1. **Nombra la idea, no el dibujo.** Di qué debería explicar y da los números reales (tamaños, cantidades, tasas, umbrales). Anatomy inventa el objeto; eso es la mayor parte del trabajo, y lo hace mejor que una descripción de cajas y flechas.
2. **O nombra el objeto.** Si ya sabes qué máquina quieres (una máquina de espresso, un mechero Bunsen, una cerradura), dilo, y di qué debería moverse.
3. **Di dónde va a vivir.** Una página HTML autónoma, un archivo SVG suelto o un componente de React/Next.js; claro u oscuro. El build cambia en cada caso.

Una figura llega como código fuente que es tuyo: un script de build de Node y la página que escribe o, en React, módulos de geometría, un componente de servidor para el arte estático y un componente de cliente para el movimiento. El kit va incluido.

## Ejemplos

Cada ejemplo sin framework tiene un script de build de Node que escribe páginas autónomas junto a él. Agrega `--light` para el tema claro.

| Ejemplo | Qué muestra | Build |
|---|---|---|
| [`dial-indicator`](examples/dial-indicator) | Un indicador de carátula sobre un soporte, encima de un carro con bloques patrón. El ejemplo más pequeño, unas 300 líneas. | `node examples/dial-indicator/build.mjs` |
| [`copihue`](examples/copihue) | Una planta: el copihue (Lapageria rosea) con tallo, dos hojas y seis tépalos barridos, sobre una base de exhibición. La flor se balancea como un péndulo de 18 cm. | `node examples/copihue/build.mjs` |
| [`pejerrey`](examples/pejerrey) | Un animal: un pejerrey montado sobre una base, con el cuerpo barrido, cuatro aletas, línea lateral y la cola batiendo a 1,8 Hz. | `node examples/pejerrey/build.mjs` |
| [`ova-dial-indicator`](examples/ova-dial-indicator) | El OVA de ese mismo indicador: la figura dentro de una página de aprendizaje con objetivos, actividad y autoevaluación, empaquetada como SCORM 1.2. | `node examples/ova-dial-indicator/build.mjs` |
| [`desk-computer`](examples/desk-computer) | Una computadora de escritorio estilo 1984 con un teclado en el que puedes escribir. La línea escrita aparece en un CRT dibujado en el plano del frente del gabinete, y apagarla colapsa la imagen en una línea y un punto. Unas 85 piezas sólidas. | `node examples/desk-computer/build.mjs` |
| [`arcade-cabinet`](examples/arcade-cabinet) | Un gabinete arcade vertical con el panel lateral quitado. Suelta una moneda: rueda por el canal de monedas, pasa junto al cable del microinterruptor y cae en la caja recaudadora; un pulso corre por el cable hasta la placa y el CRT arranca en un modo attract dibujado en el plano del monitor inclinado. Unas 240 piezas sólidas y 15 cables. | `node examples/arcade-cabinet/build.mjs` |
| [`raptor-engine`](examples/raptor-engine) | Un motor Raptor 2 en un banco de pruebas. Se desarma en 11 ensambles, y una pluma, una onda de choque, un salpicado y vapor WebGL se renderizan entre el SVG trasero y el delantero. La referencia para tuberías densas, sombreado suave, desvanecidos y la auditoría. El build tarda unos minutos. | `node examples/raptor-engine/build.mjs` |
| [`ripple-tank`](examples/ripple-tank) | Un tanque de ondas escolar sobre patas altas, encima de una pantalla de papel, visto desde 44° hacia arriba. Dos capas WebGL se registran en los planos isométricos y las maneja un modelo puro en `model.mjs`. | `node examples/ripple-tank/build.mjs` |
| [`test-rig`](examples/test-rig) | Una figura de producción de un sitio React/Next.js: un botón de vidrio sobre un carro con resortes, una sonda de dedo sobre un riel y un indicador de carátula que lee la inclinación. 53 piezas sólidas. Sin script de build: cópiala a una app React. | ninguna |
| [`spot-plate`](examples/spot-plate) | Otra figura del mismo sitio: seis pares de gotas de vidrio sobre una placa de pocillos que se juntan en una sola pieza de vidrio a medida que se abre un abanico de láminas de galga. Cada par se dibuja a partir de un único campo de distancia. Sin script de build: cópiala a una app React. | ninguna |
| [`turning-dial`](examples/turning-dial) | El modo 3D: un dial de combinación que gira en 3D real con una pequeña mano robótica encima, un dedo de tres bisagras que se levanta y una cápsula que se desprende como cuerpo libre. `stress.mjs` es una mano de 380 piezas en un taller desordenado, usada para medir rendimiento. | `node examples/turning-dial/build.mjs` |

El Raptor y el gabinete arcade también se imprimen. `node scripts/print.mjs examples/raptor-engine/sheet.mjs --format all` escribe tres PDF A4 desde la página clara compilada: un póster de una página, un plano técnico de una página y un explicador detallado de dos páginas. Pide una versión imprimible de cualquier figura y Anatomy escribe su `sheet.mjs`; consulta [`references/print.md`](references/print.md).

`node examples/raptor-engine/build.mjs --audit`, `node examples/arcade-cabinet/build.mjs --audit` y `node examples/turning-dial/build.mjs --light --audit` también ejecutan la auditoría de geometría. La auditoría 3D es lenta; consulta [`references/3d.md`](references/3d.md).

## Cómo funciona

- **[`SKILL.md`](SKILL.md)** es lo que lee Claude. Fija el flujo de trabajo: reunir primero los números reales, inventar el objeto, escribir una lista de piezas, planear el mundo, construir la geometría una sola vez con el kit, pintar de atrás hacia adelante, enmarcar, darle vida y después verificarla como un crítico. También contiene las reglas de oficio en versión corta.
- **[`kit/`](kit)** es la biblioteca de dibujo con la que se construyen las figuras: la cámara isométrica, los sólidos y una biblioteca de piezas (`iso-kit`), piezas redondas sobre cualquier eje (`lathe.mjs`), tuberías y cables (`tube.mjs`), la capa WebGL (`gl.mjs`), el runtime 3D (`turn*.mjs`) y componentes de React (`react/`). Salvo React para esos componentes, no tiene dependencias.
- **[`references/`](references)** son las guías extensas que Claude abre cuando las necesita: oficio, la API del kit, movimiento, React, verificación, WebGL, un recorrido de diseño y el modo 3D.
- **Verificación.** [`kit/audit.mjs`](kit/audit.mjs) demuestra la geometría: nada atraviesa nada, cada extremo se apoya en un montaje y cada superposición se dibuja en orden de profundidad (`node build.mjs --audit`). En Chrome headless, [`scripts/capture.mjs`](scripts/capture.mjs) y [`scripts/drive.mjs`](scripts/drive.mjs) toman capturas, acercamientos y hojas de contacto en cámara lenta, [`scripts/lines.mjs`](scripts/lines.mjs) falla cualquier línea que termine en el aire y [`scripts/turn-check.mjs`](scripts/turn-check.mjs) revisa las figuras 3D. La skill le indica a Claude que lea cada PNG que genera.

<details>
<summary><b>Estructura del repositorio</b></summary>

<br>

```text
anatomy/
├── SKILL.md                  la skill: flujo de trabajo, configuración y reglas de oficio
├── kit/                      la biblioteca de dibujo
│   ├── iso-kit.ts            el núcleo: cámara, sólidos, piezas, renderizador SVG, tarjeta y página, CSS
│   ├── iso-kit.mjs           el mismo núcleo como ESM plano, para scripts de build de Node
│   ├── iso.css               el CSS del kit, ambos temas
│   ├── react/                draw.tsx (componentes seguros en servidor), live.tsx (hooks de cliente)
│   ├── lathe.mjs             piezas redondas sobre cualquier eje
│   ├── tube.mjs              tuberías, tubos y cables
│   ├── audit.mjs             la auditoría de geometría
│   ├── gl.mjs                la capa WebGL para shaders dentro del dibujo
│   ├── turn.mjs              el runtime 3D (beta)
│   ├── turn-build.mjs        el constructor 3D
│   ├── turn-audit.mjs        la auditoría de órbita 3D
│   └── turn-fixed.mjs, canvas-painter.mjs, gl-shared.mjs
│                             variantes experimentales, aún no documentadas ni usadas por los ejemplos
├── references/               guías extensas que Claude lee según las necesita
│   ├── craft.md  kit.md  motion.md  react.md
│   └── verify.md  webgl.md  walkthrough.md  3d.md
├── scripts/                  checks en Chrome headless y ayudas de build
│   ├── capture.mjs           capturas y acercamientos
│   ├── drive.mjs             sesiones con script y hojas de contacto
│   ├── lines.mjs             el chequeo de extremos de línea (con line-ends.mjs)
│   ├── ova.mjs               la página del OVA, el manifiesto SCORM 1.2 y el zip
│   ├── inline-kit.mjs        el kit como fuente, para incrustar en una página autónoma
│   ├── turn-check.mjs        checks 3D en el navegador (con turn-fidelity.mjs)
│   └── turn-bench.mjs        medición de tiempos 3D en Node
├── examples/                 las figuras completas, con las páginas compiladas commiteadas
├── evals/evals.json          prompts de prueba y qué contiene una buena respuesta
└── .github/                  formularios de issues, plantilla de PR, CI, imágenes del README
```

</details>

## Requisitos

| | Se necesita para | Notas |
|---|---|---|
| **[Claude Code](https://code.claude.com/docs/en/overview)**, o [Antigravity](https://antigravity.google), [OpenCode](https://opencode.ai/docs/skills/), [Codex](https://developers.openai.com/codex/skills) o [MiniMax Code](https://github.com/MiniMax-AI/minimax-code) | todo | La skill está escrita para Claude Code y sigue el formato abierto Agent Skills, así que Antigravity, OpenCode, Codex y MiniMax Code también la cargan. En Codex, los checks de navegador levantan Chrome; si su sandbox lo bloquea, permítelo para esos comandos. |
| **Node.js 20.10+** | builds, kit, checks | Solo módulos integrados: nada de `npm install`. Los ejemplos se recompilaron byte a byte en Node 20.19 y 22.11. En Node 20 los scripts de navegador se reinician con `--experimental-websocket`. |
| **Chrome o Chromium** | los checks | `capture.mjs`, `drive.mjs`, `lines.mjs` y `turn-check.mjs` buscan en las ubicaciones habituales de macOS, Linux y Windows y en la caché de Playwright. Configura `CHROME_PATH` para cualquier otro binario. Lo ejecutan headless con WebGL activado. |
| **React 18+** | solo la salida React | `kit/react/`, `examples/test-rig/` y `examples/spot-plate/`. |

## Límites

- **No es una librería de gráficos.** No hay ejes, series ni gráficos de datos. Los números aparecen como una lectura en vivo manejada por un modelo y como los tamaños y cantidades reales de las piezas.
- **Dibuja máquinas, instrumentos, herramientas y muebles, y también plantas y animales como modelos de historia natural.** No personas ni mapas exactos. Una idea que no tiene un mecanismo que construir saldrá más débil. [`examples/copihue`](examples/copihue) y [`examples/pejerrey`](examples/pejerrey) muestran el modo orgánico: superficies barridas, materiales con color y contactos declarados; sirven como modelo de exhibición, no como ilustración naturalista.
- **Es lenta a propósito.** Una figura toma una sesión larga: la lista de piezas, la geometría, la auditoría y acercamientos de cada unión en ambos temas. El build del Raptor tarda unos minutos y una auditoría de órbita 3D completa tarda de 15 a 20 minutos para 30 piezas.
- **Los shaders necesitan WebGL.** Sin WebGL el SVG se sigue leyendo y, con movimiento reducido, todas las figuras se detienen.

> [!NOTE]
> **El modo 3D es beta.** Está probado en su ejemplo y en una figura de prueba, aún no en una figura de producción. Una figura 3D pequeña corre a 60 fps; la mano de estrés de 380 piezas midió unos 20 fps a 1440 px de ancho y de 13 a 15 fps en un perfil de teléfono limitado, en una máquina muy cargada.

## Comparte una figura

¿Hiciste algo bueno? Pídele a tu agente: *«publica esta figura en la galería de la comunidad de Anatomy»*. Te pide un título y tu nombre de GitHub, muestra lo que va a enviar y, después de tu sí, abre por ti un pull request en [anatomy-community](https://github.com/wheresryan22/anatomy-community): sin git y sin forks a mano. O ejecuta tú mismo `scripts/publish.mjs --submit`. Sin terminal, usa el formulario **Submit a figure** de la galería con un Gist de GitHub.

## Contribuir

Las issues y los pull requests son bienvenidos. Lee primero [CONTRIBUTING.md](CONTRIBUTING.md): cubre cómo compilar los ejemplos, los checks y las reglas de la casa que todo cambio debe mantener (entre ellas, nada de comentarios en el código y cambios al kit que dejen cada ejemplo existente byte a byte idéntico). Sigue el [Código de Conducta](CODE_OF_CONDUCT.md) y reporta los problemas de seguridad como se describe en [SECURITY.md](SECURITY.md).

- [Reportar un bug](https://github.com/Meiklabs/anatomy/issues/new?template=bug_report.yml)
- [Pedir una figura](https://github.com/Meiklabs/anatomy/issues/new?template=figure_request.yml)
- [Changelog](CHANGELOG.md)

## Licencia

[MIT](LICENSE) © 2026 Ryan · [@wheresryan22](https://x.com/wheresryan22)

<p align="center"><sub>Si Anatomy dibujó algo útil para ti, una ⭐ ayuda a que otras personas lo encuentren.</sub></p>
