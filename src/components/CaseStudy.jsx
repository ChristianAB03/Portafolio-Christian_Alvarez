import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Gallery from "./Gallery";
import Disclosure from "./Disclosure";
import Monogram from "./Monogram";
import { ProjectMeta, ProjectActions } from "./ProjectMeta";
import { Arrow } from "./icons";
import { srcSetOf } from "./projectImage";
import { useUI } from "../i18n";

const EASE = [0.22, 0.61, 0.36, 1];

const rise = {
  out: { opacity: 0, y: 16 },
  in: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.05 + i * 0.07, ease: EASE } }),
};

// Case study como expansión de la pieza: la imagen crece desde su posición en
// Selected Work hasta la cabecera del caso (se anima su caja real, no un scale,
// para que la captura no se deforme) y después aparece el contenido.
// Sin origen (enlace directo, "siguiente proyecto") o con reduced-motion,
// solo hay un fundido.
export default function CaseStudy({ project, index, origin, onClose, next, onNext }) {
  const reduce = useReducedMotion();
  const ui = useUI();
  const root = useRef(null);
  const scroller = useRef(null);
  const hero = useRef(null);
  const closeBtn = useRef(null);
  const [target, setTarget] = useState(null);
  const [expanded, setExpanded] = useState(!origin || reduce);
  const n = String(index + 1).padStart(2, "0");

  // Destino de la expansión: la posición final de la imagen de cabecera.
  useLayoutEffect(() => {
    if (expanded || !hero.current) return;
    const r = hero.current.getBoundingClientRect();
    setTarget({ top: r.top, left: r.left, width: r.width, height: r.height });
  }, [expanded]);

  // Red de seguridad: si la animación de apertura no llega a completarse —una
  // pestaña en segundo plano no ejecuta fotogramas—, el contenido aparece
  // igualmente. Sin esto el visitante se queda mirando una ficha en blanco.
  useEffect(() => {
    if (expanded) return;
    const id = setTimeout(() => setExpanded(true), 1000);
    return () => clearTimeout(id);
  }, [expanded]);

  // Diálogo: scroll del fondo bloqueado, Escape cierra y el foco no sale.
  useEffect(() => {
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab") return;
      const f = [...root.current.querySelectorAll("a[href], button:not([tabindex='-1'])")];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  // Al pasar al siguiente proyecto se vuelve arriba.
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [project.id]);

  const cs = project.caseStudy;

  return (
    <motion.div
      ref={root}
      // Mismo fondo ambiental que Proyectos: al abrir la ficha desde la
      // sección no debe aplanarse el plano de golpe.
      className="cs2 bx-amb bx-amb--work"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cs2-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: EASE }}
    >
      <div className="cs2-scroll" ref={scroller}>
        <header className="cs2-bar">
          <div className="cs2-bar-in">
            <span className="cs2-mark">
              <Monogram />
            </span>
            <p className="cs2-crumb">
              <span>{ui.work.eyebrow}</span>
              <i aria-hidden="true" />
              <span>{n}</span>
            </p>
            <button ref={closeBtn} type="button" className="cs2-close" onClick={onClose}>
              {ui.common.close}<span className="bx-sr-only"> {ui.caseStudy.close}</span>
            </button>
          </div>
        </header>

        <motion.article
          key={project.id}
          className="cs2-in"
          initial="out"
          animate={expanded ? "in" : "out"}
        >
          {/* Lo primero es el trabajo, no la ficha técnica: quien abre un
              proyecto quiere verlo. Donde hay recorrido, él abre; donde aún
              no lo hay, queda la banda de portada, que además es el destino
              al que se expande la tarjeta al pulsarla. */}
          {cs?.gallery?.length > 0 ? (
            <div className="cs2-gal" style={{ visibility: expanded ? "visible" : "hidden" }}>
              <Gallery items={cs.gallery} label={ui.caseStudy.walkthrough} stageRef={hero} />
            </div>
          ) : (
            <figure className="cs2-hero" ref={hero} style={{ visibility: expanded ? "visible" : "hidden" }}>
              <img src={project.image} srcSet={srcSetOf(project.image)} sizes="100vw" alt={project.alt} style={{ objectPosition: project.crop }} />
            </figure>
          )}

          {/* Sin la frase de presentación: repetía lo que ya dicen el nombre,
              el rol y el resumen de "qué construí". El sitio en vivo vive
              aquí, a la vista, no al final ni dentro de un desplegable. */}
          <div className="cs2-head">
            <motion.div className="cs2-title-block" variants={rise} custom={0}>
              <p className="sw-n">
                <span>{n}</span>
                <i aria-hidden="true" />
              </p>
              <h2 id="cs2-title" className="cs2-title">{project.name}</h2>
              <p className="cs2-disc">{project.discipline}</p>
              {project.note && <p className="sw-note">{project.note}</p>}
            </motion.div>
            <motion.aside className="cs2-side" variants={rise} custom={1}>
              <ProjectMeta meta={project.meta} />
              <ProjectActions project={project} />
            </motion.aside>
          </div>

          <motion.div variants={rise} custom={2}>
            <CaseBody cs={cs} />
          </motion.div>

          {next && (
            <motion.footer className="cs2-next" variants={rise} custom={3}>
              <p className="cs2-k">{ui.caseStudy.next}</p>
              <button type="button" className="cs2-next-btn" onClick={onNext}>
                <span className="cs2-next-n">{next.n}</span>
                <span className="cs2-next-name">{next.name}</span>
                <Arrow />
              </button>
            </motion.footer>
          )}
        </motion.article>
      </div>

      {!expanded && origin && (
        <motion.div
          className="cs2-expander"
          aria-hidden="true"
          initial={origin}
          animate={target || origin}
          transition={{ duration: 0.7, ease: EASE }}
          onAnimationComplete={() => target && setExpanded(true)}
        >
          <img src={project.image} srcSet={srcSetOf(project.image)} sizes="100vw" alt="" style={{ objectPosition: project.crop }} />
        </motion.div>
      )}
    </motion.div>
  );
}

