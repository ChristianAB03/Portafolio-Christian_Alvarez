import { StrictMode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import useHeroEntrance from "../components/useHeroEntrance";

// ============================================================
//  Banco de pruebas del hook de entrada (Etapa 3B).
//
//  Existe porque la entrada dura ~1 s y desde fuera no se puede observar su
//  arranque: cuando un script llega, ya terminó. Aquí el montaje se controla
//  con un botón, así que se pueden medir las transiciones reales y probar la
//  regla de cesión tantas veces como haga falta.
//
//  Usa EL MISMO hook que el hero, sin copiarlo. Entrada aparte: no se publica.
// ============================================================
function Probe({ runId }) {
  const mark = useRef(null);
  const phase = useHeroEntrance(mark);
  const t0 = useRef(performance.now());
  const log = useRef([]);
  const last = useRef(null);

  if (last.current !== phase) {
    last.current = phase;
    log.current.push({ fase: phase, t: Math.round(performance.now() - t0.current) });
    window.__probe = log.current;
  }

  useEffect(() => {
    t0.current = performance.now();
    log.current = [{ fase: phase, t: 0 }];
    last.current = phase;
    window.__probe = log.current;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runId]);

  return (
    <div>
      <p className="probe-phase">
        run #{runId} · fase: <strong>{phase}</strong>
      </p>
      {/* caja con la misma proporción que el símbolo del hero, para poder
          probar la cesión por puntero contra una caja real */}
      <div
        ref={mark}
        className="probe-mark"
        style={{ width: 300, height: Math.round((300 * 363) / 427) }}
      />
      <ol className="probe-log">
        {log.current.map((e, i) => (
          <li key={i}>
            {e.fase} — {e.t} ms
          </li>
        ))}
      </ol>
    </div>
  );
}

function App() {
  const [runId, setRunId] = useState(1);
  return (
    <div className="probe">
      <h1>Entrada del hero · banco de pruebas</h1>
      <button type="button" onClick={() => setRunId((n) => n + 1)}>
        Remontar
      </button>
      <Probe key={runId} runId={runId} />
    </div>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>
);
