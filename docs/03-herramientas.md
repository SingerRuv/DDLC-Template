# Herramientas

Todas las herramientas de desarrollo se abren desde el **hub de Plugins**, en el
menú principal. El botón **Plugins** (arriba a la derecha) solo aparece con
`config.developer = True`. El template lo declara en `"auto"` en
`game/definitions/definitions.rpy`: queda en `True` mientras desarrollás y en
`False` en los builds hechos con el launcher de Ren'Py. Si publicás tu mod como
ZIP sobre DDLC (sin pasar por el launcher), ponelo en `False` a mano antes de
empaquetar.

## Hub de Plugins

- Buscador y filtro por categoría.
- Una tarjeta por plugin, con título, descripción, autor/versión y capturas.
- Panel **Diagnóstico**: si un `tool.json` está roto, falta el screen o la versión
  de la API no alcanza, el plugin no se lista pero **sí** aparece ahí con el
  motivo. Nunca se descarta en silencio.

Cada plugin es una carpeta en `game/plugins/<carpeta>/` con:

```
mi_plugin/
  tool.json      metadatos (obligatorio: "screen")
  mi_plugin.rpy  screen que abre el plugin
  capturas/      PNG opcionales para la tarjeta
```

Para escribir uno (manifiesto, hooks de Python, estilos `tool_*`, música), seguí
`game/plugins/PLUGINS.md`. La API actual es **1.0**
(`tools_api_version` en `game/plugins/complements_data.rpy`) y un plugin puede
pedir una mínima con `"min_version"` en su `tool.json`.

La arquitectura del hub y los estilos globales están en `game/plugins/README.md`;
la lista de plugins instalados se genera en
[`referencia/plugins.md`](referencia/plugins.md).

### Instalar un plugin desde un ZIP

**Plugins → Instalar…** abre el instalador. Dejás el `.zip` del plugin en
`game/plugins/_incoming/` (el botón **Abrir _incoming** abre esa carpeta),
tocás **Reescanear** y el instalador lo lista con su versión y su estado
(**Instalar**, **Actualizar a vX** o **Bajar a vX**). Un ZIP = un plugin, con
`tool.json` en la raíz o dentro de una única carpeta.

Instalar valida el ZIP antes de escribir (rutas seguras, extensiones
permitidas, topes de tamaño), aparta la versión anterior al actualizar y archiva
el ZIP en `_incoming/instalados/`. Después hay que reiniciar: Ren'Py compila los
`.rpy` al arrancar, así que el instalador ofrece **Reiniciar ahora**. Los
detalles y los límites están en `game/plugins/PLUGINS.md`.

## PoseLab

Arma poses leyendo las definiciones **reales** de sprites del proyecto. No hay
reglas fijas de nombres: lo que exista como `image <tag> <nombre> = ...` y
referencie un `.png` se puede armar. Funciona con los personajes del template y
con personajes propios.

Campos:

| Campo | Qué elige |
|---|---|
| Personaje | Tag del sprite (`sayori`, `natsuki`, …) |
| Cuerpo completo | Poses full-body: Yuri `4*`, Sayori/Natsuki/Monika `5*`, si existen |
| Outfit | Uniforme o casual (`b`), si el sprite lo tiene |
| Pose | Número de pose (`1`–`4`; Yuri `1`–`3`) |
| Cara | Expresión (`a`–`z`), según el sprite |
| Variante | Familia de transform (`Normal`, `Focus`, `Hop`, …) |
| Posición | Slot `11`–`44` |
| Estado | Tinte del habla: `Normal`, `Activo` (blanco) o `Atenuado` (gris) |
| Fondo | Fondo del preview (no cambia el código generado) |
| Zorder | Orden de dibujado (`zorder N`) |

Devuelve el código listo para pegar en el guion (el `zorder` también). El
**Estado** agrega el tinte a la posición elegida:

```renpy
show sayori 1a at f21, t_activo zorder 2
```

En la sección de código: **Copiar** (portapapeles) y **Copiar en…** (inserta el
bloque en un `.rpy` del proyecto, con backup, deshacer y rehacer). **Reescanear** vuelve
a listar los archivos del juego (las carpetas nuevas o borradas se ven sin
cerrar la herramienta ni reiniciar) y **Fijar** deja la ventana de controles
abierta.

Si encuentra carpetas de sprites propias **sin** definiciones (`image … =
Composite(…)`), ofrece crearlas: escribe los `image` en
`definitions/sprites.rpy` y, además, el personaje en `definitions.rpy` —su
`define <tag> = DynamicCharacter(...)` entre los de las dokis y su
`default <tag>_name = "Nombre"` entre los nombres— para que puedas hacer
`<tag> "..."` sin escribir nada a mano. Los dos archivos quedan con backup y el
personaje funciona al toque (no hace falta reiniciar).

