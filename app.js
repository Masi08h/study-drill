// Built from design/FlowerMenu.dc.html by site/build.mjs. Edit that file, not this one.
import { h as $h, Fragment as $F, Component as DCLogic } from './preact.js';
export const fonts = "";
class Component extends DCLogic {
  constructor(p) { super(p); this.state = { pr: this.loadPr(), keysOpen: false, saveOpen: false, codeOpen: false, codeIn: '', codeErr: '', formsHidden: (function () { try { return localStorage.getItem('flowerFormsHidden') === '1'; } catch (e) { return false; } })(), setup: false, prog: false, secs: this.defaultCourse().sections.map(function () { return true; }), types: [true, true, true], repeat: true, stuck: this.loadStuck(), setupErr: '', mc: '', numA: '', unitA: '', numB: '', unitB: '', after: null, appealText: '', appealMsg: '', size: (function () { try { var v = localStorage.getItem('flowerQSize'); return v === 'auto' ? 'auto' : (+v || 100); } catch (e) { return 100; } })(), padPos: (function () { try { return localStorage.getItem('flowerPadPos') || 'auto'; } catch (e) { return 'auto'; } })(), dys: (function () { try { return localStorage.getItem('flowerDys') === '1'; } catch (e) { return false; } })(), hc: (function () { try { return localStorage.getItem('flowerContrast') === '1'; } catch (e) { return false; } })(), qi: '', pad: false, more: false, formulas: false, cardW: (function () { try { return localStorage.getItem('flowerCardW') || 'n'; } catch (e) { return 'n'; } })(), phase: 'menu', veil: false, flower: (function () { try { return localStorage.getItem('flowerView') === 'same' ? 'same' : 'side'; } catch (e) { return 'side'; } })(), light: (function () { try { var v = localStorage.getItem('flowerLight'); if (v === '1' || v === '0') return v === '1'; } catch (e) {} return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches); })(), wipe: null, clip: 'menu', toast: '', num: '', unit: '', result: '', hints: 0, tool: 'pen', finger: (function () { try { return localStorage.getItem('flowerFinger') === 'write' ? 'write' : 'scroll'; } catch (e) { return 'scroll'; } })(), ask: false, strokes: [], hist: [] }; this.cur = null; this.vw = { z: 1, ox: 0, oy: 0 }; this.tch = {}; this.act = null; }
  componentDidMount() {
    var self = this;
    this.v = {};
    ['menu', 'study'].forEach(function (k) {
      var el = document.querySelector('.bgv video.' + k);
      if (el) { el.muted = true; el.defaultMuted = true; el.playsInline = true; self.v[k] = el; }
    });
    this.reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.loopKey = 'menu';
    if (window.matchMedia) { this.mq = window.matchMedia('(prefers-color-scheme: light)'); this.onScheme = function (ev) { try { if (localStorage.getItem('flowerLight') !== null) return; } catch (e) {} self.setState({ light: ev.matches }); }; this.mq.addEventListener('change', this.onScheme); }
    this.onFs = function () { self.isFs = !!document.fullscreenElement; self.forceUpdate(); }; document.addEventListener('fullscreenchange', this.onFs);
    this.onDocDown = function (ev) { self.byMouse = true; var s = self.state; if ((s.nav || s.set || s.more || s.tools || s.pset || s.inkTools || s.ask) && !(ev.target.closest && ev.target.closest('.pop'))) self.setState({ nav: false, set: false, more: false, tools: false, pset: false, inkTools: false, ask: false }); };
    this.onKey = function (ev) {
      var s = self.state, t = ev.target && ev.target.closest ? ev.target : document.body, inBox = /^(INPUT|TEXTAREA)$/.test(t.tagName) && !t.readOnly;   // a marked answer's boxes don't take typing, so shortcuts work there
      // An empty value box only ever starts with a digit, a sign or a point, so the shortcuts work there too (that is where
      // the cursor sits after Enter). A unit box always types: N, W, F, H and A are units.
      var typing = inBox && !(s.phase === 'study' && !t.value && self.boxes().indexOf(t) % 2 === 0);
      if (ev.key === 'Tab') self.byMouse = false;
      if (ev.key === 'Tab' && self.openSheet) {                  // keep Tab inside the open sheet
        var sh = document.querySelector('.sheet.open');
        if (sh) {
          var f = Array.prototype.filter.call(sh.querySelectorAll('button, input, textarea, a[href], [tabindex]:not([tabindex="-1"])'), function (el) { return !el.disabled && el.offsetParent !== null; });
          if (f.length) {
            var first = f[0], last = f[f.length - 1], a = document.activeElement;
            if (!sh.contains(a)) { ev.preventDefault(); first.focus(); }
            else if (ev.shiftKey && a === first) { ev.preventDefault(); last.focus(); }
            else if (!ev.shiftKey && a === last) { ev.preventDefault(); first.focus(); }
          }
        }
      }
      if (ev.key === 'Escape' && (s.inkTools || s.ask)) { self.setState({ inkTools: false, ask: false }); return; }
      if (!inBox && !self.openSheet && self.inkKey(ev)) return;   // selection, copy, paste and Undo on the writing pad
      if (ev.key === 'Escape') { if (s.nav || s.set || s.more || s.formulas || s.tools || s.pset || s.setup || s.prog || s.saveOpen || s.codeOpen || s.keysOpen) self.setState({ keysOpen: false, nav: false, set: false, more: false, formulas: false, tools: false, pset: false, setup: false, prog: false, saveOpen: false, codeOpen: false }); else if (inBox && t.closest('.ans, .ansmulti')) t.blur(); return; }
      if (ev.key === '?' && !typing) { if (s.keysOpen || !self.openSheet) { ev.preventDefault(); self.setState({ keysOpen: !s.keysOpen, nav: false, set: false, more: false, tools: false, pset: false }); } return; }
      if (self.openSheet) return;   // shortcuts never act behind an open sheet
      if (ev.key === 'D' && ev.shiftKey && !typing) { self.flowerCheck(); return; }
      if ((ev.key === 'p' || ev.key === 'P') && !typing && !ev.ctrlKey && !ev.metaKey && !ev.altKey) { ev.preventDefault(); if (!ev.repeat) self.confetti(); return; }   // on the menu too
      if (s.phase !== 'study' || ev.altKey) return;
      if (ev.key === 'Enter') {
        // Enter always moves the question on, wherever you last clicked. Left alone: a new line while writing a reason,
        // and buttons or links reached with Tab, which Enter has to press.
        if (t.tagName === 'TEXTAREA' || (!self.byMouse && /^(BUTTON|A)$/.test(t.tagName) && !t.closest('.ansmc'))) return;
        ev.preventDefault(); if (ev.repeat) return; if (s.ask) self.renderVals().moveOn(); else self.enterKey(t); return;
      }
      if (typing) return;
      if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey && (ev.key === 'z' || ev.key === 'Z')) { if (s.pad) { ev.preventDefault(); self.undoInk(); } return; }
      if (ev.ctrlKey || ev.metaKey) return;
      if (/^Arrow(Left|Right)$/.test(ev.key) && t.tagName === 'INPUT') t.blur();   // so the arrows keep working on the next question
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); if (self.past && self.past.length) self.prev(); else self.say('This is the first question.'); return; }
      if (ev.key === 'ArrowRight') {                            // never skips an unanswered new question by accident
        ev.preventDefault(); if ((self.fwd && self.fwd.length) || s.result) self.advance(); else self.say('Answer this one first, or press N to skip it.'); return;
      }
      var key = ev.key.toLowerCase(), opts = self.QI.type === 'mc' ? (self.QI.opts || []).length : 0, pick = -1;
      if (opts && /^arrow(up|down)$/.test(key)) pick = key === 'arrowdown' ? (s.mc === '' ? 0 : (+s.mc + 1) % opts) : (s.mc === '' ? opts - 1 : (+s.mc + opts - 1) % opts);   // round and round
      else if (opts && /^[a-e]$/.test(key)) pick = key.charCodeAt(0) - 97;
      else if (opts && /^[1-9]$/.test(key)) pick = +key - 1;
      if (pick >= 0 && pick < opts) {
        ev.preventDefault(); if (s.result) return;
        self.setState({ mc: String(pick), err: '' });
        if (t.closest('.ansmc')) { var o = document.querySelectorAll('.ansmc .opt')[pick]; if (o) o.focus(); }   // the focus ring follows the choice
        return;
      }
      if (!/^[hnfw]$/.test(key)) return;
      ev.preventDefault(); if (ev.repeat) return;                // not typed into the box as well
      if (key === 'h') { if (s.result) return; if (s.hints < Math.min(2, (self.QI.hints || []).length)) self.setState({ hints: s.hints + 1 }); else self.say('No more hints for this one.'); }
      else if (key === 'n') { if (s.ask) self.setState({ ask: false }); else if (!s.result && self.repOn()) { self.setState({ ask: true }); return; } self.advance(); }                      // Skip, or Next question once marked
      else if (key === 'f') self.setState({ formulas: !s.formulas, more: false });
      else self.setState({ pad: !s.pad });
    };
    this.onScroll = function () { self.moreBelow(); }; document.addEventListener('scroll', this.onScroll, true);
    document.addEventListener('pointerdown', this.onDocDown); document.addEventListener('keydown', this.onKey);
    this.wasPhone = this.isPhone();
    this.onResize = function () {
      if (self.warm) self.loadClips();
      self.moreBelow();
      var ph = self.isPhone();
      if (ph !== self.wasPhone) { self.wasPhone = ph; self.endVeil(); var cur = self.v && self.v[self.loopKey]; self.enterLoop(ph || self.state.phase !== 'study' ? 'menu' : 'study', cur ? self.angleOf(cur) : 0); }   // crossed the phone size
      self.forceUpdate();
    };
    window.addEventListener('resize', this.onResize);
    this.startMenu();
    this.enterLoop('menu', 0);
    this.loadData();
    this.onHash = function () { if (self.dataReady) self.loadFromHash(); }; window.addEventListener('hashchange', this.onHash);
    this.onNet = function () { if (self.state.dataErr) self.loadData(); }; window.addEventListener('online', this.onNet);   // back online: try again by itself
    this.onStore = function (e) { if (e.key === self.prKey()) { try { self.setState({ pr: self.cleanPr(JSON.parse(e.newValue || 'null')) }); } catch (err) {} } };   // another tab saved
    window.addEventListener('storage', this.onStore);
    this.remT = setInterval(function () { self.remind(); if (self.SITE) self.tellPad({ alive: 1 }); }, 1000);
    this.openBc();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { self.wake(); });   // text can change size once its font arrives
    this.mounted = true; this.wake();
    // the menu clip gets the connection to itself first; the others follow once it can play
    var mv = this.v.menu, warm = function () { self.warm = true; self.loadClips(); };
    if (mv && mv.readyState >= 4) warm(); else if (mv) mv.addEventListener('canplaythrough', warm, { once: true });
    this.warmT = setTimeout(warm, 5000);
  }
  // The frame loop runs only while something can be moving: during a flower turn, and for 2 s after any render
  // (every render calls wake) or resize, which covers fitting the card. Otherwise it sleeps.
  wake() {
    if (!this.mounted) return;
    this.awake = performance.now() + 2000;
    if (this.raf) return;
    var self = this, last = performance.now();
    var tick = function (now) {
      var dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now; self.raf = 0; self.step(dt);
      if (self.mounted && !self.raf && (self.job || now < self.awake)) self.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
  // ---- website or canvas ------------------------------------------------------------------------------------
  // The website build (site/build.mjs) sets window.DRILL_SITE. It adds the live pop-out pad.
  // Nothing on this page needs an AI service. PREVIEW: the page is running inside
  // claude.ai, where it has no address of its own and can't open windows.
  get SITE() { return !!window.DRILL_SITE; }
  get PREVIEW() { return !!window.DRILL_PREVIEW || /(^|\.)claudeusercontent\.com$/.test(location.hostname); }
  // Link to the pop-out pad: BroadcastChannel, between windows of the same browser.
  // The channel is named after the course's address, and every message carries the tab it belongs to, so two tabs or two courses never mix.
  get CHANNEL() { return 'flower-drill' + (this.SITE ? ':' + location.pathname.replace(/[^\/]*$/, '') : ''); }
  newTab() { this.tabId = Math.random().toString(36).slice(2, 10); try { sessionStorage.setItem('flowerTab', this.tabId); } catch (e) {} return this.tabId; }
  tab() { if (!this.tabId) { try { this.tabId = sessionStorage.getItem('flowerTab'); } catch (e) {} } return this.tabId || this.newTab(); }
  openBc() {
    try {
      if (!this.bc && window.BroadcastChannel) {
        var self = this; this.bc = new BroadcastChannel(this.CHANNEL); this.bc.onmessage = function (ev) { self.fromPad(ev.data || {}); };
        if (this.SITE) { this.nonce = Math.random(); this.tellPad({ claim: this.nonce }); }   // a duplicated tab copies the id: ask whether it's taken
      }
    } catch (e) {} return this.bc;
  }
  tellPad(msg) { msg.t = Date.now(); if (this.SITE) msg.tab = this.tab(); try { if (this.openBc()) this.bc.postMessage(msg); } catch (e) {} }
  // website: after every render, send the pad whatever changed: the question's state, and the ink both screens share
  padPush(all) {
    if (!this.SITE) return;
    var s = this.state, st = { on: s.phase === 'study', q: s.qi + ':' + (this.past || []).length, title: this.COURSE.title, hints: (this.QI.hints || []).slice(0, s.hints).map(String), left: Math.max(0, Math.min(2, (this.QI.hints || []).length) - s.hints), rep: this.repOn() && !s.result, undo: this.canUndo(), result: s.result, fb: this.fbText() };
    var k = JSON.stringify(st);
    if (all || k !== this.padSent) { this.padSent = k; this.tellPad({ pad: st }); }
    if (all || s.strokes !== this.inkSent) { this.inkSent = s.strokes; this.tellPad({ ink: s.strokes }); }
    if (all && this.clip) this.tellPad({ clip: this.clip.s });
  }
  fromPad(d) {
    if (!this.SITE) return;
    if (d.from !== 'pad') {                                       // another practice tab
      if (d.claim && d.claim !== this.nonce && d.tab === this.tab()) this.tellPad({ taken: d.claim });
      else if (d.taken && d.taken === this.nonce) this.newTab();
      return;
    }
    if (d.tab && d.tab !== this.tab()) return;                     // that pad belongs to another tab
    var self = this, s = this.state;
    if (d.cmd === 'hello') { this.padPush(true); return; }
    if ('live' in d) { this.liveIn(d.live); return; }
    if (d.clip) { this.clipIn(d.clip); return; }
    if (s.phase !== 'study') return;
    if (Array.isArray(d.ink) && s.result) {                       // marked: the handed-in work can't change, whatever the pad sends
      if (!this.sameOwn(d.ink, s.strokes)) { this.padPush(true); return; }
    }
    if (Array.isArray(d.ink)) { var ink = this.adopt(d.ink); this.inkSent = ink; this.setState({ hist: s.hist.concat([s.strokes]).slice(-100), strokes: ink }); return; }
    if (d.cmd === 'undo') this.undoInk();
    else if (d.cmd === 'hint') { if (s.hints < 2) this.setState({ hints: s.hints + 1 }); }
    else if (d.cmd === 'next') this.advance();
    else if (d.cmd === 'moveon') this.renderVals().moveOn();
    else if (d.cmd === 'end') this.renderVals().back();
    else if (d.cmd === 'enter' && !s.result && this.boxes().some(function (x) { return !x.value.trim(); })) this.tellPad({ say: 'Fill in every box on the main screen first.' });
    else if (d.cmd === 'check' || d.cmd === 'enter') {
      this.checkOrNext();
      setTimeout(function () { if (self.state.err) self.tellPad({ say: 'On the main screen: ' + self.state.err }); }, 60);
    }
  }
  announceLight(on) { this.tellPad({ light: !!on }); }
  announce(r) {
    if (this.SITE) return;                                         // the website's pad gets this with the question's state
    var msg = { result: r || '', t: Date.now() };
    try { if (this.openBc()) this.bc.postMessage(msg); } catch (e) {}
    try { localStorage.setItem('flowerDrillResult', JSON.stringify(msg)); } catch (e) {}
  }
  componentWillUnmount() { this.mounted = false; document.removeEventListener('scroll', this.onScroll, true); if (this.conf) { cancelAnimationFrame(this.conf.raf); this.conf.el.remove(); this.conf = null; } clearInterval(this.remT); clearInterval(this.tendT); Object.values(this.sharp || {}).forEach(function (h) { h.dead = true; }); clearTimeout(this.warmT); document.removeEventListener('fullscreenchange', this.onFs); clearTimeout(this.szT); clearTimeout(this.nudgeT); clearTimeout(this.coachT); window.removeEventListener('hashchange', this.onHash); window.removeEventListener('online', this.onNet); clearTimeout(this.dataT); this.menuShut(); if (this.inkRO) this.inkRO.disconnect(); window.removeEventListener('storage', this.onStore); try { if (this.bc) this.bc.close(); } catch (e) {} document.removeEventListener('pointerdown', this.onDocDown); document.removeEventListener('keydown', this.onKey); clearTimeout(this.t2); clearTimeout(this.wt); if (this.mq) this.mq.removeEventListener('change', this.onScheme); clearTimeout(this.st); clearTimeout(this.underT); clearTimeout(this.veilT); cancelAnimationFrame(this.raf); window.removeEventListener('resize', this.onResize); }

  // ---- background clips --------------------------------------------------------------
  // The lily turns SPIN deg/s; a loop is one full turn (SYM/SPIN = 60 s, 1800 frames).
  // Changing view: focus pull (see changeView). Both loops show the same angle at the same time, so the other view
  // picks up where the flower was.
  cfg() { return { SPIN: 6, SYM: 360, BLUR: 0.36, KEY: 2 }; }   // KEY: seconds between keyframes in the loops
  mod(a, m) { return ((a % m) + m) % m; }
  angleOf(el) { return el.currentTime * this.cfg().SPIN; }
  // run cb once el has a frame on screen (not just decoded), so showing it never reveals an empty video
  whenFrame(el, cb) {
    var called = false, once = function () { if (!called) { called = true; cb(); } };
    if (el && el.requestVideoFrameCallback) {
      el.requestVideoFrameCallback(once);
      var tries = 0, check = function () { if (!called && (el.readyState >= 2 || ++tries > 40)) once(); else if (!called) setTimeout(check, 150); };   // slow connection: hold the old clip until there is a picture
      setTimeout(check, 150);
    }
    else requestAnimationFrame(function () { requestAnimationFrame(once); });
  }
  show(k) {                                              // new clip on top; the old one stays under it briefly
    var self = this, prev = this.state.clip;
    this.setState({ clip: k, under: prev !== k ? prev : '', veil: false });
    Object.keys(this.v).forEach(function (o) { if (o !== k) self.v[o].pause(); });
    clearTimeout(this.underT);
    this.underT = setTimeout(function () { self.setState({ under: '' }); }, 250);
  }
  // The side view in practice is a setting; on phones the flower always keeps its menu pose. Without the side view
  // its clip is never downloaded.
  sideView() { return this.state.flower !== 'same' && !this.isPhone(); }
  setFlower(v) {
    var self = this; if (v === this.state.flower) return; this.keep('flowerView', v); this.tellPad({ flower: v });   // the pop-out pad shows the same flower
    this.setState({ flower: v }, function () { if (self.state.phase === 'study') self.go(true); });   // already practising: change over now
  }
  isPhone() {
    var w = window.innerWidth || 1440, coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    var small = typeof screen !== 'undefined' && Math.min(screen.width || 9999, screen.height || 9999) < 500;
    return w <= 600 || (coarse && small);
  }
  // The side view has no address in the page (data-src), or the browser would start it together with the menu clip.
  // It gets one when the menu clip is running.
  loadClips() { var el = this.v.study; if (this.sideView() && el && !el.getAttribute('src')) this.openLoop('study'); }
  // ---- sharp loops --------------------------------------------------------------------
  // The menu and practice loops exist twice: a plain file under 32 MB (data-src) and a sharper, steadier one cut into
  // pieces, because an upload here holds 32 MB at most. The pieces are joined inside the same <video> and downloaded a
  // few seconds ahead of the picture. Phones, tablets and slow connections use the plain files.
  // On a website with no size limit: point each data-src at the full file and make canHQ() return false.
  get CLIPS() { return {"menu":[["media/menu-0.mp4",[786,3094325,5703204,8700605,11360141,14312442,17411910,20093779,23039796,25725884,28436485]],["media/menu-1.mp4",[786,3231324,5857461,8973984,11609330,14531950,17744832,20526421,23718622,26490026,29396575]],["media/menu-2.mp4",[786,3172308,5844094,8913775,11672689,14576971,17795422,20592595,23778485,26575052,29593881]]],"study":[["media/study-0.mp4",[786,2189033,4152238,6146424,8069589,9793495,11666963,13361321,15203667,17093187,18934901,20995081,22884250,24832566,26779963,28758972]],["media/study-1.mp4",[786,2035270,4025801,5989469,7862249,9646966,11516018,13227458,15064647,16831649,18744329,20714364,22593736,24590323,26653049,28779261]]]}; }
  get HQTYPE() { return 'video/mp4; codecs="avc1.640032"'; }
  canHQ() {
    var ua = navigator.userAgent || '';
    if (this.slow || this.isPhone() || /Android|iPhone|iPad/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1)) return false;
    try { return !!(window.MediaSource && window.fetch && MediaSource.isTypeSupported(this.HQTYPE)); } catch (e) { return false; }
  }
  // Shift+D: watches the flower for 15 s and shows what it saw (freezes, download times), for tracking down stutter.
  flowerCheck() {
    if (this.checking || !this.v) return; this.checking = true;
    var self = this, k = this.loopKey, el = this.v[k], box = document.createElement('pre'), odd = [], n = 0, last = null, t0 = performance.now();
    box.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:999;margin:0;padding:12px;max-width:560px;white-space:pre-wrap;background:#000;color:#fff;border:1px solid #888;border-radius:8px;font:13px/1.5 monospace';
    box.textContent = 'Watching the flower for 15 seconds…'; document.body.appendChild(box);
    var end = function () {
      var h = self.sharp && self.sharp[k];
      box.textContent = 'FLOWER CHECK: ' + (k === 'menu' ? 'menu' : 'practice') + '\nclip: ' + (h && !h.dead ? 'sharp' : 'plain' + (h && h.why ? ' (' + h.why + ')' : '') + (self.ready ? ', sharp one downloading: ' + self.ready : '')) + '\nframes: ' + n + ' in 15 s (should be about 450)\nfreezes and jumps: ' + (odd.length ? odd.slice(0, 20).join(', ') + ' (' + odd.length + ')' : 'none') + '\n2 s of picture took (ms): ' + (h ? h.times.join(' ') : '-') + '\nwindow ' + innerWidth + '×' + innerHeight + '\n(click to close)';
      box.onclick = function () { box.remove(); self.checking = false; };
    };
    var f = function (now, m) { if (last) { var d = m.expectedDisplayTime - last[0], g = Math.round((m.mediaTime - last[1]) * 30); if (d > 60 || (g !== 1 && g > -1000)) odd.push(((now - t0) / 1000).toFixed(1) + 's ' + Math.round(d) + 'ms/' + g); } last = [m.expectedDisplayTime, m.mediaTime]; n++; if (now - t0 < 15000) el.requestVideoFrameCallback(f); };
    if (el.requestVideoFrameCallback) el.requestVideoFrameCallback(f); setTimeout(end, 15200);
  }
  // Twice a second: keep the running loop a few seconds ahead.
  tend() {
    if (this.job || document.visibilityState === 'hidden') return;
    var k = this.loopKey, el = this.v[k], h = this.sharp && this.sharp[k]; if (!el || !h || h.dead) return;
    this.fill(k);
    if (el.readyState >= 3 && !el.paused) h.ok = true;    // it has been running since the last turn
    h.stuck = (h.began || k !== 'menu') && el.readyState < 3 ? (h.stuck || 0) + 1 : 0;
    if (h.stuck > 3) this.tooSlow(k, 'stuck');
  }
  inHand(k) {                                            // seconds of picture downloaded ahead of the one on screen
    var el = this.v[k], t = el.currentTime, b = el.buffered; for (var i = 0; i < b.length; i++) if (b.start(i) <= t + 0.05 && b.end(i) > t) return b.end(i) >= 59.9 && this.sharp[k].have[0] ? 9 : b.end(i) - t;
    return 0;
  }
  tooSlow(k, why) { var h = this.sharp[k]; if (h && !h.dead) { h.why = why; this.slow = true; this.plain(k); } }   // the connection can't keep up
  swapSrc(k, url) {                                      // same clip, same moment, other file
    var el = this.v[k], t = el.currentTime || 0, on = this.loopKey === k && !this.job;
    el.src = url; if (t) try { el.currentTime = t; } catch (e) {}
    if (on && !this.reduced) { var p = el.play(); if (p && p.catch) p.catch(function () {}); }
  }
  plain(k) {                                             // give up the pieces for now and carry on with the plain file
    var self = this, h = this.sharp[k], u = this.v[k].getAttribute('data-src'); if (!h || h.dead) return;
    h.dead = true; h.whole = null; h.why = h.why || 'error';
    if (h.why !== 'error') setTimeout(function () { if (self.mounted) self.recover(); }, 1500);
    if (h.ok) this.cover(k, function () { self.v[k].src = u; }); else this.swapSrc(k, u);
  }
  // Change the file of a loop. If it is on screen, a copy of the plain file on top takes over a moment ahead, the real
  // one changes underneath it, and the copy goes once there is a picture again.
  cover(k, change) {
    var self = this, el = this.v[k];
    if (this.loopKey !== k || this.job || this.reduced || !el.parentNode) { var t0 = el.currentTime || 0; change(); if (t0) try { el.currentTime = t0; } catch (e) {} if (this.loopKey === k && !this.job && !this.reduced) el.play().catch(function () {}); return; }
    var c = document.createElement('video'), t = (el.currentTime + 0.6) % 60, over = false;
    var gone = function () { if (over) return; over = true; self.uncover = null; if (c.parentNode) c.parentNode.removeChild(c); c.removeAttribute('src'); c.load(); };
    c.className = k; c.muted = c.loop = c.playsInline = true; c.style.visibility = 'hidden'; c.src = el.getAttribute('data-src'); c.currentTime = t; el.parentNode.appendChild(c);
    var done = false, swap = function (at) { if (done) return; done = true; change(); try { el.currentTime = at; } catch (e) {} };
    this.uncover = function () { swap(el.currentTime || t); gone(); };   // the view is about to change: no time for this
    this.whenFrame(c, function () {
      if (over) return;
      setTimeout(function () {
        if (over) return;
        c.play().catch(function () {}); c.style.visibility = ''; swap(t);
        var tries = 0, line = function () {                // the real one has data: put it level with the copy, then uncover it
          if (over) return; if (el.readyState < 2 && ++tries < 60) { setTimeout(line, 150); return; }
          el.addEventListener('seeked', function () { el.play().catch(function () {}); self.whenFrame(el, function () { setTimeout(gone, 120); }); }, { once: true });
          el.currentTime = (c.currentTime + 0.1) % 60;
        }; line();
      }, Math.max(0, Math.min(600, (t - el.currentTime) * 1000)));
    });
    setTimeout(gone, 15000);
  }
  // The connection couldn't keep up with a sharp loop. Fetch it in the background, only while the clip that is playing has
  // plenty in hand, and change over once every bit of it is here: then it can't run dry.
  async recover() {
    if (this.recovering) return; this.recovering = true;
    var self = this, wait = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); };
    var ahead = function () { var el = self.v[self.loopKey], t = el.currentTime, b = el.buffered; for (var i = 0; i < b.length; i++) if (b.start(i) <= t + 0.05 && b.end(i) > t) return b.end(i) > 59.8 ? 60 : b.end(i) - t; return 0; };
    try {
      var keys = this.loopKey === 'study' ? ['study', 'menu'] : ['menu', 'study'];
      for (var n = 0; n < 2; n++) {
        var k = keys[n], old = this.sharp[k]; if ((old && !old.dead) || (k === 'study' && !this.sideView())) continue;
        var per = 30 / this.CLIPS[k].length, h = { have: {}, want: null, dead: false, began: true, ok: false, times: [], sb: null }, raw = [];
        for (var i = 0; i < 30; i++) {
          while (this.job || ahead() < 6) { await wait(500); if (!this.mounted) return; }
          if (!this.mounted || this.isPhone()) return;
          var p = Math.floor(i / per), pos = this.CLIPS[k][p][1], j = i % per;
          raw.push(await this.bytes(h, k, p, j ? pos[j] : 0, pos[j + 1])); h.have[i] = 1; this.ready = k + ' ' + (i + 1) + ' of 30';
        }
        h.whole = null;
        while (this.job || this.uncover) { await wait(400); if (!this.mounted) return; }
        var ms = h.ms = new MediaSource(), url = URL.createObjectURL(ms), opened = new Promise(function (ok, no) { ms.addEventListener('sourceopen', ok, { once: true }); setTimeout(function () { no(new Error('not opened')); }, 12000); });
        this.sharp[k] = h; this.cover(k, function () { self.v[k].src = url; });
        try {
          await opened; URL.revokeObjectURL(url); h.sb = ms.addSourceBuffer(this.HQTYPE); ms.duration = 60;
          for (var m = 0; m < 30; m++) { await this.append(h, Math.floor(m / per) * per * 2, raw[m]); raw[m] = null; }
          ms.endOfStream();
        } catch (e) { h.why = 'error'; this.plain(k); return; }
      }
      this.slow = false; this.ready = '';
    } catch (e) {} finally { this.recovering = false; }
  }
  startMenu() {
    var self = this; this.sharp = {};
    this.tendT = setInterval(function () { self.tend(); }, 500);
    if (this.v.menu) this.openLoop('menu');
  }
  openLoop(k) {                                          // give a loop its source: the pieces if this device can play them, else the plain file
    var self = this, el = this.v[k];
    if (!this.canHQ()) { el.src = el.getAttribute('data-src'); return; }
    var h = this.sharp[k] = { have: {}, want: null, dead: false, began: false, ok: false, times: [] }, ms = h.ms = new MediaSource(), url = URL.createObjectURL(ms);
    ms.addEventListener('sourceopen', function () { URL.revokeObjectURL(url); if (h.dead) return; try { h.sb = ms.addSourceBuffer(self.HQTYPE); ms.duration = 60; } catch (e) { self.plain(k); return; } self.fill(k); }, { once: true });
    el.addEventListener('waiting', function () { if (h.ok && self.loopKey === k && !self.job && !el.seeking && self.inHand(k) < 0.4) self.tooSlow(k, 'ran dry'); });   // one gap is enough
    this.swapSrc(k, url);
  }
  aim(k, angle) { var h = this.sharp && this.sharp[k]; if (h && !h.dead) { if (angle !== null) h.ok = false; h.want = angle === null ? null : this.mod(angle, this.cfg().SYM) / this.cfg().SPIN; this.fill(k); } }   // fetch where a change of view will land
  nextChunk(k) {                                         // the first missing 2 s chunk within 10 s of the picture (or of where a change of view will land)
    var h = this.sharp[k], t = h.want !== null ? h.want : this.v[k].currentTime;
    if (h.want === null && this.loopKey !== k) return -1;
    for (var n = 0; n < 5; n++) { var i = (Math.floor((t + 0.001) / 2) + n) % 30; if (!h.have[i]) return i; }
    return -1;
  }
  async fill(k) {
    var h = this.sharp[k], i; if (!h || h.dead || h.busy || !h.sb) return; h.busy = true;
    var per = 30 / this.CLIPS[k].length;                 // chunks in one piece
    try {
      while (this.mounted !== false && (i = this.nextChunk(k)) >= 0) {
        var p = Math.floor(i / per), pos = this.CLIPS[k][p][1], j = i % per, n = !h.began && k === 'menu' ? 2 : 1, t0 = performance.now();   // the menu starts with 4 s in hand
        if (!h.began && j) await this.append(h, p * per * 2, await this.bytes(h, k, p, 0, pos[0]));   // a file's header has to go in first
        var buf = await this.bytes(h, k, p, j ? pos[j] : 0, pos[j + n]); if (h.dead) return;
        var ms = performance.now() - t0; h.times.push(Math.round(ms));
        await this.append(h, p * per * 2, buf); h.have[i] = 1; if (n > 1) h.have[i + 1] = 1; h.began = true;
        // 2 s of picture must arrive well within 2 s: change over while there is still some in hand
        h.late = ms > 1500 * n ? (h.late || 0) + 1 : 0;
        if (h.late > 1 && this.loopKey === k && !this.job) { this.tooSlow(k, 'slow'); return; }
        if (h.have[29] && h.ms.readyState === 'open') h.ms.endOfStream();
      }
    } catch (e) { if (e && e.name === 'AbortError') { this.slow = true; h.why = 'slow start'; } if (!h.dead) this.plain(k); }
    finally { h.busy = false; }
  }
  async bytes(h, k, p, a, b) {
    var url = this.CLIPS[k][p][0];
    // the very first chunk also measures the connection: too slow for the sharp clip, use the plain one
    var stop = new AbortController(), T = h.began || k !== 'menu' ? 0 : setTimeout(function () { stop.abort(); }, h.whole ? 4000 : 2000);
    try {
      if (!h.whole) {
        var r = null; try { r = await fetch(url, { headers: { Range: 'bytes=' + a + '-' + (b - 1) }, signal: stop.signal }); } catch (e) { if (e && e.name === 'AbortError') throw e; }
        if (r && r.status === 206) return await r.arrayBuffer();
        h.whole = {}; if (r && r.status === 200) h.whole[p] = await r.arrayBuffer();   // no partial downloads here: take whole pieces
      }
      if (!h.whole[p]) { var w = await fetch(url, { signal: stop.signal }); if (!w.ok) throw new Error('HTTP ' + w.status); h.whole[p] = await w.arrayBuffer(); }
      return h.whole[p].slice(a, b);
    } finally { clearTimeout(T); }
  }
  append(h, at, buf) {
    var sb = h.sb;
    return new Promise(function (ok, no) {
      var bad = false, err = function () { bad = true; }, end = function () { sb.removeEventListener('updateend', end); sb.removeEventListener('error', err); if (bad) no(new Error('append')); else ok(); };
      sb.addEventListener('updateend', end); sb.addEventListener('error', err);
      try { sb.timestampOffset = at - 0.066666; sb.appendBuffer(buf); } catch (e) { sb.removeEventListener('updateend', end); sb.removeEventListener('error', err); no(e); }   // pieces start at 2/30 s
    });
  }
  enterLoop(k, angle) {
    if (!this.sideView()) k = 'menu';
    var self = this, c = this.cfg(), el = this.v[k];
    this.loopKey = k;
    if (!el) { this.setState({ clip: k }); return; }
    var t = this.mod(angle, c.SYM) / c.SPIN, done = function () { self.whenFrame(el, function () { if (self.loopKey === k) self.show(k); }); };
    el.playbackRate = 1;
    var go = function () { if (self.reduced) { el.pause(); done(); return; } var p = el.play(); if (p && p.then) p.then(done, done); else done(); };
    if (Math.abs(el.currentTime - t) < 0.005) go(); else { el.addEventListener('seeked', go, { once: true }); try { el.currentTime = t; } catch (e) { go(); } }
    this.aim(k, null);
  }
  // Practice (toStudy) or Menu
  go(toStudy) {
    this.loadClips();   // pressed before it was ready: start it now
    if (this.uncover) this.uncover();
    var k = toStudy && this.sideView() ? 'study' : 'menu';
    if (k === this.loopKey) { this.endVeil(); return; }   // same flower (or changed your mind mid-blur): it just carries on
    this.changeView(k);
  }
  endVeil() { this.job = null; if (this.state.veil) this.setState({ veil: false }); }
  // Focus pull: blur the flower, let the other view take over behind the blur, sharpen. The blur lifts in show(), once
  // the other clip has a picture, so on a slow connection the flower stays soft for a moment instead of going blank.
  changeView(k) {
    var self = this, c = this.cfg(), from = this.v[this.loopKey], el = this.v[k], a = (from ? this.angleOf(from) : 0) + c.SPIN * c.BLUR;
    a = Math.round(a / (c.SPIN * c.KEY)) * c.SPIN * c.KEY;   // land on the nearest keyframe (at most 6 degrees off, unseen behind the blur): it shows at once
    if (this.reduced || !el) { this.enterLoop(k, a); return; }
    var j = this.job = { next: k };
    this.setState({ veil: true });
    this.aim(k, a); try { el.currentTime = this.mod(a, c.SYM) / c.SPIN; } catch (e) {}   // line it up while the blur grows
    setTimeout(function () { if (self.job === j) { self.job = null; self.enterLoop(k, a); } }, c.BLUR * 1000);
    clearTimeout(this.veilT); this.veilT = setTimeout(function () { if (!self.job) self.endVeil(); }, 2500);   // still loading: sharpen what is there, and change over when the other view arrives
  }
  // how much too tall the question is: the card, or with the pad beside it, the question's own column
  tooTall(card) { var o = card.scrollHeight - card.clientHeight, q = card.classList.contains('beside') && card.querySelector('.qcol'); return q ? Math.max(o, q.scrollHeight - q.clientHeight) : o; }
  spare(card, pa) {                                    // free height left in that column
    var q = card.classList.contains('beside') && card.querySelector('.qcol'); if (!q) return pa ? pa.offsetHeight - 200 : 0;
    var top = q.getBoundingClientRect().top, end = 0; Array.prototype.forEach.call(q.children, function (c) { end = Math.max(end, c.getBoundingClientRect().bottom - top + q.scrollTop); }); return q.clientHeight - end;
  }
  fitCard(dt) {
    var s0 = this.state, key = [s0.qi, s0.result, s0.pad, s0.hints, s0.after, s0.size, s0.formsHidden, s0.phase, !!s0.stuck].join('|');
    if (key !== this.fitKey) { if (this.fitQi !== s0.qi) { this.fitQi = s0.qi; this.fitK = 1; this.studyEl && this.studyEl.style.setProperty('--fit', '1'); } this.fitKey = key; this.fitT = 1; this.burst = true; }
    if (s0.pad !== this.fitPad) { this.fitPad = s0.pad; this.fitHold = performance.now() + 420; }   // opening the pad slides the card wider: measure once it's there
    if (performance.now() < (this.fitHold || 0)) { this.burst = true; this.fitT = 1; this.wake(); return; }
    this.fitT = (this.fitT || 0) + dt; if (this.fitT < 0.12) return; this.fitT = 0;
    var ui = this.studyEl || (this.studyEl = document.querySelector('.studyUI')), card = ui && ui.querySelector('.card'), s = this.state;
    if (!card || s.phase !== 'study') return;
    if (this.tuckQi !== s.qi && (s.autoTuck || this.fitWide)) { this.fitWide = 0; this.wideW = 0; this.wideOver = 0; this.setState({ autoTuck: false }); }  // new question: start fresh
    this.tuckQi = s.qi;
    var k = this.fitK || 1, over = this.tooTall(card), pa = card.querySelector('.padarea');
    // spare height: around the card, or (writing card, which fills the screen) pad height above its minimum
    var room = card.classList.contains('writing') ? this.spare(card, pa) : (ui.clientHeight - 112) - card.offsetHeight;
    var canTuck = !s.formsHidden && !s.autoTuck && this.noTuckQi !== s.qi;
    // order when it doesn't fit: shrink text a little (to 88%), then fold the formulas, then shrink to 76% at most
    var W = window.innerWidth || 1440, canWiden = !card.classList.contains('writing') && card.offsetWidth < W - 60 && (!this.wideW || card.offsetWidth > this.wideW + 4) && !(this.wideOver && over >= this.wideOver - 4 && card.offsetWidth > this.wideW + 40);
    var floor = (canTuck || canWiden) ? 0.88 : 0.76;
    if (over > 1 && k > floor) k = Math.max(floor, k - (over > 80 ? 0.04 : 0.02));
    else if (over > 1 && !canTuck && canWiden) { this.wideW = card.offsetWidth; this.wideOver = over; this.fitWide = (this.fitWide || 0) + 80; this.setState({ fitTick: (s.fitTick || 0) + 1 }); }  // then widen the card
    else if (over > 1 && canTuck) {
      // last step on a very short screen: fold the formulas into their "Show formulas" chip
      var f = card.querySelector('.qforms'); this.tuckGain = f ? f.offsetHeight : 80; this.setState({ autoTuck: true });
    } else if (over <= 1 && s.autoTuck && room > (this.tuckGain || 80) + 40) this.setState({ autoTuck: false });
    else if (over <= 1 && room > 60 && k < 1) k = Math.min(1, k + 0.02);
    if (k !== this.fitK) { this.fitK = k; ui.style.setProperty('--fit', k.toFixed(3)); this.wake(); }   // still settling: stay awake
    // something changed: shrink in one go, before the frame is painted, instead of step by step
    if (this.burst) {
      this.burst = false;
      for (var i = 0; i < 30 && this.tooTall(card) > 1 && k > 0.76; i++) {
        k = Math.max(0.76, k - 0.02); this.fitK = k; ui.style.setProperty('--fit', k.toFixed(3));
      }
    }
  }
  // dialogs: move focus in when one opens, give it back when it closes
  sheetFocus() {
    var s = this.state, key = s.setup ? 'setup' : s.prog ? 'prog' : s.saveOpen ? 'save' : s.codeOpen ? 'code' : s.keysOpen ? 'keys' : '';
    if (key === this.openSheet) return;
    var was = this.openSheet; this.openSheet = key;
    if (key) {
      if (!was) this.lastFocus = document.activeElement;
      var self = this;
      requestAnimationFrame(function () {
        var sh = document.querySelector('.sheet.open'); if (!sh) return;
        var el = sh.querySelector('[data-autofocus]') || sh.querySelector('button, input, textarea, [tabindex]:not([tabindex="-1"])');
        if (el && self.openSheet === key) el.focus();
      });
    } else if (this.lastFocus && document.contains(this.lastFocus) && this.lastFocus.offsetParent !== null) { this.lastFocus.focus(); this.lastFocus = null; }
  }
  // once a second: 5 minutes of the page being visible, then a reminder at the next quiet moment, gone after 10 s
  remind() {
    if (document.visibilityState === 'hidden') return;
    this.saveRemT = (this.saveRemT || 0) + 1;
    var self = this, s = this.state;
    if (this.saveRemT < 300 || s.nudge || s.keysOpen || s.saveOpen || s.codeOpen || s.setup || s.prog || this.codeNow() === this.lastCode()) return;
    this.saveRemT = 0; this.setState({ nudge: true });
    clearTimeout(this.nudgeT); this.nudgeT = setTimeout(function () { self.setState({ nudge: false }); }, 10000);
  }
  step(dt) {
    this.sheetFocus();
    this.moreN = (this.moreN || 0) + 1; if (this.moreN % 12 === 0 && (this.openSheet || this.state.formulas)) this.moreBelow();   // about 5 times a second, and only while a panel is open
    this.fitCard(dt);
  }
  // light/dark switch: a circle of the other mode grows from the button, then the stage flips under it
  toggleLight(e) {
    var self = this; if (this.state.wipe) return;
    var b = e && e.currentTarget, sh = b && b.closest && b.closest('.shell');
    if (this.reduced || !sh) { var to0 = !this.state.light; this.keep('flowerLight', to0 ? '1' : '0'); this.announceLight(to0); this.setState({ light: to0 }); return; }
    this.setState({ goLight: !this.state.light });   // the button shows where you're going straight away
    var r = b.getBoundingClientRect(), s = sh.getBoundingClientRect();
    var x = r.left + r.width / 2 - s.left, y = r.top + r.height / 2 - s.top;
    var R = Math.ceil(Math.max(Math.hypot(x, y), Math.hypot(s.width - x, y), Math.hypot(x, s.height - y), Math.hypot(s.width - x, s.height - y))) + 2;
    this.setState({ wipe: { x: x, y: y, R: R, open: false } });
    requestAnimationFrame(function () { requestAnimationFrame(function () { self.setState({ wipe: { x: x, y: y, R: R, open: true } }); }); });
    clearTimeout(this.wt);
    var to = !this.state.light; this.keep('flowerLight', to ? '1' : '0'); this.announceLight(to);   // remembered, and the pad switches with it
    this.wt = setTimeout(function () { self.setState({ light: to, wipe: null, goLight: null }); }, 920);   // flip and drop the wipe in one frame
  }
  // the sample question; a real drill passes each question's text here
  // placeholder questions of different lengths (Next / Skip cycles through them; all use the demo key: 1 s right, 2 part marks)
  // placeholder questions of every type. Demo keys: numeric 1 s (2 = part marks); MC = B; multi-part (a) 1 s, (b) 2 s.
  // ---- course data -------------------------------------------------------------------------------------------
  // Everything course-specific lives in two files the page loads: course.json (title, sections, formula sheet,
  // save-code course id) and questions.json (the question bank). A new course = new files; the page stays the same.
  // In this canvas they are uploads; on a plain website use 'course.json' and 'questions.json' next to the page.
  get DATA() { return { course: 'data/course.json?v=55800b3c', bank: 'data/questions.json?v=55800b3c' }; }
  get TKEYS() { return ['num', 'mc', 'multi']; }
  defaultCourse() { return {"schema": 1, "id": 42, "title": "[Course name]", "sections": ["Section 1 — [Lecture topic]", "Section 2 — [Lecture topic]", "Section 3 — [Lecture topic]"], "demoProgress": true, "formulas": [{"id": "f1", "text": "[Formula entry 1]", "src": "SHEET P.2 · EQ 3.1"}, {"id": "f2", "text": "[Formula entry 2]", "src": "SHEET P.3 · TABLE A-2"}, {"id": "f3", "text": "[Formula entry 3]", "src": "SHEET P.4 · EQ 5.6"}, {"id": "fx", "text": "[Formula: X in terms of A]", "src": "SHEET P.1 · EQ 1.2"}, {"id": "app1", "text": "[Appendix value, units]", "src": "APPENDIX P.1 · TABLE B"}, {"id": "lec1", "text": "[Relation from lecture]", "src": "LECTURE 6", "offSheet": true}]}; }
  defaultBank() { return [{"id": "q1", "sec": 0, "type": "num", "q": "Given A = 2.0 s, find X.", "f": ["fx"], "ans": {"v": 1, "u": ["s"], "tol": 0.02, "partial": [2]}, "hints": ["[Hint 1 — a nudge]", "[Hint 2 — a bigger step, not the answer]"], "sol": ["[Step 1: pick the relation from the sheet]", "[Step 2: substitute the givens with units]", "[Step 3: solve and round to the right significant figures]"], "fin": "X = 1 s"}, {"id": "q2", "sec": 1, "type": "num", "q": "[Applied engineering situation]. Given A = 12.0 s and B = 3.0 s, find X. Give the value and unit.", "f": ["f1", "f2"], "ans": {"v": 1, "u": ["s"], "tol": 0.02, "partial": [2]}, "hints": ["[Hint 1 — a nudge]", "[Hint 2 — a bigger step, not the answer]"], "sol": ["[Step 1: pick the relation from the sheet]", "[Step 2: substitute the givens with units]", "[Step 3: solve and round to the right significant figures]"], "fin": "X = 1 s"}, {"id": "q3", "sec": 2, "type": "mc", "q": "[Applied situation]. Which statement about X is correct?", "f": ["f1"], "opts": ["[Option based on a common misconception]", "[The correct statement]", "[Option with a sign error]", "[Option with a unit slip]"], "key": 1, "hints": ["[Hint 1 — a nudge]", "[Hint 2 — a bigger step, not the answer]"], "sol": ["[Why B is right]", "[Why A, C and D are tempting but wrong]"], "fin": "Answer: B"}, {"id": "q4", "sec": 0, "type": "num", "q": "[Applied engineering situation: a component, its operating conditions and one assumption you must state]. Given A = 12.0 s, B = 3.0 s and C = 0.5 s, find X to two significant figures. Give the value and unit.", "f": ["f1", "app1"], "ans": {"v": 1, "u": ["s"], "tol": 0.02, "partial": [2]}, "hints": ["[Hint 1 — a nudge]", "[Hint 2 — a bigger step, not the answer]"], "sol": ["[Step 1: pick the relation from the sheet]", "[Step 2: substitute the givens with units]", "[Step 3: solve and round to the right significant figures]"], "fin": "X = 1.0 s"}, {"id": "q5", "sec": 1, "type": "multi", "q": "[Multi-part applied situation]. Given A = 12.0 s and B = 3.0 s:", "parts": [{"p": "Find X.", "v": 1, "u": ["s"]}, {"p": "Find Y, the time for the second stage.", "v": 2, "u": ["s"]}], "f": ["f1", "f3"], "hints": ["[Hint 1 — a nudge]", "[Hint 2 — a bigger step, not the answer]"], "sol": ["(a) [Steps for X]", "(b) [Steps for Y, using X]"], "fin": "(a) X = 1 s · (b) Y = 2 s"}, {"id": "q7", "sec": 0, "type": "num", "q": "[Longer applied situation, two or three sentences of context: what the system is, what happens over time and which effects can be ignored]. [A second sentence adding a constraint or a change part-way through, e.g. a valve closes or a load is added]. Using A = 12.0 s, B = 3.0 s, C = 0.5 s and D = 4.0 s, find X. State any assumption you make, and give the value and unit.", "f": ["f1", "f3", "lec1"], "ans": {"v": 1, "u": ["s"], "tol": 0.02, "partial": [2]}, "hints": ["[Hint 1 — a nudge]", "[Hint 2 — a bigger step, not the answer]"], "sol": ["[Step 1: pick the relation from the sheet]", "[Step 2: substitute the givens with units]", "[Step 3: solve and round to the right significant figures]"], "fin": "X = 1 s"}, {"id": "q8", "sec": 1, "type": "num", "q": "Find X (s).", "f": ["f2"], "ans": {"v": 1, "u": ["s"], "tol": 0.02, "partial": [2]}, "hints": ["[Hint 1 — a nudge]", "[Hint 2 — a bigger step, not the answer]"], "sol": ["[Step 1: pick the relation from the sheet]", "[Step 2: substitute the givens with units]", "[Step 3: solve and round to the right significant figures]"], "fin": "X = 1 s"}]; }
  get COURSE() { return (this.state && this.state.course) || (this.dCourse || (this.dCourse = this.defaultCourse())); }
  get BANK() { return (this.state && this.state.bank) || (this.dBank || (this.dBank = this.defaultBank())); }
  // keep only well-formed questions; a bad entry is skipped (and reported in the console), never shown half-broken
  cleanBank(raw, course) {
    var keys = this.TKEYS, n = course.sections.length, bad = 0;
    var out = (Array.isArray(raw) ? raw : []).filter(function (q) {
      var ok = q && typeof q.q === 'string' && keys.indexOf(q.type) >= 0 && q.sec >= 0 && q.sec < n && (q.sec | 0) === q.sec;
      if (ok && q.type === 'num') ok = q.ans && isFinite(+q.ans.v);
      if (ok && q.type === 'mc') ok = Array.isArray(q.opts) && q.opts.length >= 2 && q.key >= 0 && q.key < q.opts.length;
      if (ok && q.type === 'multi') ok = Array.isArray(q.parts) && q.parts.length === 2 && q.parts.every(function (p) { return p && isFinite(+p.v); });
      if (!ok) bad++;
      return ok;
    });
    if (bad) try { console.warn('Question bank: skipped ' + bad + ' question(s): malformed, or a type this page doesn\'t have.'); } catch (e) {}
    return out;
  }
  cleanCourse(c) {
    var d = this.defaultCourse();
    if (!c || !Array.isArray(c.sections) || !c.sections.length) return d;
    return { schema: 1, id: (c.id | 0) & 255, title: String(c.title || d.title), sections: c.sections.slice(0, 32).map(String), demoProgress: !!c.demoProgress, formulas: Array.isArray(c.formulas) ? c.formulas : [] };
  }
  loadData() {
    var self = this, D = this.DATA, get = function (u) { return fetch(u).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); }); };
    var done = function (course, bank) {
      var real = course && Array.isArray(course.sections) && course.sections.length; course = self.cleanCourse(course); bank = self.cleanBank(bank, course);
      if (!real || !bank.length) {                      // the website never falls back to made-up questions; the canvas does
        if (self.SITE) { self.setState({ dataErr: 'empty' }); return; }
        course = self.defaultCourse(); bank = self.defaultBank();
      }
      self.dataReady = true; if (self.SITE) document.title = course.title + ' · Practice';
      var fresh = self.state.phase === 'menu';   // never reshuffle a question someone is already on
      self.setState(Object.assign({ dataErr: '', course: course, bank: bank, pr: self.loadPr(course), stuck: self.loadStuck(course) }, fresh ? { secs: course.sections.map(function () { return true; }), qi: bank[0].id } : {}));
      self.seen = null;
      self.loadFromHash();
    };
    var tries = 0, go = function () {
      Promise.all([get(D.course), get(D.bank)]).then(function (r) { done(r[0], r[1] && r[1].questions); }, function () {
        try { console.warn('Course data could not be loaded.'); } catch (e) {}
        if (!self.SITE) done(null, null); else if (++tries < 3) self.dataT = setTimeout(go, tries * 1500); else self.setState({ dataErr: 'net' });
      });
    };
    clearTimeout(this.dataT); this.setState({ dataErr: '' }); go();
  }
  // nothing that shows or saves progress works before the course is here
  notYet() { if (!this.SITE || this.dataReady) return false; this.say(this.state.dataErr ? 'The course hasn’t loaded.' : 'Still loading the course…'); return true; }
  // the practice pool: the bank filtered by the sections and question types picked in Practice setup
  pool() {
    var s = this.state, b = this.BANK, keys = this.TKEYS;
    if (this.cPoolB === b && this.cPoolS === s.secs && this.cPoolT === s.types) return this.cPool;
    this.cPoolB = b; this.cPoolS = s.secs; this.cPoolT = s.types;
    return (this.cPool = b.filter(function (q) { return s.secs[q.sec] !== false && s.types[keys.indexOf(q.type)] !== false; }));
  }
  get QS() { var p = this.pool(); return p.length ? p : this.BANK; }
  fm(id) { var f = (this.COURSE.formulas || []).filter(function (x) { return x.id === id; })[0]; return f ? { f: f.text, src: (f.offSheet ? 'NOT ON THE SHEET · ' : '') + f.src } : { f: String(id), src: 'NOT FOUND IN course.json' }; }
  get KEY() { var a = this.QI.ans || {}, u = Array.isArray(a.u) ? a.u[0] : a.u; return { v: a.v != null ? String(a.v) : '', u: u || '' }; }
  // the current question, by id (state.qi holds the question's id)
  bankMap() { var b = this.BANK; if (this.cMapB !== b) { var m = {}; b.forEach(function (q) { m[q.id] = q; }); this.cMapB = b; this.cMap = m; } return this.cMap; }
  get QI() { var q = this.bankMap()[this.state.qi]; return q || this.QS[0]; }
  // ---- choosing the next question ----------------------------------------------------------------------------
  // 1. Slots = section x type in the practice pool, minus set-aside types (all of them if everything is set aside).
  // 2. Weighted random slot: weak slots come up more, mastered ones still appear now and then:
  //    weight = 0.12 + 1.1 (1 - mastery)^1.3, untried 0.5; the last 2 types served are damped when others exist.
  // 3. Inside the slot, an unseen question at random; once all are seen, that slot starts a fresh round.
  // Seen questions are kept per course in this browser (ids only, about 10 bytes each).
  seenKey() { return 'flowerSeen:' + (this.COURSE.id & 255); }
  loadSeen() { var m = {}, ok = this.bankMap(); try { (JSON.parse(localStorage.getItem(this.seenKey()) || '[]') || []).forEach(function (id) { if (ok[id]) m[id] = 1; }); } catch (e) {} this.seen = m; }
  markSeen(q) { if (!this.seen) this.loadSeen(); this.seen[q.id] = 1; this.keep(this.seenKey(), JSON.stringify(Object.keys(this.seen))); }
  pickNext(only, avoid, prNow) {
    var s = this.state, keys = this.TKEYS, pr = prNow || s.pr, pool = this.pool(), cur = s.qi, self = this;
    if (!pool.length) pool = this.BANK;
    if (only) pool = pool.filter(function (q) { return q.type === only; });
    if (avoid) { var other = this.open(pr).filter(function (q) { return q.type !== avoid; }); if (other.length) pool = other; }
    if (!this.seen) this.loadSeen();
    var group = function (skipAside) { var g = {}; pool.forEach(function (q) { var k = q.sec * keys.length + keys.indexOf(q.type); if (skipAside && pr.aside[k]) return; (g[k] = g[k] || []).push(q); }); return g; };
    var g = group(true), slots = Object.keys(g); if (!slots.length) { g = group(false); slots = Object.keys(g); }
    var recent = this.recentTypes || [], fresh = slots.some(function (k) { return recent.indexOf(k % keys.length) < 0; });
    var w = slots.map(function (k) {
      var x = pr.a[k] === 0 ? 0.5 : 0.12 + 1.1 * Math.pow(1 - pr.m[k] / 15, 1.3);
      return fresh && recent.indexOf(k % keys.length) >= 0 ? x * 0.15 : x;
    });
    var r = Math.random() * w.reduce(function (a, b) { return a + b; }, 0), i = 0;
    while (i < slots.length - 1 && (r -= w[i]) > 0) i++;
    var list = g[slots[i]], unseen = list.filter(function (q) { return !self.seen[q.id]; });
    if (!unseen.length) { list.forEach(function (q) { delete self.seen[q.id]; }); unseen = list; }   // slot fully seen: start a fresh round
    var cand = unseen.length > 1 ? unseen.filter(function (q) { return q.id !== cur; }) : unseen;
    var q = cand[Math.floor(Math.random() * cand.length)];
    this.recentTypes = recent.concat([keys.indexOf(q.type)]).slice(-2);
    this.markSeen(q);
    return q.id;
  }
  get Q() { return this.QI.q; }
  // card width in px. Auto fit: short questions get a compact card, long ones widen so text stays at about 3–5 lines
  cardPx(k) { if (k === 'a') { var n = this.Q.length; return Math.round(Math.min(960, Math.max(520, 360 + n * 2.6)) / 10) * 10; } return { n: 600, m: 760, w: 960 }[k] || 600; }
  // Confetti (P): two bursts from the bottom corners. One canvas over the page, made on the first press and removed when the
  // last piece has fallen, so it costs nothing the rest of the time. Pressing again adds to it.
  confetti() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { this.say('Your device asks for less motion, so confetti is off.'); return; }
    var self = this, C = this.conf, W = window.innerWidth, H = window.innerHeight, cols = ['#7cc4ff', '#ffffff', '#4ade80', '#fbbf24', '#f472b6', '#a78bfa'];
    if (!C) {
      var el = document.createElement('canvas'), d = Math.min(2, window.devicePixelRatio || 1); el.className = 'confetti'; el.setAttribute('aria-hidden', 'true');
      el.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999'; el.width = W * d; el.height = H * d; document.body.appendChild(el);
      C = this.conf = { el: el, g: el.getContext('2d'), d: d, w: W, h: H, bits: [], last: 0 };
    }
    var n = Math.min(W < 600 ? 70 : 150, Math.max(0, Math.floor((900 - C.bits.length) / 2))), up = Math.sqrt(2 * 1500 * C.h) * 1.75;   // enough speed, against the drag, to reach near the top
    [0, 1].forEach(function (side) {
      for (var i = 0; i < n; i++) {
        var v = up * (0.45 + Math.random() * 0.55), a = (58 + Math.random() * 26) * Math.PI / 180;
        C.bits.push({ x: side ? C.w + 10 : -10, y: C.h + 10, vx: Math.cos(a) * v * (side ? -1 : 1) * Math.min(1.5, Math.max(0.7, C.w / C.h)), vy: -Math.sin(a) * v, s: 8 + Math.random() * 8, r: Math.random() * 6.3, vr: (Math.random() - 0.5) * 12, t: Math.random() * 6.3, vt: 5 + Math.random() * 8, m: 170 + Math.random() * 170, c: cols[Math.floor(Math.random() * cols.length)], o: Math.random() < 0.3 });
      }
    });
    if (C.raf) return;
    var step = function (now) {
      var dt = Math.min(0.033, (now - (C.last || now)) / 1000), g = C.g, k = Math.exp(-1.1 * dt); C.last = now;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, C.el.width, C.el.height);
      C.bits = C.bits.filter(function (b) {
        b.vx *= k; b.vy = Math.min(b.m, b.vy * k + 1500 * dt); b.x += (b.vx + Math.sin(b.t) * 40) * dt; b.y += b.vy * dt; b.r += b.vr * dt; b.t += b.vt * dt;
        var c = Math.cos(b.r) * C.d, z = Math.sin(b.r) * C.d, f = Math.cos(b.t);                                  // f: the piece turning over as it falls
        g.setTransform(c, z, -z * f, c * f, b.x * C.d, b.y * C.d); g.fillStyle = b.c;
        if (b.o) { g.beginPath(); g.arc(0, 0, b.s / 2, 0, 6.3); g.fill(); } else g.fillRect(-b.s / 2, -b.s / 3, b.s, b.s / 1.5);
        return b.y < C.h + 20 || b.vy < 0;
      });
      if (C.bits.length) C.raf = requestAnimationFrame(step); else { C.el.remove(); self.conf = null; }
    };
    C.raf = requestAnimationFrame(step);
  }
  // mark the open panels that have more below the bottom edge
  moreBelow() { Array.prototype.forEach.call(document.querySelectorAll('.sheet, .drawer'), function (el) { var on = (el.classList.contains('open') || el.classList.contains('on')) && el.scrollHeight - el.clientHeight - el.scrollTop > 6; if (on !== el.hasAttribute('data-more')) el.toggleAttribute('data-more', on); }); }

  boxes() { var k = { num: '.ans input', multi: '.ansmulti input' }[this.QI.type]; return k ? Array.prototype.slice.call(document.querySelectorAll(k)) : []; }   // value, unit, value, unit
  // Enter: the first one on a question goes to the first blank box, and each one after that to the next blank box, round
  // and round. It checks only once no box is blank, then goes to the next question. An answer with no unit is checked
  // with the Check button.
  enterKey(el) {
    var self = this, s = this.state, all = this.boxes();
    if (s.result) { this.advance(); setTimeout(function () { var b = self.boxes()[0]; if (b && !b.readOnly) b.focus(); }, 40); return; }
    var blank = all.filter(function (x) { return !x.value.trim(); }), at = all.indexOf(el);
    if (!blank.length) { this.checkOrNext(); return; }                   // multiple choice has no boxes: checks the picked option
    var q = s.qi + ':' + (this.past || []).length, first = this.enterFor !== q; this.enterFor = q;
    var to = first && blank[0] !== el ? blank[0] : blank.filter(function (x) { return all.indexOf(x) > at; })[0] || blank[0];
    if (to !== el) { this.setState({ err: '' }); to.focus(); return; }
    var any = all.some(function (x, n) { return n % 2 === 0 && x.value.trim(); });   // the only blank box left is this one
    this.setState({ err: any ? 'Fill in this box, or click Check to leave it blank.' : 'Fill in this box first.' });
  }
  // Reads a typed number: 1200, 1,200, -5, 3e4, 3x10^4, 10⁻³, 1/2, 2pi/3, sqrt(3)/2. null: it can't be read as one number.
  readNum(str) {
    var SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', t = String(str == null ? '' : str).trim().toLowerCase().replace(/[\u2212\u2010-\u2015]/g, '-').replace(/[×·⋅∙]/g, '*').replace(/÷/g, '/').replace(/π/g, 'pi').replace(/√/g, 'sqrt')
      .replace(/⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, function (m) { return '^(' + m.replace(/⁻/, '-').replace(/[^-]/g, function (c) { return SUP.indexOf(c); }) + ')'; });
    if (!t || t.length > 60) return null;
    if (/^[-+]?\d{1,3}( \d{3})+(\.\d+)?$/.test(t)) t = t.replace(/ /g, '');
    var re = /\s*(\d{1,3}(?:,\d{3})+(?:\.\d+)?(?![\d,])|(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?|pi|sqrt|e|x|[-+*\/^()])/y, k = [], m, at = 0;
    while (at < t.length) { re.lastIndex = at; m = re.exec(t); if (!m) return null; k.push(m[1] === 'x' ? '*' : m[1]); at = re.lastIndex; }
    var i = 0, bad = false, num = function (x) { return x !== undefined && /^[\d.]/.test(x); };
    var sum = function () { var v = times(); while (k[i] === '+' || k[i] === '-') v = k[i++] === '+' ? v + times() : v - times(); return v; };
    var times = function () { var v = signed(); for (;;) { if (k[i] === '*') { i++; v *= signed(); } else if (k[i] === '/') { i++; v /= signed(); } else if (/^(\(|pi|e|sqrt)$/.test(k[i])) v *= power(); else return v; } };   // 2pi, 3sqrt(2)
    var signed = function () { if (k[i] === '-') { i++; return -signed(); } if (k[i] === '+') { i++; return signed(); } return power(); };
    var power = function () { var v = one(); if (k[i] === '^') { i++; v = Math.pow(v, signed()); } return v; };
    var one = function () {
      var x = k[i++]; if (num(x)) return +x.replace(/,/g, ''); if (x === 'pi') return Math.PI; if (x === 'e') return Math.E; if (x === 'sqrt') return Math.sqrt(one());
      if (x === '(') { var v = sum(); if (k[i++] !== ')') bad = true; return v; } bad = true; return NaN;
    };
    var out = sum(); return bad || i !== k.length || !isFinite(out) ? null : out;
  }
  numMsg(v) { v = v.trim(); return /^[-+−]?[\d.,]+\s*[a-df-wyz°µμΩ%](?!.*\s\d)/i.test(v) ? 'Put just the number here, and the unit in its own box.' : '“' + (v.length > 20 ? v.slice(0, 20) + '…' : v) + '” can’t be read as a number. Write it like 1200, 1/2 or 3x10^4.'; }
  // One spelling for the same unit: m/s², m / s^2 and m/s2; N·m, N*m and N m; µ and u; Ω and ohm. Capitals count (mW is not
  // MW), except in names written out, such as Newton.
  unitForm(u) {
    var SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
    return String(u == null ? '' : u).trim().replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, function (c) { return SUP.indexOf(c); }).replace(/[⁻−]/g, '-').replace(/[\u00b5\u03bc]/g, 'u').replace(/\u2126/g, 'Ω').replace(/ohms?\b/gi, 'Ω')
      .replace(/\s*\/\s*/g, '/').replace(/\s*[·⋅∙×*]\s*|\s+/g, '·').replace(/\^/g, '').replace(/[A-Za-z]{5,}/g, function (w) { return w.toLowerCase(); });
  }
  // One answer against its key: value within tol (relative, default 2%), unit one of the accepted spellings (no units in the
  // key: anything goes), partial: a listed value that earns part marks. pts: 1, or half for a right number with a wrong unit
  // or a listed partial value.
  judge(n, u, spec) {
    var self = this; spec = spec || {};
    var close = function (v, want, tol) { want = +want; return v !== null && Math.abs(v - want) <= Math.abs(want) * (tol == null ? 0.02 : tol) + 1e-12; };
    var v = this.readNum(n), units = [].concat(spec.u || []).map(function (x) { return self.unitForm(x); });
    var o = { v: close(v, spec.v, spec.tol), u: !units.length || units.indexOf(this.unitForm(u)) >= 0, partial: (spec.partial || []).some(function (x) { return close(v, x, spec.tol); }) };
    o.pts = o.v && o.u ? 1 : o.v || o.partial ? 0.5 : 0; return o;
  }
  multiPts() { var s = this.state, P = this.QI.parts || []; return this.judge(s.numA, s.unitA, P[0]).pts + this.judge(s.numB, s.unitB, P[1]).pts; }
  // colour of each answer box once marked: green right, red wrong, yellow a value that earns part marks. [value, unit]
  boxCols(n, u, spec) {
    if (!this.state.result) return ['', ''];
    if (this.state.selfMarked) return ['good', 'good'];
    var j = this.judge(n, u, spec); return [j.v ? 'good' : j.partial ? 'part' : 'bad', j.u ? 'good' : 'bad'];
  }
  // Check (or Next once marked). An empty value is a slip, not a wrong answer: ask for it and keep focus there.
  checkOrNext() {
    var s = this.state, Q = this.QI, self = this;
    if (s.result) { this.advance(); return; }
    var need = function (msg, sel) { self.setState({ err: msg }); var el = typeof sel === 'string' ? document.querySelector(sel) : sel; if (el) el.focus(); };
    var unread = function (v) { return v.trim() && self.readNum(v) === null; };   // never marked wrong for how it's written: ask instead
    if (Q.type === 'mc') {
      if (s.mc === '') return need('Choose an option first.', '.ansmc .opt');
      this.mark({ result: +s.mc === Q.key ? 'good' : 'bad', err: '' }); return;
    }
    if (Q.type === 'multi') {
      if (!s.numA.trim() && !s.numB.trim()) return need('Answer at least one part first.', '.ansmulti input');
      if (unread(s.numA)) return need(this.numMsg(s.numA), this.boxes()[0]);
      if (unread(s.numB)) return need(this.numMsg(s.numB), this.boxes()[2]);
      var p = this.multiPts(); this.mark({ result: p === 2 ? 'good' : p ? 'part' : 'bad', err: '' }); return;
    }
    if (!s.num.trim()) return need('Enter a value first.', '.ans input');
    if (unread(s.num)) return need(this.numMsg(s.num), '.ans input');
    var r = this.judge(s.num, s.unit, Q.ans).pts;
    this.mark({ result: r === 1 ? 'good' : r ? 'part' : 'bad', err: '' });
  }

  fbText() {
    var s = this.state, T = this.QI.type;
    if (s.selfMarked) return 'Counted as right';
    if (T === 'multi') return { good: 'Right · 2 / 2', part: 'Part marks · ' + { 0.5: '½', 1: '1', 1.5: '1½' }[s.result === 'part' ? this.multiPts() : 1] + ' / 2', bad: 'Not right · 0 / 2' }[s.result] || '';
    return { good: 'Right · 1 / 1', part: 'Part marks · ½', bad: 'Not right · 0 / 1' }[s.result] || '';
  }
  // self-marks (a mark you raised yourself, with your reason), newest first, kept per course in this browser
  marksKey() { return 'flowerMarks:' + (this.COURSE.id & 255); }
  marks() { var k = this.marksKey(); if (this.cMarksK !== k) { this.cMarksK = k; try { var v = JSON.parse(localStorage.getItem(k) || '[]'); this.cMarks = Array.isArray(v) ? v : []; } catch (e) { this.cMarks = []; } } return this.cMarks; }
  addMark(why) { var q = this.QI; this.cMarks = [{ q: q.q.slice(0, 90) + (q.q.length > 90 ? '…' : ''), w: why.slice(0, 300), d: Date.now() }].concat(this.marks()).slice(0, 50); this.keep(this.marksKey(), JSON.stringify(this.cMarks)); }
  // question history: Previous steps back through questions as you left them (answers, marks, hints, writing);
  // Next / Skip then walks forward again to where you were before a new question is served
  snap() { var s = this.state, o = { qi: s.qi, selfMarked: s.selfMarked }; Object.keys(this.reset()).forEach(function (k) { o[k] = s[k]; }); return o; }
  advance(extra) {
    this.past = this.past || []; this.fwd = this.fwd || [];
    this.past.push(this.snap()); if (this.past.length > 15) this.past.shift();   // only the last 15 questions can be revisited
    if (this.fwd.length) { this.setState(Object.assign(this.reset(), this.fwd.pop(), extra || {})); return; }
    var s = this.state, o = extra || {}, pr = o.pr, avoid = o.avoid, again = avoid ? '' : this.stuckType(); extra = Object.assign({}, o); delete extra.avoid; delete extra.pr;
    this.setState(Object.assign(this.reset(), { selfMarked: false }, { qi: this.pickNext(again, avoid, pr) }, extra));
    if (avoid && !o.pr && !this.open().some(function (q) { return q.type !== avoid; })) this.say('That\'s the only type you picked, so it stays.');
    else if (this.pool().length === 1) this.say('Only one question fits your sections and types, so it\'s back.');
  }
  toCurrent() {                                     // jump straight back to the latest question
    if (!this.fwd || !this.fwd.length) return;
    var seq = [this.snap()].concat(this.fwd.slice().reverse()), last = seq.pop();
    this.past = (this.past || []).concat(seq).slice(-15); this.fwd = [];
    this.setState(Object.assign(this.reset(), last, { more: false }));
  }
  prev() {
    if (!this.past || !this.past.length) return;
    this.fwd = this.fwd || []; this.fwd.push(this.snap());
    this.setState(Object.assign(this.reset(), this.past.pop(), { more: false }));
  }
  hideSizeSoon(ms) { var self = this; clearTimeout(this.szT); this.szT = setTimeout(function () { if (!self.dragSize) self.setState({ sizing: false }); }, ms); }
  keep(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  // pad beside the question? "auto" = beside on wide screens
  beside() { var p = this.state.padPos; return p === 'beside' || (p === 'auto' && (window.innerWidth || 1440) >= 1100); }
  // Auto size: one reading size for every question, set by the screen (not by how long the question is).
  // Long questions get a wider card instead of smaller text.
  autoPx() {
    var s = this.state, W = window.innerWidth || 1440, H = window.innerHeight || 900;
    var f = Math.max(21, Math.min(32, Math.min(W * 0.019, H * 0.032)));
    if (s.pad) f *= this.beside() ? 0.9 : 0.85;   // a little smaller while writing, to leave room for the pad
    return Math.round(Math.max(19, f));
  }
  // card width: the chosen width, widened in Auto size so a long question stays within ~4 lines
  cardWidth() {
    var s = this.state, base = this.cardPx(s.cardW) + (this.fitWide || 0);
    if (s.size !== 'auto') return base;
    var need = this.Q.length * 0.47 * this.autoPx() / 4 + 80;
    return Math.round(Math.max(base, Math.min(need, 1240, (window.innerWidth || 1440) - 48)) / 10) * 10;
  }
  setW(k) { try { localStorage.setItem('flowerCardW', k); } catch (e) {} this.setState({ cardW: k }); }

  // ---- save codes ---------------------------------------------------------------------------------------------
  // Crockford base 32 (no I, L, O or U), shown in groups of 4. With N = sections x 3 slots, 36 + 7N bits, rounded up
  // to whole characters (3 sections: 99 bits = 20 characters; 6 sections: 162 bits = 33 characters):
  //   version 4 | course 8 | per slot (section x 3 question types): mastery 4 + attempts bucket 2 | set aside 1 per slot
  //   | settings 12 (light, dyslexia font, formulas hidden: 1 each; question size 4: 0 = Auto, 1..15 = 90..175%;
  //     pad position x card width x high contrast 5) | CRC-12 over everything before it.
  // A 12-bit CRC catches every error confined to 12 neighbouring bits, so every single mistyped character (5 bits)
  // and every swap of two neighbouring characters (10 bits) is always caught. All but the version is scrambled.
  get TYPES() { return ['Numeric with units', 'Multiple choice', 'Multi-part applied']; }
  get SECS() { return this.COURSE.sections; }
  get NS() { return this.SECS.length * this.TKEYS.length; }   // progress slots: sections x question types
  get SAVE() { return { VERSION: 5, COURSE: this.COURSE.id & 255, A: '0123456789ABCDEFGHJKMNPQRSTVWXYZ' }; }   // COURSE: a different number for each course site
  demoPr(course) {
    var c = course || this.COURSE, n = c.sections.length * this.TKEYS.length, z = function (v) { var a = []; for (var i = 0; i < n; i++) a.push(v); return a; };
    if (c.demoProgress && n === 9) return { m: [12, 11, 9, 7, 6, 3, 3, 0, 0], a: [2, 2, 2, 2, 2, 1, 1, 0, 0], aside: z(false) };   // sample numbers for the placeholder course
    return { m: z(0), a: z(0), aside: z(false) };
  }
  prKey(course) { return 'flowerProgress:' + ((course || this.COURSE).id & 255); }   // progress is kept per course
  // saved progress may come from an older build or be half-written: force every value into range
  cleanPr(v, course) {
    var n = (course || this.COURSE).sections.length * this.TKEYS.length;
    if (v && Array.isArray(v.m) && v.m.length === n / 3 * 4) { var drop = function (x) { return Array.isArray(x) ? x.filter(function (y, i) { return i % 4 !== 3; }) : x; }; v = { m: drop(v.m), a: drop(v.a), aside: drop(v.aside) }; }   // saved when there were 4 types: drop the written slots
    if (!v || !Array.isArray(v.m) || v.m.length !== n) return this.demoPr(course);
    var num = function (x, hi) { x = Math.round(+x); return isFinite(x) ? Math.max(0, Math.min(hi, x)) : 0; };
    var a = Array.isArray(v.a) ? v.a : [], s = Array.isArray(v.aside) ? v.aside : [], out = { m: [], a: [], aside: [] };
    for (var i = 0; i < n; i++) { out.m.push(num(v.m[i], 15)); out.a.push(num(a[i], 3)); out.aside.push(s[i] === true); }
    return out;
  }
  loadPr(course) { try { return this.cleanPr(JSON.parse(localStorage.getItem(this.prKey(course)) || 'null'), course); } catch (e) { return this.demoPr(course); } }
  setPr(pr) { this.keep(this.prKey(), JSON.stringify(pr)); this.setState({ pr: pr }); }
  mark(o) {
    var t = this.QI.type, k = this.state.stuck;
    this.setState(o); this.record(o.result); this.maybeCoach();
    if (o.result === 'good') { if (k && k.t === t) this.setStuck(null); }
    else if (this.state.repeat) this.setStuck({ t: t, n: k && k.t === t ? k.n + 1 : 1 });
  }
  // repeat until right: the type being repeated and how many misses in a row, kept per course in this browser
  stuckKey(course) { return 'flowerStuck:' + ((course || this.COURSE).id & 255); }
  loadStuck(course) { try { var v = JSON.parse(localStorage.getItem(this.stuckKey(course)) || 'null'); return v && this.TKEYS.indexOf(v.t) >= 0 ? { t: v.t, n: Math.max(1, v.n | 0) } : null; } catch (e) { return null; } }
  setStuck(k) { this.keep(this.stuckKey(), JSON.stringify(k)); this.setState({ stuck: k }); }
  open(pr) { var self = this; pr = pr || this.state.pr; return this.pool().filter(function (q) { return !pr.aside[q.sec * self.TKEYS.length + self.TKEYS.indexOf(q.type)]; }); }   // the pool without set-aside types
  repOn() { var s = this.state; return !!(s.repeat && s.stuck && s.phase === 'study' && this.QI.type === s.stuck.t && s.result !== 'good' && !(this.fwd && this.fwd.length)); }
  stuckType() { var s = this.state, k = s.repeat && s.stuck; return k && this.open().some(function (q) { return q.type === k.t; }) ? k.t : ''; }
  lastCode() { try { return localStorage.getItem('flowerLastCode') || ''; } catch (e) { return ''; } }
  sawCode() { this.keep('flowerLastCode', this.codeNow()); }
  saveSeen() { try { return localStorage.getItem('flowerSaveSeen') === '1'; } catch (e) { return false; } }
  maybeCoach() { var self = this; if (this.saveSeen() || this.coachShown) return; this.coachShown = true; clearTimeout(this.coachT); this.coachT = setTimeout(function () { if (self.state.phase === 'study' && !self.saveSeen()) self.setState({ coach: true }); }, 900); }
  record(r) {                                         // progress slot = the question's section x its type
    var t = this.TKEYS.indexOf(this.QI.type), i = (this.QI.sec | 0) * this.TKEYS.length + Math.max(0, t), pr = JSON.parse(JSON.stringify(this.state.pr));
    pr.m[i] = Math.max(0, Math.min(15, pr.m[i] + (r === 'good' ? 3 : r === 'part' ? 1 : -2))); pr.a[i] = Math.min(3, pr.a[i] + 1);
    this.setPr(pr);
  }
  setKey() { var o = this.curSettings(); return [o.hc, o.light, o.dys, o.formsHidden, o.size, o.padPos, o.cardW, o.flower].join('|'); }
  codeNow() { var k = this.setKey(); if (this.cCodePr !== this.state.pr || this.cCodeSet !== k) { this.cCodePr = this.state.pr; this.cCodeSet = k; this.cCode = this.encode(this.state.pr); } return this.cCode; }
  statsNow() { if (this.cStatsPr !== this.state.pr) { this.cStatsPr = this.state.pr; this.cStats = this.stats(this.state.pr); } return this.cStats; }
  stats(pr) {
    var T = this.TKEYS.length, f = [0, 0.5, 1, 1], known = pr.m.map(function (m, i) { return m / 15 * f[pr.a[i]]; });
    var secs = this.SECS.map(function (x, s) { return Math.round(known.slice(s * T, s * T + T).reduce(function (a, b) { return a + b; }, 0) / T * 100); });
    var mastered = 0, none = 0; pr.m.forEach(function (m, i) { if (pr.a[i] === 0) none++; else if (m >= 14 && pr.a[i] >= 2) mastered++; });
    var sum = secs.reduce(function (a, b) { return a + b; }, 0);
    return { secs: secs, course: Math.round(sum / Math.max(1, secs.length)), mastered: mastered, none: none, progress: pr.m.length - mastered - none };
  }
  get PADS() { return ['auto', 'below', 'beside']; }
  get WIDTHS() { return ['n', 'm', 'w', 'a']; }
  curSettings() { var s = this.state; return { hc: !!s.hc, light: !!s.light, dys: !!s.dys, formsHidden: !!s.formsHidden, size: s.size, padPos: s.padPos, cardW: s.cardW, flower: s.flower }; }
  packSettings(o) {
    var sz = o.size === 'auto' ? 0 : Math.max(1, Math.min(15, Math.round((Math.max(90, Math.min(175, +o.size || 100)) - 90) / 85 * 14) + 1));
    var combo = (o.hc ? 12 : 0) + Math.max(0, this.PADS.indexOf(o.padPos)) * 4 + Math.max(0, this.WIDTHS.indexOf(o.cardW));
    return { light: o.light ? 1 : 0, dys: o.dys ? 1 : 0, forms: o.formsHidden ? 1 : 0, size: sz, combo: combo };
  }
  unpackSettings(b) {
    var hc = b.combo >= 12, combo = Math.min(11, b.combo % 12);
    return { hc: hc, light: !!b.light, dys: !!b.dys, formsHidden: !!b.forms, size: b.size === 0 ? 'auto' : Math.round(90 + (b.size - 1) * 85 / 14), padPos: this.PADS[Math.floor(combo / 4)], cardW: this.WIDTHS[combo % 4] };
  }
  applySettings(o) {
    this.keep('flowerLight', o.light ? '1' : '0'); this.keep('flowerDys', o.dys ? '1' : '0'); this.keep('flowerFormsHidden', o.formsHidden ? '1' : '0');
    this.keep('flowerQSize', o.size); this.keep('flowerPadPos', o.padPos); this.keep('flowerCardW', o.cardW); this.keep('flowerContrast', o.hc ? '1' : '0');
    this.setFlower(o.flower === 'same' ? 'same' : 'side');
    if (o.light !== !!this.state.light) this.announceLight(o.light);
    this.setState({ hc: o.hc, light: o.light, dys: o.dys, formsHidden: o.formsHidden, size: o.size, padPos: o.padPos, cardW: o.cardW });
  }
  crc12(bits) {                                       // CRC-12, polynomial x^12+x^11+x^3+x^2+x+1 (0x80F)
    var r = 0;
    for (var i = 0; i < bits.length; i++) { var top = ((r >> 11) & 1) ^ bits[i]; r = (r << 1) & 0xFFF; if (top) r ^= 0x80F; }
    return r;
  }
  stream(n) { var x = 0x2f6b1d3, out = []; for (var i = 0; i < n; i++) { x = (Math.imul(x, 1103515245) + 12345) >>> 0; out.push((x >>> 16) & 1); } return out; }
  encode(pr, set) {
    var c = this.SAVE, bits = [], put = function (v, w) { for (var k = w - 1; k >= 0; k--) bits.push((v >> k) & 1); };
    put(c.VERSION + ((set || this.curSettings()).flower === 'same' ? 1 : 0), 4); put(c.COURSE, 8);   // 5 = side view, 6 = same flower: the same format, so the code gets no longer
    var N = this.NS;
    for (var i = 0; i < N; i++) { put(pr.m[i] | 0, 4); put(pr.a[i] | 0, 2); }
    for (i = 0; i < N; i++) put(pr.aside[i] ? 1 : 0, 1);
    var st = this.packSettings(set || this.curSettings()); put(st.light, 1); put(st.dys, 1); put(st.forms, 1); put(st.size, 4); put(st.combo, 5);
    put(this.crc12(bits), 12);
    while (bits.length % 5) bits.push(0);
    var L = bits.length, ks = this.stream(L - 4); for (i = 4; i < L; i++) bits[i] ^= ks[i - 4];   // scramble all but the version, so codes don't look patterned
    var s = ''; for (i = 0; i < L; i += 5) s += c.A[(bits[i] << 4) | (bits[i + 1] << 3) | (bits[i + 2] << 2) | (bits[i + 3] << 1) | bits[i + 4]];
    return s.match(/.{1,4}/g).join('-');
  }
  decode(str) {
    var c = this.SAVE, raw = (str || '').toUpperCase().replace(/[\s\-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
    if (!raw) return { err: 'Type or paste your save code.' };
    for (var i = 0; i < raw.length; i++) if (c.A.indexOf(raw[i]) < 0) return { err: '“' + raw[i] + '” isn\'t used in save codes. Check that character.' };
    var N = this.NS, B = 36 + 7 * N, chars = Math.ceil(B / 5);
    if (raw.length !== chars) return { err: 'A save code for this course has ' + chars + ' letters and numbers. This one has ' + raw.length + '.' };
    var bits = []; for (i = 0; i < chars; i++) { var v = c.A.indexOf(raw[i]); for (var k = 4; k >= 0; k--) bits.push((v >> k) & 1); }
    var ver = (bits[0] << 3) | (bits[1] << 2) | (bits[2] << 1) | bits[3];
    var L = chars * 5, ks = this.stream(L - 4); for (i = 4; i < L; i++) bits[i] ^= ks[i - 4];
    var crc = 0; for (i = B - 12; i < B; i++) crc = (crc << 1) | bits[i];
    var padOk = true; for (i = B; i < L; i++) if (bits[i]) padOk = false;
    if (!padOk || crc !== this.crc12(bits.slice(0, B - 12))) return { err: 'That code doesn\'t look right. Check for a mistyped character.' };
    if (ver > c.VERSION + 1) return { err: 'This code is from a newer version of the drill. Open the latest version and try again.' };
    if (ver < c.VERSION) return { err: 'This code is from an older version of the drill, so it can\'t be loaded.' };
    var pos = 4, get = function (w) { var v = 0; for (var k = 0; k < w; k++) v = (v << 1) | bits[pos++]; return v; };
    var course = get(8), pr = { m: [], a: [], aside: [] };
    for (i = 0; i < N; i++) { pr.m.push(get(4)); pr.a.push(get(2)); }
    for (i = 0; i < N; i++) pr.aside.push(get(1) === 1);
    var set = this.unpackSettings({ light: get(1), dys: get(1), forms: get(1), size: get(4), combo: get(5) }); set.flower = ver > c.VERSION ? 'same' : 'side';
    if (course !== c.COURSE) return { err: 'This code is for a different course.' };
    return { pr: pr, set: set };
  }
  linkFor(code) { var base = (location.href || '').split('#')[0]; if (!/^https?:/.test(base)) base = 'https://your-course-site.example/';   // the canvas preview has no real address
    return base + '#save=' + code.replace(/-/g, ''); }
  qr(text) {                                           // QR as one SVG path, 4-module quiet zone
    try {
      if (typeof qrcode !== 'function') return null;
      var q = qrcode(0, 'M'); q.addData(text); q.make();
      var n = q.getModuleCount(), d = '';
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + (c + 4) + ' ' + (r + 4) + 'h1v1h-1z';
      return { box: '0 0 ' + (n + 8) + ' ' + (n + 8), d: d };
    } catch (e) { return null; }
  }
  copyText(text, msg) {
    var self = this, done = function () { self.say(msg); }, fail = function () { self.say('Couldn\'t copy. Select the code and copy it yourself.'); };
    try { navigator.clipboard.writeText(text).then(done, fail); } catch (e) { fail(); }
  }
  tryLoad(code, withSettings) {
    var r = this.decode(code);
    if (r.err) { this.setState({ codeErr: r.err }); return false; }
    this.putPr(r.pr, withSettings ? r.set : null); this.setState({ codeOpen: false, codeErr: '', codeIn: '', codeAsk: '' });
    this.say('Progress and settings loaded: ' + this.stats(r.pr).course + '% course mastery.', 'undo');
    return true;
  }
  // Replacing progress always keeps what was there (unless that was nothing), so Undo and "Restore" can bring it back.
  prevKey() { return 'flowerProgressPrev:' + (this.COURSE.id & 255); }
  untouched(pr) { return !pr.a.some(Boolean) && !pr.aside.some(Boolean); }
  putPr(pr, set) {
    var was = this.state.pr; this.undo = { pr: was, set: this.curSettings() };
    if (!this.untouched(was)) this.keep(this.prevKey(), JSON.stringify({ pr: was, set: this.undo.set, d: Date.now() }));
    this.setPr(pr); if (set) this.applySettings(set);
  }
  prevPr() { try { var v = JSON.parse(localStorage.getItem(this.prevKey()) || 'null'); return v && v.pr && Array.isArray(v.pr.m) && v.pr.m.length === this.NS ? { pr: this.cleanPr(v.pr), set: v.set, d: +v.d || 0 } : null; } catch (e) { return null; } }
  undoLoad() {
    if (!this.undo) return;
    var u = this.undo; this.undo = null;
    this.setPr(this.cleanPr(u.pr)); this.applySettings(u.set);
    this.say('Back to the progress you had before.');
  }
  // A link with a save code in it. Loads by itself only where there's no progress yet; otherwise it asks.
  loadFromHash() {
    try {
      var mh = /[#&]save=([0-9A-Za-z\-]+)/.exec(location.hash || ''); if (!mh) return;
      history.replaceState(null, '', location.href.split('#')[0]);
      var raw = mh[1].toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, Math.ceil((36 + 7 * this.NS) / 5)), r = this.decode(mh[1]);
      if (!r.err && this.encode(r.pr, r.set) === this.codeNow()) { this.say('This link has the progress you already have here.'); return; }
      if (!r.err && this.untouched(this.state.pr)) { this.tryLoad(mh[1], true); return; }
      this.setState({ codeOpen: true, codeErr: r.err || '', codeIn: (raw.match(/.{1,4}/g) || []).join('-'), codeAsk: r.err ? '' : 'This link has ' + this.stats(r.pr).course + '% course mastery. You have ' + this.statsNow().course + '% here. Load the link’s progress instead?' });
    } catch (e) {}
  }
  say(msg, act, fn) { var self = this; this.undoFn = fn || null; clearTimeout(this.t2); this.setState({ toast: msg, toastAct: act || '' }); this.t2 = setTimeout(function () { self.setState({ toast: '', toastAct: '' }); }, act ? 8000 : 2400); }
  reset() { return { err: '', result: '', num: '', unit: '', mc: '', numA: '', unitA: '', numB: '', unitB: '', after: null, appealText: '', appealMsg: '', hints: 0, strokes: [], hist: [] }; }
  inkOn() { return !!this.state.pad && this.state.phase === 'study'; }
  inkQ() { return this.state.qi + ':' + (this.past || []).length; }
  inkTell(m) { if (this.SITE) this.tellPad(m); }
  farUndo() { return null; }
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
  renderVals() {
    var self = this, s = this.state;
    this.wake();
    if (s.result !== this.sentResult) { this.sentResult = s.result; this.announce(s.result); }   // the pad's flower follows this flower's colour
    var st = this.statsNow(), code = this.codeNow();
    if (s.saveOpen && code !== this.qrFor) { this.qrFor = code; this.qrData = this.qr(this.linkFor(code)); }
    var qr = this.PREVIEW && this.SITE ? null : this.qrData, site = this.SITE;
    var pt = this.QI.parts || [], bN = this.boxCols(s.num, s.unit, this.QI.ans), bA = this.boxCols(s.numA, s.unitA, pt[0]), bB = this.boxCols(s.numB, s.unitB, pt[1]);
    var said = function (b) { var w = { good: 'right', part: 'part marks', bad: 'wrong' }; return b[0] ? 'Value ' + w[b[0]] + ', unit ' + w[b[1]] : ''; };
    this.padPush();
    var rep = this.repOn(), prev = s.codeOpen ? this.prevPr() : null;
    var vals = {
      popStyle: site && self.PREVIEW ? 'display: none' : '', linkStyle: site && self.PREVIEW ? 'display: none' : '',
      checkLabel: 'Check', demoTag: self.COURSE.demoProgress ? 'DEMO DATA' : '',
      marksNone: self.marks().length ? 'display: none' : '', markRows: s.prog ? self.marks().map(function (m) { return { t: m.q, w: m.w, d: new Date(m.d).toLocaleDateString() }; }) : [],
      phase: s.phase, veilClass: s.veil ? 'veil' : '', sameClass: s.flower === 'same' && !self.isPhone() ? 'same' : '', flwOff: self.isPhone() ? 'off' : '',
      flSide: function () { self.setFlower('side'); }, flSame: function () { self.setFlower('same'); }, flSideOn: s.flower === 'same' ? 'false' : 'true', flSameOn: s.flower === 'same' ? 'true' : 'false',
      flSideClass: 'b t' + (s.flower === 'same' ? '' : ' on'), flSameClass: 'b t' + (s.flower === 'same' ? ' on' : ''),
      lightClass: s.light ? 'light' : '', lightPressed: (s.goLight != null ? s.goLight : s.light) ? 'true' : 'false', lightLabel: (s.goLight != null ? s.goLight : s.light) ? 'Dark mode' : 'Light mode',
      toggleLight: function (e) { self.toggleLight(e); },
      wipeStyle: s.wipe ? 'clip-path: circle(' + (s.wipe.open ? s.wipe.R : 0) + 'px at ' + s.wipe.x.toFixed(0) + 'px ' + s.wipe.y.toFixed(0) + 'px)' + (s.wipe.open ? '' : '; transition: none') : 'display: none', result: s.result, clipClass: 'c-' + s.clip, underClass: s.under ? 'u-' + s.under : '',
 num: s.num, unit: s.unit,
      // width in monospace characters: the larger of the expected answer, what's typed, and the placeholder, plus room for the caret
      numW: 'width: calc(' + (Math.max(self.KEY.v.length, s.num.length, 5) + 1) + 'ch + 30px)',
      unitW: 'width: calc(' + (Math.max(self.KEY.u.length, s.unit.length, 4) + 1) + 'ch + 30px)',
      setNum: function (e) { if (e.target.value !== self.state.num) self.setState({ num: e.target.value, err: '' }); },
      err: s.err || ' ', errStyle: s.err ? '' : 'display: none', numInvalid: s.err ? 'true' : 'false',
      setUnit: function (e) { if (e.target.value !== self.state.unit) self.setState({ unit: e.target.value, err: '' }); },
      primaryLabel: s.result ? 'Next question' : 'Check',
      primary: function () { self.checkOrNext(); },
      // full screen for the whole page; the label follows the real state (Esc or the browser's own exit too)
      savepopCls: s.tools ? 'under' : '',
      fsLabel: self.isFs ? 'Exit full screen' : 'Full screen', fsTip: self.isFs ? 'Exit full screen' : 'Full screen', fsPressed: self.isFs ? 'true' : 'false',
      fsPath: self.isFs ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
      full: function () {
        self.setState({ more: false, tools: false });
        var el = document.documentElement, blocked = function () { self.say('Full screen was blocked here. Open the drill in its own browser tab, or press F11.'); };
        try { if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) { var p = el.requestFullscreen(); if (p && p.catch) p.catch(blocked); } else blocked(); } catch (err) { blocked(); }
      },
      next: function () { if (self.repOn()) self.setState({ ask: !self.state.ask }); else self.advance(); }, again: function () { self.setState({ ask: false }); self.advance(); },
      askCls: s.ask ? 'open' : '', askOpen: s.ask ? 'true' : 'false', askPop: rep ? 'dialog' : 'false',
      prev: function () { self.prev(); },
      toCurrent: function () { self.toCurrent(); },
      revStyle: self.fwd && self.fwd.length && s.phase === 'study' ? '' : 'display: none', revBack: self.fwd ? self.fwd.length : 0,
      prevStyle: self.past && self.past.length ? '' : 'display: none', restCls: self.past && self.past.length ? 'hasprev' : '',
      skipLabel: self.fwd && self.fwd.length ? 'Next' : 'Skip',

      gotIt: function () {
        var t = self.QI.type, k = (self.QI.sec | 0) * self.TKEYS.length + Math.max(0, self.TKEYS.indexOf(t)), pr = JSON.parse(JSON.stringify(self.state.pr)); pr.aside[k] = true; self.setPr(pr);
        if (self.state.stuck && self.state.stuck.t === t) self.setStuck(null);
        if (!self.open(pr).length) { vals.back(); self.setState({ setup: true, setupErr: 'You\'ve set aside everything you picked. Bring some back above, or pick more.' }); return; }   // the list there can bring it back
        self.advance({ more: false, avoid: t, pr: pr });
        self.say(self.TYPES[self.TKEYS.indexOf(t)] + ' set aside. It won\'t come up until you bring it back.', 'undo', function () { vals.unset(k); });
      },
      unset: function (k) { var pr = JSON.parse(JSON.stringify(self.state.pr)); if (k === '*') pr.aside = pr.aside.map(function () { return false; }); else pr.aside[k] = false; self.setPr(pr); self.setState({ setupErr: '' }); },
      bringAll: function () { vals.unset('*'); }, bringAllStyle: s.pr.aside.filter(Boolean).length > 1 ? 'align-self: flex-start' : 'display: none',
      asideBoxStyle: s.pr.aside.some(Boolean) ? 'display: flex; flex-direction: column; gap: 8px' : 'display: none',
      repStyle: rep && s.after !== 'appeal' ? '' : 'display: none', repText: !rep ? '' : s.result ? 'Next: the same type again' : 'Repeating until right · try ' + (s.stuck.n + 1),
      moveOn: function () { var t = self.QI.type, done = !!self.state.result; self.setState({ ask: false }); self.setStuck(null); if (!done) self.advance({ avoid: t }); },
      repNowStyle: s.repeat && s.stuck ? '' : 'display: none', repNow: s.stuck ? 'Repeating now: ' + self.TYPES[self.TKEYS.indexOf(s.stuck.t)] : '', stopRep: function () { self.setStuck(null); },
      hintList: (self.QI.hints || []).slice(0, s.hints).map(function (x, i) { return { label: 'HINT ' + (i + 1), text: x }; }),
      qText: self.Q,
      qformsStyle: (s.formsHidden || s.autoTuck) ? 'display: none' : '', qfShowStyle: (s.formsHidden || s.autoTuck) ? '' : 'display: none', qfCount: String((self.QI.f || []).length),
      formsToggle: function () { if (self.state.autoTuck) { self.noTuckQi = self.state.qi; self.setState({ autoTuck: false }); return; } var v = !self.state.formsHidden; self.keep('flowerFormsHidden', v ? '1' : '0'); self.setState({ formsHidden: v }); },
      locked: !!s.result,
      ansNumStyle: self.QI.type === 'num' ? '' : 'display: none', ansMcStyle: self.QI.type === 'mc' ? '' : 'display: none',
      ansMultiStyle: self.QI.type === 'multi' ? '' : 'display: none',
      mcOpts: (self.QI.opts || []).map(function (o, i) {
        var on = s.mc !== '' && +s.mc === i, cls = 'b opt' + (on ? ' on' : '');
        if (s.result && i === self.QI.key) cls += ' right'; else if (s.result && on) cls += ' wrong';
        return { k: String(i), L: 'ABCD'[i], t: o, on: on ? 'true' : 'false', cls: cls };
      }),
      pickMc: function (e) { if (self.state.result) return; self.setState({ mc: e.currentTarget.getAttribute('data-k'), err: '' }); },
      partAText: ((self.QI.parts || [])[0] || {}).p || '', partBText: ((self.QI.parts || [])[1] || {}).p || '',
      numA: s.numA, unitA: s.unitA, numB: s.numB, unitB: s.unitB,
      setNumA: function (e) { self.setState({ numA: e.target.value, err: '' }); }, setUnitA: function (e) { self.setState({ unitA: e.target.value, err: '' }); },
      setNumB: function (e) { self.setState({ numB: e.target.value, err: '' }); }, setUnitB: function (e) { self.setState({ unitB: e.target.value, err: '' }); },
      numAW: 'width: calc(' + (Math.max(5, s.numA.length) + 1) + 'ch + 30px)', unitAW: 'width: calc(' + (Math.max(4, s.unitA.length) + 1) + 'ch + 30px)',
      numBW: 'width: calc(' + (Math.max(5, s.numB.length) + 1) + 'ch + 30px)', unitBW: 'width: calc(' + (Math.max(4, s.unitB.length) + 1) + 'ch + 30px)',
      markA: said(bA), markB: said(bB),
      colN: bN[0], colNu: bN[1], colA: bA[0], colAu: bA[1], colB: bB[0], colBu: bB[1],
      ansOpen: s.after === 'ans' ? 'true' : 'false', appealOpen: s.after === 'appeal' ? 'true' : 'false',
      ansBtnCls: 'b' + (s.after === 'ans' ? ' on' : ''), appealBtnCls: 'b' + (s.after === 'appeal' ? ' on' : ''),
      appealBtnStyle: s.result === 'good' ? 'display: none' : '',
      showAns: function () { self.setState({ after: self.state.after === 'ans' ? null : 'ans' }); },
      showAppeal: function () { self.setState({ after: self.state.after === 'appeal' ? null : 'appeal' }); },
      afterAnsStyle: s.result && s.after === 'ans' ? '' : 'display: none',
      afterAppealStyle: s.result && s.after === 'appeal' ? '' : 'display: none',
      solSteps: (self.QI.sol || []).map(function (x) { return { t: x }; }), solFinal: self.QI.fin || '',
      appealText: s.appealText, setAppeal: function (e) { self.setState({ appealText: e.target.value }); },
      appealMsg: s.appealMsg || ' ', appealMsgStyle: s.appealMsg ? '' : 'display: none',
      selfMark: function () {
        var st = self.state;
        if (!st.appealText.trim()) { self.setState({ appealMsg: 'Add a quick reason first.' }); return; }
        var i = (self.QI.sec | 0) * self.TKEYS.length + Math.max(0, self.TKEYS.indexOf(self.QI.type)), pr = JSON.parse(JSON.stringify(st.pr)); pr.m[i] = Math.min(15, pr.m[i] + (st.result === 'part' ? 2 : 5)); self.setPr(pr);   // as if it had been marked right
        self.addMark(st.appealText.trim());
        self.setState({ result: 'good', selfMarked: true, appealMsg: '', after: null }); if (st.stuck && st.stuck.t === self.QI.type) self.setStuck(null); self.say('Counted as right. Your reason is saved under Progress.');
      },
      dysCls: s.dys ? 'dys' : '', hcCls: s.hc ? 'hc' : '',
      cardCls: [s.pad ? 'writing' : '', s.pad && self.beside() ? 'beside' : '', s.dys ? 'dys' : ''].join(' '),
      qStyle: s.size === 'auto' ? 'font-size: calc(' + self.autoPx() + 'px * var(--fit, 1))' : '',
      sizeVal: s.size === 'auto' ? 100 : s.size, sizeAuto: s.size === 'auto',
      sizeLabel: s.size === 'auto' ? 'AUTO' : s.size + '%',
      setSize: function (e) { var v = Math.max(90, Math.min(175, +e.target.value || 100)); if (v !== self.state.size) { self.keep('flowerQSize', v); self.setState({ size: v, sizing: true }); } else if (!self.state.sizing) self.setState({ sizing: true }); if (!self.dragSize) self.hideSizeSoon(1200); },
      sizeStart: function () { self.dragSize = true; clearTimeout(self.szT); self.setState({ sizing: true }); },
      sizeEnd: function () { self.dragSize = false; self.hideSizeSoon(700); },
      szpvCls: s.sizing && s.size !== 'auto' ? 'on' : '',
      szpvText: 'Given A = 12.0 s and B = 3.0 s, find X.',
      szpvStyle: 'font-size: ' + (21 * (s.size === 'auto' ? 1 : s.size / 100)).toFixed(1) + 'px; ' + (s.dys ? "font-family: 'Atkinson Hyperlegible', Verdana, sans-serif; font-weight: 400" : "font-family: 'Source Serif 4', Georgia, serif; font-weight: 350"),
      sizeAutoOn: s.size === 'auto' ? 'true' : 'false', sizeAutoClass: 'b t sm' + (s.size === 'auto' ? ' on' : ''),
      sizeAutoToggle: function () { var v = self.state.size === 'auto' ? 100 : 'auto'; self.keep('flowerQSize', v); self.setState({ size: v }); },
      posBelow: function () { self.keep('flowerPadPos', 'below'); self.setState({ padPos: 'below' }); },
      posBeside: function () { self.keep('flowerPadPos', 'beside'); self.setState({ padPos: 'beside' }); },
      posAuto: function () { self.keep('flowerPadPos', 'auto'); self.setState({ padPos: 'auto' }); },
      posBelowOn: s.padPos === 'below' ? 'true' : 'false', posBesideOn: s.padPos === 'beside' ? 'true' : 'false', posAutoOn: s.padPos === 'auto' ? 'true' : 'false',
      posBelowClass: 'b t sm' + (s.padPos === 'below' ? ' on' : ''), posBesideClass: 'b t sm' + (s.padPos === 'beside' ? ' on' : ''), posAutoClass: 'b t sm' + (s.padPos === 'auto' ? ' on' : ''),
      dysOn: s.dys ? 'true' : 'false', dysSwClass: 'swt' + (s.dys ? ' on' : ''),
      hcOn: s.hc ? 'true' : 'false', hcSwClass: 'swt' + (s.hc ? ' on' : ''),
      hcToggle: function () { var v = !self.state.hc; self.keep('flowerContrast', v ? '1' : '0'); self.setState({ hc: v }); },
      dysToggle: function () { var v = !self.state.dys; self.keep('flowerDys', v ? '1' : '0'); self.setState({ dys: v }); },
      psetToggle: function () { self.setState({ pset: !self.state.pset }); }, psetOpen: s.pset ? 'true' : 'false', psetCls: s.pset ? 'open' : '',
      psetBtnClass: 'b t ic tip' + (s.pset ? ' on' : ''),
      sheetCls: s.formulas ? 'sheetopen' : '',
      toolsToggle: function () { self.setState({ tools: !self.state.tools }); }, toolsOpen: s.tools ? 'true' : 'false', toolsCls: s.tools ? 'open' : '',
      liveDot: (s.pad || s.formulas) && !s.tools ? '' : 'display: none',   // a dot on the folded button when the pad or sheet is open
      qForms: (self.QI.f || []).map(function (id) { return self.fm(id); }),
      formulasOn: s.formulas ? 'true' : 'false', sheetBtnClass: 'b t ic tip' + (s.formulas ? ' on' : ''),
      cardStyle: 'width: min(' + self.cardWidth() + 'px, 100%); --qs: ' + (s.size === 'auto' ? Math.min(1.5, self.autoPx() / 21).toFixed(2) : (s.size / 100).toFixed(2)),
      pvCardStyle: 'width: ' + (self.cardPx(s.pv || s.cardW) / 1440 * 100).toFixed(1) + '%',
      pvCaption: (function () { var k = s.pv || s.cardW, w = self.cardPx(k); return k === 'a' ? 'AUTO · ' + w + ' PX FOR THIS QUESTION' : w + ' PX'; })(),
      pvA: function () { self.setState({ pv: 'a' }); }, pvN: function () { self.setState({ pv: 'n' }); }, pvM: function () { self.setState({ pv: 'm' }); }, pvW: function () { self.setState({ pv: 'w' }); },
      pvOff: function () { if (self.state.pv) self.setState({ pv: null }); },
      widthA: function () { self.setW('a'); }, wAOn: s.cardW === 'a' ? 'true' : 'false', wAClass: 'b t sm' + (s.cardW === 'a' ? ' on' : ''),
      padToggle: function () { self.setState({ pad: !self.state.pad }); }, padOn: s.pad ? 'true' : 'false', padStyle: s.pad ? '' : 'display: none',
      padBtnClass: 'b t ic tip' + (s.pad ? ' on' : ''),
      moreToggle: function () { self.setState({ more: !self.state.more }); }, moreOpen: s.more ? 'true' : 'false', moreStyle: s.more ? '' : 'display: none',
      formulasToggle: function () { self.setState({ formulas: !self.state.formulas, more: false }); },
      drawerClass: s.formulas ? 'on' : '', drawerHidden: s.formulas ? 'false' : 'true',
      restRow: s.result ? 'display: none' : '', doneRow: s.result ? '' : 'display: none',
      widthN: function () { self.setW('n'); }, widthM: function () { self.setW('m'); }, widthW: function () { self.setW('w'); },
      wNOn: s.cardW === 'n' ? 'true' : 'false', wMOn: s.cardW === 'm' ? 'true' : 'false', wWOn: s.cardW === 'w' ? 'true' : 'false',
      wNClass: 'b t sm' + (s.cardW === 'n' ? ' on' : ''), wMClass: 'b t sm' + (s.cardW === 'm' ? ' on' : ''), wWClass: 'b t sm' + (s.cardW === 'w' ? ' on' : ''),
      hint: function () { if (self.state.hints < 2) self.setState({ hints: self.state.hints + 1 }); },
      hintsDone: s.hints >= 2, hintsLeft: 2 - s.hints,
      inkToolsCls: s.inkTools ? 'open' : '', inkToolsOpen: s.inkTools ? 'true' : 'false', inkToolsToggle: function () { self.setState({ inkTools: !self.state.inkTools }); },
      popout: function () {
        self.setState({ more: false, tools: false });
        if (site) { var w = null; try { w = window.open(location.pathname + location.search + '#pad=' + self.tab(), 'flower-pad-' + self.tab(), 'popup,width=1100,height=800'); } catch (e) {} if (w) w.focus(); else self.say('Your browser blocked the pad window. Allow pop-ups for this page and try again.'); return; }
        self.say('Pop-out pad: opens this pad on a second screen (not in this prototype).'); },
      padHint: 'position: absolute; inset: 0; display: ' + (s.strokes.length || self.cur ? 'none' : 'flex') + '; align-items: center; justify-content: center; pointer-events: none; opacity: .7',
      feedback: self.fbText(),
      fbStyle: 'font-size: 13.5px; color: #fafafa',
      start: function () {
        var st = self.state;
        if (st.phase === 'study') return;
        if (!st.secs.some(Boolean) || !st.types.some(Boolean)) { self.setState({ setupErr: 'Pick at least one section and one question type.' }); return; }
        if (!self.pool().length) { self.setState({ setupErr: 'No questions match that choice yet. Pick more sections or types.' }); return; }
        if (!self.open().length) { self.setState({ setupErr: 'You\'ve set aside everything you picked. Bring some back above, or pick more.' }); return; }
        self.past = []; self.fwd = [];
        self.recentTypes = [];
        self.setState(Object.assign(self.reset(), { selfMarked: false, qi: self.pickNext(self.stuckType()), phase: 'study', nav: false, set: false, setup: false, prog: false, formulas: false, setupErr: '' })); self.go(true);   // a new practice starts clean: nothing left over from the last question
      },
      openSetup: function () { self.setState({ setup: true, prog: false, nav: false, set: false, setupErr: '' }); },
      nudgeCls: (s.nudge ? 'on' : '') + (self.fwd && self.fwd.length && s.phase === 'study' ? ' low' : ''), nudgeHidden: s.nudge ? 'false' : 'true', nudgeTab: s.nudge ? '0' : '-1',
      nudgeShow: function () { clearTimeout(self.nudgeT); self.saveRemT = 0; self.keep('flowerSaveSeen', '1'); self.sawCode(); self.setState({ nudge: false, saveOpen: true, nav: false, set: false, more: false, tools: false }); },
      nudgeClose: function () { clearTimeout(self.nudgeT); self.setState({ nudge: false }); },
      openSave: function () { self.saveRemT = 0; self.keep('flowerSaveSeen', '1'); self.sawCode(); self.setState({ saveOpen: true, coach: false, nav: false, set: false, tools: false }); },
      coachCls: s.coach && s.phase === 'study' ? 'on' : '', coachClose: function () { self.keep('flowerSaveSeen', '1'); self.setState({ coach: false }); },
      openCode: function () { self.setState({ codeOpen: true, codeErr: '', codeAsk: '', nav: false, set: false }); },
      codeAsk: s.codeAsk || ' ', codeAskStyle: s.codeAsk ? '' : 'display: none', codeHowStyle: s.codeAsk ? 'display: none' : '', codeNo: s.codeAsk ? 'Keep mine' : 'Cancel',
      prevRowStyle: prev ? '' : 'display: none', prevRow: prev ? 'Before your last load: ' + self.stats(prev.pr).course + '% mastery' + (prev.d ? ', ' + new Date(prev.d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '') : '',
      restorePrev: function () { var p = self.prevPr(); if (!p) return; self.putPr(p.pr, p.set); self.setState({ codeOpen: false, codeErr: '', codeIn: '', codeAsk: '' }); self.say('Your earlier progress is back.', 'undo'); },
      saveCls: s.saveOpen ? 'open' : '', codeCls: s.codeOpen ? 'open' : '',
      saveCode: code, codeSpoken: 'Save code: ' + code.split('').join(' '),
      qrBox: qr ? qr.box : '0 0 1 1', qrPath: qr ? qr.d : '', qrStyle: qr ? '' : 'display: none',
      copyCode: function () { self.sawCode(); self.copyText(code, 'Save code copied.'); },
      copyLink: function () { self.sawCode(); self.copyText(self.linkFor(code), 'Link copied. Opening it loads this progress.'); },
      codeIn: s.codeIn, codeErr: s.codeErr || ' ', codeErrStyle: s.codeErr ? '' : 'display: none', codeBad: s.codeErr ? 'true' : 'false',
      setCodeIn: function (e) { var v = e.target.value.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, Math.ceil((36 + 7 * self.NS) / 5)); self.setState({ codeIn: (v.match(/.{1,4}/g) || []).join('-'), codeErr: '' }); },
      codeKey: function (e) { if (e.key === 'Enter') { e.preventDefault(); self.tryLoad(self.state.codeIn, true); } },
      loadCode: function () { self.tryLoad(self.state.codeIn, true); },
      courseP: st.course + '%', courseW: 'width: ' + st.course + '%', courseN: st.course, courseText: 'Mastery ' + st.course + '%', courseLbl: 'left: clamp(60px, ' + st.course + '%, calc(100% - 60px))',
      countsLine: st.mastered + ' MASTERED · ' + st.progress + ' IN PROGRESS · ' + st.none + ' NOT STARTED',
      asideList: s.pr.aside.map(function (on, i) { return on ? { k: String(i), t: self.TYPES[i % self.TKEYS.length] + ' · ' + self.SECS[Math.floor(i / self.TKEYS.length)].split(' — ')[0] } : null; }).filter(Boolean),
      asideNoneStyle: s.pr.aside.some(Boolean) ? 'display: none' : '',
      bringBack: function (e) { vals.unset(+e.currentTarget.getAttribute('data-k')); },
      openProgress: function () { self.setState({ prog: true, setup: false, nav: false, set: false }); },
      openSheetMenu: function () { self.setState({ formulas: true, nav: false }); },
      closeSheets: function () { self.setState({ keysOpen: false, setup: false, prog: false, saveOpen: false, codeOpen: false, codeErr: '', codeAsk: '' }); },
      openKeys: function () { self.setState({ keysOpen: true, nav: false, set: false }); }, keysCls: s.keysOpen ? 'open' : '', modKey: /Mac|iPhone|iPad/.test(navigator.platform || '') ? '⌘' : 'Ctrl',
      scrimCls: s.setup || s.prog || s.saveOpen || s.codeOpen || s.keysOpen ? 'open' : '', setupCls: s.setup ? 'open' : '', progCls: s.prog ? 'open' : '',
      secList: self.SECS.map(function (x, i) { return { k: String(i), t: x, on: s.secs[i] ? 'true' : 'false', cls: 'b t sm chip' + (s.secs[i] ? ' on' : '') }; }),
      typeList: self.TYPES.map(function (x, i) { return { k: String(i), t: x, on: s.types[i] ? 'true' : 'false', cls: 'b t sm chip' + (s.types[i] ? ' on' : '') }; }),
      togSec: function (e) { var i = +e.currentTarget.getAttribute('data-k'), a = self.state.secs.slice(); a[i] = !a[i]; self.setState({ secs: a, setupErr: '' }); },
      togType: function (e) { var i = +e.currentTarget.getAttribute('data-k'), a = self.state.types.slice(); a[i] = !a[i]; self.setState({ types: a, setupErr: '' }); },
      togRepeat: function () { if (self.state.repeat) self.setStuck(null); self.setState({ repeat: !self.state.repeat }); }, repeatOn: s.repeat ? 'true' : 'false', repeatSwCls: 'swt' + (s.repeat ? ' on' : ''),
      setupErr: s.setupErr || ' ', setupErrStyle: s.setupErr ? 'margin: 0' : 'display: none',
      progRows: self.SECS.map(function (n, i) { return { t: n, w: 'width: ' + st.secs[i] + '%', p: st.secs[i] + '%', k: String(i) }; }),
      practiseSec: function (e) { var i = +e.currentTarget.getAttribute('data-k'); self.setState({ prog: false, setup: true, setupErr: '', secs: self.SECS.map(function (x, n) { return n === i; }) }); },   // setup opens with just this section picked
      back: function () { if (self.state.phase === 'menu') return; self.setState({ phase: 'menu', result: '', more: false, formulas: false, tools: false }); self.go(false); self.setState({ coach: false }); },
      soon: function () { self.setState({ nav: false, set: false }); self.say('Placeholder — only Practice is wired up.'); },
      toggleNav: function () { self.setState({ nav: !self.state.nav, set: false }); },
      toggleSet: function () { self.setState({ set: !self.state.set, nav: false }); },
      navOpen: s.nav ? 'true' : 'false', setOpen: s.set ? 'true' : 'false',
      navCls: s.nav ? 'open' : '', setCls: s.set ? 'open' : '',
      courseTitle: site && !self.dataReady ? '\u00a0' : self.COURSE.title, goStyle: s.dataErr ? 'display: none' : '', dataErrStyle: s.dataErr ? '' : 'display: none',
      dataErrText: s.dataErr === 'empty' ? 'This course has no questions this page can use yet.' : 'The course couldn’t load. Check your connection. Your progress is safe in this browser.', retryData: function () { self.loadData(); }, codePh: (function () { var c = Math.ceil((36 + 7 * self.NS) / 5), x = ''; for (var i = 0; i < c; i++) x += 'X'; return x.match(/.{1,4}/g).join('-'); })(),
      sheetOn: (self.COURSE.formulas || []).filter(function (f) { return !f.offSheet; }).map(function (f) { return { f: f.text, src: f.src }; }),
      sheetOff: (self.COURSE.formulas || []).filter(function (f) { return f.offSheet; }).map(function (f) { return { f: f.text, src: f.src }; }),
      sheetOffStyle: (self.COURSE.formulas || []).some(function (f) { return f.offSheet; }) ? '' : 'display: none',
      toastClass: (s.toast ? 'on' : '') + (s.toastAct ? ' act' : ''), toastText: s.toast || ' ',
      toastUndoStyle: s.toastAct === 'undo' ? '' : 'display: none', toastUndoTab: s.toastAct === 'undo' ? '0' : '-1',
      toastUndo: function () { clearTimeout(self.t2); self.setState({ toast: '', toastAct: '' }); if (self.undoFn) self.undoFn(); else self.undoLoad(); }
    };
    ['openSetup', 'openProgress', 'openSheetMenu', 'openSave', 'openCode'].forEach(function (k) { var f = vals[k]; vals[k] = function (e) { if (!self.notYet()) f(e); }; });
    return Object.assign(vals, this.inkVals());
  }
}
Component.prototype.render = function () { const $v = this.renderVals(); return [$h("div", { "class": "shell", "style": "position: relative" }, $h("div", { "class": "stage " + $v.phase + " " + $v.lightClass + " " + $v.result + " " + $v.dysCls + " " + $v.hcCls }, $h("div", { "class": "bgv " + $v.clipClass + " " + $v.underClass + " " + $v.veilClass + " " + $v.sameClass, "aria-hidden": "true" }, $h("video", { "class": "menu", "data-src": "media/menu-small.mp4", "poster": "media/menu.jpg", "loop": true, "playsinline": true, "preload": "auto" }), $h("video", { "class": "study", "data-src": "media/study-small.mp4", "poster": "media/study.jpg", "loop": true, "playsinline": true, "preload": "metadata" })), $h("div", { "class": "menuUI" }, $h("div", { "class": "mtop" }, $h("div", { "class": "pop" }, $h("button", { "onclick": $v.toggleNav, "aria-expanded": $v.navOpen, "aria-haspopup": "menu", "aria-label": "Progress, formula sheet and shortcuts", "class": "b ic glass" }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "aria-hidden": "true" }, $h("rect", { "x": "4.5", "y": "3.5", "width": "15", "height": "17", "rx": "2.5" }), $h("path", { "d": "M8.5 9h7M8.5 12.5h7M8.5 16h4.5" }))), $h("div", { "role": "menu", "aria-label": "Progress, formula sheet and shortcuts", "class": "glass dd " + $v.navCls }, $h("button", { "role": "menuitem", "onclick": $v.openProgress, "class": "b t" }, "Progress"), $h("button", { "role": "menuitem", "onclick": $v.openSheetMenu, "class": "b t" }, "Formula sheet"), $h("button", { "role": "menuitem", "onclick": $v.openSave, "class": "b t" }, "Save progress"), $h("button", { "role": "menuitem", "onclick": $v.openKeys, "class": "b t" }, "Shortcuts"))), $h("div", { "class": "ctitle" }, $h("h1", { "class": "cname" }, $v.courseTitle)), $h("div", { "class": "pop" }, $h("button", { "onclick": $v.toggleSet, "aria-expanded": $v.setOpen, "aria-haspopup": "true", "aria-label": "Settings", "class": "b ic glass" }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("circle", { "cx": "12", "cy": "12", "r": "3" }), $h("path", { "d": "M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" }))), $h("div", { "role": "group", "aria-label": "Settings", "class": "glass dd r setdd " + $v.setCls }, $h("span", { "class": "mono mut", "style": "padding: 6px 10px 2px" }, "SETTINGS"), $h("button", { "onclick": $v.toggleLight, "aria-pressed": $v.lightPressed, "class": "b t modeb" }, $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "aria-hidden": "true" }, $h("circle", { "cx": "12", "cy": "12", "r": "4.5" }), $h("path", { "d": "M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" })), " " + $v.lightLabel + " "), $h("button", { "onclick": $v.full, "aria-pressed": $v.fsPressed, "class": "b t fsb" }, $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": $v.fsPath })), $v.fsLabel), $h("span", { "class": "grp hd" }, "Reading"), $h("span", { "class": "mono mut sh" }, "QUESTION SIZE"), $h("div", { "class": "szrow" }, $h("span", { "aria-hidden": "true", "style": "font-size: 12px" }, "A"), $h("input", { "type": "range", "min": "90", "max": "175", "step": "5", "value": $v.sizeVal, "oninput": $v.setSize, "onchange": $v.setSize, "onpointerdown": $v.sizeStart, "onpointerup": $v.sizeEnd, "onpointercancel": $v.sizeEnd, "onblur": $v.sizeEnd, "disabled": $v.sizeAuto, "aria-label": "Question size", "aria-valuetext": $v.sizeLabel, "class": "rng" }), $h("span", { "aria-hidden": "true", "style": "font-size: 18px" }, "A"), $h("span", { "class": "mono mut szv" }, $v.sizeLabel)), $h("div", { "class": "szpv " + $v.szpvCls, "aria-hidden": "true" }, $h("p", { "style": $v.szpvStyle }, $v.szpvText)), $h("button", { "onclick": $v.sizeAutoToggle, "aria-pressed": $v.sizeAutoOn, "class": $v.sizeAutoClass }, "Auto: widen for long questions"), $h("span", { "class": "mono mut sh" }, "READING FONT"), $h("button", { "onclick": $v.dysToggle, "role": "switch", "aria-checked": $v.dysOn, "class": "b t sw" }, $h("span", { "class": "swl" }, "Dyslexia-friendly", $h("small", { "class": "mut" }, "Atkinson Hyperlegible, whole interface")), $h("span", { "class": $v.dysSwClass, "aria-hidden": "true" }, $h("i", null))), $h("span", { "class": "mono mut sh" }, "CONTRAST"), $h("button", { "onclick": $v.hcToggle, "role": "switch", "aria-checked": $v.hcOn, "class": "b t sw" }, $h("span", { "class": "swl" }, "High contrast", $h("small", { "class": "mut" }, "Brighter text, stronger borders, solid panels")), $h("span", { "class": $v.hcSwClass, "aria-hidden": "true" }, $h("i", null))), $h("span", { "class": "grp hd" }, "Layout"), $h("span", { "class": "mono mut sh " + $v.flwOff }, "FLOWER IN PRACTICE"), $h("div", { "class": "seg flw " + $v.flwOff, "role": "group", "aria-label": "Flower in practice" }, $h("button", { "onclick": $v.flSide, "aria-pressed": $v.flSideOn, "class": $v.flSideClass }, $h("span", { "class": "fp", "aria-hidden": "true" }, $h("i", { "class": "mv" }), $h("i", { "class": "sv" }), $h("u", null)), "Side view"), $h("button", { "onclick": $v.flSame, "aria-pressed": $v.flSameOn, "class": $v.flSameClass }, $h("span", { "class": "fp sm", "aria-hidden": "true" }, $h("i", null), $h("u", null)), "Same as menu")), $h("span", { "class": "mono mut sh" }, "WRITING PAD"), $h("div", { "class": "seg seg3", "role": "group", "aria-label": "Writing pad position" }, $h("button", { "onclick": $v.posBelow, "aria-pressed": $v.posBelowOn, "class": $v.posBelowClass }, "Below"), $h("button", { "onclick": $v.posBeside, "aria-pressed": $v.posBesideOn, "class": $v.posBesideClass }, "Beside"), $h("button", { "onclick": $v.posAuto, "aria-pressed": $v.posAutoOn, "class": $v.posAutoClass }, "Auto")), $h("span", { "class": "mono mut sh" }, "CARD WIDTH"), $h("div", { "class": "pv", "aria-hidden": "true" }, $h("div", { "class": "pvcard", "style": $v.pvCardStyle }, $h("i", { "style": "width: 100%" }), $h("i", { "style": "width: 88%" }), $h("i", { "style": "width: 56%" }), $h("b", null))), $h("span", { "class": "mono mut pvcap", "role": "status" }, $v.pvCaption), $h("div", { "class": "seg", "role": "group", "aria-label": "Card width" }, $h("button", { "onclick": $v.widthA, "onpointerenter": $v.pvA, "onpointerleave": $v.pvOff, "onfocus": $v.pvA, "onblur": $v.pvOff, "aria-pressed": $v.wAOn, "class": $v.wAClass }, "Auto fit"), $h("button", { "onclick": $v.widthN, "onpointerenter": $v.pvN, "onpointerleave": $v.pvOff, "onfocus": $v.pvN, "onblur": $v.pvOff, "aria-pressed": $v.wNOn, "class": $v.wNClass }, "Narrow"), $h("button", { "onclick": $v.widthM, "onpointerenter": $v.pvM, "onpointerleave": $v.pvOff, "onfocus": $v.pvM, "onblur": $v.pvOff, "aria-pressed": $v.wMOn, "class": $v.wMClass }, "Medium"), $h("button", { "onclick": $v.widthW, "onpointerenter": $v.pvW, "onpointerleave": $v.pvOff, "onfocus": $v.pvW, "onblur": $v.pvOff, "aria-pressed": $v.wWOn, "class": $v.wWClass }, "Wide"))))), $h("div", { "class": "gowrap", "style": $v.goStyle }, $h("button", { "onclick": $v.openSetup, "aria-haspopup": "dialog", "class": "b p go" }, "Practice"), $h("button", { "onclick": $v.openCode, "aria-haspopup": "dialog", "class": "b t sm" }, "Load progress")), $h("div", { "class": "gowrap", "role": "alert", "style": $v.dataErrStyle }, $h("p", { "class": "dataerr" }, $v.dataErrText), $h("button", { "onclick": $v.retryData, "class": "b p go" }, "Try again"))), $h("div", { "class": "studyUI " + $v.sheetCls }, $h("div", { "class": "prog", "tabindex": "0", "role": "progressbar", "aria-label": "Mastery", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": $v.courseN, "aria-valuetext": $v.courseText }, $h("div", { "class": "bar" }, $h("div", { "style": $v.courseW })), $h("span", { "class": "pl", "style": $v.courseLbl }, $v.courseText)), $h("button", { "onclick": $v.back, "class": "b t sm backb" }, "← Menu"), $h("div", { "class": "revbar", "role": "status", "style": $v.revStyle }, $h("span", { "class": "mono mut cap" }, "EARLIER QUESTION · " + $v.revBack + " BACK"), $h("button", { "onclick": $v.toCurrent, "class": "b t sm" }, "Back to current")), $h("div", { "class": "topr" }, $h("div", { "class": "savepop " + $v.savepopCls }, $h("button", { "onclick": $v.openSave, "aria-haspopup": "dialog", "class": "b t sm saveb" }, $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.7", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M6 3.5h9.5L19.5 7.5v13H6a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5z" }), $h("path", { "d": "M8.5 3.5v5h6v-5M8.5 20.5v-6h7v6" })), "Save progress"), $h("div", { "role": "note", "class": "glass coach " + $v.coachCls }, $h("p", null, $h("b", null, "Save progress"), " gives you a code. On any device, choose ", $h("b", null, "Load progress"), " on the menu and enter it to pick up where you left off."), $h("button", { "onclick": $v.coachClose, "class": "b sm" }, "Got it"))), $h("div", { "class": "pop fold toL " + $v.toolsCls }, $h("button", { "onclick": $v.toolsToggle, "aria-expanded": $v.toolsOpen, "aria-controls": "ptools", "aria-label": "Tools", "data-tip": "Tools", "class": "b t ic tip" }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("rect", { "x": "4", "y": "4", "width": "6.5", "height": "6.5", "rx": "1.5" }), $h("rect", { "x": "13.5", "y": "4", "width": "6.5", "height": "6.5", "rx": "1.5" }), $h("rect", { "x": "4", "y": "13.5", "width": "6.5", "height": "6.5", "rx": "1.5" }), $h("rect", { "x": "13.5", "y": "13.5", "width": "6.5", "height": "6.5", "rx": "1.5" }))), $h("span", { "class": "live", "style": $v.liveDot, "aria-hidden": "true" }), $h("div", { "id": "ptools", "role": "toolbar", "aria-label": "Practice tools", "class": "glass row" }, $h("button", { "onclick": $v.padToggle, "aria-pressed": $v.padOn, "aria-label": "Writing pad (W)", "data-tip": "Writing pad · W", "class": $v.padBtnClass }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20z" }), $h("path", { "d": "M14 7l3 3" }))), $h("button", { "onclick": $v.formulasToggle, "aria-pressed": $v.formulasOn, "aria-label": "Formula sheet (F)", "data-tip": "Formula sheet · F", "class": $v.sheetBtnClass }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M6 3.5h9l3.5 3.5V20a.5.5 0 0 1-.5.5H6a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5z" }), $h("path", { "d": "M14.5 3.5V7.5h4" }), $h("path", { "d": "M9 12.5h1.6l1.4 4 2-7h1.5" }))), $h("button", { "onclick": $v.full, "aria-pressed": $v.fsPressed, "aria-label": $v.fsLabel, "data-tip": $v.fsTip, "class": "b t ic tip" }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": $v.fsPath }))), $h("span", { "class": "sep" }), $h("button", { "onclick": $v.popout, "style": $v.popStyle, "aria-label": "Pop out pad", "data-tip": "Pop out pad", "class": "b t ic tip" }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M14 4h6v6" }), $h("path", { "d": "M20 4l-8.5 8.5" }), $h("path", { "d": "M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" }))), $h("button", { "onclick": $v.gotIt, "aria-label": "I've got this type", "data-tip": "I've got this type", "class": "b t ic tip" }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("circle", { "cx": "12", "cy": "12", "r": "8.5" }), $h("path", { "d": "M8.3 12.3l2.5 2.5 5-5.3" }))), $h("span", { "class": "sep" }), $h("button", { "onclick": $v.psetToggle, "aria-expanded": $v.psetOpen, "aria-label": "Settings", "data-tip": "Settings", "class": $v.psetBtnClass }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("circle", { "cx": "12", "cy": "12", "r": "3" }), $h("path", { "d": "M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" })))), $h("div", { "role": "group", "aria-label": "Practice settings", "class": "glass dd r setdd pset " + $v.psetCls }, $h("span", { "class": "mono mut", "style": "padding: 6px 10px 2px" }, "SETTINGS"), $h("span", { "class": "grp hd" }, "Reading"), $h("span", { "class": "mono mut sh" }, "QUESTION SIZE"), $h("div", { "class": "szrow" }, $h("span", { "aria-hidden": "true", "style": "font-size: 12px" }, "A"), $h("input", { "type": "range", "min": "90", "max": "175", "step": "5", "value": $v.sizeVal, "oninput": $v.setSize, "onchange": $v.setSize, "onpointerdown": $v.sizeStart, "onpointerup": $v.sizeEnd, "onpointercancel": $v.sizeEnd, "onblur": $v.sizeEnd, "disabled": $v.sizeAuto, "aria-label": "Question size", "aria-valuetext": $v.sizeLabel, "class": "rng" }), $h("span", { "aria-hidden": "true", "style": "font-size: 18px" }, "A"), $h("span", { "class": "mono mut szv" }, $v.sizeLabel)), $h("div", { "class": "szpv " + $v.szpvCls, "aria-hidden": "true" }, $h("p", { "style": $v.szpvStyle }, $v.szpvText)), $h("button", { "onclick": $v.sizeAutoToggle, "aria-pressed": $v.sizeAutoOn, "class": $v.sizeAutoClass }, "Auto: widen for long questions"), $h("span", { "class": "mono mut sh" }, "READING FONT"), $h("button", { "onclick": $v.dysToggle, "role": "switch", "aria-checked": $v.dysOn, "class": "b t sw" }, $h("span", { "class": "swl" }, "Dyslexia-friendly", $h("small", { "class": "mut" }, "Atkinson Hyperlegible, whole interface")), $h("span", { "class": $v.dysSwClass, "aria-hidden": "true" }, $h("i", null))), $h("span", { "class": "mono mut sh" }, "CONTRAST"), $h("button", { "onclick": $v.hcToggle, "role": "switch", "aria-checked": $v.hcOn, "class": "b t sw" }, $h("span", { "class": "swl" }, "High contrast", $h("small", { "class": "mut" }, "Brighter text, stronger borders, solid panels")), $h("span", { "class": $v.hcSwClass, "aria-hidden": "true" }, $h("i", null))), $h("span", { "class": "grp hd" }, "Layout"), $h("span", { "class": "mono mut sh " + $v.flwOff }, "FLOWER IN PRACTICE"), $h("div", { "class": "seg flw " + $v.flwOff, "role": "group", "aria-label": "Flower in practice" }, $h("button", { "onclick": $v.flSide, "aria-pressed": $v.flSideOn, "class": $v.flSideClass }, $h("span", { "class": "fp", "aria-hidden": "true" }, $h("i", { "class": "mv" }), $h("i", { "class": "sv" }), $h("u", null)), "Side view"), $h("button", { "onclick": $v.flSame, "aria-pressed": $v.flSameOn, "class": $v.flSameClass }, $h("span", { "class": "fp sm", "aria-hidden": "true" }, $h("i", null), $h("u", null)), "Same as menu")), $h("span", { "class": "mono mut sh" }, "WRITING PAD"), $h("div", { "class": "seg seg3", "role": "group", "aria-label": "Writing pad position" }, $h("button", { "onclick": $v.posBelow, "aria-pressed": $v.posBelowOn, "class": $v.posBelowClass }, "Below"), $h("button", { "onclick": $v.posBeside, "aria-pressed": $v.posBesideOn, "class": $v.posBesideClass }, "Beside"), $h("button", { "onclick": $v.posAuto, "aria-pressed": $v.posAutoOn, "class": $v.posAutoClass }, "Auto")), $h("span", { "class": "mono mut sh" }, "CARD WIDTH"), $h("div", { "class": "pv", "aria-hidden": "true" }, $h("div", { "class": "pvcard", "style": $v.pvCardStyle }, $h("i", { "style": "width: 100%" }), $h("i", { "style": "width: 88%" }), $h("i", { "style": "width: 56%" }), $h("b", null))), $h("span", { "class": "mono mut pvcap", "role": "status" }, $v.pvCaption), $h("div", { "class": "seg", "role": "group", "aria-label": "Card width" }, $h("button", { "onclick": $v.widthA, "onpointerenter": $v.pvA, "onpointerleave": $v.pvOff, "onfocus": $v.pvA, "onblur": $v.pvOff, "aria-pressed": $v.wAOn, "class": $v.wAClass }, "Auto fit"), $h("button", { "onclick": $v.widthN, "onpointerenter": $v.pvN, "onpointerleave": $v.pvOff, "onfocus": $v.pvN, "onblur": $v.pvOff, "aria-pressed": $v.wNOn, "class": $v.wNClass }, "Narrow"), $h("button", { "onclick": $v.widthM, "onpointerenter": $v.pvM, "onpointerleave": $v.pvOff, "onfocus": $v.pvM, "onblur": $v.pvOff, "aria-pressed": $v.wMOn, "class": $v.wMClass }, "Medium"), $h("button", { "onclick": $v.widthW, "onpointerenter": $v.pvW, "onpointerleave": $v.pvOff, "onfocus": $v.pvW, "onblur": $v.pvOff, "aria-pressed": $v.wWOn, "class": $v.wWClass }, "Wide"))))), $h("article", { "class": "glass card " + $v.cardCls, "style": $v.cardStyle, "aria-label": "Question" }, $h("div", { "class": "qcol" }, $h("p", { "class": "mono mut repcap", "role": "status", "style": $v.repStyle }, $v.repText), $h("p", { "class": "qtext", "style": $v.qStyle }, $v.qText), $h("div", { "class": "qforms", "style": $v.qformsStyle }, $h("div", { "class": "qfl", "role": "list", "aria-label": "Formulas for this question" }, ($v.qForms || []).map((fm) => $h($F, null, $h("div", { "class": "qf", "role": "listitem" }, $h("span", { "class": "qff" }, fm.f), $h("span", { "class": "mono mut qfs" }, fm.src))))), $h("button", { "onclick": $v.formsToggle, "aria-label": "Hide formulas", "data-tip": "Hide formulas", "class": "b t ic tip qfh" }, $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M3 3l18 18" }), $h("path", { "d": "M10.6 6.1A9.6 9.6 0 0 1 12 6c5 0 8.5 4.6 9.5 6-.5.7-1.5 2-3 3.3M6.6 6.6C4.6 8 3.1 10 2.5 12c1 1.4 4.5 6 9.5 6 1.6 0 3-.4 4.3-1.1" }), $h("path", { "d": "M9.9 9.9a3 3 0 0 0 4.2 4.2" })))), $h("button", { "onclick": $v.formsToggle, "aria-expanded": "false", "class": "b t sm qfshow", "style": $v.qfShowStyle }, $h("svg", { "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M2.5 12c1-1.4 4.5-6 9.5-6s8.5 4.6 9.5 6c-1 1.4-4.5 6-9.5 6s-8.5-4.6-9.5-6z" }), $h("circle", { "cx": "12", "cy": "12", "r": "3" })), "Show formulas ", $h("span", { "class": "mono mut" }, $v.qfCount)), ($v.hintList || []).map((h) => $h($F, null, $h("p", { "class": "hintp" }, h.text))), $h("div", { "class": "ans", "style": $v.ansNumStyle }, $h("label", { "class": "lbl" }, $h("span", { "class": "mono mut cap" }, "VALUE"), $h("input", { "class": "f " + $v.colN, "aria-invalid": $v.numInvalid, "aria-describedby": "anserr", "value": $v.num, "onchange": $v.setNum, "oninput": $v.setNum, "readonly": $v.locked, "style": $v.numW })), $h("label", { "class": "lbl" }, $h("span", { "class": "mono mut cap" }, "UNIT"), $h("input", { "class": "f " + $v.colNu, "value": $v.unit, "onchange": $v.setUnit, "oninput": $v.setUnit, "readonly": $v.locked, "style": $v.unitW }))), $h("div", { "class": "ansmc", "role": "radiogroup", "aria-label": "Options", "style": $v.ansMcStyle }, ($v.mcOpts || []).map((o) => $h($F, null, $h("button", { "onclick": $v.pickMc, "data-k": o.k, "role": "radio", "aria-checked": o.on, "disabled": $v.locked, "class": o.cls }, $h("span", { "class": "mono ml" }, o.L), $h("span", { "class": "mt" }, o.t))))), $h("div", { "class": "ansmulti", "style": $v.ansMultiStyle }, $h("div", { "class": "part" }, $h("span", { "class": "ptl" }, $h("span", { "class": "mono mut" }, "(a)"), " " + $v.partAText), $h("div", { "class": "ans2" }, $h("label", { "class": "lbl" }, $h("span", { "class": "mono mut cap" }, "VALUE"), $h("input", { "class": "f " + $v.colA, "value": $v.numA, "oninput": $v.setNumA, "onchange": $v.setNumA, "readonly": $v.locked, "style": $v.numAW })), $h("label", { "class": "lbl" }, $h("span", { "class": "mono mut cap" }, "UNIT"), $h("input", { "class": "f " + $v.colAu, "value": $v.unitA, "oninput": $v.setUnitA, "onchange": $v.setUnitA, "readonly": $v.locked, "style": $v.unitAW })), $h("span", { "class": "pmark" }, $v.markA))), $h("div", { "class": "part" }, $h("span", { "class": "ptl" }, $h("span", { "class": "mono mut" }, "(b)"), " " + $v.partBText), $h("div", { "class": "ans2" }, $h("label", { "class": "lbl" }, $h("span", { "class": "mono mut cap" }, "VALUE"), $h("input", { "class": "f " + $v.colB, "value": $v.numB, "oninput": $v.setNumB, "onchange": $v.setNumB, "readonly": $v.locked, "style": $v.numBW })), $h("label", { "class": "lbl" }, $h("span", { "class": "mono mut cap" }, "UNIT"), $h("input", { "class": "f " + $v.colBu, "value": $v.unitB, "oninput": $v.setUnitB, "onchange": $v.setUnitB, "readonly": $v.locked, "style": $v.unitBW })), $h("span", { "class": "pmark" }, $v.markB)))), $h("p", { "id": "anserr", "class": "err", "role": "alert", "style": $v.errStyle }, $v.err), $h("div", { "class": "after", "style": $v.afterAnsStyle }, $h("span", { "class": "hd" }, "Model answer"), $h("ol", { "class": "steps" }, ($v.solSteps || []).map((st) => $h($F, null, $h("li", null, st.t)))), $h("p", { "class": "final" }, $v.solFinal)), $h("div", { "class": "after", "style": "flex: none; " + $v.afterAppealStyle }, $h("span", { "class": "hd" }, "Count this as right?"), $h("p", { "class": "anote" }, "Made a typo, or wrote a right answer another way? Add a quick reason and it counts as right."), $h("div", { "class": "arow" }, $h("textarea", { "class": "f ta", "rows": "1", "style": "min-height: 48px; padding: 11px 14px; flex: 1; min-width: 0; resize: none", "placeholder": "e.g. typo", "aria-label": "Reason", "value": $v.appealText, "oninput": $v.setAppeal, "onchange": $v.setAppeal }), $h("button", { "onclick": $v.selfMark, "class": "b", "style": "height: 48px; flex: none" }, "Count it as right")), $h("p", { "class": "amsg", "role": "status", "style": $v.appealMsgStyle }, $v.appealMsg)), $h("div", { "class": "acts " + $v.restCls, "style": $v.restRow }, $h("button", { "onclick": $v.primary, "class": "b p", "style": "padding: 0 24px" }, $v.checkLabel), $h("button", { "onclick": $v.hint, "disabled": $v.hintsDone, "class": "b" }, "Hint · " + $v.hintsLeft), $h("span", { "class": "navg" }, $h("button", { "onclick": $v.prev, "class": "b t prevb", "style": $v.prevStyle }, "‹ Previous"), $h("span", { "class": "pop skipw" }, $h("button", { "onclick": $v.next, "aria-expanded": $v.askOpen, "aria-haspopup": $v.askPop, "class": "b t" }, $v.skipLabel), $h("span", { "class": "glass askp " + $v.askCls, "role": "dialog", "aria-label": "Move on from this type?" }, $h("span", null, "Move on from this type?"), $h("span", { "class": "askb" }, $h("button", { "onclick": $v.moveOn, "class": "b p" }, "Move on"), $h("button", { "onclick": $v.again, "class": "b" }, "Another like this")))))), $h("div", { "class": "acts done", "style": $v.doneRow }, $h("span", { "role": "status", "class": "fb" }, $v.feedback), $h("button", { "onclick": $v.showAns, "aria-expanded": $v.ansOpen, "class": $v.ansBtnCls }, "Show answer"), $h("button", { "onclick": $v.showAppeal, "aria-expanded": $v.appealOpen, "class": $v.appealBtnCls, "style": $v.appealBtnStyle }, "Count as right"), $h("span", { "class": "navg" }, $h("button", { "onclick": $v.prev, "class": "b t prevb", "style": $v.prevStyle }, "‹ Previous"), $h("button", { "onclick": $v.primary, "class": "b p", "style": "padding: 0 24px" }, "Next question")))), $h("div", { "class": "padbox", "style": $v.padStyle }, $h("div", { "class": "padarea" }, $h("svg", { "class": "inksvg", "role": "img", "aria-label": "Writing pad" }, $h("g", { "class": "inkt", "fill": "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, $h("g", { "class": "selw" }), $h("g", { "class": "inkw" }), $h("g", { "class": "livet" }), $h("g", { "class": "liftw" }), $h("g", { "class": "livew" })), $h("g", { "class": "ov" })), $h("div", { "class": "inksb", "aria-hidden": "true" }, $h("i", null), $h("i", null)), $h("div", { "class": "inkui" }), $h("div", { "class": "glass padpill", "role": "toolbar", "aria-label": "Writing pad", "style": "left: 10px" }, $h("button", { "onclick": $v.undo, "disabled": $v.undoOff, "aria-label": "Undo", "data-tip": "Undo", "class": "b t ic tip" }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M9 14L4 9l5-5" }), $h("path", { "d": "M4 9h10.5a5.5 5.5 0 0 1 0 11H11" }))), $h("button", { "onclick": $v.clear, "disabled": $v.clearOff, "aria-label": "Clear page", "data-tip": "Clear page", "class": "b t ic tip" }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M4.5 7h15" }), $h("path", { "d": "M9.5 7V4.8a.8.8 0 0 1 .8-.8h3.4a.8.8 0 0 1 .8.8V7" }), $h("path", { "d": "M6.5 7l.8 12a1.2 1.2 0 0 0 1.2 1h7a1.2 1.2 0 0 0 1.2-1l.8-12" }))), $h("div", { "class": "pop fold toR " + $v.inkToolsCls }, $h("button", { "onclick": $v.inkToolsToggle, "aria-expanded": $v.inkToolsOpen, "aria-controls": "inktools", "aria-label": "Pen tools (" + $v.toolName + ")", "class": "b t ic on" }, $h("span", { "style": "" + $v.icPen + "; " + $v.penTint }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20z" }), $h("path", { "d": "M14 7l3 3" }))), $h("span", { "style": $v.icEr }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M8 20h12" }), $h("path", { "d": "M4.6 14.6l8.9-8.9a2 2 0 0 1 2.8 0l2.9 2.9a2 2 0 0 1 0 2.8L11 19.6H8.4l-3.8-3.8a.9.9 0 0 1 0-1.2z" }), $h("path", { "d": "M9 10.2l5.6 5.6" }))), $h("span", { "style": $v.icLa }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "stroke-dasharray": "3 3", "d": "M12 4.5c4.7 0 8.5 2.5 8.5 5.7s-3.8 5.8-8.5 5.8-8.500-2.600-8.500-5.800S7.300 4.500 12 4.500z" }), $h("path", { "d": "M7.500 15.200c-1.300.6-1.900 1.500-1.500 2.400.5 1 2.200.8 2.200 2.900" })))), $h("div", { "id": "inktools", "role": "toolbar", "aria-label": "Pen tools", "class": "glass row" }, $h("button", { "onclick": $v.toolPen, "aria-pressed": $v.penOn, "aria-label": "Pen", "data-tip": "Pen", "class": $v.penClass, "style": $v.penTint }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20z" }), $h("path", { "d": "M14 7l3 3" }))), $h("button", { "onclick": $v.toolEraser, "aria-pressed": $v.eraserOn, "aria-label": "Eraser", "data-tip": "Eraser", "class": $v.eraserClass }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M8 20h12" }), $h("path", { "d": "M4.6 14.6l8.9-8.9a2 2 0 0 1 2.8 0l2.9 2.9a2 2 0 0 1 0 2.8L11 19.6H8.4l-3.8-3.8a.9.9 0 0 1 0-1.2z" }), $h("path", { "d": "M9 10.2l5.6 5.6" }))), $h("button", { "onclick": $v.toolLasso, "aria-pressed": $v.lassoOn, "aria-label": "Select", "data-tip": "Select", "class": $v.lassoClass }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "stroke-dasharray": "3 3", "d": "M12 4.5c4.7 0 8.5 2.5 8.5 5.7s-3.8 5.8-8.5 5.8-8.500-2.600-8.500-5.800S7.300 4.500 12 4.500z" }), $h("path", { "d": "M7.500 15.200c-1.300.6-1.900 1.500-1.500 2.400.5 1 2.200.8 2.200 2.900" }))), $h("button", { "onclick": $v.fingerTog, "aria-pressed": $v.fingerOn, "aria-label": "Write with finger", "data-tip": "Write with finger", "class": $v.fingerClass, "style": $v.fingerStyle }, $h("svg", { "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, $h("path", { "d": "M9 12.500V5.700a1.600 1.600 0 0 1 3.200 0v5" }), $h("path", { "d": "M12.200 10.700a1.500 1.500 0 0 1 3 0v.8a1.500 1.500 0 0 1 3 0v3.700c0 3.300-2 5.300-5 5.300-2.500 0-3.700-1-5-3l-2.500-3.800c-.8-1.300.9-2.500 2-1.400L9 13.700" }))), $h("span", { "class": "zg" }, $h("span", { "class": "sep" }), $h("button", { "onclick": $v.zoomOut, "aria-label": "Zoom out", "data-tip": "Zoom out", "class": "b t ic tip" }, "−"), $h("button", { "onclick": $v.zoomHome, "aria-label": "Back to 100% and the start of the page", "data-tip": "Back to start", "class": "b t tip zl" }, "100%"), $h("button", { "onclick": $v.zoomIn, "aria-label": "Zoom in", "data-tip": "Zoom in", "class": "b t ic tip" }, "+"))))), $h("div", { "class": "mono mut", "style": $v.padHint }, "WRITE YOUR WORKING HERE"))))), $h("aside", { "class": "glass drawer " + $v.drawerClass, "aria-label": "Formula sheet", "aria-hidden": $v.drawerHidden }, $h("div", { "style": "display: flex; align-items: center; justify-content: space-between" }, $h("span", { "class": "hd" }, "Formula sheet"), $h("button", { "onclick": $v.formulasToggle, "aria-label": "Close formula sheet", "class": "b t ic" }, "✕")), ($v.sheetOn || []).map((x) => $h($F, null, $h("div", { "class": "fe" }, $h("span", null, x.f), $h("span", { "class": "mono mut" }, x.src)))), $h("span", { "class": "mono mut", "style": "" + $v.sheetOffStyle + "; padding-top: 18px; border-top: 1px solid var(--line)" }, "NOT ON THE SHEET"), ($v.sheetOff || []).map((x) => $h($F, null, $h("div", { "class": "fe" }, $h("span", null, x.f), $h("span", { "class": "mono mut" }, x.src))))), $h("div", { "class": "scrim " + $v.scrimCls, "onclick": $v.closeSheets, "aria-hidden": "true" }), $h("div", { "role": "dialog", "aria-modal": "true", "aria-labelledby": "setupT", "class": "glass sheet " + $v.setupCls }, $h("div", { "class": "shd" }, $h("h2", { "id": "setupT", "class": "hd" }, "Practice setup"), $h("button", { "onclick": $v.closeSheets, "aria-label": "Close", "class": "b t ic" }, "✕")), $h("span", { "class": "mono mut cap" }, "SECTIONS"), $h("div", { "class": "chips" }, ($v.secList || []).map((c) => $h($F, null, $h("button", { "onclick": $v.togSec, "data-k": c.k, "aria-pressed": c.on, "class": c.cls }, c.t)))), $h("span", { "class": "mono mut cap" }, "QUESTION TYPES"), $h("div", { "class": "chips" }, ($v.typeList || []).map((c) => $h($F, null, $h("button", { "onclick": $v.togType, "data-k": c.k, "aria-pressed": c.on, "class": c.cls }, c.t)))), $h("button", { "onclick": $v.togRepeat, "role": "switch", "aria-checked": $v.repeatOn, "class": "b t sw" }, $h("span", { "class": "swl" }, "Repeat until right", $h("small", { "class": "mut" }, "Brings a type back until you get it right. You can move on any time")), $h("span", { "class": $v.repeatSwCls, "aria-hidden": "true" }, $h("i", null))), $h("div", { "class": "rep", "style": $v.repNowStyle }, $h("span", null, $v.repNow), $h("button", { "onclick": $v.stopRep, "class": "b sm" }, "Stop repeating")), $h("div", { "style": $v.asideBoxStyle }, $h("span", { "class": "mono mut cap" }, "SET ASIDE"), ($v.asideList || []).map((a) => $h($F, null, $h("div", { "class": "prow" }, $h("span", { "class": "prn" }, a.t), $h("button", { "onclick": $v.bringBack, "data-k": a.k, "class": "b t sm", "style": "margin-left: auto" }, "Bring back")))), $h("button", { "onclick": $v.bringAll, "class": "b sm", "style": $v.bringAllStyle }, "Bring them all back")), $h("p", { "class": "err", "role": "alert", "style": $v.setupErrStyle }, $v.setupErr), $h("div", { "class": "arow", "style": "margin-top: 6px" }, $h("button", { "onclick": $v.start, "class": "b p", "style": "padding: 0 24px" }, "Start practice"), $h("button", { "onclick": $v.closeSheets, "class": "b t" }, "Cancel"))), $h("div", { "role": "dialog", "aria-modal": "true", "aria-labelledby": "progT", "class": "glass sheet wide " + $v.progCls }, $h("div", { "class": "shd" }, $h("h2", { "id": "progT", "class": "hd" }, "Progress"), $h("span", { "class": "mono mut", "style": "margin-left: auto; margin-right: 8px" }, $v.demoTag), $h("button", { "onclick": $v.closeSheets, "aria-label": "Close", "class": "b t ic" }, "✕")), $h("div", { "class": "pm" }, $h("div", { "class": "pmh" }, $h("span", null, "Course mastery"), $h("span", { "class": "mono" }, $v.courseP)), $h("div", { "class": "pbar" }, $h("div", { "style": $v.courseW })), $h("span", { "class": "mono mut", "style": "font-size: 11.5px" }, $v.countsLine)), $h("span", { "class": "mono mut cap" }, "SECTIONS"), ($v.progRows || []).map((r) => $h($F, null, $h("div", { "class": "prow" }, $h("span", { "class": "prn" }, r.t), $h("div", { "class": "pbar sm" }, $h("div", { "style": r.w })), $h("span", { "class": "mono mut" }, r.p), $h("button", { "onclick": $v.practiseSec, "data-k": r.k, "class": "b t sm" }, "Practise")))), $h("span", { "class": "mono mut cap" }, "SET-ASIDE TYPES"), $h("p", { "class": "anote", "style": $v.asideNoneStyle }, "None yet. Use “I've got this type” on a question to set it aside."), ($v.asideList || []).map((a) => $h($F, null, $h("div", { "class": "prow" }, $h("span", { "class": "prn" }, a.t), $h("button", { "onclick": $v.bringBack, "data-k": a.k, "class": "b t sm", "style": "margin-left: auto" }, "Bring back")))), $h("button", { "onclick": $v.bringAll, "class": "b sm", "style": $v.bringAllStyle }, "Bring them all back"), $h("span", { "class": "mono mut cap" }, "ANSWERS YOU COUNTED AS RIGHT"), $h("p", { "class": "anote", "style": $v.marksNone }, "None yet."), ($v.markRows || []).map((m) => $h($F, null, $h("div", { "class": "prow" }, $h("span", { "class": "prn", "style": "white-space: normal" }, m.t, $h("small", { "class": "mut", "style": "display: block" }, m.w)), $h("span", { "class": "mono mut", "style": "margin-left: auto" }, m.d))))), $h("div", { "role": "dialog", "aria-modal": "true", "aria-labelledby": "keysT", "class": "glass sheet keysheet " + $v.keysCls }, $h("div", { "class": "shd" }, $h("h2", { "id": "keysT", "class": "hd" }, "Shortcuts"), $h("button", { "onclick": $v.closeSheets, "aria-label": "Close", "class": "b t ic" }, "✕")), $h("div", { "class": "kcols" }, $h("div", null, $h("span", { "class": "mono mut cap" }, "ANSWERING"), $h("dl", { "class": "keys" }, $h("div", { "class": "kr" }, $h("dt", null, $h("kbd", null, "Enter")), $h("dd", null, "Go to the first empty box, then round the rest. Once they’re all full, check the answer. After that, next question.")), $h("div", { "class": "kr" }, $h("dt", null, $h("kbd", null, "↑"), $h("kbd", null, "↓")), $h("dd", null, "Move through multiple choice options")), $h("div", { "class": "kr" }, $h("dt", null, $h("kbd", null, "A"), $h("kbd", null, "B"), $h("kbd", null, "C"), $h("kbd", null, "D")), $h("dd", null, "Pick the option with that letter")), $h("div", { "class": "kr" }, $h("dt", null, $h("kbd", null, "H")), $h("dd", null, "Show a hint")), $h("div", { "class": "kr" }, $h("dt", null, $h("kbd", null, "N")), $h("dd", null, "Skip the question")), $h("div", { "class": "kr" }, $h("dt", null, $h("kbd", null, "←"), $h("kbd", null, "→")), $h("dd", null, "Previous question, or next once this one is marked")))), $h("div", null, $h("span", { "class": "mono mut cap" }, "TOOLS"), $h("dl", { "class": "keys" }, $h("div", { "class": "kr" }, $h("dt", null, $h("kbd", null, "W")), $h("dd", null, "Writing pad")), $h("div", { "class": "kr" }, $h("dt", null, $h("kbd", null, "F")), $h("dd", null, "Formula sheet")), $h("div", { "class": "kr" }, $h("dt", null, $h("kbd", null, $v.modKey), $h("kbd", null, "Z")), $h("dd", null, "Undo on the writing pad")), $h("div", { "class": "kr" }, $h("dt", null, $h("kbd", null, $v.modKey), $h("kbd", null, "C"), $h("kbd", null, "X"), $h("kbd", null, "V")), $h("dd", null, "Copy, cut or paste on the pad")), $h("div", { "class": "kr" }, $h("dt", null, $h("kbd", null, $v.modKey), $h("kbd", null, "D"), $h("kbd", null, "A")), $h("dd", null, "Duplicate, or select all")), $h("div", { "class": "kr" }, $h("dt", null, $h("kbd", null, "Del")), $h("dd", null, "Delete what’s selected on the pad")), $h("div", { "class": "kr" }, $h("dt", null, $h("kbd", null, "Esc")), $h("dd", null, "Leave an answer box, or close what’s open")), $h("div", { "class": "kr" }, $h("dt", null, $h("kbd", null, "P")), $h("dd", null, "Confetti")), $h("div", { "class": "kr" }, $h("dt", null, $h("kbd", null, "?")), $h("dd", null, "Open this list"))))), $h("p", { "class": "anote" }, "In a unit box, or a box with something in it, keys type as normal. Press Esc first to use them as shortcuts. On the pop-out pad, Enter, H, N and all the writing pad keys work too.")), $h("div", { "role": "dialog", "aria-modal": "true", "aria-labelledby": "saveT", "class": "glass sheet " + $v.saveCls }, $h("div", { "class": "shd" }, $h("h2", { "id": "saveT", "class": "hd" }, "Save your progress"), $h("button", { "onclick": $v.closeSheets, "aria-label": "Close", "class": "b t ic", "style": "margin-left: auto" }, "✕")), $h("p", { "class": "anote" }, "This code holds your progress and settings. Copy it, then on any device choose ", $h("b", { "class": "em" }, "Load progress"), " on the menu and enter it."), $h("div", { "class": "savecode mono", "aria-label": $v.codeSpoken }, $v.saveCode), $h("div", { "class": "saverow" }, $h("svg", { "class": "qr", "viewBox": $v.qrBox, "style": $v.qrStyle, "role": "img", "aria-label": "QR code: opens the drill with this progress", "shape-rendering": "crispEdges" }, $h("rect", { "width": "100%", "height": "100%", "fill": "#fff" }), $h("path", { "d": $v.qrPath, "fill": "#000" })), $h("div", { "class": "savebtns" }, $h("button", { "onclick": $v.copyCode, "data-autofocus": "", "class": "b" }, "Copy code"), $h("button", { "onclick": $v.copyLink, "class": "b", "style": $v.linkStyle }, "Copy link"), $h("span", { "class": "mono mut cap qrcap", "style": $v.qrStyle }, "SCAN ON ANOTHER DEVICE"))), $h("p", { "class": "anote" }, "Progress is also kept in this browser automatically. Keep the code for a new device, or in case your browser data is cleared.")), $h("div", { "role": "dialog", "aria-modal": "true", "aria-labelledby": "codeT", "class": "glass sheet " + $v.codeCls }, $h("div", { "class": "shd" }, $h("h2", { "id": "codeT", "class": "hd" }, "Load progress"), $h("button", { "onclick": $v.closeSheets, "aria-label": "Close", "class": "b t ic", "style": "margin-left: auto" }, "✕")), $h("p", { "class": "codeask", "role": "status", "style": $v.codeAskStyle }, $v.codeAsk), $h("p", { "class": "anote", "style": $v.codeHowStyle }, "Enter your save code to pick up where you left off. To get one, choose ", $h("b", { "class": "em" }, "Save progress"), " in the browser you used before."), $h("label", { "class": "mono mut cap", "for": "codeIn" }, "SAVE CODE"), $h("input", { "id": "codeIn", "data-autofocus": "", "class": "f codein", "autocomplete": "off", "autocapitalize": "characters", "spellcheck": "false", "placeholder": $v.codePh, "value": $v.codeIn, "oninput": $v.setCodeIn, "onkeydown": $v.codeKey, "aria-invalid": $v.codeBad, "aria-describedby": "codeErr" }), $h("p", { "id": "codeErr", "class": "err", "role": "alert", "style": $v.codeErrStyle }, $v.codeErr), $h("p", { "class": "anote" }, "This replaces the progress and settings in this browser. What’s here now is kept, so you can get it back from this window."), $h("div", { "class": "arow" }, $h("button", { "onclick": $v.loadCode, "class": "b p", "style": "padding: 0 24px" }, "Load"), $h("button", { "onclick": $v.closeSheets, "class": "b t" }, $v.codeNo)), $h("div", { "class": "prevrow", "style": $v.prevRowStyle }, $h("span", null, $v.prevRow), $h("button", { "onclick": $v.restorePrev, "class": "b sm" }, "Restore"))), $h("div", { "role": "status", "class": "glass toast " + $v.toastClass, "style": "font-size: 13px" }, $h("span", null, $v.toastText), $h("button", { "onclick": $v.toastUndo, "class": "b sm", "style": $v.toastUndoStyle, "tabindex": $v.toastUndoTab }, "Undo")), $h("div", { "role": "status", "class": "glass nudge " + $v.nudgeCls, "aria-hidden": $v.nudgeHidden }, $h("span", null, "Don't lose your progress: grab your latest save code."), $h("button", { "onclick": $v.nudgeShow, "class": "b sm", "tabindex": $v.nudgeTab }, "Show code"), $h("button", { "onclick": $v.nudgeClose, "aria-label": "Dismiss", "class": "b t ic sm", "tabindex": $v.nudgeTab }, "✕"))), $h("div", { "class": "wipe", "aria-hidden": "true", "style": $v.wipeStyle }))]; };
export default Component;
