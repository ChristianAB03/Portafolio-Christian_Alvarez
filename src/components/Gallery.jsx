import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useUI } from "../i18n";
import { Arrow } from "./icons";
import { srcSetOf } from "./projectImage";

// ============================================================
//  Recorrido visual del proyecto. Es lo primero que se ve al abrir la ficha.
//
//  Pista horizontal con scroll-snap en lugar de un cambio hecho por
//  JavaScript: el desplazamiento lo lleva el navegador, así que el gesto
//  táctil, el trackpad y la inercia funcionan solos y la transición se siente
//  natural sin animar nada a mano. El indicador se deduce de la posición del
//  scroll, que es la única fuente de verdad cuando se arrastra con el dedo.
//
//  Cada captura ocupa el escenario entero —ninguna queda de miniatura— y
//  dentro se dibuja con su proporción real: ni deformada ni recortada. Al
//  pulsarla se abre a pantalla completa, donde puede ampliarse al 100 % para
//  leer de cerca un panel administrativo.
// ============================================================
export default function Gallery({ items, label, stageRef }) {
  const ui = useUI();
  const reduce = useReducedMotion();
  const pista = useRef(null);
  const [i, setI] = useState(0);
  const [visor, setVisor] = useState(-1);
  const cerrarVisor = useCallback(() => setVisor(-1), []);
  const n = items.length;
  const actual = items[i] || items[0];

  // El navegador ya limita los eventos de scroll a uno por fotograma, así que
  // el índice se calcula aquí mismo: una división. Sin requestAnimationFrame,
  // que en una pestaña en segundo plano no se ejecuta y dejaría el contador
  // congelado mientras la pista sí se mueve.
  // Para el gesto: al arrastrar con el dedo o el trackpad nadie llama a `ir`,
  // así que el índice se deduce de dónde quedó el scroll.
  const sincronizar = useCallback(
    (e) => {
      const t = e.currentTarget;
      const k = Math.round(t.scrollLeft / t.clientWidth);
      setI((v) => (k !== v && k >= 0 && k < n ? k : v));
    },
    [n]
  );

  const ir = useCallback(
    (k) => {
      const t = pista.current;
      if (!t) return;
      const idx = (k + n) % n;
      const destino = idx * t.clientWidth;
      // El índice se fija aquí, no se espera al evento de scroll: la ficha y
      // el contador responden al instante y no dependen de que el navegador
      // despache el evento (en una pestaña en segundo plano no lo hace).
      setI(idx);
      t.scrollTo({ left: destino, behavior: reduce ? "instant" : "smooth" });
      // Hay entornos que no ejecutan el desplazamiento suave. Si pasado un
      // momento la pista no se ha movido, se salta en seco: más vale un corte
      // que una flecha que no hace nada.
      setTimeout(() => {
        if (t.isConnected && Math.abs(t.scrollLeft - destino) > 4) {
          t.scrollTo({ left: destino, behavior: "instant" });
        }
      }, 420);
    },
    [n, reduce]
  );

  const teclado = (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); ir(i + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); ir(i - 1); }
  };

  return (
    <section className="gal" aria-roledescription="carousel" aria-label={label}>
      <div className="gal-stage">
        <div
          className="gal-track"
          ref={pista}
          onScroll={sincronizar}
          onKeyDown={teclado}
          tabIndex={0}
          aria-label={label}
        >
          {items.map((it, k) => (
            <figure className="gal-slide" key={it.src}>
              <button
                type="button"
                className="gal-open"
                /* La tarjeta de /proyectos se expande hasta AQUÍ, no hasta el
                   escenario: el marco de la primera captura es donde la imagen
                   acaba de verdad y además tiene su misma proporción, así que
                   el recorte del origen se resuelve solo al llegar. Apuntar al
                   escenario dejaba la animación 474 px más ancha que el
                   destino real y el salto se veía al terminar. */
                ref={k === 0 ? stageRef : undefined}
                style={{ "--ar": (it.w / it.h).toFixed(4) }}
                onClick={() => setVisor(k)}
                aria-label={`${ui.caseStudy.expand}: ${it.title}`}
              >
                <img
                  src={it.src}
                  srcSet={it.srcSet ? srcSetOf(it.src) : undefined}
                  sizes={it.srcSet ? "(max-width: 899px) 92vw, 60vw" : undefined}
                  width={it.w}
                  height={it.h}
                  alt={`${it.title} — ${it.text}`}
                  loading={k === 0 ? "eager" : "lazy"}
                  decoding="async"
                  draggable="false"
                />
              </button>
            </figure>
          ))}
        </div>

        {/* Flechas sin recuadro, sobre el propio escenario. */}
        <button type="button" className="gal-arr gal-prev" onClick={() => ir(i - 1)} aria-label={ui.caseStudy.prevImage}>
          <Arrow />
        </button>
        <button type="button" className="gal-arr gal-next" onClick={() => ir(i + 1)} aria-label={ui.caseStudy.nextImage}>
          <Arrow />
        </button>
      </div>

      <div className="gal-foot">
        <div className="gal-cap" key={actual.src}>
          <p className="gal-k">{actual.kicker}</p>
          <h4 className="gal-t">{actual.title}</h4>
          <p className="gal-d">{actual.text}</p>
        </div>

        <div className="gal-ix">
          <p className="gal-n" aria-hidden="true">
            <span>{String(i + 1).padStart(2, "0")}</span>
            <i>/</i>
            {String(n).padStart(2, "0")}
          </p>
          <ol className="gal-dots">
            {items.map((it, k) => (
              <li key={it.src}>
                <button
                  type="button"
                  className={k === i ? "is-on" : undefined}
                  onClick={() => ir(k)}
                  aria-label={`${k + 1}. ${it.title}`}
                  aria-current={k === i ? "true" : undefined}
                />
              </li>
            ))}
          </ol>
        </div>
      </div>

      {visor >= 0 && <Visor items={items} inicio={visor} onClose={cerrarVisor} onIndex={ir} />}
    </section>
  );
}

