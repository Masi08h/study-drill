// Built from design/PadFlower.dc.html by site/build.mjs. Edit that file, not this one.
import { h as $h, Fragment as $F, Component as DCLogic } from './preact.js';
export const fonts = "";
class Component extends DCLogic {
  constructor(p) { super(p); this.state = { dys: (function () { try { return localStorage.getItem('flowerDys') === '1'; } catch (e) { return false; } })(), connected: !window.DRILL_SITE, remote: null, flower: (function () { try { return localStorage.getItem('flowerView') === 'same' ? 'same' : 'side'; } catch (e) { return 'side'; } })(), light: (function () { try { var v = localStorage.getItem('flowerLight'); if (v === '1' || v === '0') return v === '1'; } catch (e) {} return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches); })(), tool: 'pen', strokes: [], hist: [], z: 1, ox: 0, oy: 0, hints: 0, result: '', more: false, finger: 'scroll', closed: {}, toast: '' }; this.cur = null; this.erasing = false; this.n = 0; this.touches = {}; this.pinch = null; this.pan = null; }
  componentDidMount() {
    var me = this; this.onFs = function () { me.isFs = !!document.fullscreenElement; me.forceUpdate(); }; document.addEventListener('fullscreenchange', this.onFs);
    var self = this;
    if (window.matchMedia) { this.mq = window.matchMedia('(prefers-color-scheme: light)'); this.onScheme = function (ev) { try { if (localStorage.getItem('flowerLight') !== null) return; } catch (e) {} self.setState({ light: ev.matches }); }; this.mq.addEventListener('change', this.onScheme); }
    this.onDocDown = function (ev) { self.byMouse = true; var s = self.state; if ((s.more || s.tools) && !(ev.target.closest && ev.target.closest('.pop'))) self.setState({ more: false, tools: false }); };
    this.onKey = function (ev) {
      if (ev.key === 'Tab') self.byMouse = false;
      var k = ev.key.toLowerCase(), on = self.state.connected && !ev.ctrlKey && !ev.metaKey && !ev.altKey;
      if (on && k === 'enter' && (self.byMouse || !/^BUTTON$/.test(ev.target && ev.target.tagName))) { ev.preventDefault(); if (ev.repeat) return; if (self.SITE) self.send({ cmd: 'enter' }); else self.renderVals().check(); return; }
      if (on && !ev.repeat && k === 'h') { self.renderVals().hint(); return; }
      if (on && !ev.repeat && k === 'n') { self.renderVals().skip(); return; }
      if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey && !ev.altKey && (ev.key === 'z' || ev.key === 'Z')) { ev.preventDefault(); if (self.state.connected) self.undoInk(); return; } if (ev.key === 'Escape' && (self.state.more || self.state.tools)) self.setState({ more: false, tools: false }); };
    document.addEventListener('pointerdown', this.onDocDown); document.addEventListener('keydown', this.onKey);
    this.onWheel = function (ev) {
      ev.preventDefault(); var r = ev.currentTarget.getBoundingClientRect(), q = [ev.clientX - r.left, ev.clientY - r.top], s = self.state;
      if (ev.ctrlKey || ev.metaKey) self.zoomAt(q, Math.exp(-ev.deltaY * 0.01)); else self.view(s.z, s.ox - ev.deltaX, s.oy - ev.deltaY);
    };
    this.paperEl = document.querySelector('.paper'); if (this.paperEl) this.paperEl.addEventListener('wheel', this.onWheel, { passive: false });
    this.lastT = 0;
    this.onResult = function (d) {
      if (self.SITE && d && self.fromMain(d)) return;
      if (d && typeof d.flower === 'string') { self.setFlower(d.flower); return; }   // the main screen changed the flower in practice
      if (d && typeof d.light === 'boolean') { self.setState({ light: d.light }); return; }   // the main screen switched light/dark
      if (!d || typeof d.t !== 'number' || d.t <= self.lastT) return; self.lastT = d.t;
      var r = ['good', 'part', 'bad'].indexOf(d.result) >= 0 ? d.result : '';
      if (r) self.setState({ result: r, closed: Object.assign({}, self.state.closed, { result: false }) });
      else if (self.state.result) self.setState(self.fresh());   // main screen moved on: next question here too
    };
    try { if (window.BroadcastChannel) { this.bc = new BroadcastChannel('flower-drill'); this.bc.onmessage = function (ev) { self.onResult(ev.data); }; } } catch (e) {}
    if (this.SITE) this.send({ cmd: 'hello' });
    this.onStorage = function (ev) { if (ev.key === 'flowerDys') { self.setState({ dys: ev.newValue === '1' }); return; } if (ev.key === 'flowerView') { self.setFlower(ev.newValue); return; } if (ev.key === 'flowerLight' && ev.newValue !== null) { self.setState({ light: ev.newValue === '1' }); return; } if (ev.key === 'flowerDrillResult' && ev.newValue && !self.SITE) { try { self.onResult(JSON.parse(ev.newValue)); } catch (e) {} } };
    window.addEventListener('storage', this.onStorage);
    var v = document.querySelector('video.bgv'); if (v) { v.muted = true; v.defaultMuted = true; v.playsInline = true; this.loadFlower(v, this.state.flower, 0); }
  }
  // ---- website: the main screen runs the question; the pad shares its ink and sends it button presses
  get SITE() { return !!window.DRILL_SITE; }
  send(m) { m.from = 'pad'; try { if (this.bc) this.bc.postMessage(m); } catch (e) {} }
  fromMain(d) {                                       // true: handled here
    var self = this, s = this.state;
    if (d.from === 'pad') return true;
    if (d.alive || d.pad) {
      clearTimeout(this.aliveT); this.aliveT = setTimeout(function () { self.heard = false; self.setState({ connected: false }); }, 5000);   // main window closed
      if (!this.heard) { this.heard = true; if (!d.pad) this.send({ cmd: 'hello' }); }
    }
    if (d.pad) {
      var old = s.remote || {}, o = { remote: d.pad, connected: !!d.pad.on, hints: d.pad.hints.length, result: d.pad.result };
      if (old.q !== d.pad.q) { o.closed = {}; o.showAll = false; } else if (d.pad.result && !s.result) o.closed = Object.assign({}, s.closed, { result: false });
      if (d.pad.title) document.title = 'Writing pad · ' + d.pad.title;
      this.setState(o);
    }
    if (Array.isArray(d.ink)) { this.inkSent = d.ink; this.setState({ strokes: d.ink, hist: d.ink.length ? s.hist.concat([s.strokes]).slice(-100) : [] }); }
    if (d.say) this.say(d.say);
    return !!(d.alive || d.pad || d.ink || d.say || typeof d.result === 'string');
  }
  componentWillUnmount() { clearTimeout(this.aliveT); document.removeEventListener('fullscreenchange', this.onFs); clearTimeout(this.flT); try { if (this.bc) this.bc.close(); } catch (e) {} window.removeEventListener('storage', this.onStorage); if (this.paperEl) this.paperEl.removeEventListener('wheel', this.onWheel); clearTimeout(this.t2); if (this.mq) this.mq.removeEventListener('change', this.onScheme); document.removeEventListener('pointerdown', this.onDocDown); document.removeEventListener('keydown', this.onKey); }
  loadFlower(v, k, at) { v.poster = v.getAttribute('data-' + k + '-poster'); v.src = v.getAttribute('data-' + k); if (at) try { v.currentTime = at; } catch (e) {} var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
  // follow the main screen's flower: fade out, change the clip at the same moment of the turn, fade back in
  setFlower(k) {
    k = k === 'same' ? 'same' : 'side'; if (k === this.flowerTo || (!this.flowerTo && k === this.state.flower)) return; this.flowerTo = k;
    var self = this, v = document.querySelector('video.bgv'); if (!v) { this.setState({ flower: k }); return; }
    v.classList.add('swap'); clearTimeout(this.flT);
    this.flT = setTimeout(function () {
      var at = v.currentTime; self.setState({ flower: k }); self.loadFlower(v, k, at);
      var on = function () { clearTimeout(self.flT); v.removeEventListener('playing', on); v.classList.remove('swap'); }; v.addEventListener('playing', on); self.flT = setTimeout(on, 3000);
    }, 260);
  }
  say(msg) { var self = this; clearTimeout(this.t2); this.setState({ toast: msg }); this.t2 = setTimeout(function () { self.setState({ toast: '' }); }, 2400); }
  // ink is stored in paper coordinates, so zoom only changes how it's drawn
  // ---- view: the paper is endless to the right and down. Ink is stored in paper units; the view is a pan (ox, oy) and a zoom (z).
  loc(e) { var r = this.rect || e.currentTarget.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  toPaper(q) { var s = this.state; return [(q[0] - s.ox) / s.z, (q[1] - s.oy) / s.z]; }
  view(z, ox, oy) { z = Math.max(0.25, Math.min(4, z)); this.setState({ z: z, ox: Math.min(0, ox), oy: Math.min(0, oy) }); }   // can't scroll above or left of the page's start
  zoomAt(q, f) { var s = this.state, z = Math.max(0.25, Math.min(4, s.z * f)), px = (q[0] - s.ox) / s.z, py = (q[1] - s.oy) / s.z; this.view(z, q[0] - px * z, q[1] - py * z); }
  startPinch() {
    var k = Object.keys(this.touches), a = this.touches[k[0]], b = this.touches[k[1]], s = this.state;
    var m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    this.pinch = { d0: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, z0: s.z, p: [(m[0] - s.ox) / s.z, (m[1] - s.oy) / s.z] };
  }
  pdown(e) {
    if (!this.state.connected) return;
    if (e.button === 2) return;
    if (e.pointerType === 'touch' && (this.cur || this.erasing) && this.inkType === 'pen') return;    // a palm while the pen is writing
    if (e.pointerType === 'pen') { this.touches = {}; this.pinch = null; this.pan = null; if (this.cur) this.liveEnd(); }   // the pen takes over from a resting hand
    this.rect = e.currentTarget.getBoundingClientRect();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
    var q = this.loc(e);
    if (e.pointerType === 'touch') {
      this.touches[e.pointerId] = q;
      var n = Object.keys(this.touches).length;
      if (n === 2) { this.liveEnd(); this.erasing = false; this.pan = null; this.startPinch(); this.forceUpdate(); return; }   // second finger: pinch (drops a finger stroke)
      if (n > 2) return;
      if (this.state.finger === 'scroll') { this.pan = q; return; }   // one finger scrolls the page
    }
    var p = this.press(e, this.toPaper(q)); this.inkType = e.pointerType; this.inkId = e.pointerId;
    if (this.state.tool === 'eraser' || (e.buttons & 32) || e.button === 5) { this.erasing = true; this.erAt = null; this.eraseAt(p); return; }
    if (this.state.tool !== 'pen') return;
    this.liveStart(e.currentTarget, p);
  }
  pmove(e) {
    var q = this.loc(e), s = this.state;
    if (e.pointerType === 'touch' && this.touches[e.pointerId]) {
      this.touches[e.pointerId] = q;
      if (this.pinch) {   // pinch zooms about the fingers and follows them as they move, so two fingers also scroll
        var k = Object.keys(this.touches), a = this.touches[k[0]], b = this.touches[k[1]];
        var m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], z = Math.max(0.25, Math.min(4, this.pinch.z0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / this.pinch.d0));
        this.view(z, m[0] - this.pinch.p[0] * z, m[1] - this.pinch.p[1] * z); return;
      }
      if (this.pan) { this.view(s.z, s.ox + q[0] - this.pan[0], s.oy + q[1] - this.pan[1]); this.pan = q; return; }
    }
    if (e.pointerId !== this.inkId) return;
    var self = this, at = function (v) { return self.press(v, self.toPaper(self.loc(v))); };
    if (this.cur) this.points(e).forEach(function (v) { self.liveAdd(at(v)); });
    else if (this.erasing) this.points(e).forEach(function (v) { self.eraseAt(at(v)); });
  }
  pup(e) {
    if (e && e.pointerType === 'touch') {
      delete this.touches[e.pointerId];
      if (Object.keys(this.touches).length < 2) this.pinch = null;
      if (!Object.keys(this.touches).length) this.pan = null;
    }
    if (e && e.pointerId !== this.inkId) return; this.inkId = null;
    if (this.cur) { var c = this.cur; this.liveEnd(); this.setState({ hist: this.state.hist.concat([this.state.strokes]).slice(-100), strokes: this.state.strokes.concat([c]) }); }
    this.erasing = false;
  }
  // ---- ink ----------------------------------------------------------------------------------------------------
  // Finished strokes are one path, rebuilt only when the list of strokes changes (each stroke's text is kept too).
  // The stroke being drawn goes straight into its own path, once per frame, so writing never re-renders the page
  // and doesn't slow down as the page fills up.
  strokeD(st) {
    var m = this.dMap || (this.dMap = new WeakMap()), d = m.get(st);
    if (d == null) { d = st.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ') + (st.length === 1 ? ' l0.1 0' : ''); m.set(st, d); }
    return d;
  }
  // ---- the pen: same feel as the course drill app. A stylus line follows the pressure, 0.9 to 3.5 wide; mouse and finger
  // draw a steady 2.4. Every in-between point the browser collected is used, and round ends join the pieces.
  // A point is [x, y] or, from a stylus, [x, y, pressure]. A stroke written after marking has 1 in its first point's 4th place.
  wide(p) { return p == null ? 2.4 : Math.round((0.9 + 2.6 * p) * 5) / 5; }
  late(st) { return !!(st[0] && st[0][3]); }
  pieces(st) {                                        // [[width, path], ...], kept per stroke
    var m = this.pMap || (this.pMap = new WeakMap()), out = m.get(st); if (out) return out;
    var f = function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }; out = [];
    if (st[0][2] == null || st.length === 1) out.push([this.wide(st[0][2]), this.strokeD(st)]);
    else for (var i = 1; i < st.length; i++) {
      var w = this.wide((st[i - 1][2] + st[i][2]) / 2), l = out[out.length - 1];
      if (l && l[0] === w) l[1] += ' L' + f(st[i]); else out.push([w, 'M' + f(st[i - 1]) + ' L' + f(st[i])]);
    }
    m.set(st, out); return out;
  }
  // finished ink: one path per width and colour, rebuilt only when the list of strokes changes
  inkSync() { var self = this; if (this.inkRaf) return; this.inkRaf = requestAnimationFrame(function () { self.inkRaf = 0; self.inkDraw(); }); }
  inkDraw() {
    var g = document.querySelector('.inkw'), s = this.state.strokes, self = this, m = {}, NS = 'http://www.w3.org/2000/svg';
    if (!g || (this.inkFor === s && this.inkG === g && g.childNodes.length === this.inkN)) return;
    s.forEach(function (st) { self.pieces(st).forEach(function (q) { var k = (self.late(st) ? '#5eb0ff' : '#fafafa') + ' ' + q[0]; (m[k] = m[k] || []).push(q[1]); }); });
    var keys = Object.keys(m).sort().reverse();       // blue on top of white
    while (g.childNodes.length > keys.length) g.removeChild(g.lastChild);
    keys.forEach(function (k, i) {
      var p = g.childNodes[i] || g.appendChild(document.createElementNS(NS, 'path')), v = k.split(' ');
      p.setAttribute('stroke', v[0]); p.setAttribute('stroke-width', v[1]); p.setAttribute('d', m[k].join(' '));
    });
    this.inkFor = s; this.inkG = g; this.inkN = keys.length;
  }
  // the stroke being written goes straight onto the page, once per frame, so writing never re-renders anything
  points(e) { var n = e.nativeEvent || e, l = n.getCoalescedEvents ? n.getCoalescedEvents() : []; return l.length ? l : [n]; }
  press(e, p) { if (e.pointerType === 'pen') p[2] = Math.round((e.pressure > 0 ? e.pressure : 0.5) * 1000) / 1000; return p; }
  liveStart(svg, p) {
    if (this.state.result) p = [p[0], p[1], p[2] == null ? null : p[2], 1];
    this.cur = [p]; this.liveEl = svg.querySelector('.livew'); if (this.liveEl) this.liveEl.textContent = ''; this.livePath = null; this.liveN = 0; this.liveDraw();
  }
  liveAdd(p) { var l = this.cur[this.cur.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) < 0.6 / (this.state.z || 1)) return; this.cur.push(p); this.liveDraw(); }
  liveDraw() {
    var self = this; if (this.liveRaf) return;
    this.liveRaf = requestAnimationFrame(function () {
      self.liveRaf = 0; var c = self.cur, g = self.liveEl; if (!c || !g) return;
      var add = function (w, d) { var el = g.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path')); el.setAttribute('stroke-width', w); self.livePath = { el: el, w: w, d: d }; };
      var f = function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); };
      if (!self.liveN) { add(self.wide(c[0][2]), 'M' + f(c[0]) + ' l0.1 0'); self.liveN = 1; }
      for (; self.liveN < c.length; self.liveN++) {
        var a = c[self.liveN - 1], b = c[self.liveN], w = self.wide(b[2] == null ? null : ((a[2] == null ? b[2] : a[2]) + b[2]) / 2);
        if (self.livePath.w === w) self.livePath.d += ' L' + f(b); else { self.livePath.el.setAttribute('d', self.livePath.d); add(w, 'M' + f(a) + ' L' + f(b)); }
      }
      self.livePath.el.setAttribute('d', self.livePath.d);
    });
  }
  // the live copy is wiped two frames later, once the finished stroke is on the page, so ink never blinks
  liveEnd() { var self = this; this.cur = null; requestAnimationFrame(function () { requestAnimationFrame(function () { if (!self.cur && self.liveEl) self.liveEl.textContent = ''; }); }); }
  // Once a question is marked, the work you handed in is locked: the eraser, Clear and Undo only touch the blue ink.
  // the eraser rubs out along its whole path, against the whole line, so quick strokes can't slip between two samples
  near(a, b, st, r) {
    var d = function (q, u, v) { var x = v[0] - u[0], y = v[1] - u[1], l = x * x + y * y, t = l ? Math.max(0, Math.min(1, ((q[0] - u[0]) * x + (q[1] - u[1]) * y) / l)) : 0; return Math.hypot(q[0] - u[0] - t * x, q[1] - u[1] - t * y); };
    var side = function (u, v, q) { return (v[0] - u[0]) * (q[1] - u[1]) - (v[1] - u[1]) * (q[0] - u[0]); };
    for (var i = 0; i < st.length; i++) {
      var u = st[i], v = st[i + 1] || u;
      if (d(a, u, v) < r || d(b, u, v) < r || d(u, a, b) < r || d(v, a, b) < r) return true;
      if (side(a, b, u) * side(a, b, v) < 0 && side(u, v, a) * side(u, v, b) < 0) return true;   // they cross
    }
    return false;
  }
  eraseAt(p) {
    var self = this, from = this.erAt || p; this.erAt = p;
    var on = !!this.state.result, keep = this.state.strokes.filter(function (st) {
      if (!self.near(from, p, st, 12)) return true;
      return on && !st[0][3];
    });
    if (keep.length !== this.state.strokes.length) this.setState({ hist: this.state.hist.concat([this.state.strokes]).slice(-100), strokes: keep });
  }
  clearInk() {
    var a = this.state.strokes, on = !!this.state.result, keep = on ? a.filter(function (st) { return !st[0][3]; }) : [];
    if (keep.length !== a.length) this.setState({ hist: this.state.hist.concat([a]).slice(-100), strokes: keep });
  }
  canUndo() {
    var h = this.state.hist, self = this; if (!h.length) return false; if (!this.state.result) return true;
    var own = function (a) { return a.filter(function (st) { return !st[0][3]; }).map(function (st) { return self.strokeD(st); }).join(); };
    return own(h[h.length - 1]) === own(this.state.strokes);
  }
  undoInk() { var h = this.state.hist; if (this.canUndo()) this.setState({ strokes: h[h.length - 1], hist: h.slice(0, -1) }); }
  fresh() { return { strokes: [], hist: [], hints: 0, result: '', closed: {}, more: false }; }
  renderVals() {
    var self = this, s = this.state, cards = [];
    var site = this.SITE, R = s.remote || { hints: [], left: 0, fb: '' };
    if (site && s.strokes !== this.inkSent) { this.inkSent = s.strokes; if (this.heard) this.send({ ink: s.strokes }); }
    (site ? R.hints : ['[Hint 1 — a nudge]', '[Hint 2 — a bigger step, not the answer]'].slice(0, s.hints)).forEach(function (h, i) { if (!s.closed['h' + i]) cards.push({ label: 'HINT ' + (i + 1), text: h, tone: 'hint', key: 'h' + i }); });
    if (s.result && !s.closed.result) cards.push({ label: 'CHECKED ON THE MAIN SCREEN', text: site ? R.fb : { good: 'Right · 1 / 1', part: 'Part marks · ½', bad: 'Not right · 0 / 1' }[s.result], tone: s.result, key: 'result' });
    var tc = function (k) { return 'b t ic tip' + (s.tool === k ? ' on' : ''); };
    return {
      demoOnly: site ? 'display: none' : '', offText: site ? 'Start practice on the main screen to write here' : 'Pad not connected',
      sameClass: this.state.flower === 'same' ? 'same' : '', lightClass: s.light ? 'light' : '', result: s.result, dysClass: s.dys ? 'dys' : '',
      toolsToggle: function () { self.setState({ tools: !self.state.tools }); }, toolsOpen: s.tools ? 'true' : 'false', toolsCls: s.tools ? 'open' : '',
      toolName: { pen: 'Pen', eraser: 'Eraser' }[s.tool] || 'Pen',
      icPen: s.tool === 'pen' ? 'display: flex' : 'display: none', icEr: s.tool === 'eraser' ? 'display: flex' : 'display: none',
      paperStyle: 'background-size: ' + (56 * s.z).toFixed(2) + 'px ' + (56 * s.z).toFixed(2) + 'px; background-position: ' + s.ox.toFixed(1) + 'px ' + s.oy.toFixed(1) + 'px',
      inkT: 'translate(' + s.ox.toFixed(1) + ' ' + s.oy.toFixed(1) + ') scale(' + s.z + ')',
      inkNow: self.inkSync(), penCol: s.result ? '#5eb0ff' : '#fafafa', penTint: s.result ? 'color: #5eb0ff' : '',
      penOn: s.tool === 'pen' ? 'true' : 'false', eraserOn: s.tool === 'eraser' ? 'true' : 'false',
      penClass: tc('pen'), eraserClass: tc('eraser'),
      toolPen: function () { self.setState({ tool: 'pen' }); }, toolEraser: function () { self.setState({ tool: 'eraser' }); },
      undoOff: !s.connected || !this.canUndo(),
      undo: function () { self.undoInk(); },
      clear: function () { self.setState({ more: false }); self.clearInk(); },
      zoomLabel: Math.round(s.z * 100) + '%',
      zoomIn: function () { var r = document.querySelector('.paper').getBoundingClientRect(); self.zoomAt([r.width / 2, r.height / 2], 1.25); },
      resetView: function () { self.setState({ z: 1, ox: 0, oy: 0, more: false }); },
      zoomOut: function () { var r = document.querySelector('.paper').getBoundingClientRect(); self.zoomAt([r.width / 2, r.height / 2], 1 / 1.25); },
      down: function (e) { self.pdown(e); },
      move: function (e) { self.pmove(e); },
      up: function (e) { self.pup(e); },
      hint: function () { if (site) { self.send({ cmd: 'hint' }); return; } if (self.state.hints < 2) self.setState({ hints: self.state.hints + 1 }); },
      hintsDone: s.hints >= 2, hintsLeft: site ? R.left : 2 - s.hints,
      checkLabel: s.result ? 'Next question' : 'Check',
      check: function () {
        if (site) { self.send({ cmd: self.state.result ? 'next' : 'check' }); return; }
        if (self.state.result) { self.setState(self.fresh()); return; }
        if (!self.state.strokes.length) { self.say('Write your answer, or fill the boxes on the main screen.'); return; }
        var r = ['good', 'part', 'bad'][self.n++ % 3];   // faked: the main screen marks it and sends the result back
        self.setState({ result: r, closed: Object.assign({}, self.state.closed, { result: false }) });
      },
      skip: function () { if (site) { self.setState({ more: false }); self.send({ cmd: 'next' }); return; } self.setState(self.fresh()); },
      moreToggle: function () { self.setState({ more: !self.state.more }); }, moreOpen: s.more ? 'true' : 'false', moreCls: s.more ? 'open' : '',
      off: !s.connected, hintOff: (site ? !R.left : s.hints >= 2) || !s.connected,
      offClass: s.connected ? '' : 'off', offMsg: s.connected ? 'display: none' : '',
      connLabel: s.connected ? 'disconnect the pad' : 'reconnect the pad',
      connToggle: function () { self.setState({ connected: !self.state.connected, more: false }); },
      fingerLabel: s.finger === 'scroll' ? 'scroll' : 'write',
      finger: function () { self.setState({ finger: self.state.finger === 'scroll' ? 'write' : 'scroll', more: false }); },
      fsLabel: self.isFs ? 'Exit full screen' : 'Full screen', fsPressed: self.isFs ? 'true' : 'false',
      full: function (e) {
        self.setState({ more: false });
        var el = document.documentElement;
        try { if (document.fullscreenElement) document.exitFullscreen(); else el.requestFullscreen().catch(function () { self.say('Full screen was blocked here. Open the pad in its own browser tab, or press F11.'); }); }
        catch (err) { self.say('Full screen was blocked here. Open the pad in its own browser tab, or press F11.'); }
      },
      end: function () { if (site) { self.setState({ more: false }); self.send({ cmd: 'end' }); return; } self.setState(Object.assign(self.fresh(), { more: false })); self.say('Session ended on both screens (faked).'); },
      cardsShown: s.showAll || cards.length < 2 ? cards : cards.slice(-1),
      moreChip: s.showAll ? 'Show less' : '+' + (cards.length - 1) + ' more',
      moreChipStyle: cards.length > 1 ? '' : 'display: none', allOpen: s.showAll ? 'true' : 'false',
      toggleAll: function () { self.setState({ showAll: !self.state.showAll }); },
      closeCard: function (e) { var k = e.currentTarget.getAttribute('data-k'), c = Object.assign({}, self.state.closed); c[k] = true; self.setState({ closed: c }); },
      toastClass: s.toast ? 'on' : '', toastText: s.toast || ' '
    };
  }
}
Component.prototype.render = function () { const $v = this.renderVals(); return [$h("div", { "class": "stage " + $v.lightClass + " " + $v.result + " " + $v.dysClass + " " + $v.sameClass }, $h("video", { "class": "bgv", "data-side": "media/study-small.mp4", "data-same": "media/menu-small.mp4", "data-side-poster": "media/study.jpg", "data-same-poster": "media/menu.jpg", "autoplay": true, "muted": true, "loop": true, "playsinline": true, "preload": "auto", "aria-hidden": "true" }), $h("div", { "class": "paper " + $v.offClass, "style": $v.paperStyle }, $h("svg", { "onpointerdown": $v.down, "onpointermove": $v.move, "onpointerup": $v.up, "onpointercancel": $v.up, "role": "img", "aria-label": "Writing pad", "style": "position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; cursor: crosshair" }, $h("g", { "transform": $v.inkT }, $h("g", { "fill": "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, $h("g", { "class": "inkw" }), $h("g", { "class": "livew", "stroke": $v.penCol })))), $h("div", { "class": "offmsg", "role": "status", "style": $v.offMsg }, $v.offText)), $h("div", { "class": "glass pill", "style": "left: 16px" }, $h("button", { "onclick": $v.undo, "disabled": $v.undoOff, "aria-label": "Undo", "data-tip": "Undo", "class": "b t ic tip pop" }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M9 14L4 9l5-5" }), $h("path", { "d": "M4 9h10.5a5.5 5.5 0 0 1 0 11H11" }))), $h("div", { "class": "pop fold toR " + $v.toolsCls }, $h("button", { "onclick": $v.toolsToggle, "aria-expanded": $v.toolsOpen, "aria-controls": "padtools", "aria-label": "Pen tools (" + $v.toolName + ")", "class": "b t ic on" }, $h("span", { "style": "" + $v.icPen + "; " + $v.penTint }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20z" }), $h("path", { "d": "M14 7l3 3" }))), $h("span", { "style": $v.icEr }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M8 20h12" }), $h("path", { "d": "M4.6 14.6l8.9-8.9a2 2 0 0 1 2.8 0l2.9 2.9a2 2 0 0 1 0 2.8L11 19.6H8.4l-3.8-3.8a.9.9 0 0 1 0-1.2z" }), $h("path", { "d": "M9 10.2l5.6 5.6" })))), $h("div", { "id": "padtools", "role": "toolbar", "aria-label": "Pen tools", "class": "glass row" }, $h("button", { "onclick": $v.toolPen, "aria-pressed": $v.penOn, "aria-label": "Pen", "data-tip": "Pen", "class": $v.penClass, "style": $v.penTint }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20z" }), $h("path", { "d": "M14 7l3 3" }))), $h("button", { "onclick": $v.toolEraser, "aria-pressed": $v.eraserOn, "aria-label": "Eraser", "data-tip": "Eraser", "class": $v.eraserClass }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M8 20h12" }), $h("path", { "d": "M4.6 14.6l8.9-8.9a2 2 0 0 1 2.8 0l2.9 2.9a2 2 0 0 1 0 2.8L11 19.6H8.4l-3.8-3.8a.9.9 0 0 1 0-1.2z" }), $h("path", { "d": "M9 10.2l5.6 5.6" })))))), $h("div", { "role": "toolbar", "aria-label": "Answer", "class": "glass pill", "style": "right: 16px" }, $h("button", { "onclick": $v.hint, "disabled": $v.hintOff, "class": "b t" }, "Hint · " + $v.hintsLeft), $h("button", { "onclick": $v.check, "disabled": $v.off, "class": "b p", "style": "padding: 0 20px" }, $v.checkLabel), $h("div", { "class": "pop" }, $h("button", { "onclick": $v.moreToggle, "aria-expanded": $v.moreOpen, "aria-haspopup": "menu", "aria-label": "More", "class": "b t ic" }, "⋯"), $h("div", { "role": "menu", "aria-label": "More", "class": "glass dd " + $v.moreCls }, $h("div", { "class": "zrow" }, $h("span", { "class": "mut", "style": "font-size: 13.5px" }, "Zoom"), $h("span", { "style": "margin-left: auto; display: flex; align-items: center" }, $h("button", { "onclick": $v.zoomOut, "aria-label": "Zoom out", "class": "b t ic" }, "−"), $h("span", { "class": "mono mut zoom" }, $v.zoomLabel), $h("button", { "onclick": $v.zoomIn, "aria-label": "Zoom in", "class": "b t ic" }, "+"))), $h("button", { "role": "menuitem", "onclick": $v.resetView, "class": "b t" }, "Back to the start of the page"), $h("button", { "role": "menuitem", "onclick": $v.skip, "class": "b t" }, "Skip question"), $h("button", { "role": "menuitem", "onclick": $v.clear, "class": "b t" }, "Clear page"), $h("button", { "role": "menuitem", "onclick": $v.finger, "class": "b t" }, "Finger: " + $v.fingerLabel), $h("button", { "role": "menuitem", "onclick": $v.full, "aria-pressed": $v.fsPressed, "class": "b t" }, $v.fsLabel), $h("button", { "role": "menuitem", "onclick": $v.end, "class": "b t" }, "End session"), $h("button", { "role": "menuitem", "onclick": $v.connToggle, "class": "b t mut", "style": "border-top: 1px solid var(--line); border-radius: 0 0 10px 10px; " + $v.demoOnly }, "Prototype: " + $v.connLabel)))), $h("div", { "class": "cards" }, $h("button", { "onclick": $v.toggleAll, "aria-expanded": $v.allOpen, "class": "glass b t cmore", "style": $v.moreChipStyle }, $v.moreChip), ($v.cardsShown || []).map((c) => $h($F, null, $h("div", { "role": "status", "class": "glass cardx " + c.tone }, $h("p", null, $h("span", { "class": "mono mut" }, c.label), c.text), $h("button", { "onclick": $v.closeCard, "data-k": c.key, "aria-label": "Close", "class": "b t ic" }, "✕"))))), $h("div", { "role": "status", "class": "glass toast " + $v.toastClass }, $v.toastText))]; };
export default Component;
