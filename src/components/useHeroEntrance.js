import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

// ============================================================
//  Reloj de la entrada del hero.
//
//  La coreografía tiene cuatro compases:
//    1 la línea recorre el contorno completo de la C (780 ms)
//    2 la línea pasa a la A (640 ms)
//    3 las dos letras se materializan a la vez
//    4 la línea se apaga sobre el símbolo ya sólido, que entonces se enfría
//      al tono de reposo
//
//  Regla de cesión: el visitante manda. En cuanto hace algo —scroll, una
//  tecla, un clic, pasar el puntero sobre el símbolo o enfocar cualquier
//  cosa— la construcción se redirige hacia su estado final. No se corta: al
//  ser transiciones y no keyframes, cada pieza continúa desde donde está.
//
//
//  A prueba de fallos: el CSS pinta el estado final por defecto y la entrada
//  solo lo TAPA mientras `is-entering` está puesto. Si este hook no llegara a
//  correr, el hero se ve entero en lugar de quedarse en blanco.
// ============================================================

// Arranque de cada compás, en ms desde el montaje.
export const BEATS = [0, 820, 1520, 1800];
// Fin del apagado de la línea: a partir de aquí manda la capa base.
const DONE_MS = 2140;
// Lo que tarda en llegar al final cuando el visitante cede la entrada.
const CEDE_MS = 280;

const FINAL = BEATS.length;

export default function useHeroEntrance(markRef) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(reduce ? FINAL : 0);
  const [ceding, setCeding] = useState(false);
  const [settled, setSettled] = useState(reduce);
  const timers = useRef([]);

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  // Ir al final. `instant` salta sin transición: se usa cuando la pestaña deja
  // de verse, donde animar no aporta nada y solo deja el símbolo a medias si
  // el navegador congela los temporizadores.
  const finish = useCallback((instant) => {
    clear();
    setStep(FINAL);
    if (instant) {
      setCeding(false);
      setSettled(true);
      return;
    }
    setCeding(true);
    // Al asentar se retira también `is-ceding`: ya no queda nada que acelerar
    // y dejarla puesta acortaría cualquier transición futura de estas capas.
    timers.current.push(
      setTimeout(() => {
        setSettled(true);
        setCeding(false);
      }, CEDE_MS)
    );
  }, []);

  // Si la preferencia cambia a mitad de camino, se asienta de inmediato.
  useEffect(() => {
    if (reduce) finish(true);
  }, [reduce, finish]);

  // Los compases. Se programan una sola vez; el temporizador de cierre
  // garantiza el estado final aunque algún compás se retrase.
  useEffect(() => {
    if (settled) return;
    BEATS.forEach((at, i) => {
      if (i === 0) return setStep(1);
      timers.current.push(setTimeout(() => setStep(i + 1), at));
    });
    timers.current.push(setTimeout(() => setSettled(true), DONE_MS));
    return clear;
    // Solo al montar: una vez asentado no vuelve a empezar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (settled) return;
    const cede = () => finish(false);
    // El puntero solo cede si pasa POR ENCIMA del símbolo: mover el ratón al
    // azar no cuenta como mirar el logo. La marca tiene pointer-events:none,
    // así que se comprueba contra su caja en lugar de escuchar en ella.
    const onMove = (e) => {
      const r = markRef.current?.getBoundingClientRect();
      if (r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
        cede();
      }
    };
    const onHide = () => document.visibilityState === "hidden" && finish(true);
    const opts = { passive: true };
    addEventListener("scroll", cede, opts);
    addEventListener("keydown", cede, opts);
    addEventListener("pointerdown", cede, opts);
    addEventListener("pointermove", onMove, opts);
    document.addEventListener("focusin", cede, opts);
    document.addEventListener("visibilitychange", onHide, opts);
    return () => {
      removeEventListener("scroll", cede);
      removeEventListener("keydown", cede);
      removeEventListener("pointerdown", cede);
      removeEventListener("pointermove", onMove);
      document.removeEventListener("focusin", cede);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [settled, markRef, finish]);

  return { step, ceding, settled };
}
