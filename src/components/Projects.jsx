import { useUI } from "../i18n";
import Page from "./Page";
import SelectedWork from "./SelectedWork";

// Página de proyectos. No reconstruye nada: monta la exposición que ya
// existía —SelectedWork, con sus piezas y sus case studies— dentro del marco
// común. El caso abierto se refleja en `#case-<id>`, que es cosa de
// SelectedWork: el router mira `location.pathname`, así que abrir un caso no
// cambia de página y "atrás" lo cierra.
export default function Projects() {
  const ui = useUI();
  return (
    <Page tone="work" title={ui.zones.proyectos.title}>
      <SelectedWork />
    </Page>
  );
}
