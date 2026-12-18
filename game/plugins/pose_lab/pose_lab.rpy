## pose_lab.rpy
## PoseLab: arma poses de los personajes leyendo las definiciones REALES de
## Composite de todos los .rpy del proyecto. No hay reglas fijas de nombres:
## lo que existe en sprites.rpy (o en cualquier .rpy) es lo que se puede armar.
## Esto funciona con los personajes del template y con personajes propios:
## basta con que definan `image <tag> <pose> = Composite(...)`.
##
## Es dev-only: se abre desde el hub de Plugins del menú principal.
## Salida: la línea `show <tag> <pose> at <transform> zorder 2` en un bloque.
##
## Organización: pose_lab_data.rpy (lógica), pose_lab_preview.rpy (lienzo),
## pose_lab_ui.rpy (estilos y ventanas). Este archivo solo compone la raíz.

screen pose_lab():
    tag menu
    modal True
    zorder 200

    if not pl_state.get("metodo"):
        # Primero se elige el método de carga de esta sesión.
        use pl_metodo
    else:
        # Al mostrarse: inicializa la selección (primera vez) y avisa cuántos
        # personajes detectó. Un timer en vez de `on "show"`: el hub (mismo
        # `tag menu`) reemplaza la pantalla y el evento "show" no se dispara.
        timer 0.15 action [Function(pl_ensure_init), Function(pl_avisar_deteccion), Function(pl_ofrecer_definiciones), Function(pl_ofrecer_huerfanas)]

        # --- Resolución de la selección efectiva (cascada) ---
        $ r = pl_resuelto()
        $ txt_code = pl_codigo(r)
        $ _tags = pl_personajes()

        # Volver al hub de plugins.
        key "K_ESCAPE" action Show("complements")

        # Copiar el código con Ctrl+C.
        key "ctrl_K_c" action Function(tool_copiar, txt_code)

        add Solid("#151515")

        if _tags:
            # Preview a pantalla completa.
            use pl_preview(r["doki"], r["nombre"], r["trans"], r["fondo"], r["zorder"], r["estado"])

            # Ventanas flotantes arrastrables.
            draggroup:
                if pl_state.get("panel", True):
                    drag:
                        id "pl_drag_controls"
                        drag_name "pl_controls"
                        draggable (not tool_ventana_fija("controls", PL_PREFIJO))
                        drag_handle (0, 0, 1.0, 40)
                        xpos tool_ventana_pos("controls", PL_PREFIJO)[0]
                        ypos tool_ventana_pos("controls", PL_PREFIJO)[1]
                        dragged tool_drag_mover("controls", PL_PREFIJO)
                        use pl_controls(r)

                if pl_state.get("panel", True):
                    drag:
                        id "pl_drag_code"
                        drag_name "pl_code"
                        draggable (not tool_ventana_fija("code", PL_PREFIJO))
                        drag_handle (0, 0, 1.0, 40)
                        xpos tool_ventana_pos("code", PL_PREFIJO)[0]
                        ypos tool_ventana_pos("code", PL_PREFIJO)[1]
                        dragged tool_drag_mover("code", PL_PREFIJO)
                        use pl_code(txt_code)
        else:
            # El método elegido no tiene personajes.
            frame:
                style "pl_destino_frame"
                xalign 0.5
                yalign 0.5
                xsize 480

                vbox:
                    spacing 12
                    text "No hay personajes con este método." style "pl_text"
                    textbutton "Cambiar método":
                        style "pl_button"
                        action Function(pl_cambiar_metodo)

        # Barra de herramientas (al final: queda por encima de las ventanas).
        use tool_toolbar(
            titulo="PoseLab",
            acciones=[
                ("Método", Function(pl_cambiar_metodo)),
                ("Ocultar paneles" if pl_state.get("panel", True) else "Mostrar paneles",
                 Function(pl_alternar_panel)),
                ("Reiniciar", Function(pl_reset)),
            ])
