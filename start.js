// src/site/start.js
import { h, render } from "./preact.js";
var page = /^#pad(=|$)/.test(location.hash) ? "pad" : "app";
var script = `./${page}.js?v=${"aa5bd086"}`;
var root = document.getElementById("app");
function loadStyles(href) {
  return new Promise((resolve) => {
    const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href });
    link.onload = link.onerror = resolve;
    document.head.append(link);
  });
}
try {
  const [{ default: Page }] = await Promise.all([import(script), loadStyles(`${page}.css?v=${"aa5bd086"}`)]);
  loadStyles("https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500&family=Cormorant+Garamond:wght@600&family=Source+Serif+4:opsz,wght@8..60,300..600&family=Atkinson+Hyperlegible:wght@400;700&display=swap");
  render(h(Page), root);
} catch (error) {
  console.error(error);
  root.innerHTML = '<p id="failed">The page could not start. Check your connection and reload.</p>';
}
