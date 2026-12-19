import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./ui/App";
import "./ui/app.css";
import { startAutosave } from "./ui/browserSave";
import { startClock, useGameStore } from "./ui/store";

const root = document.getElementById("root");
if (!root) throw new Error("index.html is missing #root");

startAutosave(() => useGameStore.getState().game);
startClock();

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