const MIN = 1;
const MAX = 4;

// ============================================================
//  Visor a pantalla completa.
//
//  Antes "ampliar" solo cambiaba `max-width` por el tamaño natural: en una
//  captura de 1675 px dentro de una caja de 1357 eso son 1,23×, que es lo que
//  se veía — prácticamente nada. Ahora hay escala de verdad, de 1× a 4×, con
//  rueda anclada al cursor, botones, arrastre y pellizco. Lo que se transforma
//  es la figura, no la caja, así que no hay reflujo por fotograma.
// ============================================================
function Visor({ items, inicio, onClose, onIndex }) {
  const ui = useUI();
  const [k, setK] = useState(inicio);
  const [z, setZ] = useState({ s: 1, x: 0, y: 0 });
  const caja = useRef(null);
  const figura = useRef(null);
  const cerrar = useRef(null);
  const indice = useRef(inicio);
  const punteros = useRef(new Map());
  const pellizco = useRef(0);
  const n = items.length;
  const it = items[k];

  // La imagen no puede arrastrarse fuera de la caja: el margen disponible es
  // lo que sobresale de ella una vez escalada.
  const limitar = (v) => {
    const c = caja.current, f = figura.current;
    if (!c || !f) return v;
    const r = c.getBoundingClientRect();
    const mx = Math.max(0, (f.offsetWidth * v.s - r.width) / 2);
    const my = Math.max(0, (f.offsetHeight * v.s - r.height) / 2);
    return { s: v.s, x: Math.min(mx, Math.max(-mx, v.x)), y: Math.min(my, Math.max(-my, v.y)) };
  };

  // (cx, cy) es el punto fijo del zoom, relativo al centro de la caja: el
  // píxel que está bajo el cursor sigue estando bajo el cursor al ampliar.
  const escalar = useCallback((factor, cx = 0, cy = 0) => {
    setZ((v) => {
      const s = Math.min(MAX, Math.max(MIN, v.s * factor));
      if (Math.abs(s - v.s) < 0.001) return v;
      const r = s / v.s;
      return limitar({ s, x: cx - (cx - v.x) * r, y: cy - (cy - v.y) * r });
    });
  }, []);

  const reiniciar = () => setZ({ s: 1, x: 0, y: 0 });

  const mover = useCallback((d) => {
    setK((v) => {
      indice.current = (v + d + n) % n;
      return indice.current;
    });
  }, [n]);

  // Cada captura empieza ajustada.
  useEffect(() => { setZ({ s: 1, x: 0, y: 0 }); }, [k]);

  // La rueda tiene que poder cancelarse para que no desplace la página por
  // detrás, y eso exige un listener no pasivo: React los registra pasivos.
  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const onWheel = (e) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      escalar(Math.exp(-e.deltaY * 0.0022), e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [escalar]);

  useEffect(() => {
    cerrar.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") { e.stopPropagation(); onClose(); }
      if (e.key === "ArrowRight") mover(1);
      if (e.key === "ArrowLeft") mover(-1);
      if (e.key === "+" || e.key === "=") escalar(1.4);
      if (e.key === "-") escalar(1 / 1.4);
      if (e.key === "0") reiniciar();
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [mover, onClose, escalar]);

  // Al cerrar, la pista se queda en la captura que se estaba mirando. En su
  // propio efecto sin dependencias: si viajara con el del teclado, cada render
  // movería la pista a media lectura.
  const alCerrar = useRef(onIndex);
  alCerrar.current = onIndex;
  useEffect(() => () => alCerrar.current(indice.current), []);

  const distancia = () => {
    const [a, b] = [...punteros.current.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  const abajo = (e) => {
    punteros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture?.(e.pointerId);
    if (punteros.current.size === 2) pellizco.current = distancia();
  };

  const arrastrar = (e) => {
    const p = punteros.current.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    punteros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (punteros.current.size === 2) {
      const d = distancia();
      if (pellizco.current) escalar(d / pellizco.current);
      pellizco.current = d;
      return;
    }
    setZ((v) => (v.s <= MIN ? v : limitar({ ...v, x: v.x + dx, y: v.y + dy })));
  };

  const soltar = (e) => {
    punteros.current.delete(e.pointerId);
    if (punteros.current.size < 2) pellizco.current = 0;
  };

  const pct = Math.round(z.s * 100);

  return (
    <div className="galv" role="dialog" aria-modal="true" aria-label={it.title}>
      <div className="galv-top">
        <p className="galv-n" aria-hidden="true">
          <span>{String(k + 1).padStart(2, "0")}</span>
          <i>/</i>
          {String(n).padStart(2, "0")}
        </p>
        <p className="galv-t">{it.title}</p>
        <button ref={cerrar} type="button" className="galv-x" onClick={onClose}>
          {ui.common.close}
        </button>
      </div>

      <div
        className={`galv-box${z.s > MIN ? " is-zoom" : ""}`}
        ref={caja}
        onPointerDown={abajo}
        onPointerMove={arrastrar}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        onDoubleClick={() => (z.s > MIN ? reiniciar() : escalar(2))}
      >
        <figure
          ref={figura}
          className="galv-fig"
          style={{ transform: `translate(${z.x}px, ${z.y}px) scale(${z.s})` }}
        >
          <img src={it.src} width={it.w} height={it.h} alt={`${it.title} — ${it.text}`} decoding="async" draggable="false" />
        </figure>
      </div>

      <div className="galv-nav">
        <button type="button" className="gal-arr gal-prev" onClick={() => mover(-1)} aria-label={ui.caseStudy.prevImage}>
          <Arrow />
        </button>

        <div className="galv-zoom">
          <button type="button" onClick={() => escalar(1 / 1.4)} disabled={z.s <= MIN} aria-label={ui.caseStudy.zoomOut}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg>
          </button>
          {/* el porcentaje ES el botón de reinicio: dice dónde estás y vuelve */}
          <button type="button" className="galv-pct" onClick={reiniciar} disabled={z.s === MIN} aria-label={ui.caseStudy.zoomReset}>
            {pct}%
          </button>
          <button type="button" onClick={() => escalar(1.4)} disabled={z.s >= MAX} aria-label={ui.caseStudy.zoomIn}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
          </button>
        </div>

        <button type="button" className="gal-arr" onClick={() => mover(1)} aria-label={ui.caseStudy.nextImage}>
          <Arrow />
        </button>
      </div>
    </div>
  );
}
