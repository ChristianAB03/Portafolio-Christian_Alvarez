import { useEffect } from "react";
import { useContent, useUI } from "../i18n";
import { ROUTES } from "../routes";
import Monogram from "./Monogram";
import MonogramNav, { ICONS } from "./MonogramNav";
import useMedia, { MOBILE } from "./useMedia";
import { A_ZONES } from "../brand/aSegments";
import LangSwitch from "./LangSwitch";
import { Mail } from "./icons";

// ============================================================
//  Portada: una sola pantalla, sin scroll.
//
//  Tres franjas dentro de 100dvh —barra, cuerpo y pie— resueltas con grid
//  `auto 1fr auto`, de modo que el monograma se queda con el alto que sobre
//  en lugar de empujar la página. El símbolo tiene que caber ENTERO: es el
//  menú, y una zona fuera de pantalla sería un destino inalcanzable.
//
//  Las cifras del pie se cuentan del propio contenido, no se escriben a
//  mano, así que no pueden quedarse desfasadas.
// ============================================================
export default function Home() {
  const { profile, brand } = useContent();
  const ui = useUI();
  // En el teléfono las bandas de la A bajan de 44 px, así que la navegación
  // sale del símbolo a una fila propia justo debajo. El símbolo conserva sus
  // iconos, que es lo que ata cada banda con su enlace.
  const mobile = useMedia(MOBILE);

  // "Christian Camilo" arriba y el apellido abajo, que es donde cae el color.
  const parts = profile.name.split(" ");
  const surname = parts.pop();
  const given = parts.join(" ");

  // Al volver de una sección el título se quedaba con el de aquella página.
  useEffect(() => {
    document.title = `${profile.name} · ${brand.role}`;
  }, [profile.name, brand.role]);

  return (
    <div className="hm bx-amb bx-amb--home">
      <header className="hm-bar">
        {/* Solo el símbolo: el nombre ya está en el <h1>, en la misma
            pantalla y quince veces más grande. */}
        <a className="hm-brand" href={ROUTES.home} aria-label={profile.name}>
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

      <div className="hm-body">
        <div className="hm-copy">
          <h1 className="hm-name">
            <span>{given}</span>
            <span className="hm-name-2">{surname}</span>
          </h1>
          <p className="hm-role">{brand.role}</p>
          <p className="hm-statement">{brand.statement}</p>
        </div>

        <div className="hm-mark">
          <MonogramNav routes={ROUTES} />
          {mobile && (
            <nav className="hm-zones" aria-label={ui.nav.main}>
              {A_ZONES.map((z) => {
                const Icon = ICONS[z.id];
                return (
                  <a key={z.id} href={ROUTES[z.id]}>
                    <Icon />
                    <span>{ui.zones[z.id].title}</span>
                  </a>
                );
              })}
            </nav>
          )}
        </div>
      </div>

      {/* Pie de identidad, no de métricas: la dirección de arte descarta los
          contadores y las estadísticas genéricas. */}
      <footer className="hm-foot">
        <span className="hm-meta">
          <b>{profile.education.degree}</b>
          <i>{profile.education.school}</i>
        </span>
        <span className="hm-place">{profile.location}</span>
      </footer>
    </div>
  );
}
