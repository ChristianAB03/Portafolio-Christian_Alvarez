import { lazy, Suspense, useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import MonogramSprite from "./components/MonogramSprite";
import Home from "./components/Home";
// Las páginas internas se cargan al visitarlas: la portada es lo primero que
// se pinta y no necesita el peso de las fichas, los case studies ni la
// trayectoria.
const CARGA = {
  proyectos: () => import("./components/Projects"),
  experiencia: () => import("./components/ExperiencePage"),
  habilidades: () => import("./components/SkillsPage"),
  "sobre-mi": () => import("./components/AboutPage"),
  contacto: () => import("./components/ContactPage"),
};
const Projects = lazy(CARGA.proyectos);
const ExperiencePage = lazy(CARGA.experiencia);
const SkillsPage = lazy(CARGA.habilidades);
const AboutPage = lazy(CARGA["sobre-mi"]);
const ContactPage = lazy(CARGA.contacto);
import { LangProvider, useContent, useUI } from "./i18n";
import { PATHS, ROUTES } from "./routes";
import { pushRoute } from "./nav";

// ============================================================
//  Rediseño en curso: la portada es una pantalla completa y el monograma es
//  el menú. Cada zona de la A abre una ruta propia.
//
//  Enrutado propio, sin dependencia nueva: son seis rutas planas y el sitio
//  ya tenía un router de hash hecho a mano. Intercepta los clics en enlaces
//  internos, empuja la entrada en el historial y escucha `popstate`, así que
//  atrás/adelante y los enlaces directos funcionan.
//
//  /proyectos ya monta la exposición real (SelectedWork + case studies).
//  PENDIENTE: experiencia, habilidades, sobre mí y contacto, que siguen con
//  el marcador mínimo. Sus componentes (Experiments, Experience, Building,
//  About, Contact) están intactos en el repositorio.
// ============================================================

function usePath() {
  const [path, setPath] = useState(() => location.pathname);

  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const href = a.getAttribute("href");
      if (!href?.startsWith("/") || !PATHS.includes(href)) return;
      e.preventDefault();
      if (location.pathname === href) return;
      pushRoute(href);
      setPath(href);
    };
    const sync = () => setPath(location.pathname);
    document.addEventListener("click", onClick);
    addEventListener("popstate", sync);
    return () => {
      document.removeEventListener("click", onClick);
      removeEventListener("popstate", sync);
    };
  }, []);

  return path;
}

// Marcador temporal: solo el nombre de la sección y la vuelta a la portada.
function Pending({ path }) {
  const ui = useUI();
  const { profile } = useContent();
  const key = path.slice(1);
  const title = ui.zones[key]?.title || ui.nav.links.contact;
  useEffect(() => {
    document.title = `${title} · ${profile.name}`;
  }, [title, profile.name]);
  return (
    <main className="pend">
      <h1>{title}</h1>
      <p>{ui.home.pending}</p>
      <a className="pa-l" href={ROUTES.home}>
        {ui.home.backHome}
      </a>
    </main>
  );
}

const PAGES = {
  [ROUTES.proyectos]: Projects,
  [ROUTES.experiencia]: ExperiencePage,
  [ROUTES.habilidades]: SkillsPage,
  [ROUTES["sobre-mi"]]: AboutPage,
  [ROUTES.contacto]: ContactPage,
};

// Las cinco rutas internas comparten un trozo de 35,6 KB (framer-motion) que
// la portada no necesita y que, pedido al pulsar, hace que la primera
// navegación espere a la red antes de pintar. Se pide en tiempo ocioso: el
// navegador sólo lo trae cuando el hilo principal está libre, así que no
// compite con la entrada del monograma, y al elegir una zona el código ya
// está en caché. `import()` memoriza su promesa, de modo que esto no duplica
// la descarga que hará <Suspense>.
function usePrecargaDeRutas() {
  useEffect(() => {
    let cancelado = false;
    const ocioso = "requestIdleCallback" in window;
    const pedirOcio = (fn) =>
      ocioso ? requestIdleCallback(fn, { timeout: 4000 }) : setTimeout(fn, 1500);
    const cancelarOcio = ocioso ? cancelIdleCallback : clearTimeout;

    // De uno en uno, cada cual en su propio hueco ocioso. Los cinco juntos
    // evalúan sus módulos —framer-motion incluido— en la misma tarea, y la
    // portada es justo donde eso se nota porque es la página de entrada y la
    // única que no necesita ninguno de ellos.
    const cola = Object.values(CARGA);
    let id;
    const siguiente = () => {
      if (cancelado) return;
      const f = cola.shift();
      if (!f) return;
      f().finally(() => {
        if (!cancelado) id = pedirOcio(siguiente);
      });
    };
    id = pedirOcio(siguiente);
    return () => {
      cancelado = true;
      cancelarOcio(id);
    };
  }, []);
}

function Site() {
  const path = usePath();
  usePrecargaDeRutas();
  if (path === ROUTES.home) return <Home />;
  const View = PAGES[path];
  if (!View) return <Pending path={path} />;
  // El fallback es el fondo, no un spinner: el trozo pesa poco y un
  // indicador parpadeando sería más ruido que espera.
  return (
    <Suspense fallback={<div className="pg" />}>
      <View />
    </Suspense>
  );
}

export default function App() {
  return (
    <LangProvider>
      <MotionConfig reducedMotion="user">
        {/* la geometría del símbolo, una vez; todo <Monogram> la referencia */}
        <MonogramSprite />
        <Site />
      </MotionConfig>
    </LangProvider>
  );
}
