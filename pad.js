// Built from design/PadFlower.dc.html by site/build.mjs. Edit that file, not this one.
import { h as $h, Fragment as $F, Component as DCLogic } from './preact.js';
export const fonts = "";
class Component extends DCLogic {
  constructor(p) { super(p); this.state = { dys: (function () { try { return localStorage.getItem('flowerDys') === '1'; } catch (e) { return false; } })(), connected: !window.DRILL_SITE, remote: null, flower: (function () { try { return localStorage.getItem('flowerView') === 'same' ? 'same' : 'side'; } catch (e) { return 'side'; } })(), light: (function () { try { var v = localStorage.getItem('flowerLight'); if (v === '1' || v === '0') return v === '1'; } catch (e) {} return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches); })(), tool: 'pen', finger: (function () { try { return localStorage.getItem('flowerFinger') === 'write' ? 'write' : 'scroll'; } catch (e) { return 'scroll'; } })(), strokes: [], hist: [], hints: 0, result: '', more: false, closed: {}, toast: '' }; this.cur = null; this.n = 0; this.vw = { z: 1, ox: 0, oy: 0 }; this.tch = {}; this.act = null; }
  componentDidMount() {
    var me = this; this.onFs = function () { me.isFs = !!document.fullscreenElement; me.forceUpdate(); }; document.addEventListener('fullscreenchange', this.onFs);
    var self = this;
    if (window.matchMedia) { this.mq = window.matchMedia('(prefers-color-scheme: light)'); this.onScheme = function (ev) { try { if (localStorage.getItem('flowerLight') !== null) return; } catch (e) {} self.setState({ light: ev.matches }); }; this.mq.addEventListener('change', this.onScheme); }
    this.onDocDown = function (ev) { self.byMouse = true; var s = self.state; if ((s.more || s.tools) && !(ev.target.closest && ev.target.closest('.pop'))) self.setState({ more: false, tools: false }); };
    this.onKey = function (ev) {
      if (ev.key === 'Tab') self.byMouse = false;
      if (self.inkKey(ev)) return;
      var k = ev.key.toLowerCase(), on = self.state.connected && !ev.ctrlKey && !ev.metaKey && !ev.altKey;
      if (on && k === 'enter' && (self.byMouse || !/^BUTTON$/.test(ev.target && ev.target.tagName))) { ev.preventDefault(); if (ev.repeat) return; if (self.SITE) self.send({ cmd: 'enter' }); else self.renderVals().check(); return; }
      if (on && !ev.repeat && k === 'h') { self.renderVals().hint(); return; }
      if (on && !ev.repeat && k === 'n') { self.renderVals().skip(); return; }
      if (ev.key === 'Escape' && (self.state.more || self.state.tools)) self.setState({ more: false, tools: false }); };
    document.addEventListener('pointerdown', this.onDocDown); document.addEventListener('keydown', this.onKey);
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
    try { if (window.BroadcastChannel) { this.bc = new BroadcastChannel(this.CHANNEL); this.bc.onmessage = function (ev) { self.onResult(ev.data); }; } } catch (e) {}
    if (this.SITE) {
      this.bind(); this.onHash = function () { self.bind(); }; window.addEventListener('hashchange', this.onHash);
    }
    this.onStorage = function (ev) { if (ev.key === 'flowerDys') { self.setState({ dys: ev.newValue === '1' }); return; } if (ev.key === 'flowerView') { self.setFlower(ev.newValue); return; } if (ev.key === 'flowerLight' && ev.newValue !== null) { self.setState({ light: ev.newValue === '1' }); return; } if (ev.key === 'flowerDrillResult' && ev.newValue && !self.SITE) { try { self.onResult(JSON.parse(ev.newValue)); } catch (e) {} } };
    window.addEventListener('storage', this.onStorage);
    var v = document.querySelector('video.bgv'); if (v) { v.muted = true; v.defaultMuted = true; v.playsInline = true; this.loadFlower(v, this.state.flower, 0); }
  }
  // ---- website: the main screen runs the question; the pad shares its ink and sends it button presses
  get SITE() { return !!window.DRILL_SITE; }
  get CHANNEL() { return 'flower-drill' + (this.SITE ? ':' + location.pathname.replace(/[^\/]*$/, '') : ''); }   // one channel per course
  // Belongs to the practice tab that opened it (#pad=<tab>). Opened on its own (#pad), or once that tab is gone, it joins the first one that answers.
  bind() { var m = /^#pad=(\w+)/.exec(location.hash); this.tab = m ? m[1] : ''; this.heard = false; this.send({ cmd: 'hello' }); }
  send(m) { m.from = 'pad'; if (this.tab) m.tab = this.tab; try { if (this.bc) this.bc.postMessage(m); } catch (e) {} }
  fromMain(d) {                                       // true: handled here
    var self = this, s = this.state;
    if (d.from === 'pad' || (this.tab && d.tab !== this.tab) || d.claim || d.taken) return true;
    if (!this.tab) { if (!d.alive && !d.pad) return true; this.tab = d.tab; }
    if ('live' in d) { this.liveIn(d.live); return true; }
    if (d.clip) { this.clipIn(d.clip); return true; }
    if (d.alive || d.pad) {
      clearTimeout(this.aliveT);
      this.aliveT = setTimeout(function () {              // quiet: a hidden tab's clock runs slowly, so ask before giving up on it
        self.send({ cmd: 'hello' });
        self.aliveT = setTimeout(function () { self.heard = false; self.tab = ''; self.setState({ connected: false }); self.send({ cmd: 'hello' }); }, 1500);
      }, 5000);
      if (!this.heard) { this.heard = true; if (!d.pad) this.send({ cmd: 'hello' }); }
    }
    if (d.pad) {
      var old = s.remote || {}, o = { remote: d.pad, connected: !!d.pad.on, hints: d.pad.hints.length, result: d.pad.result };
      if (old.q !== d.pad.q) { o.closed = {}; o.showAll = false; } else if (d.pad.result && !s.result) o.closed = Object.assign({}, s.closed, { result: false });
      if (d.pad.title) document.title = 'Writing pad · ' + d.pad.title;
      this.setState(o);
    }
    if (Array.isArray(d.ink)) { var ink = this.adopt(d.ink); this.inkSent = ink; this.setState({ strokes: ink, hist: [] }); }
    if (d.say) this.say(d.say);
    return !(typeof d.flower === 'string' || typeof d.light === 'boolean');
  }
  componentWillUnmount() { clearTimeout(this.aliveT); document.removeEventListener('fullscreenchange', this.onFs); clearTimeout(this.flT); try { if (this.bc) this.bc.close(); } catch (e) {} window.removeEventListener('storage', this.onStorage); window.removeEventListener('hashchange', this.onHash); this.menuShut(); if (this.inkRO) this.inkRO.disconnect(); clearTimeout(this.t2); if (this.mq) this.mq.removeEventListener('change', this.onScheme); document.removeEventListener('pointerdown', this.onDocDown); document.removeEventListener('keydown', this.onKey); }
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
  inkOn() { return !!this.state.connected; }
  inkQ() { return this.SITE ? (this.state.remote || {}).q : this.qn; }
  inkTell(m) { if (this.SITE && this.heard) this.send(m); }
  farUndo() { return this.SITE ? !!(this.state.remote || {}).undo : null; }
  // <ink> ---- the writing pad. This block is the same, word for word, in both pads (site/build.mjs checks that). ----------
  // Behaves like the course drill app's pad: a pen or mouse writes, one finger moves the page (or writes, if switched on), two
  // fingers zoom, the pen's side button draws a loop to select. A page draws around those four rules:
  //  - Ink is stored in page units, so zooming only changes how it's drawn. The view is this.vw = { z, ox, oy }.
  //  - A stroke is a list of points [x, y] or, from a stylus, [x, y, pressure]. Written after marking: 1 in its first point's 4th place.
  //  - Strokes are never changed in place: every edit makes a new list, so Undo is just the list from before.
  //  - Anything that follows a pointer goes straight onto the page, once per frame. Only finished edits go through setState.
  // Each pad supplies inkOn() (may it be used now), inkQ() (which question), inkTell(msg) (to the other pad) and farUndo().
  get BLUE() { return '#5eb0ff'; }
  ink() { return this.draft || this.state.strokes; }
  wide(p) { return p == null ? 2.4 : Math.round((0.9 + 2.6 * p) * 5) / 5; }   // stylus: 0.9 to 3.5 with pressure; mouse and finger: 2.4
  late(st) { return !!(st[0] && st[0][3]); }
  can(st) { return !this.state.result || this.late(st); }                      // once marked, the work you handed in never changes
  kept(name, st, make) { var m = this[name] || (this[name] = new WeakMap()), v = m.get(st); if (v === undefined) { v = make(); m.set(st, v); } return v; }
  strokeD(st) { return this.kept('dMap', st, function () { return st.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ') + (st.length === 1 ? ' l0.1 0' : ''); }); }
  pieces(st) {                                        // [[width, path], ...]
    var self = this; return this.kept('pMap', st, function () {
      var f = function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }, out = [];
      if (st[0][2] == null || st.length === 1) return [[self.wide(st[0][2]), self.strokeD(st)]];
      for (var i = 1; i < st.length; i++) {
        var w = self.wide((st[i - 1][2] + st[i][2]) / 2), l = out[out.length - 1];
        if (l && l[0] === w) l[1] += ' L' + f(st[i]); else out.push([w, 'M' + f(st[i - 1]) + ' L' + f(st[i])]);
      }
      return out;
    });
  }
  bb(st) { return this.kept('bMap', st, function () { var a = 1e9, b = 1e9, c = -1e9, d = -1e9; st.forEach(function (p) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }); return [a, b, c, d]; }); }
  bbAll(list) { var self = this, o = [1e9, 1e9, -1e9, -1e9]; list.forEach(function (st) { var b = self.bb(st); o = [Math.min(o[0], b[0]), Math.min(o[1], b[1]), Math.max(o[2], b[2]), Math.max(o[3], b[3])]; }); return list.length ? o : null; }
  remake(st, fn) {                                    // a changed copy; blue if the question is marked
    var on = !!this.state.result; return st.map(function (p, i) {
      var q = fn ? fn(p) : p, o = [Math.round(q[0] * 100) / 100, Math.round(q[1] * 100) / 100]; if (p[2] != null) o[2] = p[2];
      if (!i && on) { if (o[2] == null) o[2] = null; o[3] = 1; } return o;
    });
  }
  commit(list) { var was = this.ink(); if (list === was) return; this.draft = list; this.setState({ hist: this.state.hist.concat([was]).slice(-100), strokes: list }); this.inkDraw(); }
  // The main page keeps the one Undo history for both pads; the pop-out asks it (farUndo: may I? null = keep my own).
  sameOwn(a, b) {                                     // is the work handed in (not blue) the same in both lists?
    var self = this, own = function (l) { return l.filter(function (st) { return st[0] && !self.late(st); }); }; a = own(a); b = own(b);
    return a.length === b.length && a.every(function (st, i) { return st === b[i] || self.strokeD(st) === self.strokeD(b[i]); });
  }
  canUndo() { var far = this.farUndo(), h = this.state.hist; return far !== null ? far : !!h.length && (!this.state.result || this.sameOwn(h[h.length - 1], this.state.strokes)); }
  undoInk() {
    var h = this.state.hist; if (!this.canUndo() || this.act) return; this.sel = null;
    if (this.farUndo() !== null) { this.inkTell({ cmd: 'undo' }); return; }
    this.draft = null; this.setState({ strokes: h[h.length - 1], hist: h.slice(0, -1) });
  }
  clearInk() { var self = this, a = this.ink(), keep = this.state.result ? a.filter(function (st) { return !self.late(st); }) : []; this.sel = null; if (keep.length !== a.length) this.commit(keep); }

  // ---- drawing
  inkSync() { var self = this; if (this.inkRaf) return; this.inkRaf = requestAnimationFrame(function () { self.inkRaf = 0; self.inkDraw(); }); }
  inkPaint(g, list, thin) {                           // one path per colour and width; blue on top of white
    var self = this, m = {}, NS = 'http://www.w3.org/2000/svg';
    list.forEach(function (st) { self.pieces(st).forEach(function (q) { var k = (self.late(st) ? self.BLUE : '#fafafa') + ' ' + q[0]; (m[k] = m[k] || []).push(q[1]); }); });
    var keys = Object.keys(m).sort().reverse();
    while (g.childNodes.length > keys.length) g.removeChild(g.lastChild);
    keys.forEach(function (k, i) {
      var p = g.childNodes[i] || g.appendChild(document.createElementNS(NS, 'path')), v = k.split(' '), d = m[k].join(' ');
      if (p.inkK !== k + thin) { p.inkK = k + thin; p.inkW = +v[1]; p.setAttribute('stroke', v[0]); p.setAttribute('stroke-width', v[1] / (thin || 1)); }
      if (p.inkD !== d) { p.inkD = d; p.setAttribute('d', d); }
    });
    return keys.length;
  }
  inkDraw() {
    var svg = document.querySelector('.inksvg'), s = this.state; if (!svg) return;
    if (svg !== this.svg) this.inkBind(svg);
    if (this.draft && s.strokes === this.draft) this.draft = null;
    var q = this.inkQ();
    if (q !== this.qWas) { this.qWas = q; this.rWas = s.result; if (this.act) this.actDrop(); this.draft = null; this.sel = null; this.menuShut(); this.liveIn(null); this.viewSet(this.vw.z, 0, 0); }   // a new question starts at the top of the page
    if (s.result !== this.rWas) { this.rWas = s.result; this.sel = null; this.menuShut(); if (this.act && this.act.k !== 'pen' && this.act.k !== 'pan') this.actDrop(); }
    var list = this.ink(), lift = this.lift, g = svg.querySelector('.inkw');
    if (this.inkFor !== list || this.inkLift !== lift || g.childNodes.length !== this.inkN) {
      var up = lift && new Set(lift); this.inkN = this.inkPaint(g, up ? list.filter(function (st) { return !up.has(st); }) : list, 0);
      if (this.inkFor !== list) { this.ext = this.bbAll(list); this.liveWipe(); }
      this.inkFor = list; this.inkLift = lift;
      if (this.sel) { var all = new Set(list), left = this.sel.filter(function (st) { return all.has(st); }); if (left.length !== this.sel.length) this.sel = left.length ? left : null; }   // gone on the other screen, undone or erased
      this.viewPaint();
    } else this.ovDraw();
    svg.style.cursor = s.tool === 'eraser' ? 'url("data:image/svg+xml,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'26\' height=\'26\'><circle cx=\'13\' cy=\'13\' r=\'11.5\' fill=\'none\' stroke=\'%23888\' stroke-width=\'1.5\'/></svg>") 13 13, crosshair' : 'crosshair';
  }
  // the stroke being written: only its newest piece is touched, however long it gets
  liveStart(p) { if (this.state.result) p = [p[0], p[1], p[2] == null ? null : p[2], 1]; this.cur = [p]; this.liveReset(); }
  liveReset() { this.liveEl = this.svg.querySelector('.livew'); this.liveEl.textContent = ''; this.liveEl.setAttribute('stroke', this.late(this.cur) ? this.BLUE : '#fafafa'); this.livePath = null; this.liveN = 0; this.sentN = 0; this.liveDraw(); }
  liveWipe() { if (!this.cur && this.liveEl) this.liveEl.textContent = ''; }
  liveAdd(p) { var l = this.cur[this.cur.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) < 0.6 / this.vw.z) return; this.cur.push(p); this.liveDraw(); }
  liveDraw() {
    var self = this; if (this.liveRaf) return;
    this.liveRaf = requestAnimationFrame(function (t) {
      self.liveRaf = 0; var c = self.cur, g = self.liveEl; if (!c || !g) return;
      var add = function (w, d) { var el = g.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path')); el.setAttribute('stroke-width', w); self.livePath = { el: el, w: w, d: d }; };
      var f = function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); };
      if (!self.liveN) { add(self.wide(c[0][2]), 'M' + f(c[0]) + ' l0.1 0'); self.liveN = 1; }
      for (; self.liveN < c.length; self.liveN++) {
        var a = c[self.liveN - 1], b = c[self.liveN], w = self.wide(b[2] == null ? null : ((a[2] == null ? b[2] : a[2]) + b[2]) / 2);
        if (self.livePath.w === w) self.livePath.d += ' L' + f(b); else { self.livePath.el.setAttribute('d', self.livePath.d); add(w, 'M' + f(a) + ' L' + f(b)); }
      }
      self.livePath.el.setAttribute('d', self.livePath.d);
      if (!(t - self.sentT < 40)) { self.sentT = t; self.inkTell({ live: { n: self.sentN, p: c.slice(self.sentN) } }); self.sentN = c.length; }   // the other pad sees it being written
    });
  }
  liveIn(d) {                                         // a stroke being written on the other pad
    var g = this.svg && this.svg.querySelector('.livet'); if (!g) return; clearTimeout(this.farT);
    if (!d || !Array.isArray(d.p)) { this.far = null; g.textContent = ''; return; }
    if (!d.n) this.far = d.p; else if (this.far && this.far.length === d.n) this.far = this.far.concat(d.p); else return;
    if (this.far.length) this.inkPaint(g, [this.far], 0);
    var self = this; this.farT = setTimeout(function () { self.liveIn(null); }, 4000);
  }
  adopt(list) {                                       // ink from the other pad: keep our own copy of every stroke we already have, so a selection survives
    var m = {}, self = this, key = function (st) { return (self.late(st) ? 'b' : '') + self.strokeD(st); };
    this.ink().forEach(function (st) { m[key(st)] = st; });
    this.draft = null; this.liveIn(null); return list.filter(function (st) { return Array.isArray(st) && st.length; }).map(function (st) { return m[key(st)] || st; });
  }

  // ---- the view: the page starts at its top left and always has room below and to the right of what's written
  loc(e) { return [e.clientX - this.rect.left, e.clientY - this.rect.top]; }
  toPage(q) { var v = this.vw; return [(q[0] - v.ox) / v.z, (q[1] - v.oy) / v.z]; }
  toView(p) { var v = this.vw; return [p[0] * v.z + v.ox, p[1] * v.z + v.oy]; }
  viewSet(z, ox, oy) {
    var v = this.vw, h = this.host, W = (h && h.clientWidth) || 600, H = (h && h.clientHeight) || 300, e = this.ext || [0, 0, 0, 0], self = this;
    z = Math.max(0.15, Math.min(4, z)); v.z = z;
    v.ox = Math.min(0, Math.max(ox, 0.25 * W - Math.max(e[2] * z, W))); v.oy = Math.min(0, Math.max(oy, 0.25 * H - Math.max(e[3] * z, H)));
    if (!this.vwRaf) this.vwRaf = requestAnimationFrame(function () { self.vwRaf = 0; self.viewPaint(); });
  }
  zoomAt(q, z) { var p = this.toPage(q); z = Math.max(0.15, Math.min(4, z)); this.viewSet(z, q[0] - p[0] * z, q[1] - p[1] * z); }
  zoomStep(d) {
    var S = [0.15, 0.2, 0.25, 0.33, 0.5, 0.67, 0.8, 1, 1.25, 1.5, 2, 2.5, 3, 4], z = this.vw.z, n = d > 0 ? S.filter(function (x) { return x > z + 0.01; })[0] || 4 : S.filter(function (x) { return x < z - 0.01; }).pop() || 0.15;
    this.zoomAt([this.host.clientWidth / 2, this.host.clientHeight / 2], n);
  }
  viewPaint() {
    if (!this.svg) return; var v = this.vw, h = this.host, t = 56 * v.z; while (t < 28) t *= 2;   // far out, the sparkles thin out instead of turning to noise
    this.svg.querySelector('.inkt').setAttribute('transform', 'translate(' + v.ox.toFixed(1) + ' ' + v.oy.toFixed(1) + ') scale(' + v.z.toFixed(4) + ')');
    h.style.backgroundSize = t.toFixed(2) + 'px ' + t.toFixed(2) + 'px'; h.style.backgroundPosition = v.ox.toFixed(1) + 'px ' + v.oy.toFixed(1) + 'px';
    var l = document.querySelector('.zl'), W = h.clientWidth, H = h.clientHeight, e = this.ext || [0, 0, 0, 0], tw = Math.max(W - v.ox, e[2] * v.z), th = Math.max(H - v.oy, e[3] * v.z), sb = h.querySelectorAll('.inksb i');
    if (l) l.textContent = Math.round(v.z * 100) + '%';
    if (sb[1]) {                                      // where you are on the page
      sb[0].style.cssText = th > H + 2 ? 'right:3px;width:3px;height:' + Math.max(24, H * H / th) + 'px;top:' + (-v.oy / (th - H) * (H - Math.max(24, H * H / th))) + 'px' : 'display:none';
      sb[1].style.cssText = tw > W + 2 ? 'bottom:3px;height:3px;width:' + Math.max(24, W * W / tw) + 'px;left:' + (-v.ox / (tw - W) * (W - Math.max(24, W * W / tw))) + 'px' : 'display:none';
    }
    this.ovDraw();
  }
  panBy(dx, dy, chain) {                              // the pad first; what it can't take moves the card behind it
    var v = this.vw, x = v.ox, y = v.oy; this.viewSet(v.z, x + dx, y + dy);
    var rest = dy - (v.oy - y), c = chain && Math.abs(rest) > 0.5 && this.host.closest('.card'); if (c) c.scrollTop -= rest;
    return Math.abs(v.ox - x) > 0.01 || Math.abs(v.oy - y) > 0.01;
  }
  glide(vx, vy) {
    var self = this, last = performance.now(); this.glideStop(); if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var step = function (t) { var dt = Math.max(0, Math.min(40, t - last)); last = t; vx *= Math.pow(0.94, dt / 16); vy *= Math.pow(0.94, dt / 16); if (Math.abs(vx) + Math.abs(vy) < 0.03) return; self.panBy(vx * dt, vy * dt, true); self.glRaf = requestAnimationFrame(step); };
    this.glRaf = requestAnimationFrame(step);
  }
  glideStop() { cancelAnimationFrame(this.glRaf || 0); }

  // ---- pointers
  inkBind(svg) {
    var self = this, h = svg.parentNode, on = function (t, n, f) { t.addEventListener(n, f, { passive: false }); }, no = function (e) { if (e.cancelable) e.preventDefault(); };
    this.svg = svg; this.host = h; this.inkFor = null; this.inkN = -1; this.liveEl = null;
    on(svg, 'pointerdown', function (e) { self.inkDown(e); }); on(svg, 'pointermove', function (e) { self.inkMove(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { on(svg, n, function (e) { self.inkUp(e); }); });
    on(svg, 'touchstart', no); on(svg, 'touchmove', no);   // iPad: no Scribble, double-tap zoom or text loupe over the page
    on(svg, 'contextmenu', function (e) { e.preventDefault(); if (e.pointerType === 'touch' && self.tap && !self.tap.fired) self.tapHold(); });   // ours opens instead
    on(svg, 'dragstart', no);
    on(h, 'wheel', function (e) {
      if (!self.inkOn()) return; self.glideStop(); self.rect = h.getBoundingClientRect(); var u = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? h.clientHeight : 1;
      if (e.ctrlKey || e.metaKey) { e.preventDefault(); self.zoomAt(self.loc(e), self.vw.z * Math.exp(-Math.max(-60, Math.min(60, e.deltaY * u)) * 0.01)); return; }
      if (self.panBy(-(e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * u, -(e.shiftKey && !e.deltaX ? 0 : e.deltaY) * u)) e.preventDefault();
    });
    var g0 = 1; on(h, 'gesturestart', function (e) { e.preventDefault(); g0 = self.vw.z; });   // Safari trackpad pinch
    on(h, 'gesturechange', function (e) { e.preventDefault(); if (self.inkOn() && !Object.keys(self.tch).length) { self.rect = h.getBoundingClientRect(); self.zoomAt(self.loc(e), g0 * e.scale); } });
    if (this.inkRO) this.inkRO.disconnect();
    if (window.ResizeObserver) { this.inkRO = new ResizeObserver(function () { var v = self.vw; self.viewSet(v.z, v.ox, v.oy); }); this.inkRO.observe(h); }
  }
  points(e) { var l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; return l.length ? l : [e]; }
  press(e, p) { if (e.pointerType === 'pen') p[2] = Math.round((e.pressure > 0 ? e.pressure : 0.5) * 1000) / 1000; return p; }
  at(e) { return this.press(e, this.toPage(this.loc(e))); }
  inkDown(e) {
    if (!this.inkOn()) return;
    var now = performance.now(), T = this.tch, type = e.pointerType, id = e.pointerId, n;
    e.preventDefault(); this.glideStop(); this.menuShut();
    if (type === 'pen') {                             // the pen takes over from a resting hand, and undoes what the hand just did to the view
      this.penAt = now; this.penSeen = true;
      if (Object.keys(T).length) { if (this.gest && now - this.gest.t0 < 1200) this.viewSet(this.gest.v0[0], this.gest.v0[1], this.gest.v0[2]); this.tch = T = {}; this.gest = null; this.tapOff(); }
      if (this.act && this.inkType === 'touch') this.actDrop();
    }
    if (type === 'touch' && ((this.act && this.inkType === 'pen') || now - (this.penAt || -1e9) < 250)) return;   // a palm: the pen is writing, or hovering just above
    if (this.act && type !== 'touch') return;
    var box = document.activeElement; if (box && /^(INPUT|TEXTAREA)$/.test(box.tagName)) box.blur();   // so the pad's keys work right away
    try { this.svg.setPointerCapture(id); } catch (err) {}
    this.rect = this.svg.getBoundingClientRect(); var q = this.loc(e);
    if (type === 'touch') {
      T[id] = q; n = Object.keys(T).length;
      if (n > 1) { this.tapOff(); if (this.act) this.actDrop(); this.gestStart(); return; }
      this.tapOn(id, q);
      if (this.state.finger !== 'write' && !this.selHit(q)) { this.gestStart(); return; }   // but a finger can always drag what's selected
    }
    this.inkId = id; this.inkType = type;
    var p = this.press(e, this.toPage(q)), pen = type === 'pen', side = pen && ((e.buttons & 2) || e.button === 2), rub = pen && ((e.buttons & 36) || e.button === 5 || e.button === 1), tool = this.state.tool;   // 32 and 5: eraser end; 4 and 1: second side button
    if (type === 'mouse' && e.button === 1) { this.act = { k: 'pan', q: q }; return; }
    if (rub) { this.rubStart(p); return; }
    if (type === 'mouse' && e.button === 2) { this.act = { k: 'loop', q: q, pts: [p], right: true }; return; }   // drag: loop, like a side button. Click: menu
    var hit = this.selHit(q);
    if (hit) { this.dragStart(hit, p); return; }
    var had = !!this.sel; if (had) { this.sel = null; this.inkDraw(); }
    if (side || tool === 'lasso') { this.act = { k: 'loop', q: q, pts: [p] }; return; }
    if (tool === 'eraser') { this.rubStart(p); return; }
    this.act = { k: 'pen', q: q, tap: had, far: 0 };  // tap: a touch that only lets go of a selection leaves no dot
    this.liveStart(p); this.hold(q); if (!this.ink().length) this.forceUpdate();   // first stroke: hide the "write here" hint
  }
  inkMove(e) {
    var a = this.act, id = e.pointerId, self = this; if (e.pointerType === 'pen') this.penAt = performance.now();
    if (!this.rect) return; var q = this.loc(e);
    if (this.tch[id]) {
      this.tch[id] = q; if (this.tap && this.tap.id === id && Math.hypot(q[0] - this.tap.q[0], q[1] - this.tap.q[1]) > 12) this.tapOff();
      if (this.gest) { this.gestMove(); return; }
    }
    if (!a || id !== this.inkId) return;
    if (a.k === 'pan') { this.panBy(q[0] - a.q[0], q[1] - a.q[1]); a.q = q; }
    else if (a.k === 'pen') {
      a.far = Math.max(a.far, Math.hypot(q[0] - a.q[0], q[1] - a.q[1]));
      if (a.line) { var s = this.lineTo(a.line, this.toPage(q), this.cur[0][2]); if (s) { this.cur = s; this.liveReset(); } }   // still held after snapping: the end follows the pen
      else if (!a.snap) { this.points(e).forEach(function (v) { self.liveAdd(self.at(v)); }); this.hold(q); }
    }
    else if (a.k === 'rub') this.points(e).forEach(function (v) { self.rubAt(self.at(v)); });
    else if (a.k === 'loop') { if (Math.hypot(q[0] - a.q[0], q[1] - a.q[1]) > 4) a.moved = true; this.points(e).forEach(function (v) { a.pts.push(self.toPage(self.loc(v))); }); this.ovSoon(); }
    else { a.p = this.toPage(q); if (Math.hypot(a.p[0] - a.p0[0], a.p[1] - a.p0[1]) * this.vw.z > 2) a.moved = true; this.ovSoon(); }
  }
  inkUp(e) {
    var id = e.pointerId, a = this.act, t = this.tap, g = this.gest, up = e.type === 'pointerup';
    if (this.tch[id]) {
      var q = this.tch[id]; delete this.tch[id];
      if (t && t.id === id) { this.tapOff(); if (up && !t.fired && g && performance.now() - t.t < 350) { this.gest = null; this.tapAt(q); return; } }
      if (g) { if (Object.keys(this.tch).length) this.gestStart(); else { this.gest = null; if (up && g.one && performance.now() - g.t < 80) this.glide(g.vx, g.vy); } }
    }
    if (id !== this.inkId || !a) return; this.act = null; this.inkId = null; clearTimeout(this.hT);
    if (a.k === 'pen') {
      var c = this.cur; this.cur = null; if (!c) return;
      if (a.tap && a.far < 4) { this.liveWipe(); this.inkTell({ live: null }); return; }
      if (this.state.result && !this.late(c)) c = this.remake(c); this.commit(this.ink().concat([c]));
    }
    else if (a.k === 'rub') { var d = this.draft; this.draft = null; if (d && d !== a.from) this.commit(d); }
    else if (a.k === 'loop') {
      this.ovDraw(); if (!up) return;
      if (a.moved) this.loopEnd(a.pts); else if (a.right) this.menuOpen(a.q); else this.tapAt(a.q);
    }
    else if (a.k === 'move' || a.k === 'size') this.dragEnd(a, up);
  }
  actDrop() { var a = this.act; this.act = null; this.inkId = null; this.cur = null; clearTimeout(this.hT); this.lift = null; if (a && a.k === 'rub') this.draft = null; this.liveWipe(); this.inkTell({ live: null }); this.inkFor = null; this.inkSync(); }

  // ---- fingers: one moves the page, two zoom about the point between them
  gestStart() {
    var self = this, k = Object.keys(this.tch), a = this.tch[k[0]], b = this.tch[k[1]], v = this.vw, now = performance.now(), old = this.gest;
    this.gest = { t0: old ? old.t0 : now, v0: old ? old.v0 : [v.z, v.ox, v.oy], t: now, vx: 0, vy: 0 };
    if (b) { var m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; this.gest.d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; this.gest.z = v.z; this.gest.p = this.toPage(m); }
    else { this.gest.one = true; this.gest.q = a; this.gest.q0 = a; }
  }
  gestMove() {
    var g = this.gest, k = Object.keys(this.tch), a = this.tch[k[0]], b = this.tch[k[1]], now = performance.now();
    if (g.one) {
      var dx = a[0] - g.q[0], dy = a[1] - g.q[1], dt = Math.max(1, now - g.t); this.panBy(dx, dy, true);
      g.vx = 0.7 * g.vx + 0.3 * dx / dt; g.vy = 0.7 * g.vy + 0.3 * dy / dt; g.q = a; g.t = now;
      if (!this.penSeen && !this.toldF && !this.ink().length && Math.hypot(a[0] - g.q0[0], a[1] - g.q0[1]) > 30) { this.toldF = true; this.say('One finger moves the page. To write with it, turn on Write with finger in the pen tools.'); }
      return;
    }
    if (!b) return;
    var z = Math.max(0.15, Math.min(4, g.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / g.d)); this.viewSet(z, (a[0] + b[0]) / 2 - g.p[0] * z, (a[1] + b[1]) / 2 - g.p[1] * z);
  }
  tapOn(id, q) { var self = this; this.tapOff(); this.tap = { id: id, q: q, t: performance.now() }; this.tapT = setTimeout(function () { self.tapHold(); }, 480); }
  tapOff() { clearTimeout(this.tapT); this.tap = null; }
  tapHold() { var t = this.tap; if (!t) return; clearTimeout(this.tapT); t.fired = true; if (this.act) this.actDrop(); this.gest = null; this.tch = {}; this.tap = null; this.menuOpen(t.q); }   // press and hold
  strokeAt(q) { var self = this, p = this.toPage(q), best = null, r = 14 / this.vw.z; this.ink().forEach(function (st) { var b = self.bb(st); if (p[0] > b[0] - r && p[0] < b[2] + r && p[1] > b[1] - r && p[1] < b[3] + r && self.near(p, p, st, r)) best = st; }); return best; }
  wordOf(st) {                                        // the stroke and its neighbours on the same line: roughly a word or an expression
    var self = this, all = this.ink(), hs = all.map(function (t) { var b = self.bb(t); return Math.max(b[3] - b[1], 6); }).sort(function (a, b) { return a - b; }), gap = Math.min(40, Math.max(10, hs[hs.length >> 1])), out = [st], has = new Set(out), box = this.bb(st).slice(), grew = true;
    while (grew) { grew = false; all.forEach(function (t) { if (has.has(t)) return; var b = self.bb(t); if (b[0] - gap <= box[2] && box[0] - gap <= b[2] && b[1] - gap * 0.4 <= box[3] && box[1] - gap * 0.4 <= b[3]) { out.push(t); has.add(t); box = [Math.min(box[0], b[0]), Math.min(box[1], b[1]), Math.max(box[2], b[2]), Math.max(box[3], b[3])]; grew = true; } }); }
    return out;
  }
  tapAt(q) { if (this.sel && this.selHit(q)) return; var st = this.strokeAt(q); this.sel = st ? this.wordOf(st) : null; this.ovDraw(); }

  // ---- the eraser rubs out along its whole path, against the whole line, so quick strokes can't slip between two samples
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
  rubStart(p) { this.sel = null; this.erAt = null; this.act = { k: 'rub', from: this.ink() }; this.rubAt(p); }
  rubAt(p) {                                          // one Undo step for the whole rub
    var self = this, from = this.erAt || p, r = 12 / this.vw.z; this.erAt = p;
    var x0 = Math.min(from[0], p[0]) - r, x1 = Math.max(from[0], p[0]) + r, y0 = Math.min(from[1], p[1]) - r, y1 = Math.max(from[1], p[1]) + r, was = this.ink();
    var keep = was.filter(function (st) { var b = self.bb(st); return b[2] < x0 || b[0] > x1 || b[3] < y0 || b[1] > y1 || !self.can(st) || !self.near(from, p, st, r); });
    if (keep.length !== was.length) { this.draft = keep; this.inkSync(); }
  }

  // ---- hold still at the end of a stroke: it becomes a clean line, circle, rectangle or triangle
  hold(q) { var self = this, a = this.act; if (a.hq && Math.hypot(q[0] - a.hq[0], q[1] - a.hq[1]) < 4) return; a.hq = q; clearTimeout(this.hT); this.hT = setTimeout(function () { self.neat(); }, 550); }
  neat() {
    var a = this.act, c = this.cur; if (!a || a.k !== 'pen' || !c || a.snap) return;
    var s = this.shape(c); if (!s) return; a.snap = s.k; if (s.k === 'line') a.line = c[0]; this.cur = s.pts; this.liveReset();
  }
  dots(P, pr, closed) {                               // corners -> an evenly dotted stroke, so selecting and erasing treat it like any other
    var out = [], step = 8, on = !!this.state.result; if (closed) P = P.concat([P[0]]);
    P.forEach(function (p, i) { if (!i) { out.push([p[0], p[1]]); return; } var o = P[i - 1], n = Math.max(1, Math.round(Math.hypot(p[0] - o[0], p[1] - o[1]) / step)); for (var j = 1; j <= n; j++) out.push([o[0] + (p[0] - o[0]) * j / n, o[1] + (p[1] - o[1]) * j / n]); });
    out = out.map(function (p) { p = [Math.round(p[0] * 100) / 100, Math.round(p[1] * 100) / 100]; if (pr != null) p[2] = pr; return p; });
    if (on) { if (out[0][2] == null) out[0][2] = null; out[0][3] = 1; } return out;
  }
  lineTo(A, B, pr) { var x = B[0] - A[0], y = B[1] - A[1], l = Math.hypot(x, y); if (l * this.vw.z < 8) return null; if (Math.abs(y) < l * 0.06) y = 0; else if (Math.abs(x) < l * 0.06) x = 0; return this.dots([[A[0], A[1]], [A[0] + x, A[1] + y]], pr); }
  shape(c) {
    var n = c.length, i, j, k, A = c[0], B = c[n - 1], b = this.bb(c.slice()), w = b[2] - b[0], h = b[3] - b[1], D = Math.hypot(w, h), ch = Math.hypot(B[0] - A[0], B[1] - A[1]); if (D * this.vw.z < 36 || n < 4) return null;
    var pr = null; if (A[2] != null) { pr = 0; c.forEach(function (p) { pr += p[2]; }); pr = Math.round(pr / n * 1000) / 1000; }
    var seg = function (q, u, v) { var x = v[0] - u[0], y = v[1] - u[1], l = x * x + y * y, t = l ? Math.max(0, Math.min(1, ((q[0] - u[0]) * x + (q[1] - u[1]) * y) / l)) : 0; return Math.hypot(q[0] - u[0] - t * x, q[1] - u[1] - t * y); };
    var dev = 0; c.forEach(function (p) { dev = Math.max(dev, seg(p, A, B)); });
    if (ch > 0.8 * D && dev < 0.08 * ch) return { k: 'line', pts: this.lineTo(A, B, pr) };
    if (ch > 0.3 * D || Math.min(w, h) < 0.12 * D) return null;                      // not closed: leave it as written
    var L = [0]; for (i = 1; i < n; i++) L[i] = L[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
    var S = [], N = 48; for (i = 0, j = 1; i < N; i++) { var t = L[n - 1] * i / N; while (j < n - 1 && L[j] < t) j++; var f = (t - L[j - 1]) / ((L[j] - L[j - 1]) || 1); S.push([c[j - 1][0] + (c[j][0] - c[j - 1][0]) * f, c[j - 1][1] + (c[j][1] - c[j - 1][1]) * f]); }
    var err = function (fn) { var e = 0; S.forEach(function (p) { e += fn(p); }); return e / N / D; }, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
    var poly = function (P) { return err(function (p) { var m = 1e9; P.forEach(function (u, q) { m = Math.min(m, seg(p, u, P[(q + 1) % P.length])); }); return m; }); };
    var eO = err(function (p) { var r = Math.hypot((p[0] - cx) / w * 2, (p[1] - cy) / h * 2) || 0.01; return Math.abs(1 - 1 / r) * Math.hypot(p[0] - cx, p[1] - cy); });
    if (Math.abs(w - h) < 0.12 * Math.max(w, h)) w = h = (w + h) / 2;                 // nearly even: a true square or circle
    var R = [[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]], eR = poly(R), tri = null, big = 0;
    for (i = 0; i < N; i++) for (j = i + 1; j < N; j++) for (k = j + 1; k < N; k++) { var ar = Math.abs((S[j][0] - S[i][0]) * (S[k][1] - S[i][1]) - (S[k][0] - S[i][0]) * (S[j][1] - S[i][1])); if (ar > big) { big = ar; tri = [S[i], S[j], S[k]]; } }
    var eT = tri ? poly(tri) : 1, best = Math.min(eO, eR, eT); if (best > 0.05) return null;
    if (best === eT) { for (i = 0; i < 3; i++) { var u = tri[i], v = tri[(i + 1) % 3]; if (Math.abs(u[1] - v[1]) < 0.07 * Math.hypot(u[0] - v[0], u[1] - v[1])) u[1] = v[1] = (u[1] + v[1]) / 2; } return { k: 'triangle', pts: this.dots(tri, pr, true) }; }
    if (best === eR) return { k: 'rectangle', pts: this.dots(R, pr, true) };
    var O = []; for (i = 0; i < 72; i++) O.push([cx + w / 2 * Math.cos(i * Math.PI / 36), cy + h / 2 * Math.sin(i * Math.PI / 36)]);
    return { k: 'circle', pts: this.dots(O, pr, true) };
  }

  // ---- selecting: move, resize, copy, paste. After marking, white work can only be copied; edits touch the blue ink
  loopEnd(P) {
    var self = this, inside = function (p) { var o = false; for (var i = 0, j = P.length - 1; i < P.length; j = i++) if (((P[i][1] > p[1]) !== (P[j][1] > p[1])) && p[0] < (P[j][0] - P[i][0]) * (p[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) o = !o; return o; };
    var s = this.ink().filter(function (st) { var n = 0; st.forEach(function (p) { if (inside(p)) n++; }); return n >= Math.max(1, st.length / 2); }); this.sel = s.length ? s : null; this.ovDraw();
  }
  selCan() { var self = this; return (this.sel || []).filter(function (st) { return self.can(st); }); }
  selBox() {
    if (this.boxFor !== this.sel || this.boxR !== this.state.result) { var c = this.selCan(); this.boxFor = this.sel; this.boxR = this.state.result; this.boxB = this.bbAll(c.length ? c : this.sel || []); }
    var b = this.boxB, m; if (!b) return null; m = this.toView([b[0], b[1]]).concat(this.toView([b[2], b[3]])); return [m[0] - 8, m[1] - 8, m[2] + 8, m[3] + 8];
  }
  selHit(q) {                                         // 0-3: a corner; 'in'; or null
    if (!this.sel || !this.selCan().length) return null; var b = this.selBox(), C = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]];
    for (var i = 0; i < 4; i++) if (Math.hypot(q[0] - C[i][0], q[1] - C[i][1]) <= 16) return String(i);
    return q[0] > b[0] - 4 && q[0] < b[2] + 4 && q[1] > b[1] - 4 && q[1] < b[3] + 4 ? 'in' : null;
  }
  dragStart(hit, p) {
    var c = this.selCan(), b = this.bbAll(c), a = { k: hit === 'in' ? 'move' : 'size', p0: p, p: p, list: c };
    if (hit !== 'in') { var C = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]]; a.an = C[(+hit + 2) % 4]; }
    this.act = a; this.sel = c; this.lift = c; this.inkDraw();
  }
  dragBy(a) {                                         // [scale, shift x, shift y] on the page
    if (a.k === 'move') return [1, a.p[0] - a.p0[0], a.p[1] - a.p0[1]];
    var x = a.p0[0] - a.an[0], y = a.p0[1] - a.an[1], f = Math.max(0.1, Math.min(10, ((a.p[0] - a.an[0]) * x + (a.p[1] - a.an[1]) * y) / (x * x + y * y || 1)));
    return [f, a.an[0] * (1 - f), a.an[1] * (1 - f)];
  }
  dragEnd(a, up) {
    var self = this, t = this.dragBy(a), list = this.ink(), made = [], moved = new Set(a.list);
    this.lift = null; if (!up || !a.moved) { this.inkDraw(); return; }
    if (a.k === 'move' || t[0] !== 1) {
      var b = this.bbAll(a.list); t[1] = Math.max(t[1], -b[0] * t[0]); t[2] = Math.max(t[2], -b[1] * t[0]);   // never off the top or left of the page
      list = list.map(function (st) { if (!moved.has(st)) return st; var n = self.remake(st, function (p) { return [p[0] * t[0] + t[1], p[1] * t[0] + t[2]]; }); made.push(n); return n; });
      this.sel = made; this.commit(list);
    } else this.inkDraw();
  }
  selDo(k, at) {
    var self = this, s = this.sel || [], c = this.selCan(); this.menuShut();
    if (k === 'all') { this.sel = this.ink().slice(); if (this.state.result && this.selCan().length) this.sel = this.selCan(); this.ovDraw(); return; }
    if ((k === 'copy' || k === 'cut') && s.length) { this.clip = { s: s, n: 0, q: this.inkQ() }; this.inkTell({ clip: s }); if (k === 'copy') this.ovDraw(); }
    if ((k === 'del' || k === 'cut') && c.length) { this.sel = null; var gone = new Set(c); this.commit(this.ink().filter(function (st) { return !gone.has(st); })); }
    if (k === 'dup' && s.length) this.paste(s, 24, 24);
    if (k === 'paste' && this.clip) {
      var o = this.clip, b = this.bbAll(o.s), v = this.toPage([0, 0]), w = this.toPage([this.host.clientWidth, this.host.clientHeight]), d;
      if (o.q !== this.inkQ()) { o.q = this.inkQ(); o.n = -1; }                        // a new question: first in the same place as before
      d = 24 * ++o.n; if (at) this.paste(o.s, at[0] - b[0], at[1] - b[1]);
      else if (b[0] + d > w[0] - 20 || b[2] + d < v[0] + 20 || b[1] + d > w[1] - 20 || b[3] + d < v[1] + 20) this.paste(o.s, (v[0] + w[0] - b[0] - b[2]) / 2, (v[1] + w[1] - b[1] - b[3]) / 2);   // it would land out of sight
      else this.paste(o.s, d, d);
    }
  }
  paste(list, dx, dy) { var self = this, b = this.bbAll(list), made; dx = Math.max(dx, -b[0]); dy = Math.max(dy, -b[1]); made = list.map(function (st) { return self.remake(st, function (p) { return [p[0] + dx, p[1] + dy]; }); }); this.sel = made; this.commit(this.ink().concat(made)); }
  clipIn(s) { if (Array.isArray(s)) { s = s.filter(function (st) { return Array.isArray(st) && st.length; }).slice(0, 2000); if (s.length) this.clip = { s: s, n: 0, q: this.inkQ() }; this.ovDraw(); } }
  inkKey(ev) {                                        // true: that key was for the pad
    if (!this.inkOn() || ev.altKey) return false;
    var m = ev.ctrlKey || ev.metaKey, k = ev.key.toLowerCase(), s = this.sel, d = m && !ev.shiftKey ? { c: s && 'copy', x: s && 'cut', d: s && 'dup', v: this.clip && 'paste', a: this.ink().length && 'all', z: 'undo' }[k] : !m && s && (k === 'delete' || k === 'backspace') ? 'del' : !m && k === 'escape' && (s || this.menuEl) ? 'esc' : '';
    if (!d) return false; ev.preventDefault();
    if (d === 'undo') this.undoInk(); else if (d === 'esc') { this.sel = null; this.menuShut(); this.ovDraw(); } else this.selDo(d);
    return true;
  }
  // the dashed box, the loop being drawn, and the bar of actions: placed in screen units, so they stay the same size at any zoom
  ovSoon() { var self = this; if (this.ovRaf) return; this.ovRaf = requestAnimationFrame(function () { self.ovRaf = 0; self.ovDraw(); }); }
  ovDraw() {
    if (!this.svg) return; var self = this, a = this.act, g = this.svg.querySelector('.ov'), h = this.svg.querySelector('.selw'), up = this.svg.querySelector('.liftw'), s = this.sel, out = '', b;
    if (a && a.k === 'loop' && a.moved) out = '<path d="' + a.pts.map(function (p, i) { p = self.toView(p); return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('') + '" stroke-dasharray="5 4"/>';
    var drag = a && this.lift, t = drag ? this.dragBy(a) : [1, 0, 0], T = 'translate(' + t[1].toFixed(2) + ' ' + t[2].toFixed(2) + ') scale(' + t[0].toFixed(4) + ')';
    if (drag) {                                       // painted once when it's picked up; after that it only moves
      if (this.liftFor !== this.lift) { this.liftFor = this.lift; this.liftZ = 1; this.inkPaint(up, this.lift, 1); }
      if (this.liftZ !== t[0]) { this.liftZ = t[0]; Array.prototype.forEach.call(up.childNodes, function (p) { p.setAttribute('stroke-width', p.inkW / t[0]); }); }
      up.setAttribute('transform', T);
    } else if (this.liftFor) { this.liftFor = null; up.textContent = ''; }
    if (s) {                                          // a soft glow behind what's selected; the ink keeps its colour
      if (this.selFor !== s) { this.selFor = s; h.innerHTML = '<path d="' + s.map(function (st) { return self.strokeD(st); }).join(' ') + '"/>'; }
      h.setAttribute('stroke-width', 2.4 + 7 / this.vw.z / t[0]); h.setAttribute('transform', T); h.style.display = drag && s.length > 200 ? 'none' : ''; b = this.selBox();
      if (drag) { var v = this.vw, m = function (x, o, d) { return (((x - o) / v.z) * t[0] + d) * v.z + o; }; b = [m(b[0] + 8, v.ox, t[1]) - 8, m(b[1] + 8, v.oy, t[2]) - 8, m(b[2] - 8, v.ox, t[1]) + 8, m(b[3] - 8, v.oy, t[2]) + 8]; }
      out += '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + (b[2] - b[0]) + '" height="' + (b[3] - b[1]) + '" rx="6" stroke-dasharray="6 4"/>';
      if (this.selCan().length) [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].forEach(function (c) { out += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="5.5" fill="#000"/>'; });
    } else if (this.selFor) { this.selFor = null; h.textContent = ''; }
    if (this.ovWas !== out || !g.firstChild) { this.ovWas = out; g.innerHTML = out; }
    this.barDraw(s && !a && !this.menuEl ? b : null);
  }
  barBox(items, cls, role, name) {
    var self = this, el = document.createElement('div'), ui = this.host.querySelector('.inkui'); el.className = 'glass inkbar ' + cls; el.setAttribute('role', role); el.setAttribute('aria-label', name);
    items.forEach(function (i) { var b = document.createElement('button'); b.type = 'button'; b.className = 'b t' + (i[0] === 'del' ? ' del' : ''); b.textContent = i[1]; b.setAttribute('data-a', i[0]); if (role === 'menu') b.setAttribute('role', 'menuitem'); if (i[2]) b.title = i[2]; el.appendChild(b); });
    el.addEventListener('mousedown', function (e) { e.preventDefault(); });
    el.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (b) self.selDo(b.getAttribute('data-a'), role === 'menu' && b.getAttribute('data-a') === 'paste' ? self.menuP : null); });
    ui.appendChild(el); return el;
  }
  barDraw(b) {
    var on = !!b, edit = on && this.selCan().length, k = on ? (edit ? 'e' : 'c') + (this.clip ? 'p' : '') : '', M = /Mac|iP(hone|ad)/.test(navigator.platform) ? '⌘' : 'Ctrl+';
    if (k !== (this.barK || '') || (this.barEl && !this.barEl.isConnected)) {
      if (this.barEl) this.barEl.remove(); this.barEl = null; this.barK = k;
      if (on) this.barEl = this.barBox([edit && ['del', 'Delete', 'Del'], edit && ['dup', 'Duplicate', M + 'D'], edit && ['cut', 'Cut', M + 'X'], ['copy', 'Copy', M + 'C'], this.clip && ['paste', 'Paste', M + 'V']].filter(Boolean), '', 'toolbar', 'Selection');
    }
    if (!on) return; var el = this.barEl, W = this.host.clientWidth, H = this.host.clientHeight, w = el.offsetWidth, h = el.offsetHeight, y = b[1] - 12 - h;
    var x = Math.max(4, Math.min((b[0] + b[2] - w) / 2, W - w - 4)), over = this.host.closest('.card') ? 60 : 0;
    if (y < 4 && b[3] + 12 + h <= H - 4) y = b[3] + 12;                             // above, or else below
    else if (y < 4) {                                                              // a short pad: beside it, so it never hides what's selected
      var mid = Math.max(4, Math.min((b[1] + b[3] - h) / 2, H - h - 4));
      if (b[2] + 12 + w <= W - 4) { x = b[2] + 12; y = mid; } else if (b[0] - 12 - w >= 4) { x = b[0] - 12 - w; y = mid; }
      else y = b[3] + 12 + h <= H + over ? b[3] + 12 : H - h - 4;
    }
    el.style.left = Math.round(x) + 'px'; el.style.top = Math.round(Math.max(4, y)) + 'px';
  }
  menuOpen(q) {                                       // press and hold, or right-click
    this.menuShut(); var self = this, st = this.sel ? null : this.strokeAt(q); if (st) this.sel = this.wordOf(st);
    var s = this.sel, e = s && this.selCan().length, items = [this.clip && ['paste', 'Paste here'], this.ink().length && ['all', 'Select all'], s && ['copy', 'Copy'], e && ['cut', 'Cut'], e && ['dup', 'Duplicate'], e && ['del', 'Delete']].filter(Boolean);
    if (!items.length) return; this.menuP = this.toPage(q); var el = this.menuEl = this.barBox(items, 'col', 'menu', 'Writing'), W = this.host.clientWidth, H = this.host.clientHeight, w = el.offsetWidth, h = el.offsetHeight;
    if (h > H - 8) { el.className = 'glass inkbar'; w = el.offsetWidth; h = el.offsetHeight; }   // a short pad: side by side instead
    el.style.left = Math.round(Math.max(4, Math.min(q[0] + 8, W - w - 4))) + 'px'; el.style.top = Math.round(Math.max(4, Math.min(q[1] + 8, H - h - 4))) + 'px';
    this.menuOff = function (ev) { if (self.menuEl && !self.menuEl.contains(ev.target)) { self.menuShut(); self.ovDraw(); } }; document.addEventListener('pointerdown', this.menuOff, true); this.ovDraw();
  }
  menuShut() { if (!this.menuEl) return; this.menuEl.remove(); this.menuEl = null; document.removeEventListener('pointerdown', this.menuOff, true); }
  inkVals() {                                         // what the toolbar shows. On a narrow pad the open tools cover the page, so picking one closes them
    var self = this, s = this.state, t = s.tool, cls = function (k) { return 'b t ic tip' + (t === k ? ' on' : ''); }, shut = function (o) { if (self.host && self.host.clientWidth < 600) o.tools = o.inkTools = false; self.setState(o); }, set = function (k) { return function () { shut({ tool: k }); }; }, show = function (k) { return t === k ? 'display: flex' : 'display: none'; }, fw = s.finger === 'write';
    return {
      inkNow: this.inkSync(), penTint: s.result ? 'color: ' + this.BLUE : '', toolName: { pen: 'Pen', eraser: 'Eraser', lasso: 'Select' }[t], icPen: show('pen'), icEr: show('eraser'), icLa: show('lasso'),
      penOn: String(t === 'pen'), eraserOn: String(t === 'eraser'), lassoOn: String(t === 'lasso'), penClass: cls('pen'), eraserClass: cls('eraser'), lassoClass: cls('lasso'), toolPen: set('pen'), toolEraser: set('eraser'), toolLasso: set('lasso'),
      zoomIn: function () { self.zoomStep(1); }, zoomOut: function () { self.zoomStep(-1); }, zoomHome: function () { self.viewSet(1, 0, 0); },
      fingerStyle: navigator.maxTouchPoints > 0 ? '' : 'display: none', fingerOn: String(fw), fingerClass: 'b t ic tip' + (fw ? ' on' : ''),
      fingerTog: function () { var f = self.state.finger === 'write' ? 'scroll' : 'write'; try { localStorage.setItem('flowerFinger', f); } catch (e) {} shut({ finger: f }); },
      undoOff: !this.inkOn() || !this.canUndo(), clearOff: !this.inkOn() || !s.strokes.some(function (st) { return self.can(st); }), undo: function () { self.undoInk(); }, clear: function () { self.setState({ more: false }); self.clearInk(); }
    };
  }
  // </ink> --------------------------------------------------------------------------------------------------------------
  fresh() { this.qn = (this.qn || 0) + 1; return { strokes: [], hist: [], hints: 0, result: '', closed: {}, more: false }; }
  renderVals() {
    var self = this, s = this.state, cards = [];
    var site = this.SITE, R = s.remote || { hints: [], left: 0, fb: '' };
    if (site && s.strokes !== this.inkSent) { this.inkSent = s.strokes; if (this.heard) this.send({ ink: s.strokes }); }
    (site ? R.hints : ['[Hint 1 — a nudge]', '[Hint 2 — a bigger step, not the answer]'].slice(0, s.hints)).forEach(function (h, i) { if (!s.closed['h' + i]) cards.push({ label: 'HINT ' + (i + 1), text: h, tone: 'hint', key: 'h' + i }); });
    if (s.result && !s.closed.result) cards.push({ label: 'CHECKED ON THE MAIN SCREEN', text: site ? R.fb : { good: 'Right · 1 / 1', part: 'Part marks · ½', bad: 'Not right · 0 / 1' }[s.result], tone: s.result, key: 'result' });
    return Object.assign({
      demoOnly: site ? 'display: none' : '', offText: site ? 'Start practice on the main screen to write here' : 'Pad not connected',
      sameClass: this.state.flower === 'same' ? 'same' : '', lightClass: s.light ? 'light' : '', result: s.result, dysClass: s.dys ? 'dys' : '',
      toolsToggle: function () { self.setState({ tools: !self.state.tools }); }, toolsOpen: s.tools ? 'true' : 'false', toolsCls: s.tools ? 'open' : '',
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
      skip: function () {                             // repeating a type: the menu asks first
        if (site && R.rep && !self.state.more) { self.setState({ more: true, tools: false }); return; }
        if (site) { self.setState({ more: false }); self.send({ cmd: 'next' }); return; } self.setState(self.fresh()); },
      again: function () { self.setState({ more: false }); self.send({ cmd: 'next' }); }, moveOn: function () { self.setState({ more: false }); self.send({ cmd: 'moveon' }); },
      skipStyle: site && R.rep ? 'display: none' : '', askStyle: site && R.rep ? '' : 'display: none',
      moreToggle: function () { self.setState({ more: !self.state.more }); }, moreOpen: s.more ? 'true' : 'false', moreCls: s.more ? 'open' : '',
      off: !s.connected, hintOff: (site ? !R.left : s.hints >= 2) || !s.connected,
      offClass: s.connected ? '' : 'off', offMsg: s.connected ? 'display: none' : '',
      connLabel: s.connected ? 'disconnect the pad' : 'reconnect the pad',
      connToggle: function () { self.setState({ connected: !self.state.connected, more: false }); },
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
    }, this.inkVals());
  }
}
Component.prototype.render = function () { const $v = this.renderVals(); return [$h("div", { "class": "stage " + $v.lightClass + " " + $v.result + " " + $v.dysClass + " " + $v.sameClass }, $h("video", { "class": "bgv", "data-side": "media/study-small.mp4", "data-same": "media/menu-small.mp4", "data-side-poster": "media/study.jpg", "data-same-poster": "media/menu.jpg", "autoplay": true, "muted": true, "loop": true, "playsinline": true, "preload": "auto", "aria-hidden": "true" }), $h("div", { "class": "paper " + $v.offClass }, $h("svg", { "class": "inksvg", "role": "img", "aria-label": "Writing pad" }, $h("g", { "class": "inkt", "fill": "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, $h("g", { "class": "selw" }), $h("g", { "class": "inkw" }), $h("g", { "class": "livet" }), $h("g", { "class": "liftw" }), $h("g", { "class": "livew" })), $h("g", { "class": "ov" })), $h("div", { "class": "inksb", "aria-hidden": "true" }, $h("i", null), $h("i", null)), $h("div", { "class": "inkui" }), $h("div", { "class": "offmsg", "role": "status", "style": $v.offMsg }, $v.offText)), $h("div", { "class": "glass pill", "style": "left: 16px" }, $h("button", { "onclick": $v.undo, "disabled": $v.undoOff, "aria-label": "Undo", "data-tip": "Undo", "class": "b t ic tip" }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M9 14L4 9l5-5" }), $h("path", { "d": "M4 9h10.5a5.5 5.5 0 0 1 0 11H11" }))), $h("button", { "onclick": $v.clear, "disabled": $v.clearOff, "aria-label": "Clear page", "data-tip": "Clear page", "class": "b t ic tip wide" }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M4.5 7h15" }), $h("path", { "d": "M9.5 7V4.8a.8.8 0 0 1 .8-.8h3.4a.8.8 0 0 1 .8.8V7" }), $h("path", { "d": "M6.5 7l.8 12a1.2 1.2 0 0 0 1.2 1h7a1.2 1.2 0 0 0 1.2-1l.8-12" }))), $h("div", { "class": "pop fold toR " + $v.toolsCls }, $h("button", { "onclick": $v.toolsToggle, "aria-expanded": $v.toolsOpen, "aria-controls": "padtools", "aria-label": "Pen tools (" + $v.toolName + ")", "class": "b t ic on" }, $h("span", { "style": "" + $v.icPen + "; " + $v.penTint }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20z" }), $h("path", { "d": "M14 7l3 3" }))), $h("span", { "style": $v.icEr }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M8 20h12" }), $h("path", { "d": "M4.6 14.6l8.9-8.9a2 2 0 0 1 2.8 0l2.9 2.9a2 2 0 0 1 0 2.8L11 19.6H8.4l-3.8-3.8a.9.9 0 0 1 0-1.2z" }), $h("path", { "d": "M9 10.2l5.6 5.6" }))), $h("span", { "style": $v.icLa }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "stroke-dasharray": "3 3", "d": "M12 4.5c4.7 0 8.5 2.5 8.5 5.7s-3.8 5.8-8.5 5.8-8.500-2.600-8.500-5.800S7.300 4.500 12 4.500z" }), $h("path", { "d": "M7.500 15.200c-1.300.6-1.900 1.500-1.500 2.400.5 1 2.200.8 2.200 2.900" })))), $h("div", { "id": "padtools", "role": "toolbar", "aria-label": "Pen tools", "class": "glass row" }, $h("button", { "onclick": $v.toolPen, "aria-pressed": $v.penOn, "aria-label": "Pen", "data-tip": "Pen", "class": $v.penClass, "style": $v.penTint }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20z" }), $h("path", { "d": "M14 7l3 3" }))), $h("button", { "onclick": $v.toolEraser, "aria-pressed": $v.eraserOn, "aria-label": "Eraser", "data-tip": "Eraser", "class": $v.eraserClass }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M8 20h12" }), $h("path", { "d": "M4.6 14.6l8.9-8.9a2 2 0 0 1 2.8 0l2.9 2.9a2 2 0 0 1 0 2.8L11 19.6H8.4l-3.8-3.8a.9.9 0 0 1 0-1.2z" }), $h("path", { "d": "M9 10.2l5.6 5.6" }))), $h("button", { "onclick": $v.toolLasso, "aria-pressed": $v.lassoOn, "aria-label": "Select", "data-tip": "Select", "class": $v.lassoClass }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "stroke-dasharray": "3 3", "d": "M12 4.5c4.7 0 8.5 2.5 8.5 5.7s-3.8 5.8-8.5 5.8-8.500-2.600-8.500-5.800S7.300 4.500 12 4.500z" }), $h("path", { "d": "M7.500 15.200c-1.300.6-1.900 1.500-1.500 2.400.5 1 2.200.8 2.200 2.900" }))), $h("button", { "onclick": $v.fingerTog, "aria-pressed": $v.fingerOn, "aria-label": "Write with finger", "data-tip": "Write with finger", "class": $v.fingerClass, "style": $v.fingerStyle }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M9 12.500V5.700a1.600 1.600 0 0 1 3.200 0v5" }), $h("path", { "d": "M12.200 10.700a1.500 1.500 0 0 1 3 0v.8a1.500 1.500 0 0 1 3 0v3.700c0 3.300-2 5.300-5 5.300-2.500 0-3.700-1-5-3l-2.500-3.800c-.8-1.300.9-2.500 2-1.400L9 13.700" }))), $h("span", { "class": "zg" }, $h("span", { "class": "sep" }), $h("button", { "onclick": $v.zoomOut, "aria-label": "Zoom out", "data-tip": "Zoom out", "class": "b t ic tip" }, "−"), $h("button", { "onclick": $v.zoomHome, "aria-label": "Back to 100% and the start of the page", "data-tip": "Back to start", "class": "b t tip zl" }, "100%"), $h("button", { "onclick": $v.zoomIn, "aria-label": "Zoom in", "data-tip": "Zoom in", "class": "b t ic tip" }, "+"))))), $h("div", { "role": "toolbar", "aria-label": "Answer", "class": "glass pill", "style": "right: 16px" }, $h("button", { "onclick": $v.hint, "disabled": $v.hintOff, "class": "b t" }, "Hint · " + $v.hintsLeft), $h("button", { "onclick": $v.check, "disabled": $v.off, "class": "b p", "style": "padding: 0 20px" }, $v.checkLabel), $h("div", { "class": "pop" }, $h("button", { "onclick": $v.moreToggle, "aria-expanded": $v.moreOpen, "aria-haspopup": "menu", "aria-label": "More", "class": "b t ic" }, "⋯"), $h("div", { "role": "menu", "aria-label": "More", "class": "glass dd " + $v.moreCls }, $h("button", { "role": "menuitem", "onclick": $v.skip, "class": "b t", "style": $v.skipStyle }, "Skip question"), $h("span", { "class": "askm", "style": $v.askStyle }, "Move on from this type?"), $h("button", { "role": "menuitem", "onclick": $v.moveOn, "class": "b t", "style": $v.askStyle }, "Move on"), $h("button", { "role": "menuitem", "onclick": $v.again, "class": "b t askl", "style": $v.askStyle }, "Another like this"), $h("button", { "role": "menuitem", "onclick": $v.clear, "disabled": $v.clearOff, "class": "b t narrow" }, "Clear page"), $h("button", { "role": "menuitem", "onclick": $v.full, "aria-pressed": $v.fsPressed, "class": "b t" }, $v.fsLabel), $h("button", { "role": "menuitem", "onclick": $v.end, "class": "b t" }, "End session"), $h("button", { "role": "menuitem", "onclick": $v.connToggle, "class": "b t mut", "style": "border-top: 1px solid var(--line); border-radius: 0 0 10px 10px; " + $v.demoOnly }, "Prototype: " + $v.connLabel)))), $h("div", { "class": "cards" }, $h("button", { "onclick": $v.toggleAll, "aria-expanded": $v.allOpen, "class": "glass b t cmore", "style": $v.moreChipStyle }, $v.moreChip), ($v.cardsShown || []).map((c) => $h($F, null, $h("div", { "role": "status", "class": "glass cardx " + c.tone }, $h("p", null, $h("span", { "class": "mono mut" }, c.label), c.text), $h("button", { "onclick": $v.closeCard, "data-k": c.key, "aria-label": "Close", "class": "b t ic" }, "✕"))))), $h("div", { "role": "status", "class": "glass toast " + $v.toastClass }, $v.toastText))]; };
export default Component;
