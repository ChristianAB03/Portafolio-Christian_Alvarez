import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { PATHS, VIEW_BOX } from "../brand/monogram";
import { SPLITS } from "../brand/segments";

const EASE = [0.22, 0.61, 0.36, 1];
const [, , VW, VH] = VIEW_BOX.split(/\s+/).map(Number);

// Centro óptico del símbolo: de ahí sale el desplazamiento del segmento activo.
const CX = VW / 2;
const CY = VH / 2;

// ============================================================
//  El monograma como interfaz.
//
//  Estructura: el <svg> pinta los segmentos (cada uno el MISMO trazado
//  recortado con su <clipPath>) y encima hay un <nav> con cuatro <button>
//  reales, uno por etiqueta. Los botones son el camino de teclado y de lector
//  de pantalla; los segmentos del SVG son el realce para ratón y dedo. Así el
//  foco cae en un rectángulo normal en lugar de intentar dibujar un anillo
//  alrededor de una silueta irregular (outline en un <path> dibuja su caja,
//  no su forma).
//
//  Entrada: primero se TRAZAN los dos contornos completos del símbolo
//  (pathLength, 1434u + 966u), que es el logo dibujándose; después se funden
//  los cuatro segmentos rellenos. El logo se escribe y luego se vuelve
//  interfaz; no aparece ya partido.
// ============================================================
export default function InteractiveMonogram({
  split = "strokes",
  labels,
  mobile = false,
  restTone = "control",
  picked = null,
  onPick,
  showCuts = false,
  showTargets = false,
  replayKey = 0,
}) {
  const reduce = useReducedMotion();
  const { segments } = SPLITS[split];
  const [active, setActive] = useState(null);
  const [drawn, setDrawn] = useState(reduce);
  // `picked` NO es estado de aquí: lo posee quien use el componente. Si se
  // guardara también una copia local, cerrar el destino desde fuera dejaría el
  // símbolo marcando un segmento que ya no está elegido.
  const wrap = useRef(null);
  const [renderedWidth, setRenderedWidth] = useState(0);

  // Ancho realmente pintado: con él se sabe el tamaño en píxeles de cada
  // objetivo táctil (el dato que decide si la escala es usable).
  useEffect(() => {
    if (!wrap.current) return;
    const ro = new ResizeObserver(([e]) => setRenderedWidth(Math.round(e.contentRect.width)));
    ro.observe(wrap.current);
    return () => ro.disconnect();
  }, []);

  // Al repetir la entrada se vuelve al estado inicial.
  useEffect(() => {
    if (reduce) return setDrawn(true);
    setDrawn(false);
    setActive(null);
    const id = setTimeout(() => setDrawn(true), 1500);
    return () => clearTimeout(id);
  }, [replayKey, split, reduce]);

  // En táctil no hay hover: la primera pulsación marca, la segunda navega.
  const pick = (id) => {
    if (mobile && active !== id) return setActive(id);
    onPick?.(id);
  };

  const dim = active || picked;

  return (
    <div className={`im im--${restTone}${mobile ? " is-mobile" : ""}`} ref={wrap}>
      <svg
        className="im-svg"
        viewBox={VIEW_BOX}
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          {segments.map((s) =>
            s.clip ? (
              <clipPath key={s.id} id={`clip-${split}-${s.id}`}>
                <rect x={s.clip[0]} y={s.clip[1]} width={s.clip[2]} height={s.clip[3]} />
              </clipPath>
            ) : null
          )}
        </defs>

        {/* 1. el símbolo dibujándose: contornos completos, sin relleno.
            Se desmonta por estado, no al terminar una animación de salida: si
            el navegador no entrega frames (pestaña en segundo plano, panel
            oculto, rAF limitado), una salida animada no acaba nunca y el
            contorno se quedaría encima de los rellenos. El relevo lo lleva
            el estado `drawn` y una transición CSS, que siempre aterriza. */}
        {!drawn && (
          <g className="im-trace">
            {PATHS.map((p, i) => (
              <motion.path
                key={p.id}
                d={p.d}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.1, delay: i * 0.22, ease: EASE }}
              />
            ))}
          </g>
        )}

        {/* 2. los segmentos rellenos, cada uno el mismo trazado recortado */}
        <g className={`im-fills${drawn ? " is-in" : ""}`}>
          {segments.map((s) => {
            const isActive = dim === s.id;
            const ds = [].concat(s.path);
            // el segmento activo se separa un poco del centro: la pieza se despega
            const vx = s.anchor[0] - CX;
            const vy = s.anchor[1] - CY;
            const len = Math.hypot(vx, vy) || 1;
            const shift = isActive && !reduce ? 7 : 0;
            return (
              <motion.g
                key={s.id}
                className={`im-seg${isActive ? " is-active" : ""}`}
                clipPath={s.clip ? `url(#clip-${split}-${s.id})` : undefined}
                animate={{ x: (vx / len) * shift, y: (vy / len) * shift }}
                transition={{ duration: 0.45, ease: EASE }}
                onPointerEnter={() => !mobile && setActive(s.id)}
                onPointerLeave={() => !mobile && setActive(null)}
                onClick={() => pick(s.id)}
              >
                {ds.map((d, i) => (
                  <path key={i} d={d} />
                ))}
              </motion.g>
            );
          })}
        </g>

        {/* diagnóstico: líneas de corte y discos de impacto medidos */}
        {showCuts &&
          segments.map((s) =>
            s.clip ? (
              <rect
                key={s.id}
                className="im-cut"
                x={s.clip[0]}
                y={s.clip[1]}
                width={s.clip[2]}
                height={s.clip[3]}
              />
            ) : null
          )}
        {showTargets &&
          segments.map((s) => (
            <circle key={s.id} className="im-target" cx={s.anchor[0]} cy={s.anchor[1]} r={s.r} />
          ))}
      </svg>

      {/* 3. las etiquetas: los controles de verdad */}
      <nav className="im-nav" aria-label="Secciones del portafolio">
        {segments.map((s) => {
          const isActive = dim === s.id;
          // En táctil la primera pulsación arma y la segunda abre. Si eso no se
          // dice, el usuario toca una vez, no pasa nada y se va: el segundo
          // toque hay que pedirlo en palabras, no dejarlo adivinar.
          const armed = mobile && active === s.id && picked !== s.id;
          return (
            <button
              key={s.id}
              type="button"
              className={`im-label im-label--${s.side}${isActive ? " is-active" : ""}${armed ? " is-armed" : ""}`}
              style={{ left: `${(s.anchor[0] / VW) * 100}%`, top: `${(s.anchor[1] / VH) * 100}%` }}
              onFocus={() => setActive(s.id)}
              onBlur={() => setActive(null)}
              onPointerEnter={() => !mobile && setActive(s.id)}
              onPointerLeave={() => !mobile && setActive(null)}
              onClick={() => pick(s.id)}
              aria-current={picked === s.id ? "page" : undefined}
            >
              <i className="im-filet" aria-hidden="true" />
              <span className="im-label-t">{labels[s.id]}</span>
              {armed && <span className="im-again">Toca otra vez para abrir</span>}
            </button>
          );
        })}
      </nav>

      {/* lectura de la medida en vivo, para decidir la escala en pantalla */}
      {showTargets && renderedWidth > 0 && (
        <p className="im-readout">
          {renderedWidth} px pintados ·{" "}
          {segments
            .map((s) => `${labels[s.id]}: ${Math.round((2 * s.r * renderedWidth) / VW)} px`)
            .join(" · ")}
        </p>
      )}
    </div>
  );
}
