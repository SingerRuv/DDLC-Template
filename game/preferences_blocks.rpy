## preferences_blocks.rpy
##
## Bloques reusables de la pantalla de Opciones: velocidad (con preview que
## escribe al ritmo actual) y volumen. Se usan desde ddlc_preferences() en
## game/screens.rpy.
##
## Los textos van en _() y en ingles: la traduccion vive en
## game/tl/spanish/screens.rpy, igual que el resto del template.

init python:

    class TextSpeedMs(BarValue):
        """Velocidad de texto en milisegundos: 200 (lento) -> 0 (instantaneo)."""

        max_ms = 200

        def get_ms(self):
            cps = preferences.text_cps
            if cps <= 0:
                return 0
            return max(0, min(self.max_ms, int(round(1000.0 / cps))))

        def set_ms(self, ms):
            ms = max(0, min(self.max_ms, int(round(ms))))
            preferences.text_cps = 0 if ms == 0 else 1000.0 / ms
            renpy.restart_interaction()

        def get_adjustment(self):
            # La barra se dibuja invertida: 0 ms (instantaneo) a la derecha.
            return ui.adjustment(
                range=self.max_ms,
                value=self.max_ms - self.get_ms(),
                changed=self.set_from_bar,
            )

        def set_from_bar(self, value):
            self.set_ms(self.max_ms - value)

        def get_style(self):
            return "slider", "vslider"


    class AutoForwardValue(BarValue):
        """Tiempo de autoavance: 0 (infinito) -> 30."""

        max_value = 30

        def get_value(self):
            return max(0, min(self.max_value, int(preferences.afm_time)))

        def set_value(self, value):
            preferences.afm_time = max(0, min(self.max_value, int(round(value))))
            renpy.restart_interaction()

        def get_adjustment(self):
            return ui.adjustment(
                range=self.max_value,
                value=self.get_value(),
                changed=self.set_value,
            )

        def get_style(self):
            return "slider", "vslider"


    class MixerVolumeValue(BarValue):
        """Volumen de un mixer; la barra no se arrastra mientras esta muteado."""

        def __init__(self, mixer):
            self.mixer = mixer

        def get_adjustment(self):
            adjustment = MixerValue(self.mixer).get_adjustment()

            if preferences.get_mute(self.mixer):
                adjustment.adjustable = False

            return adjustment

        def get_style(self):
            return "slider", "vslider"


    text_speed_bar = TextSpeedMs()
    auto_forward_bar = AutoForwardValue()

    def bump_text_speed(delta):
        """Delta en ms: positivo = mas lento."""
        text_speed_bar.set_ms(text_speed_bar.get_ms() + delta)

    def bump_auto_forward(delta):
        """Delta en unidades de afm_time: positivo = mas lento."""
        auto_forward_bar.set_value(auto_forward_bar.get_value() + delta)

    def bump_volume(mixer, delta):
        """Sube o baja el volumen de un mixer en pasos de 10% de la barra."""
        pos = preferences.get_mixer(mixer) + delta
        preferences.set_mixer(mixer, max(0.0, min(1.0, pos)))
        renpy.restart_interaction()

    def all_muted():
        """True si todos los mixers en uso estan silenciados."""
        mixers = preferences.get_all_mixers()
        return bool(mixers) and all(preferences.get_mute(m) for m in mixers)

    def volume_percent(mixer):
        """Posicion de la barra de volumen, en porcentaje (0-100).

        Usa MixerValue para que coincida con la barra: en modo no cuadratico
        (el default) la escala es en dB, no lineal.
        """
        value = MixerValue(mixer).get_mixer()

        if config.quadratic_volumes:
            value = value * 100.0
        else:
            value = value * 100.0 / config.volume_db_range

        return int(round(max(0.0, min(100.0, value))))

    def speed_preview(st, at, frase, cps, pause=1.5):
        """Escribe `frase` al ritmo de `cps`, en bucle (o una vez si pause=None)."""

        n_chars = len(frase)
        typing = (n_chars / float(cps)) if cps else 0.0

        if pause is None:
            cycle = None
            t = st
        else:
            cycle = typing + pause
            t = (st % cycle) if cycle > 0.01 else st

        n = int(t * cps) if (cps and cps > 0) else n_chars
        n = min(n_chars, max(0, n))

        d = Text(
            frase[:n] if n else u" ",
            size=gui.text_size,
            color=gui.text_color,
            font=gui.default_font,
        )

        if n < n_chars:
            if cps and cps > 0:
                # Redibujar justo cuando toca el proximo caracter.
                return d, max(0.004, ((n + 1) / float(cps)) - t)
            return d, 1.0 / 60.0

        if cycle is None:
            return d, None

        # Ya esta completo: redibujar cuando toca reiniciar.
        return d, max(0.05, cycle - t)

    # Iconos de los bloques, tintados con el rosa del template para que se
    # lean sobre gui/frame.png (que es un panel claro).
    pref_icon_minus = Transform("gui/remove_btn.png", matrixcolor=TintMatrix("#b55999"))
    pref_icon_plus = Transform("gui/add_btn.png", matrixcolor=TintMatrix("#b55999"))
    pref_icon_mute = Transform("gui/volume_off_btn.png", matrixcolor=TintMatrix("#b55999"))
    pref_icon_volume = Transform("gui/volume_up_btn.png", matrixcolor=TintMatrix("#b55999"))


