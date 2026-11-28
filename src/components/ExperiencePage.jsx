import { useContent, useUI } from "../i18n";
import { ROUTES } from "../routes";
import Page from "./Page";
import Experience from "./Experience";
import Building from "./Building";
import Reveal from "./Reveal";
import { Arrow, Trophy } from "./icons";

// ============================================================
//  Página de experiencia: la trayectoria que ya renderiza <Experience/>,
//  el reconocimiento del hackathon y lo que está en curso.
//
//  El premio no repite el case study de Soledad Conecta: enlaza al que ya
//  existe en Proyectos (`/proyectos#case-<id>`), que SelectedWork abre al
//  montarse si el hash viene en la URL.
//
//  Building se monta sin `color-factory`, que desde esta iteración es un
//  proyecto completo con su propia ficha: estaría dos veces.
// ============================================================
export default function ExperiencePage() {
  const { awards } = useContent();
  const ui = useUI();

  return (
    <Page tone="career" title={ui.zones.experiencia.title}>
      <Experience />

      <section className="aw" aria-labelledby="aw-title">
        <div className="aw-in">
          <Reveal className="bx-eyebrow">
            <span>{ui.page.recognition}</span>
          </Reveal>
          <ul className="aw-list">
            {awards.map((a) => (
              <li key={a.id} className="aw-i">
                <span className="aw-icon" aria-hidden="true">
                  <Trophy />
                </span>
                <div className="aw-body">
                  <p className="aw-place">{a.place}</p>
                  <h2 id="aw-title" className="aw-title">
                    {a.title}
                  </h2>
                  <p className="aw-desc">{a.description}</p>
                  <a className="pa-l" href={`${ROUTES.proyectos}#case-${a.project}`}>
                    {ui.page.viewProject} <Arrow />
                    <span className="bx-sr-only">: {a.projectName}</span>
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Building exclude={["color-factory"]} />
    </Page>
  );
}
