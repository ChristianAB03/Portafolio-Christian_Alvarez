import { PATHS, SPRITE_ID, VIEW_BOX } from "../brand/monogram";

// Deja la geometría del monograma UNA vez en el documento, para que todas las
// instancias la referencien con <use href="#ca"> sin volver a descargarla.
//
// Va oculto con alto y ancho 0, no con display:none: un símbolo dentro de un
// contenedor sin renderizar no siempre se resuelve, y así el referenciado es
// siempre válido. No lleva fill: el color llega por currentColor desde quien
// use el símbolo (regla .mg en brand.css).
//
// Los <path> llevan id para que la Fase 2 pueda recortarlos por separado; el
// grupo entero sigue siendo lo que referencian las instancias decorativas.
export default function MonogramSprite() {
  return (
    <svg
      width="0"
      height="0"
      viewBox={VIEW_BOX}
      aria-hidden="true"
      focusable="false"
      style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}
    >
      <g id={SPRITE_ID}>
        {PATHS.map((p) => (
          <path key={p.id} id={p.id} d={p.d} />
        ))}
      </g>
    </svg>
  );
}
