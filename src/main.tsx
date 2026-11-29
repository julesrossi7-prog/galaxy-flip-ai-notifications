import React from "react";
import ReactDOM from "react-dom/client";
import { MotionConfig } from "motion/react";
import App from "./App";
import MotionStudy from "./motion-study/MotionStudy";
import "./styles.css";
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      {window.location.pathname === "/notifications" ? (
        <App />
      ) : (
        <MotionStudy />
      )}
    </MotionConfig>
  </React.StrictMode>,
);