Los *outfit packs* (`Sleepy Yuri` → `yuri_sleepy`) no generan personaje: es la
misma doki con otra ropa. Los tags que ya tienen un `define` propio tampoco se
duplican.

Si borraste la carpeta de un personaje y sus definiciones quedaron en
`sprites.rpy`, el personaje deja de aparecer en la lista y PoseLab ofrece
borrar esos bloques, incluido su `define`/`default` en `definitions.rpy` (solo
los que escribió él; los backups quedan en `sprites.rpy.poselab.bak` y
`definitions.rpy.poselab.bak`). Las definiciones escritas a mano que apuntan a
`.png` inexistentes se avisan en el **Diagnóstico** del hub, sin tocarlas.

> El preview aplica el transform **real**, así que ves la misma animación y
> posición que en el juego.

## La barra de herramientas

Las tres herramientas dev (PoseLab, Shaders Lab, Diálogo) comparten una barra
fija arriba, siempre visible. Los botones de copia (**Copiar**, **Copiar en…**)
viven en la sección de código de cada herramienta.

| Botón | Qué hace |
|---|---|
| **Ocultar paneles** | Esconde todas las ventanas flotantes para ver el preview a pantalla completa |
| **Reiniciar** | Devuelve la herramienta a su estado inicial (y las ventanas a su posición) |
| **Abrir carpeta** | Abre la carpeta del proyecto en el explorador del sistema |
| **Volver** | Vuelve al hub de Plugins |

La barra la arma el hub (`game/plugins/toolbar.rpy`) y reusa los estilos
globales: si escribís un plugin nuevo, sumá `use tool_toolbar(...)` y ya tenés
las acciones comunes.

### El panel Copiar en…

Lista los `.rpy` que tienen el marcador de la herramienta (`# poselab`,
`# shaders`, `# dialogo`) y muestra el archivo elegido con números de línea.
Entre la línea seleccionada y la siguiente aparece una **fila verde rotulada
“A PEGAR” con el snippet ya indentado**: eso es exactamente lo que se va a
escribir, no una copia de la línea seleccionada.

- El breadcrumb de arriba dice archivo, `label` contenedor, después de qué
  línea y con cuántos espacios.
- **Punto de inserción:** clic en una línea: si está vacía, el snippet la
  ocupa; si tiene contenido, se inserta después.
- **Dentro de un label:** si la línea elegida queda fuera, el panel lo marca
  inválido y no deja insertar.
- **✓ válido / ✗ rompería el script** valida el resultado. Si es inválido,
  **Insertar** queda deshabilitado y se muestra el error del parser.
- **Deshacer / Rehacer** revierten o reaplican el último cambio (un paso).
- **Eliminar línea** borra la línea seleccionada; también se puede deshacer.
- Escribir **no** reinicia el juego.

Teclado: `Enter` inserta, `Esc` cierra, `↑`/`↓` mueven la línea y
`PageUp`/`PageDown` saltan 20.

## Shaders Lab

Vista previa de shaders para el **fondo**. No requiere assets: usa los fondos
definidos en el juego.

- **Fondo:** cualquiera de los fondos del juego (`image bg <nombre>`). El
  nombre sale de las imágenes definidas, no de los archivos: el código que
  genera la herramienta siempre es válido.
- **Efecto:** scanlines, aberración cromática, viñeta, glitch, CRT y los
  glitches de ChromaGlitch (cuadrados).
- **Intensidad:** suave, media o fuerte.

Abajo muestra el código para tu historia, por ejemplo:

```renpy
show bg class at sh_crt(0.50)
show bg bedroom at sh_glitch(0.50)
```

Los transforms `sh_*` están disponibles **sin abrir la herramienta** (ver
[`02-referencia.md`](02-referencia.md) y
[`referencia/shaders.md`](referencia/shaders.md)). Los text shaders (`ts_*`)
viven en `game/definitions/textshaders.rpy`; el énfasis del texto del diálogo se
arma con la herramienta **Diálogo**.

### Crear un shader propio

1. Registralo en un `init python` (como en
   `game/plugins/shaders_lab/shaders_lab_data.rpy`):
   `renpy.register_shader("mi.nombre", variables=…, fragment_300=… )`.
   En `variables` declarás los `uniform` que vas a usar; después se pueden
   animar desde ATL (`linear 1.0 u_x 1.0`).
2. Creá un transform que lo aplique:

   ```renpy
   transform sh_mio(fuerza=0.5):
       mesh True
       shader "mi.nombre"
       u_fuerza fuerza
   ```