## Atenua el grupo -/barra/+ cuando el mixer esta muteado.
transform pref_dim:
    alpha 0.45

transform pref_normal:
    alpha 1.0


## Tarjeta de velocidad: titulo con el valor, botones - / +, barra y preview.
## `slower` / `faster` son las acciones: la - va a la izquierda de la barra y
## la + a la derecha (para texto: mas ms = mas lento).
screen speed_pref_block(title, value, frase, slower, faster, pause=1.5):

    frame:
        style "speed_pref_card"

        vbox:
            spacing 10

            text title style "pref_label_text"

            hbox:
                spacing 12

                imagebutton:
                    style "pref_icon"
                    idle pref_icon_minus
                    action slower

                bar value value xsize 252 yalign 0.5

                imagebutton:
                    style "pref_icon"
                    idle pref_icon_plus
                    action faster

            frame:
                style "speed_preview_frame"

                add DynamicDisplayable(speed_preview, frase, preferences.text_cps, pause)


## Tarjeta de volumen: titulo con el %, botones - / +, barra e icono de mute.
screen volume_pref_block(title, mixer, sample_action=None):

    frame:
        style "speed_pref_card"

        vbox:
            spacing 10

            # _() marca el string; la traduccion real la hace el
            # displayable al mostrarlo. Como armamos el texto con %, la
            # traducimos antes para que no quede en ingles.
            $ _title = renpy.translation.translate_string(title)
            $ _muted = preferences.get_mute(mixer)

            text ("%s: %d%%" % (_title, volume_percent(mixer))):
                style "pref_label_text"

            hbox:
                spacing 8

                # - / barra / +: mientras esta muteado no se pueden tocar y
                # se atenuan. El icono de mute sigue activo.
                hbox:
                    spacing 8
                    at (pref_dim if _muted else pref_normal)

                    imagebutton:
                        style "pref_icon"
                        idle pref_icon_minus
                        action Function(bump_volume, mixer, -0.1)
                        sensitive (not _muted)

                    bar value MixerVolumeValue(mixer) xsize 204 yalign 0.5

                    imagebutton:
                        style "pref_icon"
                        idle pref_icon_plus
                        action Function(bump_volume, mixer, 0.1)
                        sensitive (not _muted)

                imagebutton:
                    style "pref_icon"
                    idle (pref_icon_mute if _muted else pref_icon_volume)
                    action Preference("mixer " + mixer + " mute", "toggle")

            if sample_action is not None:

                textbutton _("Test"):
                    action sample_action
                    xalign 1.0
                    text_size 24


style pref_icon is button:
    yalign 0.5
    hover_sound gui.hover_sound
    activate_sound gui.activate_sound

style speed_pref_card:
    background Frame("gui/frame.png", gui.frame_borders, tile=gui.frame_tile)
    padding (16, 12)
    xsize 390

style speed_preview_frame:
    background Frame("gui/frame.png", gui.frame_borders, tile=gui.frame_tile)
    padding (16, 12)
    xsize 358

style mute_all_box:
    padding (16, 8)
    xalign 0.0
    xsize 390
