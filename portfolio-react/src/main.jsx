import React from "react";
import ReactDOM from "react-dom/client";
import Desktop from "./components/Desktop.jsx";
import "./styles/desktop.css";
import "../styles/phone.css";
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Desktop />
  </React.StrictMode>,
);
