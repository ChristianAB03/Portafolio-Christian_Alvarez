// ============================================================
//  La A como sistema de navegación: cuatro zonas sobre su propia geometría.
//
//  La A oficial no es una masa triangular, es un TRAZO: sube del espolón
//  (400,893) al vértice (842,308) y baja por la pata hasta el pie
//  (1342,1123). No se puede partir en cuadrantes como una letra maciza; hay
//  que seguir su recorrido.
//
//  PARTICIÓN. Cada punto pertenece a la zona del tramo de ESPINA que tiene
//  más cerca. Los tres cortes se eligieron midiendo la tinta real con
//  `isPointInFill` sobre una rejilla de 4 unidades: así las cuatro zonas
//  salen a 25 % de área cada una. Repartir la espina en tramos de igual
//  longitud daría 8 / 17 / 36 / 39 %, porque el brazo es fino y la pata
//  maciza.
//
//  CÓMO SE RECORTA. Los tres cortes caen sobre la pata y son paralelos entre
//  sí, pero una recta perpendicular a la pata NO separa el brazo: el espolón
//  queda del mismo lado. Hace falta además la bisectriz del vértice. La regla
//  resultante —tres semiplanos y una bisectriz— se contrastó punto a punto
//  contra la partición por proyección: 100 % de coincidencia en 13.879
//  muestras de tinta.
//
//  Las zonas se recortan con polígonos convexos sobre el trazado OFICIAL. La
//  geometría del logo no se altera: solo se decide qué parte de ella pinta
//  cada zona.
// ============================================================
import { PATHS } from "./monogram";

export const A_PATH = PATHS[1].d;

// Espina de la A, en unidades de viewBox.
const SPINE = [
  [400, 893], // espolón izquierdo
  [842, 308], // vértice
  [1221, 1123], // centro del pie derecho
];

const sub = (a, b) => [b[0] - a[0], b[1] - a[1]];
const len = (v) => Math.hypot(v[0], v[1]);
const unit = (v) => [v[0] / len(v), v[1] / len(v)];

const L1 = len(sub(SPINE[0], SPINE[1]));
const L2 = len(sub(SPINE[1], SPINE[2]));
const TOTAL = L1 + L2;

/** Punto de la espina en la posición normalizada `t`. */
export function spineAt(t) {
  const d = Math.max(0, Math.min(1, t)) * TOTAL;
  if (d <= L1) {
    const u = L1 === 0 ? 0 : d / L1;
    return [SPINE[0][0] + u * (SPINE[1][0] - SPINE[0][0]), SPINE[0][1] + u * (SPINE[1][1] - SPINE[0][1])];
  }
  const u = (d - L1) / L2;
  return [SPINE[1][0] + u * (SPINE[2][0] - SPINE[1][0]), SPINE[1][1] + u * (SPINE[2][1] - SPINE[1][1])];
}

// Dirección de la pata y su perpendicular: los cortes van sobre ella.
const LEG = unit(sub(SPINE[1], SPINE[2]));
// Bisectriz del vértice: separa el territorio del brazo del de la pata.
const BISECTOR = unit([
  unit(sub(SPINE[1], SPINE[0]))[0] + LEG[0],
  unit(sub(SPINE[1], SPINE[0]))[1] + LEG[1],
]);

// Posición de cada corte sobre la espina (el vértice cae en t=0.449, así que
// los tres quedan sobre la pata).
const CUTS_T = [0.499, 0.68, 0.842];
const CUTS = CUTS_T.map(spineAt);

// Las cuatro zonas, en el orden en que se recorre la letra. `ink` es su
// porcentaje de tinta; `anchor` el centro del mayor círculo inscrito y `r` su
// radio, es decir dónde anclar la etiqueta y dónde el objetivo táctil es más
// holgado. Todo en unidades de viewBox.
// `room` es el ancho máximo de la CAJA de la etiqueta —icono y título, 73
// unidades de alto— que cabe entera dentro de la tinta de su zona. No es el
// diámetro del círculo inscrito: el texto es una caja rectangular y las
// bandas son diagonales, así que el círculo se queda corto en unas zonas y se
// pasa en otras. Se midió inflando la caja sobre la tinta real hasta que una
// de sus aristas se salía. Los títulos miden como mucho 153 unidades
// («Habilidades»), así que los cuatro caben en inglés y en español.
//
// `label` solo aparece cuando el centro del círculo inscrito NO sirve para
// colocar texto. Pasa en el brazo: banda estrecha y muy inclinada, donde la
// caja se salía por una esquina. El punto que aparece aquí es el que deja más
// holgura buscado sobre la tinta. La talla que manda la medida es la del
// rango en que la etiqueta aún crece con el símbolo (escenarios de 513 a
// 800 px): por encima el cuerpo topa en 15 px y la caja encoge en unidades.
// `hint` dice si la banda admite además la descripción. No es una decisión
// estética: se midió el alto de tinta disponible en el punto de la etiqueta.
// El brazo da 84 unidades y el bloque con descripción necesita ~110, así que
// allí la descripción NO cabe y no se muestra —antes se salía de la letra—.
// Las otras tres dan de 182 a 200.
// `glow` ensancha la luz de la zona: en el brazo el vértice queda lejos del
// punto de la etiqueta y sin esto se quedaba apagado al señalar Proyectos.
// `ts` escala el TÍTULO por zona. El icono crece igual en las cuatro porque
// su ancho nunca es el límite; el título sí, y el brazo es la banda estrecha:
// midiendo la caja sobre la tinta admite 1,06 frente al 1,16 de la pata. Antes
// que recortar las tres anchas para igualar con la peor, cada una lleva lo que
// su banda da. `label` recoge el punto medido que más holgura deja a la caja
// ya crecida.
export const A_ZONES = [
  { id: "proyectos", ink: 25, anchor: [750, 512], r: 70, label: [732, 540], room: 150, tall: 84, hint: false, glow: 3.4, ts: 1, is: 0.93, bevel: 9, edge: 0.14 },
  { id: "experiencia", ink: 25, anchor: [926, 540], r: 106, label: [929, 554], room: 200, tall: 200, hint: true, ts: 1.13 },
  { id: "habilidades", ink: 25, anchor: [1054, 788], r: 105, label: [1050, 790], room: 198, tall: 182, hint: true, ts: 1.08 },
  { id: "sobre-mi", ink: 25, anchor: [1166, 1016], r: 107, label: [1151, 972], room: 196, tall: 200, hint: true, ts: 1.13 },
];

