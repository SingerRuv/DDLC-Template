# Changelog

Todas las versiones notables de **Ryu Mod Template**.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es/1.1.0/)
y el versionado [SemVer](https://semver.org/lang/es/).

## [Unreleased]

## [2.2.0] - 2026-12-17

### Agregado
- **Compatibilidad con Ren'Py 8.6.x y superiores:** `config.script_version =
  (8, 5)` mantiene el comportamiento de 8.5.x en versiones nuevas.
- **PoseLab:** reconoce cuerpos enteros en outfit packs, detecta carpetas de
  outfit sin espacio en el nombre (`CasualMonika`), respeta los bloques
  marcados como `(manual)` y ofrece regenerar definiciones rotas.
- **Ajustes Discord RPC:** el estado usa color (rojo/gris/verde) y los botones
  usan `name_text`.

### Cambiado
- **Build:** el paquete excluye las claves privadas de update de 8.6.3
  (`update_mldsa.pem`, `update.pem`).
- **Docs:** requisito pasa a "Ren'Py 8.5.x o superior (probado en 8.5.3 y
  8.6.3)".

## [2.1.2] - 2026-12-11

### Agregado
- **Preferencias:** tarjetas de velocidad y volumen con título + valor, botones
  −/+, barra y una vista previa que escribe al ritmo actual
  (`game/preferences_blocks.rpy`). Cada mixer tiene su icono de mute.

### Cambiado
- **Preferencias:** las Opciones abren desde arriba (antes scrolleaban al fondo).
- **Silenciar:** mutear un mixer ya no corta la pista (`stop_on_mute=False`) y el
  volumen no baja a 0 (`preserve_volume_when_muted`). Mientras está muteado, la
  barra y los botones −/+ se desactivan y atenúan.
- **Ajustes del Template:** "Idioma" se muestra al lado de "Datos".

### Corregido
- **Menú principal:** el aviso "Actualizar vX" ya no mueve el resto de los botones.
- **Migración:** los diálogos usan `gui/frame.png` (como las confirmaciones) y el
  texto pasa a blanco con contorno rosa.

## [2.1.1] - 2026-11-30

### Corregido
- **Modo desarrollador en los builds:** `config.developer` pasa a `"auto"` en
  `game/definitions/definitions.rpy`. Antes el `define ... = True` (init 0) pisaba
  el `False` que deja el SDK en los builds, y el juego publicado salía con el hub
  de Plugins, la consola de debug, el rollback y la sección de actualizaciones
  visibles. Con `"auto"` queda en `False` en el build del launcher y en `True` en
  el checkout.
- **`build.package` sin `"all"`:** el ZIP del launcher salía sin `game/` ni
  `script_version.txt` (solo el runtime de Ren'Py), o sea sin juego. Se agregó
  `all` a los file lists del paquete.
- **Anti-cheat:** el token lo genera el template una sola vez, en `label start`.
  La receta anterior (setear `persistent.anticheat` en el capítulo) dejaba el
  local en `0`, y `label after_load` expulsaba al jugador de todos sus saves.
- **Build:** las fuentes `.rpy` de las traducciones ya no se empaquetan (iban
  antes que `build.classify('**.rpy', None)` y ganaban por orden).

## [2.1.0] - 2026-11-20

### Agregado
- `game/history/`: carpeta pensada para los `.rpy` de la historia (un archivo
  por capítulo). Ren'Py la carga sola; solo hay que llamar el `label` desde
  `script.rpy`. Ver `game/history/README.md`.
- `define mc`: personaje del protagonista. No tiene sprite (como en DDLC).

### Corregido
- **Documentación:** el README y la guía de inicio decían que el juego arrancaba
  sin los `.rpa` de DDLC; en realidad se detiene al arrancar con un mensaje
  claro. También se actualizó `game/core/py/README.md`, que listaba archivos
  que ya no coincidían con la carpeta.
- **Hub de Plugins:** el código Python de los plugins (`setup()`) ya no se
  ejecuta en builds publicados (`config.developer = False`).
- **Migración:** si la aplicación falla a mitad, se borran los archivos nuevos
  que se alcanzaron a crear (antes quedaban mezclados con el template viejo).
- **Migración entre carpetas:** ya no deja un `os.scandir()` abierto al revisar
  las saves del destino.
- **Discord RPC:** se reutiliza un solo event loop; antes cada reconexión
  dejaba uno sin cerrar.
- **Consola:** el historial desaloja la entrada más vieja (antes usaba orden
  alfabético).
- **UI de migración:** texto oscuro sobre el panel rosa, legible (antes gris
  claro sobre rosa).
- **Android:** se eliminó código muerto en `get_android_game_dir()` (mismo
  comportamiento).
- **Mantenimiento:** `tools/gen_manifest.py` quedó sincronizado con la copia de
  `.github/scripts/`.

## [2.0.2] - 2026-11-13

### Corregido
- La migración desde GitHub también revisa la **raíz del proyecto**: los
  archivos propios fuera de `game/` (por ejemplo `characters/` o carpetas
  propias) se detectan, se respaldan y no se pisan. Las carpetas ajenas al mod
  (`.git/`, `.github/`, `.vscode/`, `.idea/`, `.vs/`, `dist/`, `ZIPs/`,
  `tools/`, `migracion_backup/`, `plugin_backups/`) y la basura de sistema
  (`Thumbs.db`, `.DS_Store`, `*.log`, `*.tmp`) se ignoran.
- El instalador de plugins guarda los backups en `plugin_backups/`, en la raíz
  del proyecto (fuera de `game/`). Antes quedaban en
  `game/plugins/_incoming/_backups/` y Ren'Py cargaba sus `.rpy` al reiniciar,
  duplicando `label`/`define`.
- Al arrancar, un backup viejo de `_incoming/_backups/` se mueve solo a la
  raíz.

## [2.0.1] - 2026-11-12

### Corregido
- `script.rpy` ya no llama a un label de `game/story/` (carpeta local que no
  viaja en el ZIP); muestra el aviso de template.
- La migración entre carpetas conserva siempre `game/script.rpy` de la
  plantilla destino.
- El migrador entre carpetas limpia el `.rpyc` del marcador de arranque y marca
  el destino para no volver a ofrecerlo.

## [2.0.0] - 2026-11-10

### Cambiado (ruptura)
- El hub de Plugins pasa de `game/tools/` a `game/plugins/`, con los plugins en
  la raíz de esa carpeta (antes `game/tools/plugins/`). Las traducciones pasan
  de `game/tl/spanish/tools/` a `game/tl/spanish/plugins/`. La migración 2.0.0
  renombra y aplana la estructura automáticamente (con rollback si falla).
- Nombre del template: **Ryu Mod Template**. `build.name` y
  `config.save_directory` pasan a `RyuModTemplate`.
- Autoría del template: **Ryu MaGucci**.

### Agregado
- **Migración entre carpetas:** si hay otra carpeta hermana con manifest, el
  juego ofrece pasar los archivos propios a la versión nueva, respalda el
  destino y elimina la carpeta vieja cuando el arranque fue correcto.
- **Sprites estándar de Bronya:** 703 variantes de las cuatro dokis con los
  nombres de Bronya (`yuri 4b`, `sayori 5a`, …), sin especiales/yandere.
  PoseLab etiqueta el cuerpo completo (uniforme/casual + letra).
- **PoseLab 2.4:** estado de habla `Activo`/`Atenuado` (tinte con
  `t_activo`/`t_atenuar`) y sprites full-body. El preview muestra el tinte.
- Nuevos transforms `t_activo` y `t_atenuar` en `definitions/transforms.rpy`
  (tinte blanco/gris), combinables con cualquier posición: `at f21, t_activo`.

### Actualizado
- Documentación y scripts de mantenimiento con las nuevas rutas.
- `.gitattributes` sin el `RELEASE.md` fantasma (queda `RELEASES.md`).

## [1.6.0] - 2026-11-04

### Agregado
- **Chequeos de arranque:** mensaje claro si Ren'Py no es 8, si faltan
  `audio.rpa`/`images.rpa`/`fonts.rpa`, o si el proyecto está dentro de OneDrive.
- **Consola de Monika:** `$ console("entrada", "salida")` y
  `$ console.show_screen()` (la terminal de DDLC, en `core/`).
- **Personajes en disco (`.chr`):** `delete_character()` y
  `restore_characters()` con `characters/` y copias en `game/chrs/`. Los `.chr`
  de DDLC los aporta cada modder (no se versionan).
- **Pantalla Créditos** en el menú principal, con la atribución obligatoria a
  bronya_rand, ChromaGlitch y el aviso de assets.
- Parches de Ren'Py para DDLC: `wmic` → PowerShell en Windows 11 y
  `config.atl_start_on_show = False`.
- En `persistent.playthrough == 1` el botón de Nueva Partida usa la etiqueta
  glitcheada de Bronya.

### Corregido
- `label start` quedó como en Bronya: al terminar tu historia la ejecución cae
  sola en `label endgame` (pantalla de fin), sin tener que poner `call endgame`
  al final.

## [1.5.3] - 2026-11-03

### Cambiado
- **New Game** quedó igual que Bronya: `If(persistent.playername,
  true=Start(), false=Show(name_input…))`, sin la bandera `start_from_menu`.
  El aviso del template es un `call screen dialog(...)` directo en `start`.

### Corregido
- Nueva Partida podía no iniciar si el `call` a la historia quedaba dentro del
  guard `start_from_menu`. El botón ya no usa esa bandera: lo que pongas en
  `start` se ejecuta siempre.

## [1.5.2] - 2026-11-03

### Cambiado
- **Copiar en…** quedó reworkeado: preview con la fila fantasma (el snippet ya
  indentado en su lugar), breadcrumb del `label` que lo contiene, toggle
  **Antes/Después**, gutter de números, validación en vivo y teclado (`Enter`,
  `Esc`, `↑/↓`, `PageUp/Down`). **Deshacer** muestra la fecha del backup.
- Insertar código **ya no reinicia el juego**: se refresca el watcher de
  autoreload y el panel ofrece **Recargar scripts** para aplicar los cambios.

### Corregido
- Insertar desde **Copiar en…** reiniciaba el juego: Ren'Py recargaba el script
  a los ~1,5 s de escribir el `.rpy`. Ahora no se recarga solo.
- Los nombres de los personajes ya no se pisan al empezar: `label start` dejó
  de reasignar `s_name`/`m_name`/`n_name`/`y_name` con `"???"`/`"Chica N"` y se
  respetan los `default` de `definitions.rpy`. El modo "nombres ocultos" queda
  como opción: cambiá esos `default` o asigná el nombre en tu historia.
- **PoseLab**: al crear las definiciones de un personaje custom ahora también
  escribe su `define`/`default` en `definitions.rpy` (en su sitio, entre los de
  las dokis), así el personaje puede hablar; y lo ofrece para los bloques que
  ya existían. Los outfit packs no generan personaje.
- `pl_plugins()` ya no lee archivos durante la predicción de pantallas (se
  acabó el ruido `Refusing to open … while predicting` en `log.txt`).

## [1.5.1] - 2026-11-02

### Cambiado
- **Discord RPC** se mudó a **Ajustes de DDLC** y quedó igual que en Bronya:
  estado de la conexión (Conectado / Desconectado / Desactivado), botón
  **Activar/Desactivar** y **Reconectar**.
- `config.developer` se declara en `True` como en Bronya
  (`game/definitions/definitions.rpy`): es el único lugar que lo define, así que
  ponerlo en `False` ahí alcanza para ocultar el hub de Plugins y la pestaña del
  template.
- El menú de pausa conserva su música también con `config.developer = False`.

### Corregido
- El botón **Plugins** no se ocultaba si `config.developer = False` se declaraba
  en un archivo que carga antes (por ejemplo `game/core/`): `definitions.rpy`
  reasignaba `"auto"` y lo devolvía a `True`.

## [1.5.0] - 2026-11-02

### Agregado
- **Instalador de plugins:** el hub gana **Instalar…**. Se deja un `.zip` en
  `game/tools/plugins/_incoming/` y desde una pantalla propia se instala,
  actualiza o desinstala. Antes de escribir valida el ZIP (un solo plugin,
  `tool.json` con `screen`, rutas seguras, extensiones permitidas, al menos un
  `.rpy`, 100 MB), aparta la versión anterior al actualizar y pide reiniciar
  para activar el plugin.

### Corregido
- El hub y el instalador comparten la misma validación de `tool.json`
  (`pl_manifiesto`): lo que instala el uno ya no lo rechaza el otro. Incluye los
  `tool.json` guardados con BOM, que antes se instalaban y quedaban invisibles.
- Un ZIP cuyo `id` ya existe en **otra** carpeta se marca como conflicto y no
  se instala: antes se tomaba como actualización y reemplazaba al otro plugin.
- El instalador avisa en la fila si el plugin pide una `min_version` mayor que
  la API actual (se instala igual).

### Cambiado
- **Reiniciar ahora** salta el splash de arranque, y la instalación muestra un
  aviso ("Instalando…") antes de descomprimir.

## [1.4.2] - 2026-11-01

### Corregido
- **Aviso de template:** aparece solo al empezar una partida desde **Nueva
  Partida**. Si algo llama a `start` por otro camino (autoload, consola), ya no
  interrumpe con la ventana.
- **Reporte de migración:** ya no lista los archivos que el template dejó de
  incluir (eran archivos del repo y no requerían ninguna acción).

## [1.4.1] - 2026-10-31

### Corregido
- **Reporte de migración:** la ventana ya no te deja atrapado cuando la lista es
  larga. Ahora tiene scroll, el botón **Entendido** queda siempre visible y
  ESC / clic derecho también la cierran.
- **Manifest local:** el que genera `tools/gen_manifest.py` en el proyecto ahora
  coincide con el del release (respeta `.gitignore` y los `export-ignore` de
  `.gitattributes`), así el reporte no marca archivos del repo como eliminados.
- El chequeo de actualizaciones del template vuelve a consultar al menos una vez
  por hora cuando no hay versiones nuevas (antes podía quedarse hasta 24 h con
  una versión vieja en caché).

### Cambiado
- **Ajustes del Template** quedó ordenado en tres columnas alineadas.
- En **Discord Presence** el estado pasó a ser el botón (**Activado** /
  **Desactivado**), que se toca para activar o desactivar.

## [1.4.0] - 2026-10-31

### Añadido
- **Discord Rich Presence:** muestra en Discord que estás jugando al mod, con el
  nombre del template, el menú o el capítulo actual y el tiempo jugado. Está
  **apagado por defecto** y se activa desde Ajustes › Discord RPC. Configurás tu
  Application ID y las imágenes en `game/definitions/discord.rpy`; sin ID el
  módulo queda inerte y en Android la sección no aparece.
- Toda la comunicación con Discord corre en un hilo aparte (`game/core/discord_rpc.rpy`):
  si Discord no está abierto o se cierra a mitad de partida, el juego sigue
  normal y la UI muestra "Disconnected".
- `game/python-packages/` con **pypresence 4.2.1** (MIT) y su `LICENSE`.

## [1.3.1] - 2026-10-30

### Añadido
- **PoseLab:** el botón **Reescanear** vuelve a listar los archivos del juego, así
  las carpetas de sprites nuevas o borradas se ven sin cerrar la herramienta ni
  reiniciar.
- **PoseLab:** si borrás la carpeta de un personaje y sus definiciones quedan en
  `sprites.rpy`, deja de listarlo y ofrece borrar esos bloques (solo los que
  escribió PoseLab, con backup `.poselab.bak`). Las definiciones escritas a mano
  que apuntan a `.png` inexistentes se avisan en el **Diagnóstico** del hub.
- **PoseLab:** las definiciones que crea para personajes propios se aplican al
  instante (`renpy.load_string`), sin reiniciar el juego.
- **Hub:** `tool_refrescar()` y los registros `TOOL_REFRESCO_FNS` /
  `TOOL_DIAG_FNS`, para que los plugins refresquen sus cachés y aporten avisos al
  Diagnóstico.

### Corregido
- **Copiar en… / Deshacer:** escribir un `.rpy` ya no dispara el autoreload de
  Ren'Py a los ~1,5 s, que guardaba y recargaba la partida y te sacaba de la
  herramienta.

## [1.3.0] - 2026-10-28

### Añadido
- **Hub de Plugins:** barra de herramientas compartida (Copiar, Copiar en…,
  Reiniciar, Abrir carpeta, Volver) para todas las herramientas.
- **Copiar en…:** panel que escribe el snippet en un `.rpy` del guion, con copia
  de seguridad y deshacer.
- **Shaders Lab (plugin):** vista previa de los shaders de fondo (scanlines,
  aberración cromática, viñeta, glitch y CRT), con glitch por franjas y cuadrados
  estilo DDLC.
- **Diálogo (plugin):** arma líneas de diálogo con énfasis (negrita, itálica,
  subrayado, tachado, color y tamaño) sobre la frase que marques, con vista previa
  del textbox del juego y la línea lista para copiar o insertar en el guion.
- **Text shaders:** `ts_glitch` para diálogo glitcheado, junto con los text shaders
  que trae Ren'Py (wave, jitter, dissolve, typewriter…).
- **Estilos:** catálogo global `tool_*` compartido por el hub y los plugins.
- **Plugins:** pueden traer lógica en Python (módulos con hooks `setup`, `open`
  y `close`) además de sus screens.
- **Docs:** guías reorganizadas y referencia generada desde el código
  (`docs/referencia/`), con `python tools/gen_docs.py --check` para validarla.

### Corregido
- **Diálogo:** el texto del `say` lleva un contorno, así se lee sobre cualquier
  fondo.
- **Interfaz:** se traducen al español los mensajes de error del motor.
- **Migración:** los avisos se muestran en la consola (antes solo iban al log).
- **Personaje MC:** se quita el personaje `mc` del template.

## [1.2.3] - 2026-10-22

### Corregido
- **Migración:** el `manifest.json` de las releases no incluía `game/tools/**`
  (hub de Plugins + PoseLab), así que al actualizar desde una versión anterior
  esas herramientas no se reemplazaban. Ahora se listan y se copian.
- **Migración:** al aplicar un `.rpy` actualizado se borra su `.rpyc` viejo,
  para que Ren'Py recompile en vez de seguir ejecutando el código anterior.

## [1.2.2] - 2026-10-22

### Añadido
- **Migración:** modo `--dry-run` para ver qué haría sin tocar nada, y registro
  de pasos en `game/migracion/migracion.log`.
- **PoseLab:** el panel "Código" muestra la línea con colores, se copia con
  Ctrl+C y las ventanas se pueden mover y fijar.

### Corregido
- **Migración:** si algo falla a mitad, revierte los archivos ya reemplazados y
  deja reporte; el juego se relanza siempre. Respeta los archivos que borraste,
  valida el ZIP (rutas y tamaño) y no cierra el juego si no hay ZIP o URL. La
  caché de versiones ya no se escribe desde un hilo.
- **PoseLab:** escribe los `.rpy` en LF (sin CRLF), con backup obligatorio y
  escritura atómica; el parser entiende `Composite` multilínea, comillas
  simples y archivos con BOM; el preview de líneas muestra `[` literal y las
  poses Focus se ven con su posición y zoom reales.
- **Android:** el botón Cancelar funciona durante la extracción y cancelar (o
  abrir en iOS) ya no muestra un traceback.
- **Sprites:** eliminadas definiciones duplicadas de Natsuki (`12b`/`42b`).
- **Efectos:** `Tear` usa el delta real de tiempo y `ParticleBurst` ya no
  modifica la lista mientras la recorre.
- **Aviso legal:** está en inglés (idioma base) con traducción al español.

### Cambiado
- Documentación: `im.Composite` → `Composite`; README del hub de Plugins.
- `options.rpy`: `config.check_conflicting_properties` y nota sobre
  `config.save_directory` en mods publicados.
- El hub de Plugins valida los tipos de `metadata()`.
- Codificación: todos los `.rpy` en UTF-8 sin BOM y LF.

## [1.2.1] - 2026-10-21

### Añadido
- **PoseLab:** soporte de sprites "cuerpo + expresión" (2 capas), tanto con
  definiciones `Composite` como con carpetas `Poses/` + `Expressions/`; aviso
  de personajes detectados y botón "Reescanear".
- **Sprites:** variantes de cara de Yuri (`a2`–`e2`, `y1`–`y7`) y de Natsuki
  (manga casual `12b`/`42b`, `scream`), en todas sus poses.

### Corregido
- El menú principal ya no re-anima (logo, fondo, sprites) al cambiar de idioma;
  solo cambia el texto y el fondo mantiene su paneo.

## [1.2.0] - 2026-10-14

### Añadido
- **Migración de assets:** cuando sale una versión nueva del template, el juego
  avisa y actualiza el template **conservando tus assets** (`mod_assets`, tu
  historia, tus `definitions` y `gui`). El reemplazo lo hace un script externo
  (`game/migracion/migrar.py`) al cerrar el juego. Solo se activa en proyectos
  derivados de un release (con `game/migracion/manifest.json`).
- **Controles táctiles + accesibilidad:** gestos (deslizar) para Atrás/Historial/
  Menú, quick menu escalado en pantallas táctiles, y acceso a la pantalla de
  accesibilidad de Ren'Py (self-voicing y opciones de texto). Se configuran desde
  Ajustes; en táctil arrancan activados.
- **Soporte Android:** en el primer arranque, el jugador extrae los assets de DDLC
  desde su APK/XAPK (o el ZIP de PC) a la carpeta del juego, con barra de progreso
  y cancelación, según las IP Guidelines de Team Salvato.
- **PoseLab:** ahora se elige la **familia** del transform (Normal / Instantáneo /
  Focus / Hop / Dip / Sink / Hop-focus / Entrada izq / Entrada der) además de la
  posición (slot 11..44).
- **Nuevos transforms** en `definitions/transforms.rpy`: `sink` + `s*`, `hopfocus`
  + `hf*`, `h*`, `d*`, `l11`/`r11` y `thide`.

### Corregido
- Codificación (mojibake) de `definitions/splash.rpy`.
- El sistema de migración no molesta en el repositorio fuente del template
  (no tiene manifest → queda inerte).
- El **ZIP de release** vuelve a incluir `game/tools/` (hub de **Plugins** + PoseLab):
  el patrón `tools/` del `export-ignore` lo excluía por error (el botón *Plugins*
  fallaba con `ScreenNotFound: 'complements'`).

### Cambiado
- `screens.rpy`: la pantalla `choice` ya no usa la API obsoleta
  `im.MatrixColor`/`im.matrix` (migrada a `Transform(matrixcolor=…)`).
- `options.rpy`: el build incluye el target `android` y los permisos de
  almacenamiento.

### Limpieza
- Código muerto eliminado (~190 líneas): el bloque comentado *"Display
  Resolutions"*, `viewframe_options` y sus estilos, `screen rigged_choice`,
  `screen fake_skip_indicator`, `class RectCluster`, `pl_tool_por_id` y
  `style pl_panel`.

### Documentación
- `README.md`: secciones de controles táctiles/accesibilidad y de Android.
- `game/migracion/README.md`: guía del sistema de migración.

## [1.1.0] - 2026-10-11

### Añadido
- `mod_assets/` ahora forma parte del searchpath de Ren'Py (`core/0imports.rpy`):
  tus assets propios se pueden referenciar con nombre corto
  (`"images/bg/mi_cuarto.png"`) igual que los de DDLC, además de con la ruta
  completa `"mod_assets/..."`.

### Corregido
- La pestaña **Template Settings** (y su contenido) ya no aparece al publicar:
  solo se muestra con `config.developer = True`.
- `effects.rpy`: `recolorize()` ya no usa el manipulador de imagen obsoleto
  `im.MatrixColor` (migrado a `Transform(matrixcolor=…)`).

### Cambiado
- Limpieza interna: textos unificados («Plugins»), comentarios e indentación;
  se quitaron estilos y funciones sin uso.

### Documentación
- `README.md` y `mod_assets/README.md`: criterio unificado de `mod_assets`,
  prioridad de resolución de assets (`game/` suelto > `mod_assets/` suelto >
  `.rpa`) y eliminación de una referencia rota a `mod_assets/ejemplo.rpy`.

## [1.0.0] - 2026-10-07

Primera versión estable. Plantilla para crear mods de DDLC sobre Ren'Py 8,
con el look del DDLC Mod Template y sistemas listos para usar.

### Incluye
- Sistema de sprites estilo Bronya (`im.Composite`): poses de las 4 dokis
  (uniforme, casual y cuerpo completo), expandidas a todas las expresiones.
- Interfaz y menús del template (principal, pausa y quick menu) configurables
  desde `definitions/menu_screens.rpy`.
- Transforms, transiciones y efectos visuales.
- `mod_assets/`: carpeta para tus assets propios (fondos, CG, audio y sprites),
  con guía en `mod_assets/README.md`.
- Nombres de personaje ocultos al estilo de la plantilla original
  (`"???"` / `Chica 3/2/1`), para revelarlos en tu historia.
- Música del menú de pausa configurable con una línea (`config.game_menu_music`).
- Documentación para modders (`README.md`, `docs/IP-GUIDELINES.md`).

### Assets
- **No incluye** assets oficiales de DDLC: copiá `audio.rpa`, `fonts.rpa` e
  `images.rpa` de tu copia de DDLC a la carpeta `game/` (ver el README).
  Esto cumple las IP Guidelines de Team Salvato.

### Notas
- Requiere **Ren'Py 8.5.x**.
- Desarrollo y herramientas dev viven en la rama `dev`.

[Unreleased]: https://github.com/SingerRuv/DDLC-Template/compare/2.0.2...HEAD
[2.0.2]: https://github.com/SingerRuv/DDLC-Template/compare/2.0.1...2.0.2
[2.0.1]: https://github.com/SingerRuv/DDLC-Template/compare/2.0.0...2.0.1
[2.0.0]: https://github.com/SingerRuv/DDLC-Template/compare/1.6.0...2.0.0
[1.6.0]: https://github.com/SingerRuv/DDLC-Template/compare/1.5.3...1.6.0
[1.5.3]: https://github.com/SingerRuv/DDLC-Template/compare/1.5.2...1.5.3
[1.5.2]: https://github.com/SingerRuv/DDLC-Template/compare/1.5.1...1.5.2
[1.5.1]: https://github.com/SingerRuv/DDLC-Template/compare/1.5.0...1.5.1
[1.5.0]: https://github.com/SingerRuv/DDLC-Template/compare/1.4.2...1.5.0
[1.4.2]: https://github.com/SingerRuv/DDLC-Template/compare/1.4.1...1.4.2
[1.4.1]: https://github.com/SingerRuv/DDLC-Template/compare/1.4.0...1.4.1
[1.4.0]: https://github.com/SingerRuv/DDLC-Template/compare/1.3.1...1.4.0
[1.3.1]: https://github.com/SingerRuv/DDLC-Template/compare/1.3.0...1.3.1
[1.3.0]: https://github.com/SingerRuv/DDLC-Template/compare/1.2.3...1.3.0
[1.2.3]: https://github.com/SingerRuv/DDLC-Template/compare/1.2.2...1.2.3
[1.2.2]: https://github.com/SingerRuv/DDLC-Template/compare/1.2.1...1.2.2
[1.2.1]: https://github.com/SingerRuv/DDLC-Template/compare/1.2.0...1.2.1
[1.2.0]: https://github.com/SingerRuv/DDLC-Template/compare/1.1.0...1.2.0
[1.1.0]: https://github.com/SingerRuv/DDLC-Template/compare/1.0.0...1.1.0
[1.0.0]: https://github.com/SingerRuv/DDLC-Template/releases/tag/1.0.0
