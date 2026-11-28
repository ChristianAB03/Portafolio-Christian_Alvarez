import { SPRITE_ID, VIEW_BOX } from "../brand/monogram";

// Instancia DECORATIVA del símbolo CA. Referencia el sprite que MonogramSprite
// deja en el documento (<use href="#ca">), así que la geometría viaja una sola
// vez por mucho que se repita. El color llega por currentColor desde quien lo
// usa; la geometría nunca se toca.
//
// Es decorativa a propósito: aria-hidden y sin foco. La versión navegable del
// logo (Fase 2) será un componente aparte, con sus propios nombres accesibles,
// y no debe salir de aquí.
export default function Monogram({ className = "", style }) {
  return (
    <svg
      className={`mg ${className}`}
      style={style}
      viewBox={VIEW_BOX}
      aria-hidden="true"
      focusable="false"
    >
      <use href={`#${SPRITE_ID}`} />
    </svg>
  );
}
