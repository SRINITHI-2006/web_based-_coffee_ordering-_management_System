import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import "./assets/index.css";
import { BrowserRouter } from "react-router-dom";

/**
 * FIX: Removed WebSocket connect() call from here.
 * Previously connect() was called before the user was authenticated,
 * which caused connection attempts with no token.
 * WebSocket now connects in AuthContext after a successful login.
 */
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);