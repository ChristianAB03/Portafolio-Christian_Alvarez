import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import MonogramSprite from "../components/MonogramSprite";
import MonogramLab from "./MonogramLab";
import "./lab.css";

// Entrada propia del laboratorio. El sprite se monta igual que en el sitio,
// así el prototipo trabaja sobre la MISMA geometría oficial, no sobre una copia.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <MonogramSprite />
      <MonogramLab />
    </MotionConfig>
  </StrictMode>
);
