# Giorgia viene a Piura

Descomprime la carpeta y abre index.html. Todo funciona localmente sin instalación. Para subir el proyecto a un alojamiento estático, conserva la carpeta assets junto con los archivos HTML, CSS, JS e ICS.

- En index.html, el elemento time tiene la fecha que utiliza el contador. La salida del 24 de diciembre de 2026 a las 15:00 de Perú corresponde a las 20:00 UTC en vuelo.ics. Si cambias el horario, actualiza los textos del boleto, el elemento time y el calendario.
- La carta está en el diálogo con id sorpresa de index.html. El botón al final de la carta abre un carrusel que se puede pausar, deslizar o recorrer con las teclas izquierda y derecha. Toca la foto central para ampliarla. Las fotos originales están en assets/fotos y los pies de foto en recuerdos.js. El ZIP contiene las siete fotos personales. Compártelo únicamente con personas de confianza.
- viaje.js gestiona el reloj, los controles del boleto, los diálogos y la música. estilos.css y viaje.css controlan la presentación.
- mapa.js genera la escena 3D y la animación en bucle. La cámara sigue al avión. Puedes alternar entre el seguimiento y el mapa completo. El mapa es ilustrativo y no rastrea el vuelo. Los equipos sin WebGL 2 usan una vista renderizada del mismo modelo con un avión animado. Si el dispositivo solicita movimiento reducido, se muestra una vista fija.

## Recursos

Three.js r169, con licencia MIT en assets/three-license.txt. El contorno geográfico de Perú se adaptó de Natural Earth Admin 0 Countries a escala 1:50m, de dominio público. Las fuentes Nunito y Pacifico se incluyen junto con sus licencias OFL.

Las ilustraciones se crearon con el generador de imágenes integrado. Estas fueron las instrucciones utilizadas.

### assets/avion.webp

Create an isolated 3D toy airplane on a TRANSPARENT background for a premium website. Landscape 2:1. One single delightful slightly chubby white modern commercial passenger jet with two bright tangerine-coral red engine nacelles, glossy midnight navy blue cockpit windows and portholes, brilliant vermilion-red tail fin with two thin diagonal white speed stripes. Warm sun lighting and delicate cool lavender periwinkle shadows on the underside, sunny cinematic polished rendered designer vinyl toy, softly beveled surfaces, physically detailed and charming. Front three-quarter perspective seen slightly from below, looking at its front and side, approaching toward the RIGHT, nose points 14 degrees up to the right, wings outstretched in mid flight. Isolated on fully transparent background, plane fills most of frame with all tips visible, no cropping. No symbols, NO hearts, NO text or letters, no logos, no faces, no trails, no clouds, no environment, no ground shadow, no landing gear.

### assets/piura.png

Wide 16:10 FULL BLEED hand painted animation background plate for a whimsical romantic travel website set in Piura on the northern Peruvian coast. Exceptional polished theatrical anime background art, warm nostalgic gorgeous summery afternoon, soft painterly gouache strokes with refined clean edges and richly detailed scenery. Composition is essential: the sky fills the upper 82 PERCENT of the image. Broad empty smooth light azure blue at top grading to luminous pale pastel sky blue and warm cream at horizon. Huge beautiful billowing white fluffy cumulus clouds with buttery warm vanilla peach light and cool periwinkle shadows frame ONLY far left and far right margins like curtains, a few small wispy streaks. Keep central 65 percent EMPTY clean pale blue open sky from top to 75 percent down for future text. All land is a panorama strip along bottom fifth. LOWER LEFT foreground cluster of detailed dark teal tropical palm trees leaning in from left edge, golden beach curling around a sparkling turquoise Pacific bay, a tiny sailboat with cream sails on sea, distant hazy lavender Andean foothills. LOWER RIGHT foreground lush palm trees, flowers, terracotta roofs of old town and a charming pastel buttery yellow and ivory colonial twin-towered Piura cathedral with cross and bell towers set towards right edge surrounded by colorful houses right down to the bottom, gorgeous gold sunlit details, turquoises greens warm oranges. Church towers only reach to lower quarter of canvas. Lighthearted, dreamy, vivid yet delicate. No people, no airplane, no graphics, no sun disk, no birds, absolutely NO lettering or text, no border. Landscape illustration, wallpaper.

### assets/vertical.png

Se usó assets/piura.png como referencia.

Adapt this background artwork to a very tall 9:19 smartphone wallpaper. Keep the same beautiful sunny anime painting, same subject and colors. REDRAW for vertical format, do not stretch. The sky takes the top 83 percent of image. It's important to leave lots of unobstructed sky even within the bottom half of the picture. Top is azure blue grading to pale sky blue, open cloudless blue in the center, a few billowing creamy white clouds peeking in just along the extreme left and right edges only. Entire charming landscape is a short strip in the bottom 17 percent: miniature palm trees and beach to the left, turquoise bay, tiny sailboat, warmly lit colonial rooftops and Piura cathedral in the lower right corner, framing with flowers. Even the top of the palm trees and church bell towers should stay in the bottom 22% of the composition. Absolutely no graphics no people no airplanes no text. Soft painterly sunlit, whimsical. Full bleed.

