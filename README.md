# Giorgia viene a Piura ✈️

Una página web de regalo navideño: una cuenta regresiva para el vuelo Lima → Piura del 24 de diciembre de 2026, un pase de abordar interactivo, un mapa 3D del Perú con el vuelo animado, una carta y un álbum de recuerdos.

### 🌐 Ver el sitio

**https://josueca28.github.io/giorgia-viene-a-piura/**

> Sitio personal. No está indexado en buscadores: solo llega quien tenga el enlace.

## Qué incluye

| Sección | Qué hace |
| --- | --- |
| Portada | Cuenta regresiva en vivo hasta la hora de salida (hora de Perú, UTC−5) |
| Mi boleto | Pase de abordar que se voltea, con descarga del evento al calendario (`vuelo.ics`) |
| Descubrir la ruta | Mapa 3D en relieve del Perú con el avión en vuelo de Lima a Piura |
| Una sorpresa | Carta de Navidad y álbum de fotos en carrusel |
| Música | Melodía generada en el navegador con la Web Audio API |

## Cómo verlo en tu computadora

No necesita instalación ni servidor. Basta con abrir `index.html` en el navegador.

Si prefieres servirlo localmente:

```bash
python -m http.server 8000
# luego abre http://localhost:8000
```

## Estructura

```
index.html        Estructura de la página y los diálogos
estilos.css       Estilos base, portada y cuenta regresiva
viaje.css/.js     Pase de abordar, diálogos, reloj y música
mapa.js           Escena 3D del Perú y animación del vuelo
recuerdos.css/.js Carrusel de fotos y visor ampliado
vuelo.ics         Evento de calendario del vuelo
assets/           Imágenes, fuentes, fotos y Three.js
```

Los detalles de cada parte y las instrucciones de las ilustraciones están en [LEEME.md](LEEME.md).

## Compatibilidad

Funciona en navegadores modernos de escritorio y móvil. Los equipos sin WebGL 2 ven una versión renderizada del mapa con el avión animado, y si el sistema pide movimiento reducido se muestra una vista fija.

## Créditos

- [Three.js](https://threejs.org) r169 — licencia MIT (`assets/three-license.txt`)
- Contorno del Perú adaptado de Natural Earth Admin 0 Countries 1:50m — dominio público
- Fuentes [Nunito](https://fonts.google.com/specimen/Nunito) y [Pacifico](https://fonts.google.com/specimen/Pacifico) — licencia OFL

Las fotografías de la sección de recuerdos son personales y no son de uso libre.

---

Hecho por [Josué Cabanillas](https://github.com/JosueCA28) 💙
