import { PATHS, VIEW_BOX } from "../brand/monogram";

// ============================================================
//  Construcción del monograma del hero: una línea luminosa recorre el
//  contorno COMPLETO de cada letra y el relleno se materializa detrás.
//
//  GEOMETRÍA (viewBox 16 20 1330 1116). Cada letra es un contorno cerrado de
//  8 cúbicos que ya arranca en su punto más característico, así que el trazo
//  usa el trazado oficial tal cual, sin reordenarlo:
//
//    C  empieza en (1057,193), la punta del brazo superior —esquina de 131°—
//       y da la vuelta completa: borde exterior por arriba, izquierda y abajo
//       hasta la terminal (840,945), y vuelve por el interior al punto de
//       partida. El tramo de cierre (580,197) → (1057,193) es el borde
//       superior interior del brazo y forma parte del recorrido.
//    A  empieza en (400,893), el espolón izquierdo —punta de 170°— y sube en
//       una sola curva larga hasta el vértice (842,308), baja por la pata
//       derecha hasta el pie (1342,1123) y regresa por el borde interior.
//
//  Arrancar en 0 es lo que garantiza que se recorra el 100 %: el patrón de
//  guiones NO da la vuelta al llegar al final de un trazado cerrado, así que
//  cualquier `stroke-dashoffset` distinto de cero dejaría fuera el tramo que
//  va del inicio al desplazamiento. Con `dasharray: 0 → 100` y `offset: 0` se
//  dibuja la silueta entera.
//
//  RELLENO. Las dos letras se materializan a la vez, cuando los dos contornos
//  están cerrados: así no queda una letra sólida junto a otra que todavía es
//  alambre. No se recorta ni se transforma la geometría, así que el relleno es
//  siempre el trazado oficial completo o nada.
//
//  LÍNEA RECORTADA. El trazo va CENTRADO sobre el trazado, de modo que la
//  mitad de su grosor cae fuera de la silueta. El relleno, en cambio, termina
//  exactamente en el trazado: el borde del relleno partía la línea por la
//  mitad y el halo sobresalía por fuera. Recortando el trazo con el PROPIO
//  trazado oficial (<clipPath>) solo queda su mitad interior, su borde
//  exterior coincide exactamente con la silueta y relleno y luz comparten
//  contorno al píxel. Por eso los grosores son el doble de lo que se ve.
// ============================================================

const LETTERS = [
  { id: "c", d: PATHS[0].d, traceStep: 1, traceMs: 780 },
  { id: "a", d: PATHS[1].d, traceStep: 2, traceMs: 640 },
];

const FILL_STEP = 3; // las dos letras se materializan juntas

const PEN_OUT = 4; // la línea se apaga sobre el símbolo ya sólido
const HEAD = 2.5; // longitud del punto de luz que abre el recorrido

export default function HeroSegments({ step = PEN_OUT }) {
  return (
    <svg className="mg bx-layer bx-layer-seg" viewBox={VIEW_BOX} aria-hidden="true" focusable="false">
      <defs>
        {LETTERS.map((l) => (
          <clipPath key={l.id} id={`hero-ink-${l.id}`}>
            <path d={l.d} />
          </clipPath>
        ))}
      </defs>

      {/* El relleno es el trazado oficial, sin recortar. Solo aparece. */}
      {LETTERS.map((l) => (
        <path key={l.id} className="bx-seg-fill" d={l.d} style={{ opacity: step >= FILL_STEP ? 1 : 0 }} />
      ))}

      {/* La línea: halo ancho debajo, núcleo fino encima y la cabeza que abre
          el recorrido. Los tres sobre el mismo trazado y el mismo dasharray,
          así que se leen como un solo trazo luminoso.
          Cada letra solo existe entre su compás y el apagado: sin esa puerta,
          un guion de longitud 0 con linecap `round` se dibuja como un punto y
          quedan luces paradas en el arranque de cada letra. */}
      {LETTERS.map((l) => {
        const drawing = step >= l.traceStep;
        const dash = { strokeDasharray: `${drawing ? 100 : 0} 100`, "--ms": `${l.traceMs}ms` };
        return (
          <g
            key={l.id}
            className="bx-seg-trace"
            clipPath={`url(#hero-ink-${l.id})`}
            style={{ opacity: step >= l.traceStep && step < PEN_OUT ? 1 : 0 }}
          >
            <path className="bx-seg-glow" d={l.d} pathLength="100" style={dash} />
            <path className="bx-seg-pen" d={l.d} pathLength="100" style={dash} />
            <path
              className="bx-seg-head"
              d={l.d}
              pathLength="100"
              style={{
                strokeDasharray: `${HEAD} ${100 - HEAD}`,
                strokeDashoffset: drawing ? -(100 - HEAD) : 0,
                opacity: step === l.traceStep ? 1 : 0,
                "--ms": `${l.traceMs}ms`,
              }}
            />
          </g>
        );
      })}
    </svg>
  );
}
