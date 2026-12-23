// The drill, or the pop-out writing pad when the address ends in #pad (or #pad=<the tab it belongs to>)
window.DRILL_SITE = true;
import { h, render } from './preact.js';
const which = /^#pad(=|$)/.test(location.hash) ? 'pad' : 'app';
const css = (href) => new Promise((ok) => { const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href, onload: ok, onerror: ok }); document.head.append(l); });
try {
  const [page] = await Promise.all([import(`./${which}.js?v=55800b3c`), css(which + '.css?v=55800b3c')]);
  css(page.fonts);
  render(h(page.default), document.getElementById('app'));
} catch (e) {
  console.error(e);
  document.getElementById('app').innerHTML = '<p id="failed">The page could not start. Check your connection and reload.</p>';
}
