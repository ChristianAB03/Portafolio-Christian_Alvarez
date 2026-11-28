import { useContent, useUI } from "../i18n";
import Page from "./Page";
import Reveal from "./Reveal";

// ============================================================
//  Página de habilidades: tecnologías agrupadas, habilidades personales e
//  idiomas.
//
//  Las tecnologías se leen por grupos, no como una nube de etiquetas: cada
//  una lleva una línea de qué se hace con ella, que es el dato que importa.
//  Sin porcentajes ni barras: no hay forma honesta de medir eso.
// ============================================================
export default function SkillsPage() {
  const { stack, softSkills, languages } = useContent();
  const ui = useUI();

  return (
    <Page tone="skills" title={ui.zones.habilidades.title}>
      <section className="sk" aria-labelledby="sk-title">
        <div className="sk-in">
          <header className="sk-head">
            <Reveal className="bx-eyebrow">
              <span>{ui.page.technologies}</span>
            </Reveal>
            <Reveal as="h1" id="sk-title" className="sk-title" delay={0.1}>
              {ui.zones.habilidades.title}
            </Reveal>
          </header>

          <div className="sk-grid">
            {stack.map((c) => (
              <section className="sk-cat" key={c.cat}>
                <h2 className="sk-cat-k">{c.cat}</h2>
                <dl className="sk-items">
                  {c.items.map((it) => (
                    <div className="sk-i" key={it.n}>
                      <dt>{it.n}</dt>
                      <dd>{it.d}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>

          <div className="sk-foot">
            <section className="sk-soft" aria-labelledby="sk-soft-k">
              <h2 id="sk-soft-k" className="bx-eyebrow">
                <span>{ui.page.personal}</span>
              </h2>
              <ul className="sk-tags">
                {softSkills.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </section>

            <section className="sk-lang" aria-labelledby="sk-lang-k">
              <h2 id="sk-lang-k" className="bx-eyebrow">
                <span>{ui.page.languages}</span>
              </h2>
              <dl className="sk-langs">
                {languages.map((l) => (
                  <div key={l.id}>
                    <dt>
                      <span className="sk-code" aria-hidden="true">
                        {l.code}
                      </span>
                      {l.name}
                    </dt>
                    <dd>{l.level}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </div>
      </section>
    </Page>
  );
}