// Lado de la bisectriz en el que vive la pata.
const sideOf = (p) => {
  const v = sub(SPINE[1], p);
  return Math.sign(v[0] * -BISECTOR[1] + v[1] * BISECTOR[0]);
};
const LEG_SIDE = sideOf(spineAt(0.6));

const BIG = 5000;

/** Recorta un polígono por un semiplano: conserva el lado positivo. */
function clip(poly, origin, normal) {
  const d = (p) => (p[0] - origin[0]) * normal[0] + (p[1] - origin[1]) * normal[1];
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const da = d(a);
    const db = d(b);
    if (da >= 0) out.push(a);
    if ((da >= 0) !== (db >= 0)) {
      const u = da / (da - db);
      out.push([a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])]);
    }
  }
  return out;
}

const square = () => [
  [-BIG, -BIG],
  [BIG, -BIG],
  [BIG, BIG],
  [-BIG, BIG],
];

/**
 * Polígonos de recorte de una zona, en unidades de viewBox. Devuelve una
 * lista porque la primera zona —brazo y vértice— no es convexa y necesita
 * dos piezas; el resto devuelve una sola.
 *
 * `gap` separa las zonas una de otra a lo largo de la pata, para que las
 * divisiones se lean como cortes limpios en vez de como un bloque continuo.
 */
export function zonePolygons(id, gap = 0) {
  const g = gap / 2;
  const before = (i) => ({ o: [CUTS[i][0] - LEG[0] * g, CUTS[i][1] - LEG[1] * g], n: [-LEG[0], -LEG[1]] });
  const after = (i) => ({ o: [CUTS[i][0] + LEG[0] * g, CUTS[i][1] + LEG[1] * g], n: LEG });
  // La bisectriz también separa: sin apartarla, el brazo y la pata se tocaban
  // en el vértice y ese corte leía como un hilo de antialias mientras los
  // otros tres eran un canal. Las cuatro divisiones miden ahora lo mismo.
  const nLeg = [-BISECTOR[1] * LEG_SIDE, BISECTOR[0] * LEG_SIDE];
  const nArm = [-nLeg[0], -nLeg[1]];
  const legSide = { o: [SPINE[1][0] + nLeg[0] * g, SPINE[1][1] + nLeg[1] * g], n: nLeg };
  const armSide = { o: [SPINE[1][0] + nArm[0] * g, SPINE[1][1] + nArm[1] * g], n: nArm };
  const build = (...planes) => planes.reduce((p, pl) => clip(p, pl.o, pl.n), square());

  switch (id) {
    case "sobre-mi":
      return [build(after(2))];
    case "habilidades":
      return [build(after(1), before(2))];
    case "experiencia":
      return [build(after(0), before(1), legSide)];
    case "proyectos": {
      // Dos piezas: todo lo anterior al primer corte, más el territorio del
      // brazo que queda pasado ese corte. El corte 0 separa esta zona de
      // `experiencia` SOBRE LA PATA, pero también cruza el brazo, y ahí es un
      // corte interno de la propia zona: con la holgura puesta abría un canal
      // dentro de Proyectos que dejaba el vértice suelto, leyéndose como una
      // quinta sección vacía. La segunda pieza arranca por tanto g antes del
      // corte, no g después, de modo que las dos solapan y el brazo sale
      // continuo. Al seguir recortada por `armSide`, no invade la pata.
      const armJoin = { o: [CUTS[0][0] - LEG[0] * g, CUTS[0][1] - LEG[1] * g], n: LEG };
      return [build(before(0)), build(armJoin, before(1), armSide)];
    }
    default:
      return [];
  }
}

/** Diámetro del objetivo táctil de una zona, en píxeles, para un ancho dado. */
export const targetPx = (r, renderedWidth) => (2 * r * renderedWidth) / 1330;

/** La zona más apretada: la que decide si la escala sirve. */
export const tightest = () => A_ZONES.reduce((min, z) => (z.r < min.r ? z : min));
