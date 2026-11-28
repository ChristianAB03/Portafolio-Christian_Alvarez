import { PATHS } from "./routes";

// ============================================================
//  Convención de historial.
//
//  Al empujar una entrada se anota de dónde se venía. Así cada entrada lleva
//  su propio origen y el navegador lo restaura solo: al pulsar atrás o
//  adelante vuelve el estado de ESA entrada, sin que haya que mantener una
//  pila aparte —que es justo lo que se desincroniza con los botones del
//  navegador y acaba enseñando un origen que no es.
// ============================================================

export function pushRoute(href) {
  history.pushState({ from: location.pathname }, "", href);
}

// El origen de la entrada actual, o `null` si no lo hay: URL escrita a mano,
// recarga o enlace externo. En ese caso no hay sección anterior que inventar
// y quien pregunte decidirá el destino por su cuenta.
//
// Se valida contra las rutas reales: el estado del historial lo puede haber
// dejado cualquiera, y un enlace a una ruta inexistente sería peor que no
// tener miga de pan.
export function originOf() {
  const from = history.state?.from;
  if (typeof from !== "string") return null;
  if (from === location.pathname) return null;
  return PATHS.includes(from) ? from : null;
}
