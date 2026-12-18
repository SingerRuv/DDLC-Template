## pose_lab_presets.rpy
## Presets con nombre de PoseLab.
##
## Editá la lista para que aparezcan en el menú "Preset" de la herramienta.
## Cada preset aplica un conjunto de campos de una sola vez. Los campos
## desconocidos se ignoran, y si la pose/outfit no existe para el personaje,
## PoseLab cae al primer valor válido.
##
## Campos:
##   nombre   -> etiqueta del preset
##   doki     -> tag del personaje (p. ej. "sayori", "monika_casual")
##   cuerpo   -> pose de cuerpo completo (opcional; si está, ignora
##               outfit/pose/cara)
##   outfit   -> "" (uniforme) o la letra del outfit (p. ej. "b")
##   pose     -> número de pose
##   cara     -> letra de la cara (p. ej. "a")
##   trans    -> transform (p. ej. "t11", "f22"); la variante se deriva sola
##   fondo    -> nombre del fondo (p. ej. "class")
##   zorder   -> 0..5 (se ignora si Auto está activo)
##
## Un "mood preset" es simplemente un preset con la cara/pose que quieras.

define PL_PRESETS = [
    # { "nombre": "Saludo", "doki": "sayori", "outfit": "", "pose": 1,
    #   "cara": "a", "trans": "t11", "fondo": "class", "zorder": 2 },
    # { "nombre": "Monika casual, feliz", "doki": "monika_casual",
    #   "outfit": "", "pose": 2, "cara": "a", "trans": "t22",
    #   "fondo": "class", "zorder": 2 },
]
