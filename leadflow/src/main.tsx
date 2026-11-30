import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { hideBootLoader } from "./lib/bootLoader";
import "./index.css";

// O site modelo do lead é público: ele abre com a marca da clínica, não com o
// carregamento do LeadFlow.
if (window.location.pathname.includes("/modelo/")) hideBootLoader();

createRoot(document.getElementById("root")!).render(<App />);
