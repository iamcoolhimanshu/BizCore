import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { HashRouter } from "react-router-dom";
import { bootstrapFontScale } from "./pages/systemsettings/SystemSettings";

const Router = HashRouter;

const GT_HIDE_STYLE = `
  /* Kill the top banner GT injects */
  .goog-te-banner-frame,
  #goog-gt-tt,
  .goog-te-balloon-frame,
  .goog-tooltip,
  .goog-tooltip-content,
  .goog-te-ftab-link,
  .VIpgJd-yAWNEb-L7lbkb,
  .VIpgJd-ZVi9od-aZ2wEe,
  .VIpgJd-yAWNEb-hvhgNd,
  .skiptranslate iframe {
    display: none !important;
    visibility: hidden !important;
  }

  /* Prevent GT from pushing body down by 40px */
  body {
    top: 0 !important;
    position: static !important;
  }

  /* Hide the GT widget div itself (we trigger it programmatically) */
  #google_translate_element {
    display: none !important;
  }
`;

function injectGTHideStyle() {
  if (document.getElementById("gt-hide-style")) return;
  const style = document.createElement("style");
  style.id = "gt-hide-style";
  style.textContent = GT_HIDE_STYLE;
  document.head.appendChild(style);
}

function addGoogleTranslateScript() {
  if (document.getElementById("google-translate-script")) return;

  const div = document.createElement("div");
  div.id = "google_translate_element";
  div.style.display = "none";
  document.body.appendChild(div);

  window.googleTranslateElementInit = function () {
    new window.google.translate.TranslateElement(
      {
        pageLanguage: "en",
        includedLanguages:
          "hi,en,mr,gu,pa,bn,ta,te,kn,ml,ur,ar,fr,de,es,zh-CN,ja,ko,ru,pt",
        layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
        autoDisplay: false,
      },
      "google_translate_element"
    );
  };

  const script = document.createElement("script");
  script.id = "google-translate-script";
  script.src =
    "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  script.async = true;
  document.head.appendChild(script);
}

injectGTHideStyle();
addGoogleTranslateScript();
bootstrapFontScale(); 

ReactDOM.createRoot(document.getElementById("root")).render(
  <Router>
    <App />
  </Router>
);