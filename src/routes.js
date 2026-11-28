// Rutas del sitio. Las cuatro zonas de la A y el contacto viven en rutas
// propias, no en anclas: cada una es una página con su propio contenido.
// Los nombres van en español y no se traducen —una URL que cambia con el
// idioma rompe los enlaces compartidos.
export const ROUTES = {
  home: "/",
  proyectos: "/proyectos",
  experiencia: "/experiencia",
  habilidades: "/habilidades",
  "sobre-mi": "/sobre-mi",
  contacto: "/contacto",
};

export const PATHS = Object.values(ROUTES);
