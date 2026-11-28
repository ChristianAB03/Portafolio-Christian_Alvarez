import { useId } from "react";
import { PATHS, RATIO, VIEW_BOX } from "../brand/monogram";
import { A_ZONES, zonePolygons } from "../brand/aSegments";
import { useUI } from "../i18n";
import { Briefcase, Grid, Layers, Person } from "./icons";
import useMedia, { MOBILE } from "./useMedia";

// ============================================================
//  El monograma como navegación.
//
//  La C es identidad y no se toca. La A se reparte en cuatro zonas que SON
//  la propia letra: cada una pinta el trazado oficial recortado por su
//  polígono (ver brand/aSegments.js), así que la geometría no se redibuja ni
//  se aproxima, solo se decide qué parte pinta cada zona.
//
//  Cada zona es un <a> real: navega, se enfoca con teclado y se puede abrir
//  en otra pestaña. El <svg> no lleva aria-hidden —al revés que el resto de
//  instancias decorativas— porque aquí el símbolo ES el menú; lleva role
//  "navigation" y cada enlace su nombre accesible.
//
//  Las etiquetas van en HTML por encima del SVG, no en <text>: así heredan la
//  tipografía del sitio, se traducen con i18n y se reflujan solas. Se anclan
//  en el punto más holgado medido de su zona (ver brand/aSegments.js).
//
//  El escenario (.mn-stage) lleva la proporción del viewBox. Sin ella el
//  <svg> se estira al hueco disponible y el dibujo queda encajado dentro con
//  franjas muertas: las etiquetas, que se colocan en porcentaje de la caja,
//  se descolocaban respecto a la letra.
// ============================================================

export const ICONS = { proyectos: Grid, experiencia: Briefcase, habilidades: Layers, "sobre-mi": Person };

// Separación entre zonas, en unidades de viewBox: lee como corte limpio sin
// adelgazar la letra.
const GAP = 16;

const [vx, vy, vw, vh] = VIEW_BOX.split(/\s+/).map(Number);
// posición de un punto del viewBox en % de la caja, para colocar las etiquetas
const pct = ([x, y]) => ({ left: `${((x - vx) / vw) * 100}%`, top: `${((y - vy) / vh) * 100}%` });

