import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./css/Style.css";
import "./css/AdminStyle.css";
import "./css/StorefrontOverlays.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
