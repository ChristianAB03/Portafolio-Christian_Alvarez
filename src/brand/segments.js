// ============================================================
//  OBSOLETO — no usar en producción.
//
//  Esta es la división de la FASE 2, hecha sobre el monograma ANTERIOR
//  (viewBox 0 0 427 363). Al sustituirse el SVG oficial por el actual
//  (viewBox 16 20 1330 1116) todas estas coordenadas dejaron de
//  corresponder con la geometría real, así que los recortes de abajo caen
//  donde no deben.
//
//  Además el concepto cambió: ya no se divide el monograma entero en cuatro,
//  sino SOLO la A, que es la que actúa de sistema de navegación. Esa división
//  nueva vive en `./aSegments.js`, medida sobre la geometría vigente.
//
//  Se conserva porque el laboratorio (src/lab) todavía la consume. Cuando se
//  construya la A interactiva, el laboratorio pasa a aSegments.js y este
//  archivo se elimina.
// ============================================================
// ============================================================
//  FASE 2 — División del monograma en segmentos navegables.
//
//  La geometría NO se toca: cada segmento es el MISMO trazado del archivo
//  oficial recortado con un <clipPath>. Nada se redibuja y nada se separa con
//  operaciones booleanas, así que el símbolo sigue siendo byte a byte el de
//  `public/brand/ca-monogram.svg` y la división es reversible.
//
//  Los cortes y los anclajes no se eligieron a ojo: salen de muestrear el
//  relleno real (`isPointInFill`) sobre una rejilla de 2 unidades.
//    · `ink` es el % de tinta del símbolo que cae en el segmento.
//    · `anchor` es el centro del mayor círculo inscrito en el segmento, es
//      decir el punto más "grueso": ahí es donde conviene anclar la etiqueta
//      y donde el objetivo táctil es más holgado.
//    · `r` es el radio de ese círculo, en unidades de viewBox. El diámetro en
//      píxeles es 2·r·(ancho_pintado / 427), y es lo que decide si el
//      segmento se puede tocar (mínimo recomendado: 24 px).
//
//  Dos divisiones a comparar en pantalla (lab/monogram.html):
//    · "strokes": sigue los trazos de las letras. El C se corta en brazo
//      superior, espina y brazo inferior; la A entera. Los cortes caen donde
//      el perfil de tinta por filas cambia de golpe (y=63 y y=291), o sea
//      donde el brazo horizontal del C deja paso al trazo vertical.
//    · "quadrants": corte 2×2 del viewBox. Más parejo en área, pero parte las
//      letras por donde no hay ninguna razón formal.
// ============================================================
import { PATHS } from "./monogram";

const C = PATHS[0].d; // trazado del C
const A = PATHS[1].d; // trazado de la A

// Los cuatro destinos de la navegación, en el orden de lectura del sitio.
export const DESTINATIONS = ["work", "experiments", "about", "contact"];

// `clip`: rectángulo de recorte en unidades de viewBox, o null para el trazado
// completo. `side`: hacia dónde sale la etiqueta desde el anclaje.
export const SPLITS = {
  strokes: {
    label: "Trazos de la letra",
    note: "Cada segmento es un trazo real del símbolo. Cortes en y=63 y y=291.",
    segments: [
      { id: "c-top",  path: C, clip: [0, 0, 427, 63],    ink: 19.5, anchor: [158, 36],  r: 26, side: "top" },
      { id: "c-spine",path: C, clip: [0, 63, 427, 228],  ink: 26.1, anchor: [36, 218],  r: 28, side: "left" },
      { id: "c-bot",  path: C, clip: [0, 291, 427, 72],  ink: 17.2, anchor: [134, 322], r: 30, side: "bottom" },
      { id: "a",      path: A, clip: null,               ink: 37.2, anchor: [262, 152], r: 34, side: "right" },
    ],
  },
  quadrants: {
    label: "Cuadrantes 2×2",
    note: "Más parejo en área (18,7–30,6 %), pero los cortes no siguen las letras.",
    segments: [
      { id: "tl", path: [C, A], clip: [0, 0, 213.5, 181.5],         ink: 25.0, anchor: [120, 52],  r: 28, side: "left" },
      { id: "tr", path: [C, A], clip: [213.5, 0, 213.5, 181.5],     ink: 18.7, anchor: [262, 148], r: 32, side: "top" },
      { id: "bl", path: [C, A], clip: [0, 181.5, 213.5, 181.5],     ink: 30.6, anchor: [118, 316], r: 30, side: "bottom" },
      { id: "br", path: [C, A], clip: [213.5, 181.5, 213.5, 181.5], ink: 25.8, anchor: [308, 216], r: 32, side: "right" },
    ],
  },
};

// División que usa el hero. Es la misma estructura que el lab muestra como
// "strokes"; se exporta aparte para que el sitio no dependa del resto del
// laboratorio y para tener un solo sitio donde viven los cortes del hero.
export const HERO_SEGMENTS = SPLITS.strokes.segments;

// Diámetro del objetivo táctil de un segmento, en píxeles, para un ancho dado.
export const targetPx = (r, renderedWidth) => (2 * r * renderedWidth) / 427;

// El segmento más apretado de una división: el que decide si la escala sirve.
export const tightest = (split) =>
  SPLITS[split].segments.reduce((min, s) => (s.r < min.r ? s : min));
