import { useContent, useUI } from "../i18n";
import Page from "./Page";
import About from "./About";
import Reveal from "./Reveal";

// ============================================================
//  Página "sobre mí": el perfil que ya renderiza <About/> y la formación.
//
//  About se monta sin su índice de tecnologías (`stack={false}`): esa
//  información vive completa en /habilidades y repetirla aquí sería decir
//  dos veces lo mismo con menos detalle.
// ============================================================
export default function AboutPage() {
  const { education } = useContent();
  const ui = useUI();

  return (
    <Page tone="about" title={ui.zones["sobre-mi"].title}>
      <About stack={false} />

      <section className="ed" aria-labelledby="ed-title">
        <div className="ed-in">
          <Reveal className="bx-eyebrow">
            <span>{ui.page.education}</span>
          </Reveal>
          <h2 id="ed-title" className="bx-sr-only">
            {ui.page.education}
          </h2>
          <ol className="ed-list">
            {education.map((e) => (
              <li key={e.id} className={`ed-i${e.main ? " is-main" : ""}`}>
                <p className="ed-period">{e.period}</p>
                <div className="ed-body">
                  <h3 className="ed-degree">{e.degree}</h3>
                  <p className="ed-school">{e.school}</p>
                </div>
                <p className="ed-kind">{e.kind}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </Page>
  );
}