export default function MonogramNav({ routes }) {
  const uid = useId().replace(/:/g, "");
  const ui = useUI();
  // En móvil las bandas quedan por debajo del objetivo táctil mínimo, así que
  // la navegación la lleva la fila de enlaces de la portada y aquí el símbolo
  // es solo dibujo: un único juego de enlaces por tamaño, sin duplicar
  // destinos en el árbol de accesibilidad.
  const mobile = useMedia(MOBILE);
  // Sin estado de React para señalar: lo lleva CSS con `:has`. Al pasar
  // rápido de una banda a otra no hay fotograma intermedio sin nadie
  // señalado, que es lo que hacía que los colores se cruzaran y las
  // transiciones se acumularan.

  return (
    <div className="mn">
      <div className="mn-stage" style={{ "--ar": RATIO }}>
      {/* CAPA ESTÁTICA: reflejo y extrusión.
          Las dos son decorativas y las dos llevan filtro (un desenfoque y
          una sombra), y ninguna cambia jamás con el puntero. Dentro del SVG
          interactivo compartían unidad de pintura con las zonas, así que
          cada entrada y salida del hover —que atenúa tres de las cuatro
          caras de la A y daña casi toda la pieza— obligaba a volver a correr
          esos dos filtros. En un <svg> propio por detrás, promovido a capa,
          el puntero ya no las toca.
          Mismo viewBox y misma caja: la pieza no se mueve un píxel. Los
          gradientes siguen resolviéndose contra los <defs> del SVG
          principal, que están en el mismo documento. */}
      <svg className="mn-svg mn-back" viewBox={VIEW_BOX} aria-hidden="true">
        {/* REFLEJO. Decorativo: fuera del árbol de accesibilidad y sin
            eventos. Es la misma geometría espejada sobre la base de la pieza
            (y=1130), con máscara de desvanecido y un desenfoque corto. */}
        <g className="mn-mirror" aria-hidden="true" mask={`url(#${uid}-fade-m)`}>
          {/* la máscara va en el grupo exterior: dentro del espejado se
              reflejaría con él y acabaría tapando la pieza en vez del reflejo */}
          <g clipPath={`url(#${uid}-fade-c)`}>
            {/* el reflejo lleva el MISMO material que la pieza —los dos
                gradientes ya definidos—, no un plano liso: es lo que lo
                separa de una sombra */}
            <g transform="translate(0,2260) scale(1,-1)">
              <path d={PATHS[0].d} fill={`url(#${uid}-steel)`} />
              <path d={PATHS[1].d} fill={`url(#${uid}-aface)`} />
            </g>
          </g>
        </g>

        {/* EXTRUSIÓN. Una sola copia desplazada abajo-derecha por detrás de
            las dos letras: no se duplica el trazado, se reutiliza. Al ir
            entera bajo la A, los canales entre segmentos dejan ver el lateral
            y leen como ranuras mecanizadas en una pieza maciza. */}
        <g className="mn-extrude" aria-hidden="true" fill={`url(#${uid}-side)`}>
          <path d={PATHS[0].d} />
          <path d={PATHS[1].d} />
        </g>
        {/* La C: identidad, no navega. Tres capas sobre el MISMO trazado. */}
        <g className="mn-c">
          <path d={PATHS[0].d} fill={`url(#${uid}-steel)`} />
          <path d={PATHS[0].d} fill={`url(#${uid}-sheen)`} />
          <path
            className="mn-c-rim"
            d={PATHS[0].d}
            fill="none"
            stroke={`url(#${uid}-rim)`}
            clipPath={`url(#${uid}-cclip)`}
          />
        </g>
      </svg>

      <svg className="mn-svg" viewBox={VIEW_BOX} role="navigation" aria-label={ui.nav.main}>
        <defs>
          {A_ZONES.map((z) => (
            <clipPath key={z.id} id={`${uid}-${z.id}`} clipPathUnits="userSpaceOnUse">
              {zonePolygons(z.id, GAP).map((poly, i) => (
                <polygon key={i} points={poly.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ")} />
              ))}
            </clipPath>
          ))}

          {/* Acabado metálico de la C. El valor va en los stops, no en la
              opacidad: componer un color claro sobre el navy con alfa da un
              gris de valor único, que es lo que leía como desactivado. La
              rampa sube al final —rebote frío— porque un metal nunca va de
              claro a oscuro de forma plana; ahí está casi todo el efecto.
              Toda la escala vive en la familia azul de la marca y con croma
              alto: lo que lee como cromado es la plata poco saturada en los
              valores altos, no el brillo en sí.
              Coordenadas en userSpaceOnUse para apuntar la luz al arco
              superior izquierdo, que es donde la letra tiene masa. */}
          <linearGradient id={`${uid}-steel`} gradientUnits="userSpaceOnUse" x1="90" y1="40" x2="900" y2="1120">
            <stop offset="0" stopColor="#7E9AD8" />
            <stop offset=".09" stopColor="#7390CF" />
            <stop offset=".20" stopColor="#6280C1" />
            <stop offset=".34" stopColor="#4C64A8" />
            <stop offset=".47" stopColor="#3E5493" />
            <stop offset=".60" stopColor="#334577" />
            <stop offset=".72" stopColor="#2C3D6B" />
            <stop offset=".86" stopColor="#415796" />
            <stop offset="1" stopColor="#5E7CD2" />
          </linearGradient>

          {/* Reflejo: una banda estrecha, no un barrido. */}
          <linearGradient id={`${uid}-sheen`} gradientUnits="userSpaceOnUse" x1="160" y1="120" x2="720" y2="980">
            <stop offset=".06" stopColor="#CBDCFF" stopOpacity="0" />
            <stop offset=".22" stopColor="#CBDCFF" stopOpacity=".26" />
            <stop offset=".40" stopColor="#B9CEFF" stopOpacity="0" />
            <stop offset=".58" stopColor="#9FBCFF" stopOpacity="0" />
            <stop offset=".74" stopColor="#9FBCFF" stopOpacity=".15" />
            <stop offset=".90" stopColor="#9FBCFF" stopOpacity="0" />
          </linearGradient>

          {/* Filo: vivo arriba, apagado abajo. */}
          <linearGradient id={`${uid}-rim`} gradientUnits="userSpaceOnUse" x1="120" y1="80" x2="820" y2="1060">
            <stop offset="0" stopColor="#A9C4FF" stopOpacity=".72" />
            <stop offset=".38" stopColor="#7CA0FF" stopOpacity=".38" />
            <stop offset=".72" stopColor="#4C7DFF" stopOpacity=".16" />
            <stop offset="1" stopColor="#4C7DFF" stopOpacity=".34" />
          </linearGradient>

          {/* El filo se recorta con la propia C: así solo se ve su mitad
              interior y la silueta oficial no engorda ni un píxel. */}
          <clipPath id={`${uid}-cclip`} clipPathUnits="userSpaceOnUse">
            <path d={PATHS[0].d} />
          </clipPath>

          {/* Lo mismo para la A: el filo de la zona señalada se recorta con
              la letra, así que ilumina por dentro sin engordar la silueta. */}
          <clipPath id={`${uid}-aclip`} clipPathUnits="userSpaceOnUse">
            <path d={PATHS[1].d} />
          </clipPath>

          {/* CARA DE LA A. Ningún stop sube de #3764E8: por encima de esa
              luminancia el blanco de las etiquetas baja de 4,5:1, así que el
              material puede oscurecer cuanto quiera pero no aclarar. La luz
              viene de arriba-izquierda, igual que en la C. */}
          {/* CARA DE LOS PANELES. Cada zona lleva su propia rampa centrada en
              su punto, no una global: en la referencia cada panel tiene su
              propio degradado de luz a sombra, y con una sola rampa para toda
              la letra los cuatro salían planos.
              El eléctrico se va a las ARISTAS; la cara es cristal profundo.
              Efecto lateral buscado: donde se apoyan icono y título el
              material es oscuro, así que el blanco sube de 4,98:1 a ~7,8:1. */}
          {A_ZONES.map((z) => {
            const [ax, ay] = z.label || z.anchor;
            const e = z.r * 1.6;
            return (
              <linearGradient
                key={`f-${z.id}`}
                id={`${uid}-face-${z.id}`}
                gradientUnits="userSpaceOnUse"
                x1={ax - 0.6 * e}
                y1={ay - 0.8 * e}
                x2={ax + 0.6 * e}
                y2={ay + 0.8 * e}
              >
                <stop offset="0" stopColor="#2C5FD8" />
                <stop offset=".20" stopColor="#1E4499" />
                <stop offset=".50" stopColor="#152F6E" />
                <stop offset=".78" stopColor="#102450" />
                <stop offset="1" stopColor="#0C1C40" />
              </linearGradient>
            );
          })}

          {/* VELADURA. Una banda estrecha por panel, en la misma dirección de
              luz que su cara, colocada entre -1,08 y -0,66 radios del punto
              de la etiqueta: entra por el canto superior y se apaga ANTES de
              llegar al título, así no hay mancha clara bajo el texto. No toca
              el gradiente principal; va en su propia capa recortada por el
              polígono de la zona. */}
          {A_ZONES.map((z) => {
            const [ax, ay] = z.label || z.anchor;
            const e = z.r * 1.6;
            return (
              <linearGradient
                key={`s-${z.id}`}
                id={`${uid}-sheen-${z.id}`}
                gradientUnits="userSpaceOnUse"
                x1={ax - 0.6 * e}
                y1={ay - 0.8 * e}
                x2={ax + 0.6 * e}
                y2={ay + 0.8 * e}
              >
                <stop offset="0" stopColor="#D8E6FF" stopOpacity=".11" />
                <stop offset=".16" stopColor="#C6D9FF" stopOpacity=".085" />
                <stop offset=".34" stopColor="#AFC9FF" stopOpacity=".035" />
                <stop offset=".52" stopColor="#AFC9FF" stopOpacity="0" />
                <stop offset="1" stopColor="#AFC9FF" stopOpacity="0" />
              </linearGradient>
            );
          })}

          {/* La misma materia, en versión plana, para el reflejo. */}
          <linearGradient id={`${uid}-aface`} gradientUnits="userSpaceOnUse" x1="560" y1="330" x2="1240" y2="1110">
            <stop offset="0" stopColor="#2C5FD8" />
            <stop offset=".5" stopColor="#17356F" />
            <stop offset="1" stopColor="#0C1C40" />
          </linearGradient>

          {/* BISEL. Un solo trazo recortado por la letra hace de canto: claro
              donde da la luz, oscuro en la sombra. No es una sombra añadida,
              es el borde del propio material. */}
          {/* El brazo necesita su PROPIA dirección de luz. Sus dos cantos son
              casi paralelos y distan 140 unidades: con la rampa global los dos
              caían en el mismo valor y se encendían igual, y el canto interior
              —que con luz de arriba-izquierda está en sombra— leía como una
              línea azul suelta cruzando la superficie. Aquí el degradado va
              PERPENDICULAR al brazo: claro en el canto que mira a la luz,
              oscuro en el que le da la espalda. */}
          <linearGradient id={`${uid}-bevel-proyectos`} gradientUnits="userSpaceOnUse" x1="532" y1="534" x2="708" y2="666">
            <stop offset="0" stopColor="#CFE0FF" stopOpacity=".92" />
            <stop offset=".26" stopColor="#6E9BFF" stopOpacity=".55" />
            <stop offset=".52" stopColor="#24407E" stopOpacity=".42" />
            <stop offset="1" stopColor="#0A1226" stopOpacity=".72" />
          </linearGradient>

          <linearGradient id={`${uid}-bevel`} gradientUnits="userSpaceOnUse" x1="520" y1="320" x2="1240" y2="1110">
            <stop offset="0" stopColor="#D4E4FF" stopOpacity="1" />
            <stop offset=".14" stopColor="#7CAAFF" stopOpacity="1" />
            <stop offset=".34" stopColor="#4C7DFF" stopOpacity=".82" />
            <stop offset=".56" stopColor="#2A4FA8" stopOpacity=".5" />
            <stop offset=".78" stopColor="#13255A" stopOpacity=".55" />
            <stop offset="1" stopColor="#0A1226" stopOpacity=".78" />
          </linearGradient>

          {/* LATERAL DE LA EXTRUSIÓN. Navy, nunca negro: es chapa en sombra,
              no una sombra proyectada. */}
          <linearGradient id={`${uid}-side`} gradientUnits="userSpaceOnUse" x1="420" y1="240" x2="1260" y2="1140">
            <stop offset="0" stopColor="#2B4283" />
            <stop offset=".34" stopColor="#1D2C58" />
            <stop offset=".72" stopColor="#121D3B" />
            <stop offset="1" stopColor="#0C1427" />
          </linearGradient>

          {/* Máscara del reflejo: se desvanece en cuanto se separa de la
              pieza, para que no lea como una segunda figura. */}
          <linearGradient id={`${uid}-fade`} gradientUnits="userSpaceOnUse" x1="0" y1={1130} x2="0" y2={1130 + 190}>
            <stop offset="0" stopColor="#fff" stopOpacity=".82" />
            <stop offset=".22" stopColor="#fff" stopOpacity=".42" />
            <stop offset=".55" stopColor="#fff" stopOpacity=".12" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id={`${uid}-fade-m`} maskUnits="userSpaceOnUse" x={vx} y={1130} width={vw} height="200">
            <rect x={vx} y={1130} width={vw} height="200" fill={`url(#${uid}-fade)`} />
          </mask>
          {/* Recorte a la franja útil: sin él, el grupo espejado mide toda la
              pieza y el desenfoque tendría que calcularse sobre esa caja. */}
          <clipPath id={`${uid}-fade-c`} clipPathUnits="userSpaceOnUse">
            <rect x={vx} y={1130} width={vw} height="200" />
          </clipPath>

          {/* Luz eléctrica localizada de cada zona: se enciende solo en la
              banda señalada. El pico se queda en .18 porque por encima el
              blanco de la etiqueta baja de 4,5:1 sobre el azul. */}
          {A_ZONES.map((z) => {
            const [gx, gy] = z.label || z.anchor;
            return (
              <radialGradient
                key={z.id}
                id={`${uid}-glow-${z.id}`}
                gradientUnits="userSpaceOnUse"
                cx={gx}
                cy={gy}
                r={z.r * (z.glow || 1.9)}
              >
                {/* el pico no cae en el centro sino alrededor: así la banda
                    gana luz sin subirla justo debajo del título, que es donde
                    el blanco perdería el 4,5:1 */}
                {/* Encendido por el canto hacia dentro, no desde el centro:
                    donde se apoya el título la luz es casi nula, así el
                    blanco no baja de 4,5:1 ni en el estado activo. */}
                {/* Sobre cristal oscuro el margen de contraste es amplio, así
                    que la luz puede encender de verdad: en el apoyo del
                    título queda en ~5,3:1, por encima de AA. */}
                <stop offset="0" stopColor="#6A9DFF" stopOpacity=".30" />
                <stop offset=".34" stopColor="#4C7DFF" stopOpacity=".40" />
                <stop offset=".66" stopColor="#3E72FF" stopOpacity=".30" />
                <stop offset="1" stopColor="#3E72FF" stopOpacity="0" />
              </radialGradient>
            );
          })}
        </defs>



        {A_ZONES.map((z) => {
          const cp = `url(#${uid}-${z.id})`;
          const band = (
            <>
              <path className="mn-a" d={PATHS[1].d} clipPath={cp} fill={`url(#${uid}-face-${z.id})`} />
              <path className="mn-sheen" d={PATHS[1].d} clipPath={cp} fill={`url(#${uid}-sheen-${z.id})`} />
              <path className="mn-glow" d={PATHS[1].d} clipPath={cp} fill={`url(#${uid}-glow-${z.id})`} />
              {/* canto y filo: los dos recortados dos veces —por la letra y
                  por el polígono de la zona—, así comparten exactamente su
                  geometría y nada se sale de la silueta oficial */}
              <g clipPath={`url(#${uid}-aclip)`}>
                {/* el canto se estrecha en el brazo: con 15 unidades, en la
                    banda angosta la luz del bisel entraba en la caja del
                    título y lo dejaba medido en 4,25:1 */}
                <path
                  className="mn-bevel"
                  d={PATHS[1].d}
                  clipPath={cp}
                  stroke={`url(#${uid}-bevel${z.id === "proyectos" ? "-proyectos" : ""})`}
                  strokeWidth={z.bevel || 15}
                />
                <path className="mn-edge" d={PATHS[1].d} clipPath={cp} />
              </g>
            </>
          );
          return mobile ? (
            <g key={z.id}>{band}</g>
          ) : (
            <a
              key={z.id}
              href={routes[z.id]}
              className="mn-zone"
              aria-label={ui.zones[z.id].title}
              style={{ "--eo": z.edge ?? 0.32 }}
            >
              {band}
            </a>
          );
        })}
      </svg>

      {/* Etiquetas: decorativas para el lector, que ya oye el nombre del
          enlace, y sin puntero propio para que el clic caiga en la zona. */}
      <div className="mn-labels" aria-hidden="true">
        {A_ZONES.map((z) => {
          const Icon = ICONS[z.id];
          return (
            <span
              key={z.id}
              className="mn-label"
              // el ancho se limita a la tinta horizontal medida de su banda,
              // para que el texto no se salga por los cantos
              // en cqw y no en %: la pista va posicionada y su caja contenedora
              // es la propia etiqueta, así que un % le daría un ancho de
              // apenas unos píxeles. cqw mide contra el escenario en los dos
              // casos.
              style={{ ...pct(z.label || z.anchor), "--w": `${(z.room / vw) * 100}cqw`, "--ts": z.ts || 1, "--is": z.is || 1 }}
            >
              <Icon />
              {!mobile && (
                <>
                  <b>{ui.zones[z.id].title}</b>
                  {/* la descripción solo donde hay tinta para ella */}
                  {z.hint && <i>{ui.zones[z.id].hint}</i>}
                </>
              )}
            </span>
          );
        })}
      </div>
      </div>
    </div>
  );
}
