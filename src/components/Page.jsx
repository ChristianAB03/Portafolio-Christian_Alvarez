import { useEffect } from "react";
import { useContent, useUI } from "../i18n";
import { ROUTES } from "../routes";
import Monogram from "./Monogram";
import Breadcrumb from "./Breadcrumb";
import LangSwitch from "./LangSwitch";
import { Mail } from "./icons";

// ============================================================
//  Marco de las páginas internas.
//
//  La barra reutiliza las clases de la portada (`hm-bar`, `hm-brand`,
//  `hm-contact`), que no dependen de `.hm`: es la misma pieza, no una copia
//  parecida. El título del documento se compone aquí para que cambie con el
//  idioma sin que cada página repita el efecto.
// ============================================================
export default function Page({ title, tone, children }) {
  const { profile } = useContent();
  const ui = useUI();

  useEffect(() => {
    document.title = `${title} · ${profile.name}`;
  }, [title, profile.name]);

  // El tono del fondo ambiental: sólo variables CSS sobre el mismo sistema
  // (.bx-amb), no un fondo distinto por página.
  const amb = tone ? ` bx-amb--${tone}` : "";

  return (
    <div className={`pg bx-amb${amb}`}>
      <header className="hm-bar">
        <a className="hm-brand" href={ROUTES.home} aria-label={ui.home.backHome}>
          <Monogram />
        </a>
        <div className="hm-bar-end">
          <LangSwitch className="bx-lang--bar" />
          <a className="hm-contact" href={ROUTES.contacto}>
            <Mail />
            {ui.home.contact}
          </a>
        </div>
      </header>

      {/* Dónde estoy y de dónde vengo, sin bajar al pie a buscarlo.
          El enlace de vuelta del pie se queda: son dos alcances distintos. */}
      <Breadcrumb current={title} />

      <main>{children}</main>

      <footer className="pg-foot">
        <a className="pa-l" href={ROUTES.home}>
          {ui.home.backHome}
        </a>
      </footer>
    </div>
  );
}
