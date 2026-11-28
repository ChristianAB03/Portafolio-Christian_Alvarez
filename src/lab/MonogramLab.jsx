import { useState } from "react";
import InteractiveMonogram from "./InteractiveMonogram";
import { SPLITS, targetPx, tightest } from "../brand/segments";

// Las etiquetas del prototipo. El orden de lectura del sitio es Work →
// Experiments → About → Contact; aquí se asigna a cada segmento el destino
// que le toca por posición, no por importancia (eso se decide en la Fase 3).
const LABELS = {
  strokes: { "c-top": "Work", "c-spine": "Experiments", "c-bot": "About", a: "Contact" },
  quadrants: { tl: "Work", tr: "Contact", bl: "About", br: "Experiments" },
};

// ============================================================
//  Laboratorio de la Fase 2. No está conectado al sitio: vive en su propia
//  entrada (lab/monogram.html) y la build de producción no lo incluye.
//  Sirve para decidir en pantalla tres cosas: dónde caen los cortes, si el
//  hover se lee sobre la forma, y si los objetivos táctiles aguantan en móvil.
// ============================================================
export default function MonogramLab() {
  const [split, setSplit] = useState("strokes");
  const [mobile, setMobile] = useState(false);
  const [restTone, setRestTone] = useState("control");
  const [showCuts, setShowCuts] = useState(false);
  const [showTargets, setShowTargets] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [picked, setPicked] = useState(null);

  const { segments, note } = SPLITS[split];
  const tight = tightest(split);

  return (
    <div className="lab">
      <header className="lab-head">
        <p className="lab-k">Fase 2 · prototipo</p>
        <h1 className="lab-h">El monograma como interfaz</h1>
        <p className="lab-note">
          Cada segmento es el mismo trazado del archivo oficial recortado con un{" "}
          <code>clipPath</code>. La geometría no se redibuja.
        </p>
      </header>

      <div className="lab-controls">
        <div className="lab-group" role="group" aria-label="División">
          {Object.entries(SPLITS).map(([k, v]) => (
            <button
              key={k}
              type="button"
              className={split === k ? "is-on" : undefined}
              onClick={() => {
                setSplit(k);
                setPicked(null);
              }}
            >
              {v.label}
            </button>
          ))}
        </div>
        <div className="lab-group" role="group" aria-label="Color en reposo">
          <button
            type="button"
            className={restTone === "control" ? "is-on" : undefined}
            onClick={() => setRestTone("control")}
          >
            Reposo visible (1,65:1)
          </button>
          <button
            type="button"
            className={restTone === "marca" ? "is-on" : undefined}
            onClick={() => setRestTone("marca")}
          >
            Reposo de marca (1,13:1)
          </button>
        </div>
        <div className="lab-group">
          <button type="button" className={mobile ? "is-on" : undefined} onClick={() => setMobile((v) => !v)}>
            Modo táctil
          </button>
          <button type="button" className={showCuts ? "is-on" : undefined} onClick={() => setShowCuts((v) => !v)}>
            Ver cortes
          </button>
          <button type="button" className={showTargets ? "is-on" : undefined} onClick={() => setShowTargets((v) => !v)}>
            Ver objetivos
          </button>
          <button type="button" onClick={() => setReplayKey((k) => k + 1)}>
            Repetir entrada
          </button>
        </div>
      </div>

      <div className={`lab-stage${mobile ? " is-narrow" : ""}`}>
        <InteractiveMonogram
          split={split}
          labels={LABELS[split]}
          mobile={mobile}
          restTone={restTone}
          showCuts={showCuts}
          showTargets={showTargets}
          replayKey={replayKey}
          picked={picked}
          onPick={setPicked}
        />

        {/* La transición: el destino entra cuando se elige un segmento.
            Se monta y desmonta por estado, con la entrada en CSS. Igual que el
            trazo del símbolo: si se dejara salir con una animación y el
            navegador no entregara frames, el panel se quedaría encima tapando
            la navegación. Un overlay no puede depender de que algo termine. */}
        {picked && (
          <div
            className="lab-dest"
            // el destino aparece lejos del control que lo abrió: sin anuncio,
            // quien no lo ve no se entera de que ha pasado algo
            role="status"
            aria-live="polite"
          >
            <p className="lab-dest-k">Destino</p>
            <p className="lab-dest-v">{LABELS[split][picked]}</p>
            <button type="button" className="lab-dest-x" onClick={() => setPicked(null)}>
              Volver
            </button>
          </div>
        )}
      </div>

      <table className="lab-table">
        <caption>
          {note} El objetivo más apretado de esta división es{" "}
          <strong>{LABELS[split][tight.id]}</strong> (r={tight.r}u).
        </caption>
        <thead>
          <tr>
            <th scope="col">Segmento</th>
            <th scope="col">Tinta</th>
            <th scope="col">r</th>
            <th scope="col">Hero 826 px</th>
            <th scope="col">Móvil 375 px</th>
          </tr>
        </thead>
        <tbody>
          {segments.map((s) => (
            <tr key={s.id}>
              <th scope="row">{LABELS[split][s.id]}</th>
              <td>{s.ink} %</td>
              <td>{s.r} u</td>
              <td>{Math.round(targetPx(s.r, 826))} px</td>
              <td className={targetPx(s.r, 375) < 24 ? "is-bad" : "is-ok"}>
                {Math.round(targetPx(s.r, 375))} px
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="lab-foot">
        Diámetro del mayor disco que cabe dentro de cada segmento. El mínimo
        recomendado para tocar es 24 px (WCAG 2.5.8).
      </p>
    </div>
  );
}
