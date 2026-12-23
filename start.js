// The drill, or the pop-out writing pad when the address ends in #pad
window.DRILL_SITE = true;
import { h, render } from './preact.js';
const which = location.hash === '#pad' ? 'pad' : 'app';
const css = (href) => new Promise((ok) => { const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href, onload: ok, onerror: ok }); document.head.append(l); });
try {
  const [page] = await Promise.all([import(`./${which}.js?v=7906aa68`), css(which + '.css?v=7906aa68')]);
  css(page.fonts);
  render(h(page.default), document.getElementById('app'));
} catch (e) {
  console.error(e);
  document.getElementById('app').innerHTML = '<p id="failed">The page could not start. Check your connection and reload.</p>';
}
