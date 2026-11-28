import { Fragment } from "react";
import { LANGS, useLang, useUI } from "../i18n";
import { ui as dict } from "../i18n/ui";

// Nombre de cada idioma en su propio idioma (así lo anuncia el lector).
const NAMES = { en: "English", es: "Español" };

// Selector de idioma: dos códigos, el activo con tinta plena y filete azul.
// Cada botón se anuncia en su propio idioma y dice si es el actual
// ("English, current language" / "Español, cambiar idioma"): el estado no
// depende solo del color.
export default function LangSwitch({ className = "" }) {
  const { lang, setLang } = useLang();
  const ui = useUI().lang;
  return (
    <div className={`bx-lang ${className}`} role="group" aria-label={ui.group}>
      {LANGS.map((l, i) => {
        const active = l === lang;
        return (
          <Fragment key={l}>
            {i > 0 && <span className="bx-lang-sep" aria-hidden="true">/</span>}
            <button
              type="button"
              lang={l}
              className={active ? "is-active" : undefined}
              aria-label={`${NAMES[l]}, ${active ? dict[l].lang.current : dict[l].lang.switch}`}
              onClick={() => setLang(l)}
            >
              {l.toUpperCase()}
            </button>
          </Fragment>
        );
      })}
    </div>
  );
}
