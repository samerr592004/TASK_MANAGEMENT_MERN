import { createRoot } from "react-dom/client";
import App from "./app/App";
import "./index.css";

// Application entry point
createRoot(document.getElementById("root")!).render(<App />);
