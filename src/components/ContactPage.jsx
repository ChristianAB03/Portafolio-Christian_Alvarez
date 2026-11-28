import { useUI } from "../i18n";
import Page from "./Page";
import Contact from "./Contact";

// Página de contacto: monta la sección que ya existía, con los datos reales
// de `profile` (correo, LinkedIn, GitHub, WhatsApp y disponibilidad).
export default function ContactPage() {
  const ui = useUI();
  return (
    <Page tone="contact" title={ui.nav.links.contact}>
      <Contact />
    </Page>
  );
}
