import { useState } from "react";
import { useUI } from "../i18n";
import { ROUTES } from "../routes";
import { originOf } from "../nav";
import { Arrow } from "./icons";

// ============================================================
//  Miga de pan de las páginas internas.
//
//  Dice dos cosas: dónde estoy y de dónde vengo. El origen sale del estado
//  de esta entrada del historial (ver nav.js), no de una pila propia, así
//  que atrás y adelante del navegador no lo desincronizan.
//
//  Si la página se abrió directa —URL escrita, recarga, enlace externo— no
//  hay sección anterior: el destino es la portada y no se inventa un origen.
// ============================================================
export default function Breadcrumb({ current }) {
  const ui = useUI();
  // Una sola lectura, al montar: es el origen de la entrada que montó esta
  // página. Releerlo en cada render lo perdería en cuanto SelectedWork
  // empuja la entrada de una ficha, que no lleva origen.
  const [from] = useState(originOf);
  const destino = from || ROUTES.home;

  const rotulo = (ruta) => {
    if (ruta === ROUTES.home) return ui.page.home;
    if (ruta === ROUTES.contacto) return ui.nav.links.contact;
    const id = Object.keys(ROUTES).find((k) => ROUTES[k] === ruta);
    return ui.zones[id]?.title || ui.page.home;
  };

  const volver = (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    // Volver de verdad en lugar de empujar otra entrada: así no se encadena
    // A → B → A y el botón "adelante" del navegador conserva su sentido.
    //
    // Solo si seguimos en la entrada que montó esta página. Si entretanto se
    // abrió la ficha de un proyecto, la entrada de arriba es suya y
    // `history.back()` la cerraría en vez de navegar: en ese caso no se hace
    // nada aquí y el enlace navega como cualquier otro del sitio.
    if (!from || history.state?.from !== from) return;
    e.preventDefault();
    history.back();
  };

  return (
    <nav className="bc" aria-label={ui.page.breadcrumb}>
      <a className="bc-back" href={destino} onClick={volver}>
        <i className="bc-arrow" aria-hidden="true">
          <Arrow />
        </i>
        <span className="bx-sr-only">{ui.page.backTo} </span>
        {rotulo(destino)}
      </a>
      <span className="bc-sep" aria-hidden="true">
        /
      </span>
      <span className="bc-here" aria-current="page">
        {current}
      </span>
    </nav>
  );
}