// Contenido del caso: solo se muestran las secciones que existen en los datos.
// ============================================================
//  Cuerpo del case study.
//
//  Orden: primero se ve, después se lee. El recorrido abre porque las
//  capturas explican el alcance más rápido que cualquier párrafo; la
//  historia viene detrás para dar el porqué.
//
//  Lo técnico va junto —stack y arquitectura eran dos bloques diciendo lo
//  mismo desde dos ángulos— y el detalle fino (decisiones, interioridades y
//  aprendizajes) se pliega: sigue entero, pero no obliga a recorrerlo a
//  quien solo quiere saber qué es el proyecto.
// ============================================================
// ============================================================
//  Cuerpo del caso: tres grupos, no ocho apartados.
//
//  Cada grupo enseña un resumen corto y guarda el detalle detrás de "ver
//  más". Nada se pierde: se ordena por profundidad, para que se entienda el
//  proyecto de un vistazo y se baje al detalle solo si interesa.
// ============================================================
function CaseBody({ cs }) {
  const l = useUI().caseStudy;
  if (!cs) return null;

  // El resumen de cada grupo sale de los datos que ya existían; si falta, lo
  // asume la primera pieza del detalle en vez de inventarse uno.
  const construido = [
    cs.contribution && { t: l.built, v: cs.contribution },
    cs.features && { t: l.features, v: cs.features },
    cs.delivers && { t: l.delivers, v: cs.delivers },
    cs.problem && { t: l.story, v: cs.problem },
  ].filter(Boolean);

  const tecnico = [
    cs.architecture && { t: l.architecture, v: cs.architecture.nodes, flujo: true, nota: cs.architecture.note },
    cs.technicalDecisions && { t: l.decisions, v: cs.technicalDecisions },
    cs.modular && { t: l.underTheHood, v: cs.modular },
  ].filter(Boolean);

  const cierre = [cs.learnings && { t: l.learned, v: cs.learnings }].filter(Boolean);

  // Un bloque con epígrafe y botón pero sin una línea visible se lee como un
  // hueco. Si el grupo no trae resumen propio, la primera pieza del detalle
  // sale a la vista; y cuando era la única, presta además su título, porque
  // "Resultado" sobre una lista de aprendizajes no describe lo que hay.
  const grupo = (k, resumen, fondo) => {
    if (resumen || !fondo.length) return { k, resumen, fondo };
    const [primera, ...resto] = fondo;
    return { k: resto.length ? k : primera.t, visible: primera, fondo: resto };
  };

  const grupos = [
    grupo(l.built, cs.overview, construido),
    { k: l.technical, stack: cs.tech, fondo: tecnico },
    grupo(l.result, cs.result, cierre),
  ].filter((g) => g.resumen || g.visible || g.stack || g.fondo.length);

  return (
    <div className="cs2-body">
      {grupos.map((g) => (
        <section className="cs2-block" key={g.k}>
          <h3 className="cs2-k">{g.k}</h3>
          <div className="cs2-content">
            {g.stack && (
              <p className="cs2-stack">
                {g.stack.map((t, i) => (
                  <span key={t}>
                    {i > 0 && " · "}
                    <span className="cs2-nowrap">{t}</span>
                  </span>
                ))}
              </p>
            )}
            {g.resumen && <p className="cs2-p">{g.resumen}</p>}
            {g.visible && (Array.isArray(g.visible.v)
              ? <List items={g.visible.v} accent={g.visible.t === l.built} />
              : <p className="cs2-p">{g.visible.v}</p>)}
            {g.fondo.length > 0 && (
              <Disclosure name={g.k} className="cs2-more">
                {g.fondo.map((f) => (
                  <section className="cs2-fold" key={f.t}>
                    <p className="cs2-sub">{f.t}</p>
                    {f.flujo ? (
                      <>
                        <ol className="cs2-flow">
                          {f.v.map((node, i) => <li key={node + i}>{node}</li>)}
                        </ol>
                        {f.nota && <p className="cs2-note">{f.nota}</p>}
                      </>
                    ) : Array.isArray(f.v) ? (
                      <List items={f.v} />
                    ) : (
                      <p className="cs2-p">{f.v}</p>
                    )}
                  </section>
                ))}
              </Disclosure>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}

function Block({ title, children }) {
  return (
    <section className="cs2-block">
      <h3 className="cs2-k">{title}</h3>
      <div className="cs2-content">{children}</div>
    </section>
  );
}

// Las listas largas se reparten en dos columnas para no dejar media fila vacía.
function List({ items, accent }) {
  const split = items.length > 5 ? " is-split" : "";
  return (
    <ul className={`cs2-list${accent ? " is-accent" : ""}${split}`}>
      {items.map((it) => <li key={it}>{it}</li>)}
    </ul>
  );
}