3. Cuidado con el **alpha premultiplicado**: multiplicá el RGB por el alpha o
   las zonas transparentes se pintan como un rectángulo.
4. Prioridades de los shaders de Ren'Py: `renpy.texture` = 200,
   `renpy.matrixcolor` = 400, `renpy.alpha` = 500. El código propio va en
   `fragment_300` para quedar entre textura y matriz de color.

## Diálogo

Arma líneas de diálogo con **énfasis** (negrita, itálica, subrayado, tachado,
color y tamaño) sobre la frase que marques, y deja la línea lista para copiar o
insertar en el guion.

No hay motor: el efecto se aplica con los **tags de Ren'Py** (`{b}`, `{i}`,
`{u}`, `{s}`, `{color=…}`, `{size=…}`), que son markup nativo. Lo que sale de la
herramienta se pega en el guion y funciona tal cual, sin plugins ni código
extra.

Tiene dos ventanas flotantes (se arrastran por la barra de título y tienen
**Fijar** / **Restablecer**): **Diálogo** con los controles y **Vista previa**,
que replica el fondo, el textbox y el namebox del juego con la línea ya
aplicada.

- **Texto del diálogo:** la línea, sin comillas (las agrega la herramienta).
- **Frase a resaltar:** la parte a la que se aplican los efectos. Si se repite,
  se resaltan todas las apariciones. Vacío = toda la línea.
- **Efectos:** negrita, itálica, subrayado y tachado (se combinan), color
  (paleta o hexadecimal) y tamaño (pasos de ±2 y ±4 sobre los 24 px del
  estilo).
- **Salida:** el personaje (Sayori, Monika, Natsuki, Yuri o Narrador) y si la
  línea sale con el personaje delante o pelada.
- **Copiar / Copiar en…** (sección de código): copia la línea o la escribe
  en un `.rpy` con backup, deshacer y rehacer. El archivo destino debe tener una línea
  `# dialogo`.

Uso típico:

```renpy
y "Esto no {b}debería{/b} estar pasando."
```

Los tags se pueden escribir a mano: la herramienta solo los arma, los muestra y
te deja ver el resultado antes de pegarlo. Tabla completa de efectos y tags:
[`referencia/dialogo.md`](referencia/dialogo.md).

## Apéndice: Discord RPC

El Rich Presence está implementado en `game/core/discord_rpc.rpy` y se
configura desde `game/definitions/discord.rpy`. Muestra en el perfil de Discord
que estás jugando al mod: nombre del template, menú o capítulo actual y tiempo
jugado. Está **apagado por defecto** y el jugador lo activa desde
**Ajustes › Discord RPC**; en Android la sección no aparece.

### Activarlo en tu mod

1. Creá una *application* en el
   [Developer Portal de Discord](https://discord.com/developers/applications).
2. Subí dos imágenes en **Rich Presence › Art Assets** (por ejemplo `mod_logo` y
   `mod_icon`).
3. En `game/definitions/discord.rpy` poné el **Application ID** en
   `discord_client_id` y, si cambiaste los nombres, ajustá `discord_image_logo`
   y `discord_image_icon`. Sin ID el módulo queda inerte.

### Cómo funciona

- `DiscordRPC` hereda de `NoRollback` y el objeto se crea con `define RPC`, así
  que nunca termina en los saves.
- Toda la comunicación con Discord corre en un **hilo aparte**: el hilo principal
  solo encola operaciones y lee resultados desde un *periodic callback*. Si
  Discord no responde, el juego no se congela.
- `discord_activity()` (en `core/discord_rpc.rpy`) arma la actividad:
  `details` = `config.name`, `state` = `"In the main menu"` o `"Chapter N"`
  (variable `chapter`, la que ya actualiza `script.rpy`), imágenes y contador de
  tiempo desde que abriste el juego. Todo el texto pasa por `_()`, así que
  respeta el idioma elegido.
- Se envía solo cuando la actividad cambia (mínimo `discord_update_interval`,
  15 s) con un refresco cada `discord_refresh_interval` (60 s) para detectar que
  Discord se cerró, y se reintenta conectar cada `discord_retry_interval` (30 s).
- `game/python-packages/pypresence/` es **pypresence 4.2.1** (MIT), con su
  licencia en `game/python-packages/pypresence-LICENSE.txt`.
- Se manda solo texto del mod, versión y capítulo: nada del jugador.

Si querés un estado propio (por ejemplo, el nombre de la escena), por ahora se
cambia `discord_activity()`. No hay helper `presence_set()`: agregalo cuando tu
historia lo necesite.

