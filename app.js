/* Built from src/. Don't edit this file. */
// virtual:page-component
import { Component } from "./preact.js";

// src/lib/storage.js
var KEYS = {
  // per course (see courseKey)
  progress: "flowerProgress",
  previousProgress: "flowerProgressPrev",
  repeating: "flowerStuck",
  seenQuestions: "flowerSeen",
  countedAsRight: "flowerMarks",
  // settings, shared by every course
  lightMode: "flowerLight",
  contrast: "flowerContrast",
  dyslexiaFont: "flowerDys",
  questionSize: "flowerQSize",
  padPosition: "flowerPadPos",
  cardWidth: "flowerCardW",
  formulasHidden: "flowerFormsHidden",
  flowerView: "flowerView",
  fingerWrites: "flowerFinger",
  // reminders
  lastSaveCode: "flowerLastCode",
  saveTipSeen: "flowerSaveSeen",
  // canvas demo only: the last result, for the pad on the next board
  demoResult: "flowerDrillResult"
}, courseKey = (name, courseId) => `${name}:${courseId & 255}`;
function read(key, fallback = null) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
  }
}
function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}
var writeJson = (key, value) => write(key, JSON.stringify(value)), readSwitch = (key) => read(key) === "1", writeSwitch = (key, on) => write(key, on ? "1" : "0");

// src/lib/view-helpers.js
var HIDDEN = "display: none", showIf = (condition) => condition ? "" : HIDDEN, yesNo = (condition) => condition ? "true" : "false", classIf = (condition, name) => condition ? name : "", buttonClass = (names, on = !1) => names + (on ? " on" : ""), choice = (name, classes, on) => ({
  [`${name}On`]: yesNo(on),
  [`${name}Class`]: buttonClass(classes, on)
}), prefersReducedMotion = () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches, prefersLight = () => !!window.matchMedia?.("(prefers-color-scheme: light)").matches, fullScreenView = () => {
  let isFull = !!document.fullscreenElement;
  return {
    isFullScreen: yesNo(isFull),
    fullScreenLabel: isFull ? "Exit full screen" : "Full screen",
    fullScreenIcon: isFull ? "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" : "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"
  };
};

// src/lib/light-mode.js
var isLightMode = () => {
  let chosen = read(KEYS.lightMode);
  return chosen === null ? prefersLight() : chosen === "1";
}, lightMode = {
  /** Follows the device until light or dark has been chosen here. */
  followSystemColours() {
    this.listen(window.matchMedia?.("(prefers-color-scheme: light)"), "change", (event) => {
      read(KEYS.lightMode) === null && this.setState({ light: event.matches });
    });
  }
};

// src/lib/mixin.js
function mixin(Class, ...groups) {
  for (let group of groups)
    for (let [name, property] of Object.entries(Object.getOwnPropertyDescriptors(group))) {
      if (Object.hasOwn(Class.prototype, name)) throw new Error(`"${name}" is defined twice in ${Class.name}`);
      Object.defineProperty(Class.prototype, name, { ...property, enumerable: !1 });
    }
}

// src/lib/lifetime.js
var lifetime = {
  beginLifetime() {
    this.mounted = !0, this.lifetimeEnd = new AbortController();
  },
  endLifetime() {
    this.mounted = !1, this.lifetimeEnd?.abort(), Object.keys(this.timers ?? {}).forEach((name) => this.cancel(name));
  },
  listen(target, event, handler, options = {}) {
    target?.addEventListener(event, handler, { ...options, signal: this.lifetimeEnd.signal });
  },
  /** Runs `action` once after `ms`. Starting a timer with the same name again replaces it. */
  after(name, ms, action) {
    this.cancel(name), this.timers[name] = { id: setTimeout(action, ms), clear: clearTimeout };
  },
  every(name, ms, action) {
    this.cancel(name), this.timers[name] = { id: setInterval(action, ms), clear: clearInterval };
  },
  cancel(name) {
    this.timers ??= {};
    let timer = this.timers[name];
    timer && timer.clear.call(window, timer.id), delete this.timers[name];
  }
};

// src/lib/environment.js
var isInsideClaude = () => /(^|\.)claudeusercontent\.com$/.test(location.hostname), isMac = () => /Mac|iP(hone|ad)/.test(navigator.platform);

// src/ink/strokes.js
var WHITE = "#fafafa", BLUE = "#5eb0ff", [X, Y, PRESSURE, LATE] = [0, 1, 2, 3], STEADY_WIDTH = 2.4, widthFor = (pressure) => pressure == null ? STEADY_WIDTH : Math.round((0.9 + 2.6 * pressure) * 5) / 5, isLate = (stroke) => !!stroke[0]?.[LATE], colourOf = (stroke) => isLate(stroke) ? BLUE : WHITE, xy = (point) => `${point[X].toFixed(1)} ${point[Y].toFixed(1)}`, moveTo = (point) => `M${xy(point)}`, lineTo = (point) => ` L${xy(point)}`, DOT = " l0.1 0";
function oncePerStroke(work) {
  let known = /* @__PURE__ */ new WeakMap();
  return (stroke) => (known.has(stroke) || known.set(stroke, work(stroke)), known.get(stroke));
}
var pathOf = oncePerStroke(
  (stroke) => moveTo(stroke[0]) + stroke.slice(1).map(lineTo).join("") + (stroke.length === 1 ? DOT : "")
), piecesOf = oncePerStroke((stroke) => {
  if (stroke[0][PRESSURE] == null || stroke.length === 1) return [[widthFor(stroke[0][PRESSURE]), pathOf(stroke)]];
  let pieces = [];
  for (let i = 1; i < stroke.length; i++) {
    let [from, to] = [stroke[i - 1], stroke[i]], width = widthFor((from[PRESSURE] + to[PRESSURE]) / 2), last = pieces.at(-1);
    last?.[0] === width ? last[1] += lineTo(to) : pieces.push([width, moveTo(from) + lineTo(to)]);
  }
  return pieces;
}), boundsOf = oncePerStroke((stroke) => {
  let bounds = { left: 1 / 0, top: 1 / 0, right: -1 / 0, bottom: -1 / 0 };
  for (let [x, y] of stroke)
    bounds.left = Math.min(bounds.left, x), bounds.top = Math.min(bounds.top, y), bounds.right = Math.max(bounds.right, x), bounds.bottom = Math.max(bounds.bottom, y);
  return bounds;
}), joinBounds = (a, b) => ({
  left: Math.min(a.left, b.left),
  top: Math.min(a.top, b.top),
  right: Math.max(a.right, b.right),
  bottom: Math.max(a.bottom, b.bottom)
}), boundsOfAll = (strokes) => strokes.length ? strokes.map(boundsOf).reduce(joinBounds) : null, round = (value) => Math.round(value * 100) / 100;
function copyStroke(stroke, { late, move = (point) => point }) {
  return stroke.map((point, i) => {
    let [x, y] = move(point), copied = [round(x), round(y)];
    return point[PRESSURE] != null && (copied[PRESSURE] = point[PRESSURE]), i === 0 && late ? markLate(copied) : copied;
  });
}
var markLate = (point) => [point[X], point[Y], point[PRESSURE] ?? null, 1];
function sameHandedIn(a, b) {
  let handedIn = (strokes) => strokes.filter((stroke) => stroke[0] && !isLate(stroke)), [first, second] = [handedIn(a), handedIn(b)];
  return first.length === second.length && first.every((stroke, i) => isSameStroke(stroke, second[i]));
}
var isSameStroke = (a, b) => a === b || pathOf(a) === pathOf(b);
function reuseStrokes(incoming, existing) {
  let key = (stroke) => (isLate(stroke) ? "late " : "") + pathOf(stroke), known = new Map(existing.map((stroke) => [key(stroke), stroke]));
  return cleanStrokes(incoming).map((stroke) => known.get(key(stroke)) ?? stroke);
}
var cleanStrokes = (strokes) => strokes.filter((stroke) => Array.isArray(stroke) && stroke.length);

// src/ink/geometry.js
var clamp = (value, low, high) => Math.max(low, Math.min(high, value)), distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), midpoint = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
function distanceToSegment(point, start, end) {
  let [dx, dy] = [end[0] - start[0], end[1] - start[1]], lengthSquared = dx * dx + dy * dy, along = lengthSquared ? clamp(((point[0] - start[0]) * dx + (point[1] - start[1]) * dy) / lengthSquared, 0, 1) : 0;
  return Math.hypot(point[0] - start[0] - along * dx, point[1] - start[1] - along * dy);
}
function touchesStroke(from, to, stroke, radius) {
  let side = (a, b, point) => (b[0] - a[0]) * (point[1] - a[1]) - (b[1] - a[1]) * (point[0] - a[0]);
  return stroke.some((start, i) => {
    let end = stroke[i + 1] ?? start, isNear = distanceToSegment(from, start, end) < radius || distanceToSegment(to, start, end) < radius || distanceToSegment(start, from, to) < radius || distanceToSegment(end, from, to) < radius, cross = side(from, to, start) * side(from, to, end) < 0 && side(start, end, from) * side(start, end, to) < 0;
    return isNear || cross;
  });
}
function isInside([x, y], polygon) {
  let inside = !1;
  return polygon.forEach(([ax, ay], i) => {
    let [bx, by] = polygon.at(i - 1);
    ay > y != by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax && (inside = !inside);
  }), inside;
}
function wordAround(stroke, strokes) {
  let heights = strokes.map(boundsOf).map((bounds) => Math.max(bounds.bottom - bounds.top, 6)).sort((a, b) => a - b), gap = clamp(heights[heights.length >> 1], 10, 40), word = /* @__PURE__ */ new Set([stroke]), box = boundsOf(stroke), grew = !0;
  for (; grew; ) {
    grew = !1;
    for (let candidate of strokes) {
      if (word.has(candidate)) continue;
      let bounds = boundsOf(candidate), isBeside = bounds.left - gap <= box.right && box.left - gap <= bounds.right, isOnLine = bounds.top - gap * 0.4 <= box.bottom && box.top - gap * 0.4 <= bounds.bottom;
      isBeside && isOnLine && (word.add(candidate), box = joinBounds(box, bounds), grew = !0);
    }
  }
  return [...word];
}

// src/ink/drawing.js
var SVG = "http://www.w3.org/2000/svg", SMALLEST_STEP = 0.6, SEND_EVERY = 40, ERASER_CURSOR = `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='26' height='26'><circle cx='13' cy='13' r='11.5' fill='none' stroke='%23888' stroke-width='1.5'/></svg>") 13 13, crosshair`;
function paintStrokes(group, strokes) {
  let paths = /* @__PURE__ */ new Map();
  for (let stroke of strokes)
    for (let [width, path] of piecesOf(stroke)) {
      let key = `${colourOf(stroke)} ${width}`;
      paths.has(key) || paths.set(key, []), paths.get(key).push(path);
    }
  let keys = [...paths.keys()].sort().reverse();
  for (; group.childNodes.length > keys.length; ) group.lastChild.remove();
  return keys.forEach((key, i) => {
    let element = group.childNodes[i] ?? group.appendChild(document.createElementNS(SVG, "path")), [colour, width] = key.split(" "), path = paths.get(key).join(" ");
    element.inkKey !== key && (element.inkKey = key, element.inkWidth = Number(width), element.setAttribute("stroke", colour), element.setAttribute("stroke-width", width)), element.inkPath !== path && (element.inkPath = path, element.setAttribute("d", path));
  }), keys.length;
}
var drawing = {
  drawPadSoon() {
    this.drawFrame ??= requestAnimationFrame(() => {
      this.drawFrame = null, this.drawPad();
    });
  },
  drawPad() {
    let svg = document.querySelector(".inksvg");
    svg && (svg !== this.svg && this.attachPad(svg), this.draftStrokes === this.state.strokes && (this.draftStrokes = null), this.noticeNewQuestion(), this.noticeMarking(), this.drawFinishedInk(), svg.style.cursor = this.state.tool === "eraser" ? ERASER_CURSOR : "crosshair");
  },
  noticeNewQuestion() {
    let question = this.padQuestion();
    question !== this.drawnQuestion && (this.drawnQuestion = question, this.drawnResult = this.state.result, this.action && this.dropAction(), this.draftStrokes = null, this.selected = null, this.closeMenu(), this.showIncomingStroke(null), this.setView(this.view.zoom, 0, 0));
  },
  noticeMarking() {
    this.state.result !== this.drawnResult && (this.drawnResult = this.state.result, this.selected = null, this.closeMenu(), this.action && !["write", "pan"].includes(this.action.kind) && this.dropAction());
  },
  drawFinishedInk() {
    let strokes = this.strokes(), group = this.svg.querySelector(".inkw");
    if (this.drawnStrokes === strokes && this.drawnLifted === this.lifted && group.childNodes.length === this.drawnPaths) {
      this.drawOverlay();
      return;
    }
    let lifted = new Set(this.lifted);
    this.drawnPaths = paintStrokes(
      group,
      strokes.filter((stroke) => !lifted.has(stroke))
    ), this.drawnStrokes !== strokes && (this.inkBounds = boundsOfAll(strokes), this.wipeCurrentStroke(), this.dropLostSelection(strokes)), this.drawnStrokes = strokes, this.drawnLifted = this.lifted, this.paintView();
  },
  /** Selected strokes can go: undone, erased, or removed in the other window. */
  dropLostSelection(strokes) {
    if (!this.selected) return;
    let present = new Set(strokes), left = this.selected.filter((stroke) => present.has(stroke));
    left.length !== this.selected.length && (this.selected = left.length ? left : null);
  },
  // ---- the stroke being written: only its newest piece is touched, however long it gets
  startStroke(point) {
    this.currentStroke = [this.state.result ? markLate(point) : point], this.redrawCurrentStroke();
  },
  redrawCurrentStroke() {
    this.liveGroup = this.svg.querySelector(".livew"), this.liveGroup.textContent = "", this.liveGroup.setAttribute("stroke", isLate(this.currentStroke) ? BLUE : WHITE), this.livePiece = null, this.livePoints = 0, this.sentPoints = 0, this.drawCurrentStroke();
  },
  wipeCurrentStroke() {
    !this.currentStroke && this.liveGroup && (this.liveGroup.textContent = "");
  },
  extendStroke(point) {
    distance(point, this.currentStroke.at(-1)) < SMALLEST_STEP / this.view.zoom || (this.currentStroke.push(point), this.drawCurrentStroke());
  },
  drawCurrentStroke() {
    this.liveFrame ??= requestAnimationFrame((time) => {
      this.liveFrame = null, !(!this.currentStroke || !this.liveGroup) && (this.drawNewPoints(this.currentStroke), this.sendCurrentStroke(this.currentStroke, time));
    });
  },
  drawNewPoints(stroke) {
    for (this.livePoints || (this.addLivePiece(widthFor(stroke[0][2]), moveTo(stroke[0]) + DOT), this.livePoints = 1); this.livePoints < stroke.length; this.livePoints++) {
      let [from, to] = [stroke[this.livePoints - 1], stroke[this.livePoints]], width = widthFor(to[2] == null ? null : ((from[2] ?? to[2]) + to[2]) / 2);
      this.livePiece.width === width ? this.livePiece.path += lineTo(to) : this.addLivePiece(width, moveTo(from) + lineTo(to));
    }
    this.finishLivePiece();
  },
  addLivePiece(width, path) {
    this.finishLivePiece();
    let element = this.liveGroup.appendChild(document.createElementNS(SVG, "path"));
    element.setAttribute("stroke-width", width), this.livePiece = { element, width, path };
  },
  finishLivePiece() {
    this.livePiece?.element.setAttribute("d", this.livePiece.path);
  },
  sendCurrentStroke(stroke, time) {
    time - this.sentAt < SEND_EVERY || (this.sentAt = time, this.sendToOtherPad({ writing: { from: this.sentPoints, points: stroke.slice(this.sentPoints) } }), this.sentPoints = stroke.length);
  }
};

// src/ink/action-bar.js
var GLOW_WIDTH = 7, HIDE_GLOW_ABOVE = 200, FRAME_GAP = 8, EDGE = 4, GAP = 12, BELOW_PAD = 60, NO_DRAG = { scale: 1, x: 0, y: 0 }, actionBar = {
  drawOverlaySoon() {
    this.overlayFrame ??= requestAnimationFrame(() => {
      this.overlayFrame = null, this.drawOverlay();
    });
  },
  drawOverlay() {
    if (!this.svg) return;
    let isDragging = !!(this.action && this.lifted), drag = isDragging ? this.dragTransform(this.action) : NO_DRAG;
    this.drawLifted(isDragging, drag), this.drawGlow(isDragging, drag);
    let frame = this.selected && this.draggedFrame(isDragging ? drag : null), overlay = this.svg.querySelector(".ov"), markup = this.loopMarkup() + (frame ? this.frameMarkup(frame) : "");
    (this.drawnOverlay !== markup || !overlay.firstChild) && (this.drawnOverlay = markup, overlay.innerHTML = markup), this.drawBar(this.action || this.menu ? null : frame);
  },
  loopMarkup() {
    return this.action?.kind !== "loop" || !this.action.moved ? "" : `<path d="M${this.action.points.map(
      (point) => this.toScreen(point).map((value) => value.toFixed(1)).join(" ")
    ).join("L")}" stroke-dasharray="5 4"/>`;
  },
  frameMarkup({ left, top, right, bottom }) {
    let size = `width="${right - left}" height="${bottom - top}"`, markup = `<rect x="${left}" y="${top}" ${size} rx="6" stroke-dasharray="6 4"/>`;
    if (!this.editableSelection().length) return markup;
    for (let [x, y] of [
      [left, top],
      [right, top],
      [right, bottom],
      [left, bottom]
    ])
      markup += `<circle cx="${x}" cy="${y}" r="5.5" fill="#000"/>`;
    return markup;
  },
  /** The frame, moved along with a drag. */
  draggedFrame(drag) {
    let frame = this.selectionFrame();
    if (!drag || !frame) return frame;
    let { zoom, x, y } = this.view, move = (value, origin, shift) => ((value - origin) / zoom * drag.scale + shift) * zoom + origin;
    return {
      left: move(frame.left + FRAME_GAP, x, drag.x) - FRAME_GAP,
      top: move(frame.top + FRAME_GAP, y, drag.y) - FRAME_GAP,
      right: move(frame.right - FRAME_GAP, x, drag.x) + FRAME_GAP,
      bottom: move(frame.bottom - FRAME_GAP, y, drag.y) + FRAME_GAP
    };
  },
  /** Strokes being dragged are painted once, when they are picked up. After that they only move. */
  drawLifted(isDragging, { scale, x, y }) {
    let group = this.svg.querySelector(".liftw");
    if (!isDragging) {
      this.paintedLifted && (group.textContent = ""), this.paintedLifted = null;
      return;
    }
    this.paintedLifted !== this.lifted && (this.paintedLifted = this.lifted, this.paintedScale = 1, paintStrokes(group, this.lifted)), this.paintedScale !== scale && (this.paintedScale = scale, group.childNodes.forEach((path) => path.setAttribute("stroke-width", path.inkWidth / scale))), group.setAttribute("transform", toTransform({ scale, x, y }));
  },
  /** A soft glow behind what is selected. The ink keeps its colour. */
  drawGlow(isDragging, drag) {
    let group = this.svg.querySelector(".selw");
    this.glowingSelection !== this.selected && (this.glowingSelection = this.selected, group.innerHTML = this.selected ? `<path d="${this.selected.map(pathOf).join(" ")}"/>` : ""), this.selected && (group.setAttribute("stroke-width", 2.4 + GLOW_WIDTH / this.view.zoom / drag.scale), group.setAttribute("transform", toTransform(drag)), group.style.display = isDragging && this.selected.length > HIDE_GLOW_ABOVE ? "none" : "");
  },
  // ---- the bar next to a selection
  drawBar(frame) {
    let canEdit = this.editableSelection().length > 0, contents = frame ? `${canEdit ? "edit" : "copy"}${this.clipboard ? " paste" : ""}` : "";
    (contents !== (this.barContents ?? "") || this.bar && !this.bar.isConnected) && (this.bar?.remove(), this.bar = null, this.barContents = contents, frame && (this.bar = this.buildBar(canEdit))), frame && this.placeBar(frame);
  },
  buildBar(canEdit) {
    let shortcut = (key) => (isMac() ? "⌘" : "Ctrl+") + key, items = [
      canEdit && { command: "delete", label: "Delete", shortcut: "Del" },
      canEdit && { command: "duplicate", label: "Duplicate", shortcut: shortcut("D") },
      canEdit && { command: "cut", label: "Cut", shortcut: shortcut("X") },
      { command: "copy", label: "Copy", shortcut: shortcut("C") },
      this.clipboard && { command: "paste", label: "Paste", shortcut: shortcut("V") }
    ];
    return this.buildPanel(items.filter(Boolean), { role: "toolbar", label: "Selection" });
  },
  /** Above the selection, or else below it, or else beside it: it never hides what is selected. */
  placeBar({ left, top, right, bottom }) {
    let { clientWidth: padWidth, clientHeight: padHeight } = this.padHost, { offsetWidth: width, offsetHeight: height } = this.bar, lowest = padHeight - height - EDGE, x = Math.max(EDGE, Math.min((left + right - width) / 2, padWidth - width - EDGE)), y = top - GAP - height, fitsAbove = y >= EDGE, fitsBelow = bottom + GAP <= lowest;
    if (!fitsAbove && fitsBelow && (y = bottom + GAP), !fitsAbove && !fitsBelow) {
      let middle = Math.max(EDGE, Math.min((top + bottom - height) / 2, lowest)), roomBelowPad = this.padHost.closest(".card") ? BELOW_PAD : 0;
      right + GAP + width <= padWidth - EDGE ? [x, y] = [right + GAP, middle] : left - GAP - width >= EDGE ? [x, y] = [left - GAP - width, middle] : y = bottom + GAP + height <= padHeight + roomBelowPad ? bottom + GAP : lowest;
    }
    place(this.bar, x, Math.max(EDGE, y));
  },
  // ---- the menu: press and hold, or right-click
  openMenu(screenPoint) {
    this.closeMenu();
    let stroke = this.selected ? null : this.strokeAt(screenPoint);
    stroke && (this.selected = wordAround(stroke, this.strokes()));
    let canEdit = this.editableSelection().length > 0, items = [
      this.clipboard && { command: "paste", label: "Paste here" },
      this.strokes().length && { command: "all", label: "Select all" },
      this.selected && { command: "copy", label: "Copy" },
      canEdit && { command: "cut", label: "Cut" },
      canEdit && { command: "duplicate", label: "Duplicate" },
      canEdit && { command: "delete", label: "Delete" }
    ].filter(Boolean);
    if (!items.length) return;
    let at = this.toPage(screenPoint);
    this.menu = this.buildPanel(items, { role: "menu", label: "Writing", at });
    let { clientWidth: padWidth, clientHeight: padHeight } = this.padHost;
    this.menu.offsetHeight > padHeight - 2 * EDGE && this.menu.classList.remove("col");
    let x = clamp(screenPoint[0] + 8, EDGE, Math.max(EDGE, padWidth - this.menu.offsetWidth - EDGE)), y = clamp(screenPoint[1] + 8, EDGE, Math.max(EDGE, padHeight - this.menu.offsetHeight - EDGE));
    place(this.menu, x, y), this.closeMenuOutside = (event) => {
      !this.menu || this.menu.contains(event.target) || (this.closeMenu(), this.drawOverlay());
    }, document.addEventListener("pointerdown", this.closeMenuOutside, !0), this.drawOverlay();
  },
  closeMenu() {
    this.menu && (this.menu.remove(), this.menu = null, document.removeEventListener("pointerdown", this.closeMenuOutside, !0));
  },
  buildPanel(items, { role, label, at = null }) {
    let isMenu = role === "menu", panel = document.createElement("div");
    panel.className = `glass inkbar${isMenu ? " col" : ""}`, panel.setAttribute("role", role), panel.setAttribute("aria-label", label);
    for (let { command, label: text, shortcut } of items) {
      let button = document.createElement("button");
      button.type = "button", button.className = `btn btn-quiet${command === "delete" ? " del" : ""}`, button.textContent = text, isMenu && button.setAttribute("role", "menuitem"), shortcut && (button.title = shortcut), button.addEventListener("click", () => this.runSelectionCommand(command, at)), panel.append(button);
    }
    return panel.addEventListener("mousedown", (event) => event.preventDefault()), this.padHost.querySelector(".inkui").appendChild(panel);
  }
}, toTransform = ({ scale, x, y }) => `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(4)})`;
function place(element, x, y) {
  element.style.left = `${Math.round(x)}px`, element.style.top = `${Math.round(y)}px`;
}

// src/ink/editing.js
var UNDO_STEPS = 100, editing = {
  startPad() {
    this.view = { zoom: 1, x: 0, y: 0 }, this.touches = /* @__PURE__ */ new Map(), this.action = null, this.currentStroke = null, this.selected = null, this.clipboard = null;
  },
  /** What is on the page now. An edit is visible at once, before the state has caught up with it. */
  strokes() {
    return this.draftStrokes ?? this.state.strokes;
  },
  /** Once a question is marked, the work handed in never changes. Only ink written after that can be edited. */
  canEdit(stroke) {
    return !this.state.result || isLate(stroke);
  },
  commitStrokes(strokes) {
    let before = this.strokes();
    strokes !== before && (this.draftStrokes = strokes, this.setState({ history: [...this.state.history, before].slice(-UNDO_STEPS), strokes }), this.drawPad());
  },
  canUndo() {
    let shared = this.sharedUndo();
    if (shared !== null) return shared;
    let { history: history2, result, strokes } = this.state;
    return history2.length ? !result || sameHandedIn(history2.at(-1), strokes) : !1;
  },
  /** The main page keeps the one history for both windows; the pop-out asks it to undo. */
  undoStroke() {
    if (!this.canUndo() || this.action) return;
    if (this.selected = null, this.sharedUndo() !== null) {
      this.sendToOtherPad({ command: "undo" });
      return;
    }
    let { history: history2 } = this.state;
    this.draftStrokes = null, this.setState({ strokes: history2.at(-1), history: history2.slice(0, -1) });
  },
  clearPage() {
    let strokes = this.strokes(), kept = this.state.result ? strokes.filter((stroke) => !isLate(stroke)) : [];
    this.selected = null, kept.length !== strokes.length && this.commitStrokes(kept);
  }
};

// src/ink/view.js
var SMALLEST_ZOOM = 0.15, LARGEST_ZOOM = 4, ZOOM_STEPS = [0.15, 0.2, 0.25, 0.33, 0.5, 0.67, 0.8, 1, 1.25, 1.5, 2, 2.5, 3, 4], PATTERN_SIZE = 56, NOTHING_WRITTEN = { left: 0, top: 0, right: 0, bottom: 0 }, limitZoom = (zoom) => clamp(zoom, SMALLEST_ZOOM, LARGEST_ZOOM), view = {
  screenPoint(event) {
    return [event.clientX - this.padRect.left, event.clientY - this.padRect.top];
  },
  toPage([x, y]) {
    return [(x - this.view.x) / this.view.zoom, (y - this.view.y) / this.view.zoom];
  },
  toScreen([x, y]) {
    return [x * this.view.zoom + this.view.x, y * this.view.zoom + this.view.y];
  },
  padCentre() {
    return [this.padHost.clientWidth / 2, this.padHost.clientHeight / 2];
  },
  setView(zoom, x, y) {
    let width = this.padHost?.clientWidth || 600, height = this.padHost?.clientHeight || 300, ink = this.inkBounds ?? NOTHING_WRITTEN, limit = (offset, size, inkEnd) => Math.min(0, Math.max(offset, 0.25 * size - Math.max(inkEnd, size)));
    this.view.zoom = limitZoom(zoom), this.view.x = limit(x, width, ink.right * this.view.zoom), this.view.y = limit(y, height, ink.bottom * this.view.zoom), this.viewFrame ??= requestAnimationFrame(() => {
      this.viewFrame = null, this.paintView();
    });
  },
  /** Zooms with the point under `screenPoint` staying where it is. */
  zoomAt(screenPoint, zoom) {
    let [pageX, pageY] = this.toPage(screenPoint), limited = limitZoom(zoom);
    this.setView(limited, screenPoint[0] - pageX * limited, screenPoint[1] - pageY * limited);
  },
  zoomIn() {
    let next = ZOOM_STEPS.find((step) => step > this.view.zoom + 0.01) ?? LARGEST_ZOOM;
    this.zoomAt(this.padCentre(), next);
  },
  zoomOut() {
    let next = ZOOM_STEPS.findLast((step) => step < this.view.zoom - 0.01) ?? SMALLEST_ZOOM;
    this.zoomAt(this.padCentre(), next);
  },
  paintView() {
    if (!this.svg) return;
    let { zoom, x, y } = this.view, move = `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${zoom.toFixed(4)})`;
    this.svg.querySelector(".inkt").setAttribute("transform", move);
    let pattern = PATTERN_SIZE * zoom;
    for (; pattern < 28; ) pattern *= 2;
    this.padHost.style.backgroundSize = `${pattern.toFixed(2)}px ${pattern.toFixed(2)}px`, this.padHost.style.backgroundPosition = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    let label = document.querySelector(".zl");
    label && (label.textContent = `${Math.round(zoom * 100)}%`), this.paintScrollMarks(), this.drawOverlay();
  },
  /** Thin marks along the edges: where you are on the page. */
  paintScrollMarks() {
    let [vertical, horizontal] = this.padHost.querySelectorAll(".inksb i");
    if (!horizontal) return;
    let { zoom, x, y } = this.view, ink = this.inkBounds ?? NOTHING_WRITTEN, mark = (size, offset, inkEnd) => {
      let total = Math.max(size - offset, inkEnd * zoom), length = Math.max(24, size * size / total);
      return { needed: total > size + 2, length, start: -offset / (total - size) * (size - length) };
    }, down = mark(this.padHost.clientHeight, y, ink.bottom), across = mark(this.padHost.clientWidth, x, ink.right);
    vertical.style.cssText = down.needed ? `right:3px;width:3px;height:${down.length}px;top:${down.start}px` : "display:none", horizontal.style.cssText = across.needed ? `bottom:3px;height:3px;width:${across.length}px;left:${across.start}px` : "display:none";
  },
  /** Moves the page. With `spillOver`, what the pad can't take scrolls the card behind it. Returns whether the pad moved. */
  panBy(dx, dy, { spillOver = !1 } = {}) {
    let before = { ...this.view };
    this.setView(before.zoom, before.x + dx, before.y + dy);
    let left = dy - (this.view.y - before.y), card = spillOver && Math.abs(left) > 0.5 && this.padHost.closest(".card");
    return card && (card.scrollTop -= left), Math.abs(this.view.x - before.x) > 0.01 || Math.abs(this.view.y - before.y) > 0.01;
  },
  /** Carries on after a flick, slowing down. Speeds are in pixels per ms. */
  glide(speedX, speedY) {
    if (this.stopGliding(), prefersReducedMotion()) return;
    let last = performance.now(), step = (now) => {
      let elapsed = clamp(now - last, 0, 40), friction = Math.pow(0.94, elapsed / 16);
      last = now, speedX *= friction, speedY *= friction, !(Math.abs(speedX) + Math.abs(speedY) < 0.03) && (this.panBy(speedX * elapsed, speedY * elapsed, { spillOver: !0 }), this.glideFrame = requestAnimationFrame(step));
    };
    this.glideFrame = requestAnimationFrame(step);
  },
  stopGliding() {
    cancelAnimationFrame(this.glideFrame ?? 0);
  }
};

// src/ink/gestures.js
var HOLD_TIME = 480, TAP_TIME = 350, TAP_WOBBLE = 12, TAP_REACH = 14, FLICK_TIME = 80, gestures = {
  /** Returns true if the finger was dealt with here, false if it should act like a pen. */
  fingerDown(event) {
    let point = this.screenPoint(event);
    if (this.touches.set(event.pointerId, point), this.touches.size > 1)
      return this.forgetTap(), this.action && this.dropAction(), this.startGesture(), !0;
    this.startTap(event.pointerId, point);
    let dragsSelection = this.selectionGripAt(point);
    return this.state.finger === "write" || dragsSelection ? !1 : (this.startGesture(), !0);
  },
  fingerMove(event) {
    if (!this.touches.has(event.pointerId)) return !1;
    let point = this.screenPoint(event);
    return this.touches.set(event.pointerId, point), this.tap?.pointer === event.pointerId && distance(point, this.tap.point) > TAP_WOBBLE && this.forgetTap(), this.gesture ? (this.continueGesture(), !0) : !1;
  },
  fingerUp(event, lifted) {
    if (!this.touches.has(event.pointerId)) return !1;
    let point = this.touches.get(event.pointerId), { tap, gesture } = this;
    return this.touches.delete(event.pointerId), tap?.pointer === event.pointerId && (this.forgetTap(), lifted && gesture && performance.now() - tap.startedAt < TAP_TIME) ? (this.gesture = null, this.selectWordAt(point), !0) : (gesture && this.endGesture(gesture, lifted), !1);
  },
  // ---- one finger scrolls, two fingers zoom
  startGesture() {
    let [first, second] = this.touches.values(), now = performance.now();
    this.gesture = {
      startedAt: this.gesture?.startedAt ?? now,
      viewBefore: this.gesture?.viewBefore ?? { ...this.view },
      movedAt: now
    }, second ? Object.assign(this.gesture, {
      kind: "zoom",
      spread: distance(first, second) || 1,
      zoom: this.view.zoom,
      pagePoint: this.toPage(midpoint(first, second))
    }) : Object.assign(this.gesture, { kind: "scroll", first, last: first, speedX: 0, speedY: 0 });
  },
  continueGesture() {
    let [first, second] = this.touches.values();
    this.gesture.kind === "scroll" ? this.scrollWithFinger(first) : second && this.zoomWithFingers(first, second);
  },
  scrollWithFinger(point) {
    let { gesture } = this, now = performance.now(), elapsed = Math.max(1, now - gesture.movedAt), [dx, dy] = [point[0] - gesture.last[0], point[1] - gesture.last[1]];
    this.panBy(dx, dy, { spillOver: !0 }), gesture.speedX = 0.7 * gesture.speedX + 0.3 * dx / elapsed, gesture.speedY = 0.7 * gesture.speedY + 0.3 * dy / elapsed, gesture.last = point, gesture.movedAt = now, this.explainFinger(distance(point, gesture.first));
  },
  zoomWithFingers(first, second) {
    let { gesture } = this, zoom = limitZoom(gesture.zoom * distance(first, second) / gesture.spread), [middleX, middleY] = midpoint(first, second);
    this.setView(zoom, middleX - gesture.pagePoint[0] * zoom, middleY - gesture.pagePoint[1] * zoom);
  },
  endGesture(gesture, lifted) {
    if (this.touches.size) {
      this.startGesture();
      return;
    }
    this.gesture = null, lifted && gesture.kind === "scroll" && performance.now() - gesture.movedAt < FLICK_TIME && this.glide(gesture.speedX, gesture.speedY);
  },
  /** Once, for someone who seems to be trying to write with a finger. */
  explainFinger(moved) {
    this.penWasUsed || this.fingerExplained || this.strokes().length || moved <= 30 || (this.fingerExplained = !0, this.say("One finger moves the page. To write with it, turn on Write with finger in the pen tools."));
  },
  // ---- taps
  startTap(pointer, point) {
    this.forgetTap(), this.tap = { pointer, point, startedAt: performance.now() }, this.after("holdTap", HOLD_TIME, () => this.holdTap());
  },
  forgetTap() {
    this.cancel("holdTap"), this.tap = null;
  },
  holdTap() {
    if (!this.tap) return;
    let { point } = this.tap;
    this.forgetTap(), this.action && this.dropAction(), this.gesture = null, this.touches.clear(), this.openMenu(point);
  },
  selectWordAt(point) {
    if (this.selected && this.selectionGripAt(point)) return;
    let stroke = this.strokeAt(point);
    this.selected = stroke ? wordAround(stroke, this.strokes()) : null, this.drawOverlay();
  },
  /** The topmost stroke under a screen point. */
  strokeAt(screenPoint) {
    let point = this.toPage(screenPoint), reach = TAP_REACH / this.view.zoom;
    return this.strokes().findLast((stroke) => {
      let { left, top, right, bottom } = boundsOf(stroke);
      return point[0] > left - reach && point[0] < right + reach && point[1] > top - reach && point[1] < bottom + reach && touchesStroke(point, point, stroke, reach);
    });
  }
};

// src/ink/shapes.js
var SMALLEST = 36, SHORTEST_LINE = 8, WORST_FIT = 0.05, POINT_SPACING = 8, SAMPLES = 48, average = (list) => list.reduce((sum, value) => sum + value, 0) / list.length, round2 = (value) => Math.round(value * 100) / 100;
function recogniseShape(stroke, zoom) {
  let bounds = boundsOf([...stroke]), width = bounds.right - bounds.left, height = bounds.bottom - bounds.top, size = Math.hypot(width, height);
  if (size * zoom < SMALLEST || stroke.length < 4) return null;
  let pressure = averagePressure(stroke), [first, last] = [stroke[0], stroke.at(-1)], gap = distance(first, last), bend = Math.max(...stroke.map((point) => distanceToSegment(point, first, last)));
  if (gap > 0.8 * size && bend < 0.08 * gap) {
    let points = straightLine(first, last, { pressure, zoom });
    return points && { kind: "line", points };
  }
  let isClosed = gap <= 0.3 * size, isFlat = Math.min(width, height) < 0.12 * size;
  if (!isClosed || isFlat) return null;
  let samples = evenSamples(stroke), best = [
    fitTriangle(samples, size),
    fitRectangle(samples, size, bounds),
    fitEllipse(samples, size, bounds)
  ].reduce((a, b) => b.error < a.error ? b : a);
  if (best.error > WORST_FIT) return null;
  let corners = best.corners();
  return { kind: best.kind, points: spacedPoints([...corners, corners[0]], pressure) };
}
function straightLine(from, to, { pressure, zoom }) {
  let dx = to[0] - from[0], dy = to[1] - from[1], length = Math.hypot(dx, dy);
  return length * zoom < SHORTEST_LINE ? null : (Math.abs(dy) < length * 0.06 ? dy = 0 : Math.abs(dx) < length * 0.06 && (dx = 0), spacedPoints([from, [from[0] + dx, from[1] + dy]], pressure));
}
function averagePressure(stroke) {
  return stroke[0][2] == null ? null : Math.round(average(stroke.map((point) => point[2])) * 1e3) / 1e3;
}
function spacedPoints(corners, pressure) {
  let points = [[corners[0][0], corners[0][1]]];
  for (let i = 1; i < corners.length; i++) {
    let [from, to] = [corners[i - 1], corners[i]], steps = Math.max(1, Math.round(distance(from, to) / POINT_SPACING));
    for (let step = 1; step <= steps; step++)
      points.push([from[0] + (to[0] - from[0]) * step / steps, from[1] + (to[1] - from[1]) * step / steps]);
  }
  return points.map(([x, y]) => pressure == null ? [round2(x), round2(y)] : [round2(x), round2(y), pressure]);
}
function evenSamples(stroke) {
  let reached = [0];
  for (let i = 1; i < stroke.length; i++) reached[i] = reached[i - 1] + distance(stroke[i], stroke[i - 1]);
  let total = reached.at(-1), samples = [], next = 1;
  for (let i = 0; i < SAMPLES; i++) {
    let target = total * i / SAMPLES;
    for (; next < stroke.length - 1 && reached[next] < target; ) next++;
    let [from, to] = [stroke[next - 1], stroke[next]], share = (target - reached[next - 1]) / (reached[next] - reached[next - 1] || 1);
    samples.push([from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share]);
  }
  return samples;
}
var errorAgainst = (samples, size, distanceFrom) => average(samples.map(distanceFrom)) / size, distanceToOutline = (corners) => (point) => Math.min(...corners.map((corner, i) => distanceToSegment(point, corner, corners[(i + 1) % corners.length])));
function squaredUp({ left, top, right, bottom }) {
  let width = right - left, height = bottom - top;
  return Math.abs(width - height) < 0.12 * Math.max(width, height) && (width = height = (width + height) / 2), { x: (left + right) / 2, y: (top + bottom) / 2, width, height };
}
function fitRectangle(samples, size, bounds) {
  let { x, y, width, height } = squaredUp(bounds), [left, right, top, bottom] = [x - width / 2, x + width / 2, y - height / 2, y + height / 2], corners = [
    [left, top],
    [right, top],
    [right, bottom],
    [left, bottom]
  ];
  return { kind: "rectangle", error: errorAgainst(samples, size, distanceToOutline(corners)), corners: () => corners };
}
function fitEllipse(samples, size, bounds) {
  let x = (bounds.left + bounds.right) / 2, y = (bounds.top + bounds.bottom) / 2, radiusX = (bounds.right - bounds.left) / 2, radiusY = (bounds.bottom - bounds.top) / 2, distanceFrom = (point) => {
    let relative = Math.hypot((point[0] - x) / radiusX, (point[1] - y) / radiusY) || 0.01;
    return Math.abs(1 - 1 / relative) * distance(point, [x, y]);
  }, corners = () => {
    let { width, height } = squaredUp(bounds);
    return Array.from({ length: 72 }, (_, i) => {
      let angle = i * Math.PI / 36;
      return [x + width / 2 * Math.cos(angle), y + height / 2 * Math.sin(angle)];
    });
  };
  return { kind: "circle", error: errorAgainst(samples, size, distanceFrom), corners };
}
function fitTriangle(samples, size) {
  let corners = null, largest = 0;
  for (let i = 0; i < SAMPLES; i++)
    for (let j = i + 1; j < SAMPLES; j++)
      for (let k = j + 1; k < SAMPLES; k++) {
        let [a, b, c] = [samples[i], samples[j], samples[k]], area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]));
        area > largest && (largest = area, corners = [a, b, c]);
      }
  return corners ? {
    kind: "triangle",
    error: errorAgainst(samples, size, distanceToOutline(corners)),
    corners: () => withLevelSides(corners)
  } : { kind: "triangle", error: 1, corners: () => [] };
}
function withLevelSides(corners) {
  let levelled = corners.map((corner) => [...corner]);
  return levelled.forEach((corner, i) => {
    let next = levelled[(i + 1) % 3];
    Math.abs(corner[1] - next[1]) < 0.07 * distance(corner, next) && (corner[1] = next[1] = (corner[1] + next[1]) / 2);
  }), levelled;
}

// src/ink/wheel.js
var LINE_HEIGHT = 16;
function zoomByWheel(pad, host) {
  let active = { passive: !1 }, startAt = () => {
    pad.padRect = host.getBoundingClientRect();
  };
  pad.listen(
    host,
    "wheel",
    (event) => {
      if (!pad.padEnabled()) return;
      pad.stopGliding(), startAt();
      let unit = [1, LINE_HEIGHT, host.clientHeight][event.deltaMode] ?? 1;
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
        let turn = clamp(event.deltaY * unit, -60, 60);
        pad.zoomAt(pad.screenPoint(event), pad.view.zoom * Math.exp(-turn * 0.01));
        return;
      }
      let sideways = event.shiftKey && !event.deltaX, dx = sideways ? event.deltaY : event.deltaX, dy = sideways ? 0 : event.deltaY;
      pad.panBy(-dx * unit, -dy * unit) && event.preventDefault();
    },
    active
  );
  let zoomBefore = 1;
  pad.listen(
    host,
    "gesturestart",
    (event) => {
      event.preventDefault(), zoomBefore = pad.view.zoom;
    },
    active
  ), pad.listen(
    host,
    "gesturechange",
    (event) => {
      event.preventDefault(), !(!pad.padEnabled() || pad.touches.size) && (startAt(), pad.zoomAt(pad.screenPoint(event), zoomBefore * event.scale));
    },
    active
  );
}

// src/ink/pointers.js
var PALM_WINDOW = 250, TAKE_BACK_WINDOW = 1200, ERASER_RADIUS = 12, HOLD_STILL = 550, HOLD_WOBBLE = 4, isSideButton = (event) => event.pointerType === "pen" && (event.buttons & 2 || event.button === 2), isErasing = (event) => event.pointerType === "pen" && (event.buttons & 36 || [1, 5].includes(event.button));
function collectedPoints(event) {
  let points = event.getCoalescedEvents?.() ?? [];
  return points.length ? points : [event];
}
var pointers = {
  attachPad(svg) {
    this.svg = svg, this.padHost = svg.parentNode, this.drawnStrokes = null, this.drawnPaths = -1, this.liveGroup = null;
    let active = { passive: !1 }, prevent = (event) => event.cancelable && event.preventDefault();
    this.listen(svg, "pointerdown", (event) => this.pointerDown(event), active), this.listen(svg, "pointermove", (event) => this.pointerMove(event), active);
    for (let ending of ["pointerup", "pointercancel", "lostpointercapture"])
      this.listen(svg, ending, (event) => this.pointerUp(event), active);
    this.listen(svg, "touchstart", prevent, active), this.listen(svg, "touchmove", prevent, active), this.listen(svg, "dragstart", prevent, active), this.listen(svg, "contextmenu", (event) => {
      event.preventDefault(), event.pointerType === "touch" && this.tap && this.holdTap();
    }), zoomByWheel(this, this.padHost), this.padResize?.disconnect(), this.padResize = new ResizeObserver(() => this.setView(this.view.zoom, this.view.x, this.view.y)), this.padResize.observe(this.padHost);
  },
  detachPad() {
    this.closeMenu(), this.padResize?.disconnect();
  },
  /** The page point under an event, with the pressure if it's a stylus. */
  pagePoint(event) {
    let point = this.toPage(this.screenPoint(event));
    if (event.pointerType === "pen") {
      let pressure = event.pressure > 0 ? event.pressure : 0.5;
      point.push(Math.round(pressure * 1e3) / 1e3);
    }
    return point;
  },
  pointerDown(event) {
    this.padEnabled() && (event.preventDefault(), this.stopGliding(), this.closeMenu(), event.pointerType === "pen" && this.penTakesOver(), !(event.pointerType === "touch" && this.isPalm()) && (this.action && event.pointerType !== "touch" || (leaveAnswerBox(), capturePointer(this.svg, event.pointerId), this.padRect = this.svg.getBoundingClientRect(), !(event.pointerType === "touch" && this.fingerDown(event)) && (this.actionPointer = event.pointerId, this.actionPointerType = event.pointerType, this.beginAction(event)))));
  },
  beginAction(event) {
    let screen2 = this.screenPoint(event), page = this.pagePoint(event), isMouse = event.pointerType === "mouse";
    if (isMouse && event.button === 1) {
      this.action = { kind: "pan", last: screen2 };
      return;
    }
    if (isErasing(event)) {
      this.startErasing(page);
      return;
    }
    if (isMouse && event.button === 2) {
      this.action = { kind: "loop", start: screen2, points: [page], opensMenu: !0 };
      return;
    }
    let grip = this.selectionGripAt(screen2);
    if (grip) {
      this.startDragging(grip, page);
      return;
    }
    let hadSelection = !!this.selected;
    hadSelection && (this.selected = null, this.drawPad()), isSideButton(event) || this.state.tool === "lasso" ? this.action = { kind: "loop", start: screen2, points: [page] } : this.state.tool === "eraser" ? this.startErasing(page) : this.startWriting(screen2, page, { hadSelection });
  },
  pointerMove(event) {
    if (event.pointerType === "pen" && (this.penSeenAt = performance.now()), !this.padRect || this.fingerMove(event) || !this.action || event.pointerId !== this.actionPointer) return;
    let screen2 = this.screenPoint(event), { action } = this;
    switch (action.kind) {
      case "pan":
        this.panBy(screen2[0] - action.last[0], screen2[1] - action.last[1]), action.last = screen2;
        break;
      case "write":
        this.keepWriting(event, screen2);
        break;
      case "erase":
        collectedPoints(event).forEach((point) => this.eraseTo(this.pagePoint(point)));
        break;
      case "loop":
        distance(screen2, action.start) > 4 && (action.moved = !0), collectedPoints(event).forEach((point) => action.points.push(this.toPage(this.screenPoint(point)))), this.drawOverlaySoon();
        break;
      default:
        action.at = this.toPage(screen2), distance(action.at, action.from) * this.view.zoom > 2 && (action.moved = !0), this.drawOverlaySoon();
    }
  },
  pointerUp(event) {
    let lifted = event.type === "pointerup";
    if (this.fingerUp(event, lifted)) return;
    let { action } = this;
    !action || event.pointerId !== this.actionPointer || (this.action = null, this.actionPointer = null, this.cancel("holdStill"), action.kind === "write" && this.finishWriting(action), action.kind === "erase" && this.finishErasing(action), action.kind === "loop" && this.finishLoop(action, lifted), (action.kind === "move" || action.kind === "resize") && this.finishDragging(action, lifted));
  },
  /** Forgets what the pointer was doing, as if it had never started. */
  dropAction() {
    this.action?.kind === "erase" && (this.draftStrokes = null), this.action = null, this.actionPointer = null, this.currentStroke = null, this.lifted = null, this.cancel("holdStill"), this.wipeCurrentStroke(), this.sendToOtherPad({ writing: null }), this.drawnStrokes = null, this.drawPadSoon();
  },
  // ---- pen and palm
  penTakesOver() {
    let now = performance.now();
    if (this.penSeenAt = now, this.penWasUsed = !0, this.touches.size) {
      let { gesture } = this;
      if (gesture && now - gesture.startedAt < TAKE_BACK_WINDOW) {
        let { zoom, x, y } = gesture.viewBefore;
        this.setView(zoom, x, y);
      }
      this.touches.clear(), this.gesture = null, this.forgetTap();
    }
    this.action && this.actionPointerType === "touch" && this.dropAction();
  },
  isPalm() {
    return this.action && this.actionPointerType === "pen" || performance.now() - (this.penSeenAt ?? -1 / 0) < PALM_WINDOW;
  },
  // ---- writing
  startWriting(screen2, page, { hadSelection }) {
    this.action = { kind: "write", start: screen2, furthest: 0, onlyDeselects: hadSelection }, this.startStroke(page), this.watchForHold(screen2), this.strokes().length || this.forceUpdate();
  },
  keepWriting(event, screen2) {
    let { action } = this;
    action.furthest = Math.max(action.furthest, distance(screen2, action.start)), action.lineFrom ? this.aimLine(this.toPage(screen2)) : action.isShape || (collectedPoints(event).forEach((point) => this.extendStroke(this.pagePoint(point))), this.watchForHold(screen2));
  },
  finishWriting(action) {
    let stroke = this.currentStroke;
    if (this.currentStroke = null, !stroke) return;
    if (action.onlyDeselects && action.furthest < 4) {
      this.wipeCurrentStroke(), this.sendToOtherPad({ writing: null });
      return;
    }
    let markedMeanwhile = this.state.result && !isLate(stroke);
    this.commitStrokes([...this.strokes(), markedMeanwhile ? copyStroke(stroke, { late: !0 }) : stroke]);
  },
  // ---- hold still to get a clean shape
  watchForHold(screen2) {
    let { action } = this;
    action.heldAt && distance(screen2, action.heldAt) < HOLD_WOBBLE || (action.heldAt = screen2, this.after("holdStill", HOLD_STILL, () => this.neatenStroke()));
  },
  neatenStroke() {
    let { action, currentStroke } = this;
    if (action?.kind !== "write" || !currentStroke || action.isShape) return;
    let shape = recogniseShape(currentStroke, this.view.zoom);
    shape && (action.isShape = !0, shape.kind === "line" && (action.lineFrom = currentStroke[0]), this.replaceCurrentStroke(shape.points));
  },
  /** Still held after becoming a line: its end follows the pen. */
  aimLine(end) {
    let pressure = this.currentStroke[0][2], points = straightLine(this.action.lineFrom, end, { pressure, zoom: this.view.zoom });
    points && this.replaceCurrentStroke(points);
  },
  replaceCurrentStroke([first, ...rest]) {
    this.currentStroke = [this.state.result ? markLate(first) : first, ...rest], this.redrawCurrentStroke();
  },
  // ---- erasing: whole strokes, and one Undo step for the whole rub
  startErasing(point) {
    this.selected = null, this.action = { kind: "erase", before: this.strokes(), last: point }, this.eraseTo(point);
  },
  eraseTo(point) {
    let { last } = this.action;
    this.action.last = point;
    let radius = ERASER_RADIUS / this.view.zoom, strokes = this.strokes(), kept = strokes.filter((stroke) => {
      let bounds = boundsOf(stroke);
      return bounds.right < Math.min(last[0], point[0]) - radius || bounds.left > Math.max(last[0], point[0]) + radius || bounds.bottom < Math.min(last[1], point[1]) - radius || bounds.top > Math.max(last[1], point[1]) + radius || !this.canEdit(stroke) || !touchesStroke(last, point, stroke, radius);
    });
    kept.length !== strokes.length && (this.draftStrokes = kept, this.drawPadSoon());
  },
  finishErasing(action) {
    let erased = this.draftStrokes;
    this.draftStrokes = null, erased && erased !== action.before && this.commitStrokes(erased);
  }
};
function capturePointer(element, pointerId) {
  try {
    element.setPointerCapture(pointerId);
  } catch {
  }
}
function leaveAnswerBox() {
  let box = document.activeElement;
  box && /^(INPUT|TEXTAREA)$/.test(box.tagName) && box.blur();
}

// src/ink/selection.js
var FRAME_GAP2 = 8, CORNER_REACH = 16, PASTE_OFFSET = 24, EDGE2 = 20, cornersOf = ({ left, top, right, bottom }) => [
  [left, top],
  [right, top],
  [right, bottom],
  [left, bottom]
], selection = {
  finishLoop(action, lifted) {
    this.drawOverlay(), lifted && (action.moved ? this.selectInside(action.points) : action.opensMenu ? this.openMenu(action.start) : this.selectWordAt(action.start));
  },
  /** Selects the strokes that have at least half their points inside the loop. */
  selectInside(loop) {
    let inside = this.strokes().filter((stroke) => stroke.filter((point) => isInside(point, loop)).length >= Math.max(1, stroke.length / 2));
    this.selected = inside.length ? inside : null, this.drawOverlay();
  },
  selectAll() {
    this.selected = [...this.strokes()];
    let editable = this.editableSelection();
    this.state.result && editable.length && (this.selected = editable), this.drawOverlay();
  },
  editableSelection() {
    return (this.selected ?? []).filter((stroke) => this.canEdit(stroke));
  },
  /** The dashed frame on screen: around what can be edited, or else around everything selected. */
  selectionFrame() {
    if (this.framedSelection !== this.selected || this.framedResult !== this.state.result) {
      let editable = this.editableSelection();
      this.framedSelection = this.selected, this.framedResult = this.state.result, this.framedBounds = boundsOfAll(editable.length ? editable : this.selected ?? []);
    }
    if (!this.framedBounds) return null;
    let [left, top] = this.toScreen([this.framedBounds.left, this.framedBounds.top]), [right, bottom] = this.toScreen([this.framedBounds.right, this.framedBounds.bottom]);
    return { left: left - FRAME_GAP2, top: top - FRAME_GAP2, right: right + FRAME_GAP2, bottom: bottom + FRAME_GAP2 };
  },
  /** What a pointer would grip: { corner: 0..3 } to resize, { inside: true } to move, or null. */
  selectionGripAt(point) {
    if (!this.editableSelection().length) return null;
    let frame = this.selectionFrame(), corner = cornersOf(frame).findIndex((position) => distance(point, position) <= CORNER_REACH);
    if (corner >= 0) return { corner };
    let inside = point[0] > frame.left - 4 && point[0] < frame.right + 4 && point[1] > frame.top - 4 && point[1] < frame.bottom + 4;
    return inside ? { inside } : null;
  },
  // ---- moving and resizing: the selected strokes are lifted off the page, dragged as one, and put back changed
  startDragging(grip, point) {
    let strokes = this.editableSelection();
    if (this.action = { kind: grip.inside ? "move" : "resize", from: point, at: point, strokes }, !grip.inside) {
      let oppositeCorner = (grip.corner + 2) % 4;
      this.action.anchor = cornersOf(boundsOfAll(strokes))[oppositeCorner];
    }
    this.selected = strokes, this.lifted = strokes, this.drawPad();
  },
  /** The drag so far: { scale, x, y }, so that a page point p goes to p * scale + (x, y). */
  dragTransform({ kind, from, at, anchor }) {
    if (kind === "move") return { scale: 1, x: at[0] - from[0], y: at[1] - from[1] };
    let [reachX, reachY] = [from[0] - anchor[0], from[1] - anchor[1]], pulled = (at[0] - anchor[0]) * reachX + (at[1] - anchor[1]) * reachY, scale = clamp(pulled / (reachX * reachX + reachY * reachY || 1), 0.1, 10);
    return { scale, x: anchor[0] * (1 - scale), y: anchor[1] * (1 - scale) };
  },
  finishDragging(action, lifted) {
    this.lifted = null;
    let transform = this.dragTransform(action), changed = action.kind === "move" || transform.scale !== 1;
    if (!lifted || !action.moved || !changed) {
      this.drawPad();
      return;
    }
    let { scale } = transform, bounds = boundsOfAll(action.strokes), x = Math.max(transform.x, -bounds.left * scale), y = Math.max(transform.y, -bounds.top * scale), moved = new Map(
      action.strokes.map((stroke) => [
        stroke,
        this.changedCopy(stroke, ([pageX, pageY]) => [pageX * scale + x, pageY * scale + y])
      ])
    );
    this.selected = [...moved.values()], this.commitStrokes(this.strokes().map((stroke) => moved.get(stroke) ?? stroke));
  },
  changedCopy(stroke, move) {
    return copyStroke(stroke, { late: !!this.state.result, move });
  },
  // ---- the clipboard, shared with the other window and kept for the next question
  copySelection() {
    this.selected?.length && (this.clipboard = { strokes: this.selected, timesPasted: 0, question: this.padQuestion() }, this.sendToOtherPad({ clipboard: this.selected }), this.drawOverlay());
  },
  deleteSelection() {
    let editable = new Set(this.editableSelection());
    editable.size && (this.selected = null, this.commitStrokes(this.strokes().filter((stroke) => !editable.has(stroke))));
  },
  cutSelection() {
    this.copySelection(), this.deleteSelection();
  },
  duplicateSelection() {
    this.selected?.length && this.addCopies(this.selected, PASTE_OFFSET, PASTE_OFFSET);
  },
  /** Pastes at a page point, or near where it was copied from, a little further each time. */
  pasteClipboard(at = null) {
    let { clipboard } = this;
    if (!clipboard) return;
    let bounds = boundsOfAll(clipboard.strokes);
    clipboard.question !== this.padQuestion() && (clipboard.question = this.padQuestion(), clipboard.timesPasted = -1), clipboard.timesPasted++;
    let offset = PASTE_OFFSET * clipboard.timesPasted, [left, top] = this.toPage([0, 0]), [right, bottom] = this.toPage([this.padHost.clientWidth, this.padHost.clientHeight]), isOutOfSight = bounds.left + offset > right - EDGE2 || bounds.right + offset < left + EDGE2 || bounds.top + offset > bottom - EDGE2 || bounds.bottom + offset < top + EDGE2;
    if (at)
      this.addCopies(clipboard.strokes, at[0] - bounds.left, at[1] - bounds.top);
    else if (isOutOfSight) {
      let x = (left + right - bounds.left - bounds.right) / 2, y = (top + bottom - bounds.top - bounds.bottom) / 2;
      this.addCopies(clipboard.strokes, x, y);
    } else
      this.addCopies(clipboard.strokes, offset, offset);
  },
  addCopies(strokes, moveX, moveY) {
    let bounds = boundsOfAll(strokes), x = Math.max(moveX, -bounds.left), y = Math.max(moveY, -bounds.top), copies = strokes.map((stroke) => this.changedCopy(stroke, ([pageX, pageY]) => [pageX + x, pageY + y]));
    this.selected = copies, this.commitStrokes([...this.strokes(), ...copies]);
  },
  /** Everything the bar, the menu and the keys can do. `at`: the page point the menu was opened on. */
  runSelectionCommand(command, at = null) {
    this.closeMenu(), {
      all: () => this.selectAll(),
      copy: () => this.copySelection(),
      cut: () => this.cutSelection(),
      delete: () => this.deleteSelection(),
      duplicate: () => this.duplicateSelection(),
      paste: () => this.pasteClipboard(at)
    }[command]?.();
  },
  /** Keys for the pad. Returns true if the key was used. */
  padKey(event) {
    if (!this.padEnabled() || event.altKey) return !1;
    let command = this.commandForKey(event);
    return command ? (event.preventDefault(), command === "undo" ? this.undoStroke() : command === "deselect" ? (this.selected = null, this.closeMenu(), this.drawOverlay()) : this.runSelectionCommand(command), !0) : !1;
  },
  commandForKey(event) {
    let key = event.key.toLowerCase(), hasSelection = !!this.selected;
    return event.ctrlKey || event.metaKey ? event.shiftKey ? null : key === "z" ? "undo" : key === "v" ? this.clipboard && "paste" : key === "a" ? this.strokes().length > 0 && "all" : hasSelection && { c: "copy", x: "cut", d: "duplicate" }[key] : hasSelection && ["delete", "backspace"].includes(key) ? "delete" : key === "escape" && (hasSelection || this.menu) ? "deselect" : null;
  }
};

// src/ink/sharing.js
var GIVE_UP_AFTER = 4e3, MOST_PASTED = 2e3, sharing = {
  /** A stroke being written in the other window, in parts. null: it was dropped or is finished. */
  showIncomingStroke(part) {
    let group = this.svg?.querySelector(".livet");
    if (group) {
      if (this.cancel("incomingStroke"), !Array.isArray(part?.points)) {
        this.incomingStroke = null, group.textContent = "";
        return;
      }
      if (!part.from) this.incomingStroke = part.points;
      else if (this.incomingStroke?.length === part.from) this.incomingStroke = [...this.incomingStroke, ...part.points];
      else return;
      this.incomingStroke.length && paintStrokes(group, [this.incomingStroke]), this.after("incomingStroke", GIVE_UP_AFTER, () => this.showIncomingStroke(null));
    }
  },
  /** The finished ink from the other window. */
  takeStrokes(incoming) {
    let strokes = reuseStrokes(incoming, this.strokes());
    return this.draftStrokes = null, this.showIncomingStroke(null), strokes;
  },
  takeClipboard(incoming) {
    if (!Array.isArray(incoming)) return;
    let strokes = cleanStrokes(incoming).slice(0, MOST_PASTED);
    strokes.length && (this.clipboard = { strokes, timesPasted: 0, question: this.padQuestion() }), this.drawOverlay();
  }
};

// src/ink/toolbar.js
var TOOL_NAMES = { pen: "Pen", eraser: "Eraser", lasso: "Select" }, NARROW = 600, toolbar = {
  padView() {
    this.drawPadSoon();
    let { tool, finger, result, strokes } = this.state, enabled = this.padEnabled(), tint = result ? `color: ${BLUE}` : "", shownFor = (name) => tool === name ? "display: flex" : "display: none", pick = (change) => () => {
      let isNarrow = this.padHost?.clientWidth < NARROW;
      this.setState(isNarrow ? { ...change, penToolsOpen: !1 } : change);
    };
    return {
      toolName: TOOL_NAMES[tool],
      penTint: tint,
      penIconStyle: shownFor("pen"),
      eraserIconStyle: shownFor("eraser"),
      lassoIconStyle: shownFor("lasso"),
      ...choice("pen", "btn btn-quiet btn-icon tip", tool === "pen"),
      ...choice("eraser", "btn btn-quiet btn-icon tip", tool === "eraser"),
      ...choice("lasso", "btn btn-quiet btn-icon tip", tool === "lasso"),
      ...choice("finger", "btn btn-quiet btn-icon tip", finger === "write"),
      pickPen: pick({ tool: "pen" }),
      pickEraser: pick({ tool: "eraser" }),
      pickLasso: pick({ tool: "lasso" }),
      fingerStyle: showIf(navigator.maxTouchPoints > 0),
      toggleFinger: () => {
        let next = finger === "write" ? "scroll" : "write";
        write(KEYS.fingerWrites, next), pick({ finger: next })();
      },
      penToolsClass: this.state.penToolsOpen ? "open" : "",
      penToolsOpen: yesNo(this.state.penToolsOpen),
      togglePenTools: () => this.setState({ penToolsOpen: !this.state.penToolsOpen }),
      zoomIn: () => this.zoomIn(),
      zoomOut: () => this.zoomOut(),
      zoomHome: () => this.setView(1, 0, 0),
      undoDisabled: !enabled || !this.canUndo(),
      undo: () => this.undoStroke(),
      clearDisabled: !enabled || !strokes.some((stroke) => this.canEdit(stroke)),
      clear: () => {
        this.setState({ menuOpen: !1 }), this.clearPage();
      }
    };
  }
};

// src/ink/index.js
var writingPad = [actionBar, drawing, editing, gestures, pointers, selection, sharing, toolbar, view], padState = () => ({
  tool: "pen",
  // pen | eraser | lasso
  finger: read(KEYS.fingerWrites) === "write" ? "write" : "scroll",
  strokes: [],
  history: []
  // the lists of strokes from before each edit
});

// src/drill/card-fit.js
var SMALLEST2 = 0.76, SMALLEST_BEFORE_FOLDING = 0.88, STEP = 0.02, FORMULAS_HEIGHT = 80, CHECK_EVERY = 0.12, PAD_SLIDE = 420, WIDTHS = { n: 600, m: 760, w: 960 }, cardFit = {
  fitCard(seconds) {
    if (this.noticeCardChange(), performance.now() < (this.fitAfter ?? 0)) {
      this.fitAtOnce = !0, this.sinceFit = 1, this.keepFrames();
      return;
    }
    if (this.sinceFit = (this.sinceFit ?? 0) + seconds, this.sinceFit < CHECK_EVERY) return;
    this.sinceFit = 0, this.studyElement ??= document.querySelector(".studyUI");
    let card = this.studyElement?.querySelector(".card");
    card && this.state.phase === "study" && this.improveFit(card);
  },
  noticeCardChange() {
    let { questionId, result, padOpen, hints, openPanel, size, formulasHidden, phase, repeating } = this.state, look = [questionId, result, padOpen, hints, openPanel, size, formulasHidden, phase, !!repeating].join("|");
    look !== this.fittedLook && (this.fittedQuestion !== questionId && (this.fittedQuestion = questionId, this.setFit(1)), this.fittedLook = look, this.sinceFit = 1, this.fitAtOnce = !0), padOpen !== this.fittedPad && (this.fittedPad = padOpen, this.fitAfter = performance.now() + PAD_SLIDE);
  },
  setFit(fit) {
    this.fit = fit, this.studyElement?.style.setProperty("--fit", fit === 1 ? "1" : fit.toFixed(3));
  },
  improveFit(card) {
    this.forgetLastQuestion();
    let before = this.fit ?? 1, fit = overflowOf(card) > 1 ? this.makeSmaller(card, before) : this.makeLarger(card, before);
    fit !== before && (this.setFit(fit), this.keepFrames()), this.fitAtOnce && this.shrinkAtOnce(card, fit);
  },
  /** A new question starts without the space made for the last one. */
  forgetLastQuestion() {
    let { questionId, formulasTucked } = this.state;
    this.improvedQuestion !== questionId && (formulasTucked || this.extraWidth) && (this.extraWidth = 0, this.widenedFrom = 0, this.widenedOver = 0, this.setState({ formulasTucked: !1 })), this.improvedQuestion = questionId;
  },
  /** One step towards fitting. Returns the text size to use. */
  makeSmaller(card, fit) {
    let { questionId, formulasTucked, formulasHidden } = this.state, canTuck = !formulasHidden && !formulasTucked && this.neverTuck !== questionId, canWiden = this.canWiden(card), smallestNow = canTuck || canWiden ? SMALLEST_BEFORE_FOLDING : SMALLEST2;
    return fit > smallestNow ? Math.max(smallestNow, fit - (overflowOf(card) > 80 ? 2 * STEP : STEP)) : (canTuck ? (this.tuckedHeight = card.querySelector(".formulas")?.offsetHeight || FORMULAS_HEIGHT, this.setState({ formulasTucked: !0 })) : canWiden && this.widen(card), fit);
  },
  /** One step back towards full size, if there is room for it. */
  makeLarger(card, fit) {
    let room = this.roomAround(card);
    return this.state.formulasTucked && room > (this.tuckedHeight ?? FORMULAS_HEIGHT) + 40 ? (this.setState({ formulasTucked: !1 }), fit) : room > 60 && fit < 1 ? Math.min(1, fit + STEP) : fit;
  },
  /** Something changed: shrink in one go, before the frame is painted, instead of step by step. */
  shrinkAtOnce(card, from) {
    this.fitAtOnce = !1;
    let fit = from;
    for (let i = 0; i < 30 && overflowOf(card) > 1 && fit > SMALLEST2; i++)
      fit = Math.max(SMALLEST2, fit - STEP), this.setFit(fit);
  },
  canWiden(card) {
    if (card.classList.contains("writing")) return !1;
    let width = card.offsetWidth, hasRoom = width < window.innerWidth - 60, isDoneWidening = !this.widenedFrom || width > this.widenedFrom + 4, didNotHelp = this.widenedOver && overflowOf(card) >= this.widenedOver - 4 && width > this.widenedFrom + 40;
    return hasRoom && isDoneWidening && !didNotHelp;
  },
  widen(card) {
    this.widenedFrom = card.offsetWidth, this.widenedOver = overflowOf(card), this.extraWidth = (this.extraWidth ?? 0) + 80, this.forceUpdate();
  },
  /** Spare height: around the card or, with the pad open, what the pad or the question's column has to spare. */
  roomAround(card) {
    if (!card.classList.contains("writing")) return this.studyElement.clientHeight - 112 - card.offsetHeight;
    let column = questionColumn(card);
    if (!column) return (card.querySelector(".padarea")?.offsetHeight ?? 200) - 200;
    let top = column.getBoundingClientRect().top - column.scrollTop, end = Math.max(0, ...[...column.children].map((child) => child.getBoundingClientRect().bottom - top));
    return column.clientHeight - end;
  },
  /** Hides the formulas, or shows them again. Formulas shown by hand are not folded away again on that question. */
  toggleFormulas() {
    this.state.formulasTucked ? (this.neverTuck = this.state.questionId, this.setState({ formulasTucked: !1 })) : this.toggleSwitch("formulasHidden", KEYS.formulasHidden);
  },
  // ---- sizes
  padIsBeside() {
    let { padPosition } = this.state;
    return padPosition === "beside" || padPosition === "auto" && window.innerWidth >= 1100;
  },
  /** Auto size: one reading size for every question, set by the screen and not by how long the question is. */
  autoTextSize() {
    let { innerWidth: innerWidth2, innerHeight: innerHeight2 } = window, size = Math.max(21, Math.min(32, innerWidth2 * 0.019, innerHeight2 * 0.032));
    return this.state.padOpen && (size *= this.padIsBeside() ? 0.9 : 0.85), Math.round(Math.max(19, size));
  },
  /** Card width for a setting. Auto: short questions get a compact card, long ones widen to stay at about 3 to 5 lines. */
  widthFor(setting) {
    if (setting !== "a") return WIDTHS[setting] ?? WIDTHS.n;
    let wanted = 360 + this.question().q.length * 2.6;
    return Math.round(Math.max(520, Math.min(960, wanted)) / 10) * 10;
  },
  /** The chosen width, widened in Auto size so that a long question stays within about 4 lines. */
  cardWidthNow() {
    let { size, cardWidth } = this.state, width = this.widthFor(cardWidth) + (this.extraWidth ?? 0);
    if (size !== "auto") return width;
    let needed = this.question().q.length * 0.47 * this.autoTextSize() / 4 + 80;
    return Math.round(Math.max(width, Math.min(needed, 1240, window.innerWidth - 48)) / 10) * 10;
  }
}, questionColumn = (card) => card.classList.contains("beside") ? card.querySelector(".question-column") : null;
function overflowOf(card) {
  let overflow = (element) => element.scrollHeight - element.clientHeight, column = questionColumn(card);
  return column ? Math.max(overflow(card), overflow(column)) : overflow(card);
}

// src/drill/confetti.js
var COLOURS = ["#7cc4ff", "#ffffff", "#4ade80", "#fbbf24", "#f472b6", "#a78bfa"];
var FULL_TURN = Math.PI * 2, between = (low, high) => low + Math.random() * (high - low);
function createConfetti() {
  let show = null, frame = 0;
  function open() {
    let scale = Math.min(2, window.devicePixelRatio || 1), [width, height] = [window.innerWidth, window.innerHeight], canvas = document.createElement("canvas");
    return canvas.className = "confetti", canvas.setAttribute("aria-hidden", "true"), canvas.width = width * scale, canvas.height = height * scale, document.body.append(canvas), { canvas, context: canvas.getContext("2d"), scale, width, height, pieces: [], last: null };
  }
  function newPiece(fromRight) {
    let { width, height } = show, speed = Math.sqrt(2 * 1500 * height) * 1.75 * between(0.45, 1), angle = between(58, 84) * Math.PI / 180, spread = Math.min(1.5, Math.max(0.7, width / height));
    return {
      x: fromRight ? width + 10 : -10,
      y: height + 10,
      speedX: Math.cos(angle) * speed * (fromRight ? -1 : 1) * spread,
      speedY: -Math.sin(angle) * speed,
      fastestFall: between(170, 340),
      size: between(8, 16),
      rotation: between(0, FULL_TURN),
      spin: between(-6, 6),
      tumble: between(0, FULL_TURN),
      // turning over as it falls
      tumbleSpeed: between(5, 13),
      colour: COLOURS[Math.floor(Math.random() * COLOURS.length)],
      isRound: Math.random() < 0.3
    };
  }
  function move(piece, seconds, drag) {
    piece.speedX *= drag, piece.speedY = Math.min(piece.fastestFall, piece.speedY * drag + 1500 * seconds), piece.x += (piece.speedX + Math.sin(piece.tumble) * 40) * seconds, piece.y += piece.speedY * seconds, piece.rotation += piece.spin * seconds, piece.tumble += piece.tumbleSpeed * seconds;
  }
  function draw({ x, y, size, rotation, tumble, colour, isRound }) {
    let { context, scale } = show, cos = Math.cos(rotation) * scale, sin = Math.sin(rotation) * scale, flip = Math.cos(tumble);
    context.setTransform(cos, sin, -sin * flip, cos * flip, x * scale, y * scale), context.fillStyle = colour, isRound ? (context.beginPath(), context.arc(0, 0, size / 2, 0, FULL_TURN), context.fill()) : context.fillRect(-size / 2, -size / 3, size, size / 1.5);
  }
  function step(now) {
    let { canvas, context, height } = show, seconds = Math.min(0.033, (now - (show.last ?? now)) / 1e3), drag = Math.exp(-1.1 * seconds);
    show.last = now, context.setTransform(1, 0, 0, 1, 0, 0), context.clearRect(0, 0, canvas.width, canvas.height), show.pieces = show.pieces.filter((piece) => (move(piece, seconds, drag), draw(piece), piece.y < height + 20 || piece.speedY < 0)), show.pieces.length ? frame = requestAnimationFrame(step) : stop();
  }
  function burst() {
    show ??= open();
    let wanted = show.width < 600 ? 70 : 150, room = Math.max(0, Math.floor((900 - show.pieces.length) / 2)), count = Math.min(wanted, room);
    for (let i = 0; i < count; i++) show.pieces.push(newPiece(!1), newPiece(!0));
    frame || (frame = requestAnimationFrame(step));
  }
  function stop() {
    cancelAnimationFrame(frame), frame = 0, show?.canvas.remove(), show = null;
  }
  return { burst, stop };
}

// virtual:page-files
var COURSE_FILES = { course: "data/course.json?v=c527940f", questions: "data/questions.json?v=c527940f" };

// course/course.json
var course_default = {
  schema: 1,
  id: 42,
  title: "[Course name]",
  sections: ["Section 1 — [Lecture topic]", "Section 2 — [Lecture topic]", "Section 3 — [Lecture topic]"],
  demoProgress: !0,
  formulas: [
    {
      id: "f1",
      text: "[Formula entry 1]",
      src: "SHEET P.2 · EQ 3.1"
    },
    {
      id: "f2",
      text: "[Formula entry 2]",
      src: "SHEET P.3 · TABLE A-2"
    },
    {
      id: "f3",
      text: "[Formula entry 3]",
      src: "SHEET P.4 · EQ 5.6"
    },
    {
      id: "fx",
      text: "[Formula: X in terms of A]",
      src: "SHEET P.1 · EQ 1.2"
    },
    {
      id: "app1",
      text: "[Appendix value, units]",
      src: "APPENDIX P.1 · TABLE B"
    },
    {
      id: "lec1",
      text: "[Relation from lecture]",
      src: "LECTURE 6",
      offSheet: !0
    }
  ]
};

// course/questions.json
var questions_default = {
  schema: 1,
  questions: [
    {
      id: "q1",
      sec: 0,
      type: "num",
      q: "Given A = 2.0 s, find X.",
      f: ["fx"],
      ans: {
        v: 1,
        u: ["s"],
        tol: 0.02,
        partial: [2]
      },
      hints: ["[Hint 1 — a nudge]", "[Hint 2 — a bigger step, not the answer]"],
      sol: [
        "[Step 1: pick the relation from the sheet]",
        "[Step 2: substitute the givens with units]",
        "[Step 3: solve and round to the right significant figures]"
      ],
      fin: "X = 1 s"
    },
    {
      id: "q2",
      sec: 1,
      type: "num",
      q: "[Applied engineering situation]. Given A = 12.0 s and B = 3.0 s, find X. Give the value and unit.",
      f: ["f1", "f2"],
      ans: {
        v: 1,
        u: ["s"],
        tol: 0.02,
        partial: [2]
      },
      hints: ["[Hint 1 — a nudge]", "[Hint 2 — a bigger step, not the answer]"],
      sol: [
        "[Step 1: pick the relation from the sheet]",
        "[Step 2: substitute the givens with units]",
        "[Step 3: solve and round to the right significant figures]"
      ],
      fin: "X = 1 s"
    },
    {
      id: "q3",
      sec: 2,
      type: "mc",
      q: "[Applied situation]. Which statement about X is correct?",
      f: ["f1"],
      opts: [
        "[Option based on a common misconception]",
        "[The correct statement]",
        "[Option with a sign error]",
        "[Option with a unit slip]"
      ],
      key: 1,
      hints: ["[Hint 1 — a nudge]", "[Hint 2 — a bigger step, not the answer]"],
      sol: ["[Why B is right]", "[Why A, C and D are tempting but wrong]"],
      fin: "Answer: B"
    },
    {
      id: "q4",
      sec: 0,
      type: "num",
      q: "[Applied engineering situation: a component, its operating conditions and one assumption you must state]. Given A = 12.0 s, B = 3.0 s and C = 0.5 s, find X to two significant figures. Give the value and unit.",
      f: ["f1", "app1"],
      ans: {
        v: 1,
        u: ["s"],
        tol: 0.02,
        partial: [2]
      },
      hints: ["[Hint 1 — a nudge]", "[Hint 2 — a bigger step, not the answer]"],
      sol: [
        "[Step 1: pick the relation from the sheet]",
        "[Step 2: substitute the givens with units]",
        "[Step 3: solve and round to the right significant figures]"
      ],
      fin: "X = 1.0 s"
    },
    {
      id: "q5",
      sec: 1,
      type: "multi",
      q: "[Multi-part applied situation]. Given A = 12.0 s and B = 3.0 s:",
      parts: [
        {
          p: "Find X.",
          v: 1,
          u: ["s"]
        },
        {
          p: "Find Y, the time for the second stage.",
          v: 2,
          u: ["s"]
        }
      ],
      f: ["f1", "f3"],
      hints: ["[Hint 1 — a nudge]", "[Hint 2 — a bigger step, not the answer]"],
      sol: ["(a) [Steps for X]", "(b) [Steps for Y, using X]"],
      fin: "(a) X = 1 s · (b) Y = 2 s"
    },
    {
      id: "q7",
      sec: 0,
      type: "num",
      q: "[Longer applied situation, two or three sentences of context: what the system is, what happens over time and which effects can be ignored]. [A second sentence adding a constraint or a change part-way through, e.g. a valve closes or a load is added]. Using A = 12.0 s, B = 3.0 s, C = 0.5 s and D = 4.0 s, find X. State any assumption you make, and give the value and unit.",
      f: ["f1", "f3", "lec1"],
      ans: {
        v: 1,
        u: ["s"],
        tol: 0.02,
        partial: [2]
      },
      hints: ["[Hint 1 — a nudge]", "[Hint 2 — a bigger step, not the answer]"],
      sol: [
        "[Step 1: pick the relation from the sheet]",
        "[Step 2: substitute the givens with units]",
        "[Step 3: solve and round to the right significant figures]"
      ],
      fin: "X = 1 s"
    },
    {
      id: "q8",
      sec: 1,
      type: "num",
      q: "Find X (s).",
      f: ["f2"],
      ans: {
        v: 1,
        u: ["s"],
        tol: 0.02,
        partial: [2]
      },
      hints: ["[Hint 1 — a nudge]", "[Hint 2 — a bigger step, not the answer]"],
      sol: [
        "[Step 1: pick the relation from the sheet]",
        "[Step 2: substitute the givens with units]",
        "[Step 3: solve and round to the right significant figures]"
      ],
      fin: "X = 1 s"
    }
  ]
};

// src/lib/progress.js
var QUESTION_TYPES = ["num", "mc", "multi"], TYPE_NAMES = ["Numeric with units", "Multiple choice", "Multi-part applied"];
var POINTS = { good: 3, part: 1, bad: -2 }, slotCount = (course) => course.sections.length * QUESTION_TYPES.length, slotOf = (question) => (question.sec | 0) * QUESTION_TYPES.length + Math.max(0, QUESTION_TYPES.indexOf(question.type)), typeName = (type) => TYPE_NAMES[QUESTION_TYPES.indexOf(type)], clamp2 = (value, low, high) => Math.max(low, Math.min(high, value)), filled = (length, value) => new Array(length).fill(value);
function emptyProgress(course) {
  let slots = slotCount(course);
  return course.demoProgress && slots === 9 ? demoProgress() : { mastery: filled(slots, 0), attempts: filled(slots, 0), aside: filled(slots, !1) };
}
var demoProgress = () => ({
  mastery: [12, 11, 9, 7, 6, 3, 3, 0, 0],
  attempts: [2, 2, 2, 2, 2, 1, 1, 0, 0],
  aside: filled(9, !1)
});
function fromStored(stored, course) {
  let slots = slotCount(course), data = dropOldFourthType(stored, slots);
  if (!Array.isArray(data?.m) || data.m.length !== slots) return emptyProgress(course);
  let whole = (value, high) => {
    let number = Math.round(Number(value));
    return Number.isFinite(number) ? clamp2(number, 0, high) : 0;
  };
  return {
    mastery: data.m.map((value) => whole(value, 15)),
    attempts: data.m.map((_, slot) => whole(data.a?.[slot], 3)),
    aside: data.m.map((_, slot) => data.aside?.[slot] === !0)
  };
}
var toStored = ({ mastery, attempts, aside }) => ({ m: mastery, a: attempts, aside });
function dropOldFourthType(stored, slots) {
  if (!Array.isArray(stored?.m) || stored.m.length !== slots / 3 * 4) return stored;
  let drop = (list) => Array.isArray(list) ? list.filter((_, slot) => slot % 4 !== 3) : list;
  return { m: drop(stored.m), a: drop(stored.a), aside: drop(stored.aside) };
}
var copy = ({ mastery, attempts, aside }) => ({
  mastery: [...mastery],
  attempts: [...attempts],
  aside: [...aside]
});
function withResult(progress, slot, result) {
  let next = copy(progress);
  return next.mastery[slot] = clamp2(next.mastery[slot] + POINTS[result], 0, 15), next.attempts[slot] = Math.min(3, next.attempts[slot] + 1), next;
}
function withCountedAsRight(progress, slot, wasMarked) {
  let next = copy(progress), owed = POINTS.good - POINTS[wasMarked];
  return next.mastery[slot] = Math.min(15, next.mastery[slot] + owed), next;
}
function withAside(progress, slot, aside) {
  let next = copy(progress);
  return next.aside[slot] = aside, next;
}
var withNothingAside = (progress) => ({ ...copy(progress), aside: progress.aside.map(() => !1) }), isUntouched = ({ attempts, aside }) => !attempts.some(Boolean) && !aside.some(Boolean);
function summarise({ mastery, attempts }, course) {
  let confidence = [0, 0.5, 1, 1], known = mastery.map((value, slot) => value / 15 * confidence[attempts[slot]]), add = (list) => list.reduce((total, value) => total + value, 0), perSection = QUESTION_TYPES.length, sections = course.sections.map(
    (_, section) => Math.round(add(known.slice(section * perSection, (section + 1) * perSection)) / perSection * 100)
  ), notStarted = attempts.filter((count) => count === 0).length, mastered = mastery.filter((value, slot) => value >= 14 && attempts[slot] >= 2).length;
  return {
    sections,
    course: Math.round(add(sections) / Math.max(1, sections.length)),
    mastered,
    notStarted,
    inProgress: mastery.length - mastered - notStarted
  };
}

// src/lib/course.js
var MOST_SECTIONS = 32, NO_COURSE = { id: 0, title: " ", sections: [], demoProgress: !1, formulas: [] }, NO_QUESTION = { id: "", sec: 0, type: "num", q: "", f: [], hints: [], sol: [], fin: "" };
function cleanCourse(raw) {
  return !Array.isArray(raw?.sections) || !raw.sections.length ? null : {
    id: (raw.id | 0) & 255,
    title: String(raw.title || "[Course name]"),
    sections: raw.sections.slice(0, MOST_SECTIONS).map(String),
    demoProgress: !!raw.demoProgress,
    formulas: Array.isArray(raw.formulas) ? raw.formulas : []
  };
}
var isNumber = (value) => Number.isFinite(Number(value)), HAS_ANSWER_KEY = {
  num: (question) => question.ans && isNumber(question.ans.v),
  mc: ({ opts, key }) => Array.isArray(opts) && opts.length >= 2 && key >= 0 && key < opts.length,
  multi: ({ parts }) => Array.isArray(parts) && parts.length === 2 && parts.every((part) => part && isNumber(part.v))
};
function cleanQuestions(raw, course) {
  let all = Array.isArray(raw) ? raw : [], good = all.filter(
    (question) => typeof question?.q == "string" && QUESTION_TYPES.includes(question.type) && Number.isInteger(question.sec) && question.sec >= 0 && question.sec < course.sections.length && HAS_ANSWER_KEY[question.type](question)
  ), skipped = all.length - good.length;
  return skipped && console.warn(`Question bank: skipped ${skipped} question(s): malformed, or a type this page doesn't have.`), good;
}

// src/drill/course-data.js
var TRIES = 3, RETRY_AFTER = 1500, sampleCourse = () => {
  let course = cleanCourse(course_default);
  return { course, questions: cleanQuestions(questions_default.questions, course) };
}, courseState = () => ({ course: NO_COURSE, questions: [], courseReady: !1, courseError: "" });
async function fetchJson(url) {
  let response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}
var courseData = {
  loadCourse() {
    this.cancel("retryCourse"), this.setState({ courseError: "" }), this.tryToLoadCourse(1);
  },
  async tryToLoadCourse(attempt) {
    try {
      let [course, bank] = await Promise.all([fetchJson(COURSE_FILES.course), fetchJson(COURSE_FILES.questions)]);
      this.useCourse(course, bank?.questions);
    } catch (error) {
      console.warn("The course could not be loaded.", error), attempt < TRIES ? this.after("retryCourse", attempt * RETRY_AFTER, () => this.tryToLoadCourse(attempt + 1)) : this.setState({ courseError: "network" });
    }
  },
  useCourse(rawCourse, rawQuestions) {
    let course = cleanCourse(rawCourse), questions = course ? cleanQuestions(rawQuestions, course) : [];
    if (!questions.length) {
      this.setState({ courseError: "empty" });
      return;
    }
    document.title = `${course.title} · Practice`;
    let change = { course, questions, courseReady: !0, courseError: "", ...this.storedProgress(course) };
    this.state.phase === "menu" && (change.pickedSections = course.sections.map(() => !0), change.questionId = questions[0].id), this.seenQuestions = null, this.setState(change, () => this.loadFromLink());
  },
  /** True, with a message, while there is no course yet: nothing that shows or saves progress works before that. */
  courseIsMissing() {
    return this.state.courseReady ? !1 : (this.say(this.state.courseError ? "The course hasn’t loaded." : "Still loading the course…"), !0);
  },
  // ---- the questions picked in Practice setup
  practicePool() {
    let { questions, pickedSections, pickedTypes } = this.state;
    return questions.filter(
      (question) => pickedSections[question.sec] !== !1 && pickedTypes[QUESTION_TYPES.indexOf(question.type)] !== !1
    );
  },
  /** The question on screen. */
  question() {
    let { questions, questionId } = this.state;
    return questions.find(({ id }) => id === questionId) ?? this.practicePool()[0] ?? questions[0] ?? NO_QUESTION;
  },
  /** A formula of the question, looked up on the course's formula sheet. */
  formula(id) {
    let found = this.state.course.formulas.find((formula) => formula.id === id);
    return found ? { text: found.text, source: (found.offSheet ? "NOT ON THE SHEET · " : "") + found.src } : { text: String(id), source: "NOT FOUND IN course.json" };
  }
};

// src/drill/dialogs.js
var FIRST_STOP = 'button, input, textarea, [tabindex]:not([tabindex="-1"])', POPUPS = ["navOpen", "settingsOpen", "toolsOpen", "practiceSettingsOpen", "penToolsOpen", "askToMoveOn"], dialogState = () => ({
  sheet: "",
  // the one that is open: setup | progress | save | load | shortcuts
  formulaSheetOpen: !1,
  navOpen: !1,
  settingsOpen: !1,
  // the menu's settings
  practiceSettingsOpen: !1,
  toolsOpen: !1,
  penToolsOpen: !1,
  message: "",
  messageHasUndo: !1
}), dialogs = {
  closePopups() {
    POPUPS.some((name) => this.state[name]) && this.setState(Object.fromEntries(POPUPS.map((name) => [name, !1])));
  },
  /** Escape: returns false if nothing was open. */
  closeEverything() {
    let { sheet, formulaSheetOpen } = this.state;
    return !sheet && !formulaSheetOpen && !POPUPS.some((name) => this.state[name]) ? !1 : (this.closePopups(), this.setState({ sheet: "", formulaSheetOpen: !1 }), !0);
  },
  openSheetNamed(sheet) {
    this.setState({ sheet, navOpen: !1, settingsOpen: !1 });
  },
  closeSheet() {
    this.setState({ sheet: "", codeError: "", linkQuestion: "" });
  },
  /** Moves the focus into a sheet when it opens and gives it back when it closes. */
  followSheets() {
    let { sheet } = this.state, before = this.openSheet ?? "";
    if (sheet === before) return;
    if (this.openSheet = sheet, sheet) {
      before || (this.focusBeforeSheet = document.activeElement), requestAnimationFrame(() => {
        let element = document.querySelector(".sheet.open"), stop = element?.querySelector("[data-autofocus]") ?? element?.querySelector(FIRST_STOP);
        this.openSheet === sheet && stop?.focus();
      });
      return;
    }
    let last = this.focusBeforeSheet;
    this.focusBeforeSheet = null, last && document.contains(last) && last.offsetParent !== null && last.focus();
  },
  /** Marks the open panels that have more below their bottom edge ("More ↓"). */
  markLongPanels() {
    for (let panel of document.querySelectorAll(".sheet, .drawer")) {
      let isOpen = panel.classList.contains("open"), below = panel.scrollHeight - panel.clientHeight - panel.scrollTop, hasMore = isOpen && below > 6;
      hasMore !== panel.hasAttribute("data-more") && panel.toggleAttribute("data-more", hasMore);
    }
  },
  /** About five times a second, and only while a panel is open. */
  markLongPanelsNowAndThen() {
    this.frameCount = (this.frameCount ?? 0) + 1, this.frameCount % 12 === 0 && (this.openSheet || this.state.formulaSheetOpen) && this.markLongPanels();
  },
  /** A short message. With `undo`, it stays longer and has an Undo button. */
  say(message, { undo = null } = {}) {
    this.undoMessage = undo, this.setState({ message, messageHasUndo: !!undo }), this.after("hideMessage", undo ? 8e3 : 2400, () => this.hideMessage());
  },
  hideMessage() {
    this.setState({ message: "", messageHasUndo: !1 });
  },
  undoFromMessage() {
    this.cancel("hideMessage"), this.hideMessage(), this.undoMessage?.();
  }
};

// src/lib/video.js
function seek(video, time) {
  try {
    return video.currentTime = time, !0;
  } catch {
    return !1;
  }
}
var play = (video) => video.play()?.catch(() => {
});
function prepareToAutoplay(video) {
  video.muted = !0, video.defaultMuted = !0, video.playsInline = !0;
}
function whenFrameShown(video, action) {
  let done = !1, once = () => {
    done || (done = !0, action());
  };
  if (!video.requestVideoFrameCallback) {
    requestAnimationFrame(() => requestAnimationFrame(once));
    return;
  }
  video.requestVideoFrameCallback(once);
  let tries = 0, check = () => {
    done || (video.readyState >= 2 || ++tries > 40 ? once() : setTimeout(check, 150));
  };
  setTimeout(check, 150);
}

// src/drill/flower.js
var LOOP_SECONDS = 60, DEGREES_PER_SECOND = 360 / LOOP_SECONDS, BLUR_SECONDS = 0.36, KEYFRAME_DEGREES = 2 * DEGREES_PER_SECOND, PHONE_WIDTH = 600, wrapAngle = (degrees) => (degrees % 360 + 360) % 360, angleOf = (video) => video.currentTime * DEGREES_PER_SECOND, timeAtAngle = (degrees) => wrapAngle(degrees) / DEGREES_PER_SECOND, flower = {
  startFlower() {
    this.videos = {};
    for (let name of ["menu", "study"]) {
      let video = document.querySelector(`.flower video.${name}`);
      video && (prepareToAutoplay(video), this.videos[name] = video);
    }
    this.currentVideo = "menu", this.wasPhone = this.isPhone(), this.startStreaming(), this.showVideo("menu", 0);
    let { menu } = this.videos, loadRest = () => {
      this.menuVideoReady = !0, this.loadSideView();
    };
    menu?.readyState >= 4 ? loadRest() : this.listen(menu, "canplaythrough", loadRest, { once: !0 }), this.after("loadSideView", 5e3, loadRest);
  },
  isPhone() {
    let isTouch = window.matchMedia?.("(pointer: coarse)").matches, isSmall = Math.min(screen.width || 1 / 0, screen.height || 1 / 0) < 500;
    return window.innerWidth <= PHONE_WIDTH || isTouch && isSmall;
  },
  /** A setting; on phones the flower always keeps its menu pose. */
  usesSideView() {
    return this.state.flower !== "same" && !this.isPhone();
  },
  /** The side view has no address in the page, or the browser would download it together with the menu's video. */
  loadSideView() {
    let video = this.videos.study;
    this.usesSideView() && video && !video.getAttribute("src") && this.openVideo("study");
  },
  /** 'side' or 'same' (the menu's pose). */
  setFlower(choice2) {
    choice2 !== this.state.flower && (write(KEYS.flowerView, choice2), this.sendToPopout({ flower: choice2 }), this.setState({ flower: choice2 }, () => {
      this.state.phase === "study" && this.goTo("study");
    }));
  },
  /** Goes to the flower that belongs with 'menu' or 'study'. */
  goTo(phase) {
    this.loadSideView(), this.finishCover?.();
    let name = phase === "study" && this.usesSideView() ? "study" : "menu";
    if (name === this.currentVideo) {
      this.endBlur();
      return;
    }
    this.pullFocusTo(name);
  },
  pullFocusTo(name) {
    let from = this.videos[this.currentVideo], to = this.videos[name], angle = (from ? angleOf(from) : 0) + DEGREES_PER_SECOND * BLUR_SECONDS, landing = Math.round(angle / KEYFRAME_DEGREES) * KEYFRAME_DEGREES;
    if (this.reducedMotion || !to) {
      this.showVideo(name, landing);
      return;
    }
    let change = {};
    this.viewChange = change, this.setState({ blurred: !0 }), this.downloadTowards(name, landing), seek(to, timeAtAngle(landing)), setTimeout(() => {
      this.viewChange === change && (this.viewChange = null, this.showVideo(name, landing));
    }, BLUR_SECONDS * 1e3), this.after("endBlur", 2500, () => !this.viewChange && this.endBlur());
  },
  endBlur() {
    this.viewChange = null, this.state.blurred && this.setState({ blurred: !1 });
  },
  /** Plays a video from an angle and puts it on screen as soon as it has a picture. */
  showVideo(wanted, angle) {
    let name = this.usesSideView() ? wanted : "menu", video = this.videos[name];
    if (this.currentVideo = name, !video) {
      this.setState({ video: name });
      return;
    }
    let reveal = () => whenFrameShown(video, () => this.currentVideo === name && this.putOnTop(name)), start = () => {
      if (this.reducedMotion)
        video.pause(), reveal();
      else {
        let playing = video.play();
        playing ? playing.then(reveal, reveal) : reveal();
      }
    }, time = timeAtAngle(angle);
    video.playbackRate = 1, Math.abs(video.currentTime - time) < 5e-3 ? start() : (video.addEventListener("seeked", start, { once: !0 }), seek(video, time) || start()), this.downloadTowards(name, null);
  },
  /** The new video goes on top; the old one stays under it for a moment, so there is never a gap. */
  putOnTop(name) {
    let previous = this.state.video;
    this.setState({ video: name, videoBelow: previous !== name ? previous : "", blurred: !1 });
    for (let [other, video] of Object.entries(this.videos)) other !== name && video.pause();
    this.after("dropVideoBelow", 250, () => this.setState({ videoBelow: "" }));
  },
  /** The window crossed the phone size: the flower that belongs there may be the other one. */
  flowerAfterResize() {
    this.menuVideoReady && this.loadSideView();
    let isPhone = this.isPhone();
    if (isPhone === this.wasPhone) return;
    this.wasPhone = isPhone, this.endBlur();
    let video = this.videos[this.currentVideo];
    this.showVideo(isPhone || this.state.phase !== "study" ? "menu" : "study", video ? angleOf(video) : 0);
  }
};

// src/drill/flower-check.js
var flowerCheck = {
  checkFlower() {
    if (this.isChecking || !this.videos) return;
    this.isChecking = !0;
    let name = this.currentVideo, video = this.videos[name], startedAt = performance.now(), panel = document.createElement("pre");
    panel.className = "flower-check", panel.textContent = "Watching the flower for 15 seconds…", document.body.append(panel);
    let problems = [], frames = 0, last = null, watch = (now, frame) => {
      if (last) {
        let gap = frame.expectedDisplayTime - last.expectedDisplayTime, steps = Math.round((frame.mediaTime - last.mediaTime) * 30), isLoopStart = steps <= -1e3;
        (gap > 60 || steps !== 1 && !isLoopStart) && problems.push(`${((now - startedAt) / 1e3).toFixed(1)}s ${Math.round(gap)}ms/${steps}`);
      }
      last = frame, frames++, now - startedAt < 15 * 1e3 && video.requestVideoFrameCallback(watch);
    };
    video.requestVideoFrameCallback?.(watch), setTimeout(
      () => {
        panel.textContent = this.flowerReport(name, frames, problems), panel.onclick = () => {
          panel.remove(), this.isChecking = !1;
        };
      },
      15200
    );
  },
  flowerReport(name, frames, problems) {
    let stream = this.streams?.[name], isSharp = stream && !stream.stopped, reason = stream?.stopReason ? ` (${stream.stopReason})` : "", recovering = this.recovered ? `, sharp one downloading: ${this.recovered}` : "", listed = problems.length ? `${problems.slice(0, 20).join(", ")} (${problems.length})` : "none";
    return [
      `FLOWER CHECK: ${name === "menu" ? "menu" : "practice"}`,
      `video: ${isSharp ? "sharp" : `plain${reason}${recovering}`}`,
      `frames: ${frames} in 15 s (should be about 450)`,
      `freezes and jumps: ${listed}`,
      `2 s of picture took (ms): ${stream?.downloadTimes.join(" ") ?? "-"}`,
      `window ${innerWidth}×${innerHeight}`,
      "(click to close)"
    ].join(`
`);
  }
};

// virtual:flower-pieces
var flower_pieces_default = { menu: [["media/menu-0.mp4", [786, 3094325, 5703204, 8700605, 11360141, 14312442, 17411910, 20093779, 23039796, 25725884, 28436485]], ["media/menu-1.mp4", [786, 3231324, 5857461, 8973984, 11609330, 14531950, 17744832, 20526421, 23718622, 26490026, 29396575]], ["media/menu-2.mp4", [786, 3172308, 5844094, 8913775, 11672689, 14576971, 17795422, 20592595, 23778485, 26575052, 29593881]]], study: [["media/study-0.mp4", [786, 2189033, 4152238, 6146424, 8069589, 9793495, 11666963, 13361321, 15203667, 17093187, 18934901, 20995081, 22884250, 24832566, 26779963, 28758972]], ["media/study-1.mp4", [786, 2035270, 4025801, 5989469, 7862249, 9646966, 11516018, 13227458, 15064647, 16831649, 18744329, 20714364, 22593736, 24590323, 26653049, 28779261]]] };

// src/drill/flower-stream.js
var CHUNK_SECONDS = 2, CHUNKS = LOOP_SECONDS / CHUNK_SECONDS, CHUNKS_AHEAD = 5, FORMAT = 'video/mp4; codecs="avc1.640032"', FRAME_SHIFT = 0.066666, wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms)), newStream = (extra) => ({
  chunks: /* @__PURE__ */ new Set(),
  // which chunks are here
  landingTime: null,
  // where a change of view will land, to download that first
  stopped: !1,
  started: !1,
  // the first chunk has arrived
  steady: !1,
  // it has been playing since the last change of view
  downloadTimes: [],
  // ms per chunk, for the flower check
  wholePieces: null,
  // pieces by number, on servers that can't send part of a file
  ...extra
});
function locate(name, chunk) {
  let perPiece = CHUNKS / flower_pieces_default[name].length, piece = Math.floor(chunk / perPiece), [url, starts] = flower_pieces_default[name][piece];
  return { url, starts, piece, place: chunk % perPiece, startTime: piece * perPiece * CHUNK_SECONDS };
}
var flowerStream = {
  startStreaming() {
    this.streams = {}, this.every("tendStream", 500, () => this.tendStream()), this.videos.menu && this.openVideo("menu");
  },
  canPlaySharp() {
    let device = navigator.userAgent, isIpad = /Mac/.test(device) && navigator.maxTouchPoints > 1;
    return this.connectionIsSlow || this.isPhone() || /Android|iPhone|iPad/.test(device) || isIpad ? !1 : !!window.MediaSource?.isTypeSupported(FORMAT);
  },
  /** Gives a video its source: the sharp pieces if this device can play them, or else the plain file. */
  openVideo(name) {
    let video = this.videos[name];
    if (!this.canPlaySharp()) {
      video.src = video.getAttribute("data-src");
      return;
    }
    let source = new MediaSource(), stream = newStream({ source });
    this.streams[name] = stream;
    let url = URL.createObjectURL(source);
    source.addEventListener(
      "sourceopen",
      () => {
        if (URL.revokeObjectURL(url), !stream.stopped) {
          try {
            stream.buffer = source.addSourceBuffer(FORMAT), source.duration = LOOP_SECONDS;
          } catch {
            this.usePlainFile(name);
            return;
          }
          this.download(name);
        }
      },
      { once: !0 }
    ), this.listen(video, "waiting", () => {
      stream.steady && this.isOnScreen(name) && !video.seeking && this.secondsAhead(name) < 0.4 && this.fallBack(name, "ran dry");
    }), this.changeSource(name, url);
  },
  isOnScreen(name) {
    return this.currentVideo === name && !this.viewChange;
  },
  // ---- downloading
  /** Fetches where a change of view will land first. An angle of null: just follow the picture. */
  downloadTowards(name, angle) {
    let stream = this.streams[name];
    !stream || stream.stopped || (angle !== null && (stream.steady = !1), stream.landingTime = angle === null ? null : timeAtAngle(angle), this.download(name));
  },
  /** The first missing chunk ahead of the picture (or of the landing), or null. */
  nextChunk(name) {
    let { chunks, landingTime } = this.streams[name];
    if (landingTime === null && this.currentVideo !== name) return null;
    let now = Math.floor(((landingTime ?? this.videos[name].currentTime) + 1e-3) / CHUNK_SECONDS);
    for (let ahead = 0; ahead < CHUNKS_AHEAD; ahead++) {
      let chunk = (now + ahead) % CHUNKS;
      if (!chunks.has(chunk)) return chunk;
    }
    return null;
  },
  async download(name) {
    let stream = this.streams[name];
    if (!(!stream || stream.stopped || stream.isBusy || !stream.buffer)) {
      stream.isBusy = !0;
      try {
        let chunk;
        for (; this.mounted && (chunk = this.nextChunk(name)) !== null; ) {
          let keptUp = await this.downloadChunk(name, stream, chunk);
          if (stream.stopped || !keptUp) return;
        }
      } catch (error) {
        error?.name === "AbortError" && (this.connectionIsSlow = !0, stream.stopReason = "slow start"), stream.stopped || this.usePlainFile(name);
      } finally {
        stream.isBusy = !1;
      }
    }
  },
  /** Returns false if the connection turned out too slow and the plain file has taken over. */
  async downloadChunk(name, stream, chunk) {
    let { starts, piece, place: place2, startTime } = locate(name, chunk), count = !stream.started && name === "menu" ? 2 : 1, startedAt = performance.now();
    if (!stream.started && place2) {
      let header = await this.fetchBytes(name, stream, piece, 0, starts[0]);
      await appendTo(stream, startTime, header);
    }
    let bytes = await this.fetchBytes(name, stream, piece, place2 ? starts[place2] : 0, starts[place2 + count]);
    if (stream.stopped) return !1;
    let took = performance.now() - startedAt;
    stream.downloadTimes.push(Math.round(took)), await appendTo(stream, startTime, bytes);
    for (let i = 0; i < count; i++) stream.chunks.add(chunk + i);
    return stream.started = !0, stream.lateInARow = took > 1500 * count ? (stream.lateInARow ?? 0) + 1 : 0, stream.lateInARow > 1 && this.isOnScreen(name) ? (this.fallBack(name, "slow"), !1) : (stream.chunks.has(CHUNKS - 1) && stream.source.readyState === "open" && stream.source.endOfStream(), !0);
  },
  /** Part of a piece. Servers that can't send parts send whole pieces, which are kept. */
  async fetchBytes(name, stream, piece, from, to) {
    let [url] = flower_pieces_default[name][piece], stop = new AbortController(), { signal } = stop, limit = !stream.started && name === "menu" ? setTimeout(() => stop.abort(), stream.wholePieces ? 4e3 : 2e3) : 0;
    try {
      if (!stream.wholePieces) {
        let response = await fetch(url, { headers: { Range: `bytes=${from}-${to - 1}` }, signal }).catch((error) => {
          if (error?.name === "AbortError") throw error;
          return null;
        });
        if (response?.status === 206) return await response.arrayBuffer();
        stream.wholePieces = {}, response?.status === 200 && (stream.wholePieces[piece] = await response.arrayBuffer());
      }
      if (!stream.wholePieces[piece]) {
        let response = await fetch(url, { signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        stream.wholePieces[piece] = await response.arrayBuffer();
      }
      return stream.wholePieces[piece].slice(from, to);
    } finally {
      clearTimeout(limit);
    }
  },
  // ---- keeping up
  /** Twice a second: keeps the video on screen a few seconds ahead, and notices when it is stuck. */
  tendStream() {
    if (this.viewChange || document.visibilityState === "hidden") return;
    let name = this.currentVideo, video = this.videos[name], stream = this.streams[name];
    if (!video || !stream || stream.stopped) return;
    this.download(name);
    let hasPicture = video.readyState >= 3;
    hasPicture && !video.paused && (stream.steady = !0);
    let shouldPlay = stream.started || name !== "menu";
    stream.stuckFor = shouldPlay && !hasPicture ? (stream.stuckFor ?? 0) + 1 : 0, stream.stuckFor > 3 && this.fallBack(name, "stuck");
  },
  /** Seconds of picture downloaded ahead of the one on screen. */
  secondsAhead(name) {
    let video = this.videos[name], end = endOfBuffer(video);
    if (end === null) return 0;
    let loopsRoundTo = this.streams[name]?.chunks.has(0);
    return end >= LOOP_SECONDS - 0.1 && loopsRoundTo ? 9 : end - video.currentTime;
  },
  /** The connection can't keep up with the sharp video. */
  fallBack(name, reason) {
    let stream = this.streams[name];
    !stream || stream.stopped || (stream.stopReason = reason, this.connectionIsSlow = !0, this.usePlainFile(name));
  },
  usePlainFile(name) {
    let stream = this.streams[name];
    if (!stream || stream.stopped) return;
    let video = this.videos[name], url = video.getAttribute("data-src");
    stream.stopped = !0, stream.wholePieces = null, stream.stopReason ??= "error", stream.stopReason !== "error" && setTimeout(() => this.mounted && this.recoverSharp(), 1500), stream.steady ? this.changeUnderCover(name, () => video.src = url) : this.changeSource(name, url);
  },
  /** Same video, same moment, other file. */
  changeSource(name, url) {
    let video = this.videos[name], time = video.currentTime || 0;
    video.src = url, time && seek(video, time), this.isOnScreen(name) && !this.reducedMotion && play(video);
  },
  /**
   * Changes the file of a video that is on screen. A copy of the plain file on top takes over a moment ahead, the real one
   * changes underneath it, and the copy goes once there is a picture again.
   */
  changeUnderCover(name, change) {
    let video = this.videos[name];
    if (!this.isOnScreen(name) || this.reducedMotion || !video.parentNode) {
      let time = video.currentTime || 0;
      change(), time && seek(video, time), this.isOnScreen(name) && !this.reducedMotion && play(video);
      return;
    }
    let takeOverAt = (video.currentTime + 0.6) % LOOP_SECONDS, cover = document.createElement("video");
    cover.className = name, cover.muted = cover.loop = cover.playsInline = !0, cover.style.visibility = "hidden", cover.src = video.getAttribute("data-src"), cover.currentTime = takeOverAt, video.parentNode.append(cover);
    let isOver = !1, hasChanged = !1, changeAt = (time) => {
      hasChanged || (hasChanged = !0, change(), seek(video, time));
    }, remove = () => {
      isOver || (isOver = !0, this.finishCover = null, cover.remove(), cover.removeAttribute("src"), cover.load());
    };
    this.finishCover = () => {
      changeAt(video.currentTime || takeOverAt), remove();
    };
    let tries = 0, lineUp = () => {
      if (isOver) return;
      if (video.readyState < 2 && ++tries < 60) {
        setTimeout(lineUp, 150);
        return;
      }
      let uncover = () => {
        play(video), whenFrameShown(video, () => setTimeout(remove, 120));
      };
      video.addEventListener("seeked", uncover, { once: !0 }), video.currentTime = (cover.currentTime + 0.1) % LOOP_SECONDS;
    };
    whenFrameShown(cover, () => {
      if (isOver) return;
      let untilThen = Math.max(0, Math.min(600, (takeOverAt - video.currentTime) * 1e3));
      setTimeout(() => {
        isOver || (play(cover), cover.style.visibility = "", changeAt(takeOverAt), lineUp());
      }, untilThen);
    }), setTimeout(remove, 15e3);
  },
  // ---- getting the sharp video back
  async recoverSharp() {
    if (!this.isRecovering) {
      this.isRecovering = !0;
      try {
        let order = this.currentVideo === "study" ? ["study", "menu"] : ["menu", "study"];
        for (let name of order) {
          let stream = this.streams[name];
          if (!(stream && !stream.stopped || name === "study" && !this.usesSideView()) && !await this.recoverVideo(name))
            return;
        }
        this.connectionIsSlow = !1, this.recovered = "";
      } catch {
      } finally {
        this.isRecovering = !1;
      }
    }
  },
  /** Fetches all of a sharp video, only while the one on screen has plenty in hand, then changes over. */
  async recoverVideo(name) {
    let source = new MediaSource(), stream = newStream({ source, started: !0 }), parts = [];
    for (let chunk = 0; chunk < CHUNKS; chunk++) {
      for (; this.viewChange || plentyAhead(this.videos[this.currentVideo]) < 6; )
        if (await wait(500), !this.mounted) return !1;
      if (!this.mounted || this.isPhone()) return !1;
      let { starts, piece, place: place2 } = locate(name, chunk);
      parts.push(await this.fetchBytes(name, stream, piece, place2 ? starts[place2] : 0, starts[place2 + 1])), stream.chunks.add(chunk), this.recovered = `${name} ${chunk + 1} of ${CHUNKS}`;
    }
    for (stream.wholePieces = null; this.viewChange || this.finishCover; )
      if (await wait(400), !this.mounted) return !1;
    let url = URL.createObjectURL(source), opened = new Promise((resolve, reject) => {
      source.addEventListener("sourceopen", resolve, { once: !0 }), setTimeout(() => reject(new Error("not opened")), 12e3);
    });
    this.streams[name] = stream, this.changeUnderCover(name, () => this.videos[name].src = url);
    try {
      await opened, URL.revokeObjectURL(url), stream.buffer = source.addSourceBuffer(FORMAT), source.duration = LOOP_SECONDS;
      for (let [chunk, bytes] of parts.entries())
        await appendTo(stream, locate(name, chunk).startTime, bytes), parts[chunk] = null;
      return source.endOfStream(), !0;
    } catch {
      return stream.stopReason = "error", this.usePlainFile(name), !1;
    }
  }
};
function endOfBuffer({ currentTime, buffered }) {
  for (let i = 0; i < buffered.length; i++)
    if (buffered.start(i) <= currentTime + 0.05 && buffered.end(i) > currentTime) return buffered.end(i);
  return null;
}
function plentyAhead(video) {
  let end = endOfBuffer(video);
  return end === null ? 0 : end > LOOP_SECONDS - 0.2 ? LOOP_SECONDS : end - video.currentTime;
}
function appendTo({ buffer }, startTime, bytes) {
  return new Promise((resolve, reject) => {
    let failed = !1, stop = new AbortController(), finish = () => {
      stop.abort(), failed ? reject(new Error("append")) : resolve();
    };
    buffer.addEventListener("error", () => failed = !0, { signal: stop.signal }), buffer.addEventListener("updateend", finish, { signal: stop.signal });
    try {
      buffer.timestampOffset = startTime - FRAME_SHIFT, buffer.appendBuffer(bytes);
    } catch (error) {
      stop.abort(), reject(error);
    }
  });
}

// src/drill/keyboard.js
var FOCUSABLE = 'button, input, textarea, a[href], [tabindex]:not([tabindex="-1"])', isVisible = (element) => !element.disabled && element.offsetParent !== null, isPlainKey = (event, key) => event.key.toLowerCase() === key && !event.ctrlKey && !event.metaKey && !event.altKey, keyboard = {
  listenForKeys() {
    this.listen(document, "keydown", (event) => this.pressKey(event)), this.listen(document, "pointerdown", (event) => {
      this.usesMouse = !0, event.target.closest?.(".pop") || this.closePopups();
    });
  },
  pressKey(event) {
    let target = event.target.closest ? event.target : document.body, inBox = /^(INPUT|TEXTAREA)$/.test(target.tagName) && !target.readOnly, isTyping = inBox && !this.isEmptyValueBox(target);
    if (event.key === "Tab") this.pressTab(event);
    else if (event.key === "Escape") this.pressEscape(event, target, inBox);
    else {
      if (!inBox && !this.openSheet && this.padKey(event)) return;
      if (event.key === "?" && !isTyping) this.toggleShortcuts(event);
      else {
        if (this.openSheet)
          return;
        event.key === "D" && event.shiftKey && !isTyping ? this.checkFlower() : isPlainKey(event, "p") && !isTyping ? (event.preventDefault(), event.repeat || this.throwConfetti()) : this.state.phase === "study" && !event.altKey && this.pressPracticeKey(event, target, isTyping);
      }
    }
  },
  pressTab(event) {
    this.usesMouse = !1, this.openSheet && this.keepTabInSheet(event);
  },
  /** Closes one thing at a time: a small panel, then a selection on the pad, then a sheet. Last, it leaves the answer box. */
  pressEscape(event, target, inBox) {
    if (this.state.penToolsOpen || this.state.askToMoveOn) {
      this.setState({ penToolsOpen: !1, askToMoveOn: !1 });
      return;
    }
    !inBox && !this.openSheet && this.padKey(event) || !this.closeEverything() && target.closest(".ans, .ansmulti") && target.blur();
  },
  /**
   * An empty value box only ever starts with a digit, a sign or a point, so the shortcuts work there too (that is where the
   * cursor sits after Enter). A unit box always types: N, W, F, H and A are units.
   */
  isEmptyValueBox(element) {
    return this.state.phase === "study" && !element.value && this.answerBoxes().indexOf(element) % 2 === 0;
  },
  pressPracticeKey(event, target, isTyping) {
    if (event.key === "Enter") {
      this.pressEnterKey(event, target);
      return;
    }
    if (isTyping || event.ctrlKey || event.metaKey) return;
    let { key } = event;
    if (key === "ArrowLeft" || key === "ArrowRight") {
      event.preventDefault(), target.tagName === "INPUT" && target.blur(), this.stepWithArrow(key);
      return;
    }
    let option = this.optionForKey(key);
    if (option !== null) {
      event.preventDefault(), this.chooseOption(option), target.closest(".ansmc") && document.querySelectorAll(".ansmc .opt")[option]?.focus();
      return;
    }
    let action = {
      h: () => !this.state.result && this.showHint(),
      n: () => this.pressSkipKey(),
      f: () => this.setState({ formulaSheetOpen: !this.state.formulaSheetOpen }),
      w: () => this.setState({ padOpen: !this.state.padOpen })
    }[key.toLowerCase()];
    action && (event.preventDefault(), event.repeat || action());
  },
  /**
   * Enter always moves the question on, wherever you last clicked. Left alone: a new line while writing a reason, and
   * buttons or links reached with Tab, which Enter has to press.
   */
  pressEnterKey(event, target) {
    let isChosenWithTab = !this.usesMouse && /^(BUTTON|A)$/.test(target.tagName) && !target.closest(".ansmc");
    target.tagName === "TEXTAREA" || isChosenWithTab || (event.preventDefault(), !event.repeat && (this.state.askToMoveOn ? this.moveOnFromType() : this.pressEnter(target)));
  },
  /** N asks first while a type is being repeated. Pressed again, it means "another like this". */
  pressSkipKey() {
    this.state.askToMoveOn ? this.anotherLikeThis() : this.skipQuestion();
  },
  /** Never skips an unanswered new question by accident. */
  stepWithArrow(key) {
    key === "ArrowLeft" ? this.earlier?.length ? this.previousQuestion() : this.say("This is the first question.") : this.later?.length || this.state.result ? this.nextQuestion() : this.say("Answer this one first, or press N to skip it.");
  },
  /** The option a key picks: arrows go round and round, letters and numbers pick by place. */
  optionForKey(key) {
    let question = this.question(), count = question.type === "mc" ? question.opts.length : 0;
    if (!count) return null;
    let { choice: choice2 } = this.state, current = Number(choice2);
    if (key === "ArrowDown") return choice2 === "" ? 0 : (current + 1) % count;
    if (key === "ArrowUp") return choice2 === "" ? count - 1 : (current + count - 1) % count;
    let place2 = -1;
    return /^[a-z]$/i.test(key) ? place2 = key.toLowerCase().charCodeAt(0) - 97 : /^[1-9]$/.test(key) && (place2 = Number(key) - 1), place2 >= 0 && place2 < count ? place2 : null;
  },
  // ---- sheets and small panels
  keepTabInSheet(event) {
    let sheet = document.querySelector(".sheet.open"), stops = [...sheet?.querySelectorAll(FOCUSABLE) ?? []].filter(isVisible);
    if (!stops.length) return;
    let [first, last] = [stops[0], stops.at(-1)], { activeElement } = document, next = null;
    sheet.contains(activeElement) ? event.shiftKey && activeElement === first ? next = last : !event.shiftKey && activeElement === last && (next = first) : next = first, next && (event.preventDefault(), next.focus());
  },
  toggleShortcuts(event) {
    this.openSheet && this.openSheet !== "shortcuts" || (event.preventDefault(), this.closePopups(), this.setState({ sheet: this.state.sheet === "shortcuts" ? "" : "shortcuts" }));
  },
  throwConfetti() {
    this.reducedMotion ? this.say("Your device asks for less motion, so confetti is off.") : this.confetti.burst();
  }
};

// src/lib/channel.js
var CHANNEL_NAME = `flower-drill:${location.pathname.replace(/[^/]*$/, "")}`;
function openChannel(name, receive) {
  if (!window.BroadcastChannel) return null;
  let channel = new BroadcastChannel(name);
  return channel.onmessage = (event) => event.data && receive(event.data), {
    post(message) {
      try {
        channel.postMessage(message);
      } catch {
      }
    },
    close: () => channel.close()
  };
}

// src/drill/popout-link.js
var TAB_KEY = "flowerTab", popoutLink = {
  openPopoutChannel() {
    this.channel = openChannel(CHANNEL_NAME, (message) => this.receive(message)), this.claim = Math.random(), this.sendToPopout({ claim: this.claim });
  },
  closePopoutChannel() {
    this.channel?.close();
  },
  /** This tab's id. Every message carries it, so two practice tabs never mix. */
  tabId() {
    try {
      this.tab ??= sessionStorage.getItem(TAB_KEY);
    } catch {
    }
    return this.tab ?? this.newTabId();
  },
  newTabId() {
    this.tab = Math.random().toString(36).slice(2, 10);
    try {
      sessionStorage.setItem(TAB_KEY, this.tab);
    } catch {
    }
    return this.tab;
  },
  openPopout() {
    this.setState({ toolsOpen: !1 });
    let address = `${location.pathname}${location.search}#pad=${this.tabId()}`, popout = window.open(address, `flower-pad-${this.tabId()}`, "popup,width=1100,height=800");
    popout ? popout.focus() : this.say("Your browser blocked the pad window. Allow pop-ups for this page and try again.");
  },
  // ---- sending
  sendToPopout(message) {
    this.channel?.post({ ...message, tab: this.tabId() });
  },
  sendToOtherPad(message) {
    this.sendToPopout(message);
  },
  tellPopoutImHere() {
    this.sendToPopout({ alive: !0 });
  },
  /** After every render: whatever changed about the question, and the ink. `all`: everything, for a pop-out that just opened. */
  updatePopout({ all = !1 } = {}) {
    let { phase, course, hints, result, strokes } = this.state, question = this.question(), screen2 = {
      isPractising: phase === "study",
      question: this.padQuestion(),
      title: course.title,
      hints: (question.hints ?? []).slice(0, hints).map(String),
      hintsLeft: this.hintsLeft(),
      asksToMoveOn: this.isRepeating() && !result,
      canUndo: this.canUndo(),
      result,
      feedback: this.feedback()
    }, summary = JSON.stringify(screen2);
    (all || summary !== this.sentScreen) && (this.sentScreen = summary, this.sendToPopout({ screen: screen2 })), (all || strokes !== this.sentStrokes) && (this.sentStrokes = strokes, this.sendToPopout({ strokes })), all && this.clipboard && this.sendToPopout({ clipboard: this.clipboard.strokes });
  },
  /** On the design canvas the two boards only share the colour of the last result. */
  showResultOnCanvas() {
    let { result } = this.state;
    if (result === this.sentResult) return;
    this.sentResult = result;
    let message = { result, time: Date.now() };
    this.channel?.post(message), writeJson(KEYS.demoResult, message);
  },
  // ---- receiving
  receive(message) {
    if (message.from !== "pad") {
      this.receiveFromOtherTab(message);
      return;
    }
    if (!(message.tab && message.tab !== this.tabId()))
      if (message.command === "hello") this.updatePopout({ all: !0 });
      else if ("writing" in message) this.showIncomingStroke(message.writing);
      else if (message.clipboard) this.takeClipboard(message.clipboard);
      else {
        if (this.state.phase !== "study") return;
        Array.isArray(message.strokes) ? this.receiveStrokes(message.strokes) : this.runPopoutCommand(message.command);
      }
  },
  receiveFromOtherTab(message) {
    message.claim && message.claim !== this.claim && message.tab === this.tabId() ? this.sendToPopout({ taken: message.claim }) : message.taken && message.taken === this.claim && this.newTabId();
  },
  receiveStrokes(incoming) {
    let { result, strokes, history: history2 } = this.state;
    if (result && !sameHandedIn(incoming, strokes)) {
      this.updatePopout({ all: !0 });
      return;
    }
    let received = this.takeStrokes(incoming);
    this.sentStrokes = received, this.setState({ history: [...history2, strokes].slice(-100), strokes: received });
  },
  runPopoutCommand(command) {
    ({
      undo: () => this.undoStroke(),
      hint: () => this.showHint(),
      next: () => this.nextQuestion(),
      moveOn: () => this.moveOnFromType(),
      end: () => this.backToMenu(),
      check: () => this.checkFromPopout(),
      enter: () => {
        !this.state.result && this.answerBoxes().some((box) => !box.value.trim()) ? this.sendToPopout({ say: "Fill in every box on the main screen first." }) : this.checkFromPopout();
      }
    })[command]?.();
  },
  checkFromPopout() {
    this.checkOrNext(), setTimeout(() => {
      this.state.error && this.sendToPopout({ say: `On the main screen: ${this.state.error}` });
    }, 60);
  }
};

// src/lib/numbers.js
var SUPERSCRIPTS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
var TOKEN = /\s*(\d{1,3}(?:,\d{3})+(?:\.\d+)?(?![\d,])|(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?|pi|sqrt|e|x|[-+*/^()])/y;
function readNumber(typed) {
  let text = normalise(typed);
  if (!text || text.length > 60) return null;
  let tokens = tokenise(text);
  return tokens && evaluate(tokens);
}
function unreadableMessage(typed) {
  let text = typed.trim();
  return /^[-+−]?[\d.,]+\s*[a-df-wyz°µμΩ%](?!.*\s\d)/i.test(text) ? "Put just the number here, and the unit in its own box." : `“${text.length > 20 ? `${text.slice(0, 20)}…` : text}” can’t be read as a number. Write it like 1200, 1/2 or 3x10^4.`;
}
var superscriptsToDigits = (text) => text.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (digit) => SUPERSCRIPTS.indexOf(digit)).replace(/⁻/g, "-");
function normalise(typed) {
  let text = String(typed ?? "").trim().toLowerCase().replace(/[\u2212\u2010-\u2015]/g, "-").replace(/[×·⋅∙]/g, "*").replace(/÷/g, "/").replace(/π/g, "pi").replace(/√/g, "sqrt").replace(/⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (power) => `^(${superscriptsToDigits(power)})`);
  return /^[-+]?\d{1,3}( \d{3})+(\.\d+)?$/.test(text) ? text.replace(/ /g, "") : text;
}
function tokenise(text) {
  let tokens = [], position = 0;
  for (; position < text.length; ) {
    TOKEN.lastIndex = position;
    let match = TOKEN.exec(text);
    if (!match) return null;
    tokens.push(match[1] === "x" ? "*" : match[1]), position = TOKEN.lastIndex;
  }
  return tokens;
}
function evaluate(tokens) {
  let next = 0, broken = !1, isNumber2 = (token) => token !== void 0 && /^[\d.]/.test(token), startsAtom = (token) => ["(", "pi", "e", "sqrt"].includes(token), take = (token) => tokens[next] === token && (next++, !0);
  function sum() {
    let value2 = product();
    for (; ; )
      if (take("+")) value2 += product();
      else if (take("-")) value2 -= product();
      else return value2;
  }
  function product() {
    let value2 = signed();
    for (; ; )
      if (take("*")) value2 *= signed();
      else if (take("/")) value2 /= signed();
      else if (startsAtom(tokens[next])) value2 *= power();
      else return value2;
  }
  function signed() {
    return take("-") ? -signed() : take("+") ? signed() : power();
  }
  function power() {
    let base = atom();
    return take("^") ? Math.pow(base, signed()) : base;
  }
  function atom() {
    let token = tokens[next++];
    if (isNumber2(token)) return Number(token.replace(/,/g, ""));
    if (token === "pi") return Math.PI;
    if (token === "e") return Math.E;
    if (token === "sqrt") return Math.sqrt(atom());
    if (token === "(") {
      let value2 = sum();
      return take(")") || (broken = !0), value2;
    }
    return broken = !0, NaN;
  }
  let value = sum(), readEverything = next === tokens.length;
  return !broken && readEverything && Number.isFinite(value) ? value : null;
}

// src/lib/marking.js
var DEFAULT_TOLERANCE = 0.02;
function normaliseUnit(unit) {
  return superscriptsToDigits(String(unit ?? "").trim()).replace(/−/g, "-").replace(/[\u00b5\u03bc]/g, "u").replace(/\u2126/g, "Ω").replace(/ohms?\b/gi, "Ω").replace(/\s*\/\s*/g, "/").replace(/\s*[·⋅∙×*]\s*|\s+/g, "·").replace(/\^/g, "").replace(/[A-Za-z]{5,}/g, (name) => name.toLowerCase());
}
function judge(value, unit, key = {}) {
  let number = readNumber(value), tolerance = key.tol ?? DEFAULT_TOLERANCE, isNear = (wanted) => number !== null && Math.abs(number - wanted) <= Math.abs(wanted) * tolerance + 1e-12, units = [key.u ?? []].flat().map(normaliseUnit), valueRight = isNear(Number(key.v)), unitRight = !units.length || units.includes(normaliseUnit(unit)), partial = (key.partial ?? []).some((listed) => isNear(Number(listed))), points = 0;
  return valueRight && unitRight ? points = 1 : (valueRight || partial) && (points = 0.5), { valueRight, unitRight, partial, points };
}
function boxResults({ valueRight, unitRight, partial }) {
  return { value: valueRight ? "good" : partial ? "part" : "bad", unit: unitRight ? "good" : "bad" };
}

// src/lib/question-picker.js
var UNTRIED = 0.5, RECENT_TYPE_FACTOR = 0.15, weightOf = ({ mastery, attempts }, slot) => attempts[slot] === 0 ? UNTRIED : 0.12 + 1.1 * Math.pow(1 - mastery[slot] / 15, 1.3);
function pickQuestion({ pool, progress, seen, recentTypes, currentId, random = Math.random }) {
  let open = groupBySlot(pool.filter((question) => !progress.aside[slotOf(question)])), groups = open.size ? open : groupBySlot(pool), slots = [...groups.keys()].sort((a, b) => a - b), isRecent = (slot) => recentTypes.includes(slot % QUESTION_TYPES.length), somethingFresh = slots.some((slot) => !isRecent(slot)), weights = slots.map((slot) => {
    let weight = weightOf(progress, slot);
    return somethingFresh && isRecent(slot) ? weight * RECENT_TYPE_FACTOR : weight;
  }), inSlot = groups.get(slots[drawIndex(weights, random)]), unseen = inSlot.filter((question) => !seen.has(question.id));
  unseen.length || (inSlot.forEach((question) => seen.delete(question.id)), unseen = inSlot);
  let candidates = unseen.length > 1 ? unseen.filter((question) => question.id !== currentId) : unseen;
  return candidates[Math.floor(random() * candidates.length)];
}
function groupBySlot(questions) {
  let groups = /* @__PURE__ */ new Map();
  for (let question of questions) {
    let slot = slotOf(question);
    groups.has(slot) || groups.set(slot, []), groups.get(slot).push(question);
  }
  return groups;
}
function drawIndex(weights, random) {
  let total = weights.reduce((sum, weight) => sum + weight, 0), left = random() * total, index = 0;
  for (; index < weights.length - 1 && (left -= weights[index]) > 0; ) index++;
  return index;
}

// src/drill/practice.js
var QUESTIONS_KEPT = 15, HINTS = 2, emptyAnswer = () => ({
  value: "",
  unit: "",
  choice: "",
  // multiple choice: the option's index, as text
  valueA: "",
  // multi-part questions have two of each
  unitA: "",
  valueB: "",
  unitB: "",
  result: "",
  // '' until marked, then good | part | bad
  countedAsRight: !1,
  error: "",
  hints: 0,
  openPanel: null,
  // after marking: 'answer' | 'reason'
  reason: "",
  reasonMessage: "",
  strokes: [],
  history: []
}), practiceState = (course) => ({
  questionId: "",
  pickedSections: course.sections.map(() => !0),
  pickedTypes: QUESTION_TYPES.map(() => !0),
  repeatUntilRight: !0,
  setupError: "",
  askToMoveOn: !1
}), practice = {
  // ---- starting and stopping
  /** Why practice can't start with what is picked, or ''. */
  setupProblem() {
    let { pickedSections, pickedTypes } = this.state;
    return !pickedSections.some(Boolean) || !pickedTypes.some(Boolean) ? "Pick at least one section and one question type." : this.practicePool().length ? this.openPool().length ? "" : NOTHING_LEFT : "No questions match that choice yet. Pick more sections or types.";
  },
  startPractice() {
    if (this.state.phase === "study") return;
    let problem = this.setupProblem();
    if (problem) {
      this.setState({ setupError: problem });
      return;
    }
    this.earlier = [], this.later = [], this.recentTypes = [];
    let questionId = this.pickNext({ onlyType: this.typeToRepeat() });
    this.setState({
      ...emptyAnswer(),
      questionId,
      phase: "study",
      sheet: "",
      navOpen: !1,
      settingsOpen: !1,
      formulaSheetOpen: !1,
      setupError: ""
    }), this.goTo("study");
  },
  backToMenu() {
    this.state.phase !== "menu" && (this.setState({ phase: "menu", result: "", formulaSheetOpen: !1, toolsOpen: !1, saveTipOpen: !1 }), this.goTo("menu"));
  },
  // ---- which question
  /** The practice pool without the types that were set aside. */
  openPool(progress = this.state.progress) {
    return this.practicePool().filter((question) => !progress.aside[slotOf(question)]);
  },
  pickNext({ onlyType = "", avoidType = "", progress = this.state.progress } = {}) {
    let pool = this.practicePool();
    if (pool.length || (pool = this.state.questions), onlyType && (pool = pool.filter((question2) => question2.type === onlyType)), avoidType) {
      let others = this.openPool(progress).filter((question2) => question2.type !== avoidType);
      others.length && (pool = others);
    }
    let seen = this.seen(), question = pickQuestion({
      pool,
      progress,
      seen,
      recentTypes: this.recentTypes ?? [],
      currentId: this.state.questionId
    });
    return this.recentTypes = [...this.recentTypes ?? [], QUESTION_TYPES.indexOf(question.type)].slice(-2), seen.add(question.id), writeJson(courseKey(KEYS.seenQuestions, this.state.course.id), [...seen]), question.id;
  },
  /** Ids of the questions already shown in this browser. */
  seen() {
    if (!this.seenQuestions) {
      let stored = readJson(courseKey(KEYS.seenQuestions, this.state.course.id)), known = new Set(this.state.questions.map(({ id }) => id));
      this.seenQuestions = new Set((Array.isArray(stored) ? stored : []).filter((id) => known.has(id)));
    }
    return this.seenQuestions;
  },
  /** On to the next question, or forward again after stepping back. */
  nextQuestion({ avoidType = "", progress } = {}) {
    if (this.earlier = [...this.earlier ?? [], this.answerSnapshot()].slice(-QUESTIONS_KEPT), this.later?.length) {
      this.setState({ ...emptyAnswer(), ...this.later.pop() });
      return;
    }
    let onlyType = avoidType ? "" : this.typeToRepeat();
    this.setState({ ...emptyAnswer(), questionId: this.pickNext({ onlyType, avoidType, progress }) }), avoidType && !progress && !this.openPool().some(({ type }) => type !== avoidType) ? this.say("That's the only type you picked, so it stays.") : this.practicePool().length === 1 && this.say("Only one question fits your sections and types, so it's back.");
  },
  previousQuestion() {
    this.earlier?.length && (this.later = [...this.later ?? [], this.answerSnapshot()], this.setState({ ...emptyAnswer(), ...this.earlier.pop() }));
  },
  /** Straight back to the latest question. */
  currentQuestion() {
    if (!this.later?.length) return;
    let passed = [this.answerSnapshot(), ...[...this.later].reverse()], latest = passed.pop();
    this.earlier = [...this.earlier ?? [], ...passed].slice(-QUESTIONS_KEPT), this.later = [], this.setState({ ...emptyAnswer(), ...latest });
  },
  /** The question as you leave it: answers, marks, hints and writing. */
  answerSnapshot() {
    let fields = ["questionId", ...Object.keys(emptyAnswer())];
    return Object.fromEntries(fields.map((field) => [field, this.state[field]]));
  },
  /** Skip. While a type is being repeated it asks first whether to move on. */
  skipQuestion() {
    this.isRepeating() && !this.state.result ? this.setState({ askToMoveOn: !this.state.askToMoveOn }) : this.nextQuestion();
  },
  anotherLikeThis() {
    this.setState({ askToMoveOn: !1 }), this.nextQuestion();
  },
  moveOnFromType() {
    let { type } = this.question(), isMarked = !!this.state.result;
    this.setState({ askToMoveOn: !1 }), this.setRepeating(null), isMarked || this.nextQuestion({ avoidType: type });
  },
  // ---- "I've got this type"
  setTypeAside() {
    let question = this.question(), slot = slotOf(question), progress = withAside(this.state.progress, slot, !0);
    if (this.setProgress(progress), this.state.repeating?.type === question.type && this.setRepeating(null), !this.openPool(progress).length) {
      this.backToMenu(), this.setState({ sheet: "setup", setupError: NOTHING_LEFT });
      return;
    }
    this.nextQuestion({ avoidType: question.type, progress }), this.say(`${typeName(question.type)} set aside. It won't come up until you bring it back.`, {
      undo: () => this.bringBack(slot)
    });
  },
  bringBack(slot) {
    this.setProgress(withAside(this.state.progress, slot, !1)), this.setState({ setupError: "" });
  },
  bringAllBack() {
    this.setProgress(withNothingAside(this.state.progress)), this.setState({ setupError: "" });
  },
  // ---- answering
  hintsLeft() {
    return Math.max(0, Math.min(HINTS, this.question().hints?.length ?? 0) - this.state.hints);
  },
  showHint() {
    this.hintsLeft() ? this.setState({ hints: this.state.hints + 1 }) : this.say("No more hints for this one.");
  },
  /** The boxes of the question on screen, in order: value, unit, value, unit. */
  answerBoxes() {
    let selector = { num: ".ans input", multi: ".ansmulti input" }[this.question().type];
    return selector ? [...document.querySelectorAll(selector)] : [];
  },
  /** What was typed, as [value, unit, answer key] for each part. */
  typedAnswers() {
    let { value, unit, valueA, unitA, valueB, unitB } = this.state, { type, ans, parts = [] } = this.question();
    return type === "num" ? [{ value, unit, key: ans }] : type === "multi" ? [
      { value: valueA, unit: unitA, key: parts[0] },
      { value: valueB, unit: unitB, key: parts[1] }
    ] : [];
  },
  /** Points for the question: 1 for a single answer, 2 for one with two parts. */
  points() {
    let each = this.typedAnswers().map(({ value, unit, key }) => judge(value, unit, key).points);
    return { got: each.reduce((sum, points) => sum + points, 0), of: each.length };
  },
  /** The line next to a marked answer. */
  feedback() {
    let { result, countedAsRight } = this.state;
    if (!result) return "";
    if (countedAsRight) return "Counted as right";
    let { got, of } = this.question().type === "mc" ? { got: result === "good" ? 1 : 0, of: 1 } : this.points();
    return result === "good" ? `Right · ${of} / ${of}` : result === "bad" ? `Not right · 0 / ${of}` : of === 1 ? "Part marks · ½" : `Part marks · ${inHalves(got)} / ${of}`;
  },
  /** Colours for the boxes of a part, once marked. */
  boxColours(part) {
    let answer = this.typedAnswers()[part];
    return !this.state.result || !answer ? { value: "", unit: "" } : this.state.countedAsRight ? { value: "good", unit: "good" } : boxResults(judge(answer.value, answer.unit, answer.key));
  },
  /**
   * Check, or Next once marked. An empty or unreadable value is a slip, not a wrong answer: it says so and puts the cursor
   * there.
   */
  checkOrNext() {
    if (this.state.result) {
      this.nextQuestion();
      return;
    }
    let question = this.question();
    if (question.type === "mc") {
      this.state.choice === "" ? this.askFor("Choose an option first.", document.querySelector(".ansmc .opt")) : this.mark(Number(this.state.choice) === question.key ? "good" : "bad");
      return;
    }
    let answers = this.typedAnswers(), boxes = this.answerBoxes();
    if (answers.every(({ value }) => !value.trim())) {
      let isSingle = answers.length === 1;
      this.askFor(isSingle ? "Enter a value first." : "Answer at least one part first.", boxes[0]);
      return;
    }
    let unreadable = answers.findIndex(({ value }) => value.trim() && readNumber(value) === null);
    if (unreadable >= 0) {
      this.askFor(unreadableMessage(answers[unreadable].value), boxes[unreadable * 2]);
      return;
    }
    let { got, of } = this.points();
    got === of ? this.mark("good") : this.mark(got > 0 ? "part" : "bad");
  },
  askFor(message, element) {
    this.setState({ error: message }), element?.focus();
  },
  mark(result) {
    this.setState({ result, error: "" }), this.recordResult(result), this.showSaveTipSoon();
  },
  /**
   * Enter: the first one on a question goes to the first blank box, and each one after that to the next blank box, round and
   * round. It checks only once no box is blank, then goes to the next question. An answer with no unit is checked with the
   * Check button.
   */
  pressEnter(element) {
    if (this.state.result) {
      this.nextQuestion(), setTimeout(() => {
        let [first] = this.answerBoxes();
        first && !first.readOnly && first.focus();
      }, 40);
      return;
    }
    let boxes = this.answerBoxes(), blank = boxes.filter((box) => !box.value.trim());
    if (!blank.length) {
      this.checkOrNext();
      return;
    }
    let question = this.padQuestion(), isFirstEnter = this.enteredQuestion !== question;
    this.enteredQuestion = question;
    let position = boxes.indexOf(element), nextBlank = blank.find((box) => boxes.indexOf(box) > position) ?? blank[0], target = isFirstEnter && blank[0] !== element ? blank[0] : nextBlank;
    if (target !== element) {
      this.setState({ error: "" }), target.focus();
      return;
    }
    let message = boxes.some((box, i) => i % 2 === 0 && box.value.trim()) ? "Fill in this box, or click Check to leave it blank." : "Fill in this box first.";
    this.setState({ error: message });
  },
  chooseOption(index) {
    this.state.result || this.setState({ choice: String(index), error: "" });
  },
  // ---- what the writing pad needs to know
  padEnabled() {
    return this.state.padOpen && this.state.phase === "study";
  },
  padQuestion() {
    return `${this.state.questionId}:${this.earlier?.length ?? 0}`;
  },
  sharedUndo() {
    return null;
  }
}, inHalves = (points) => (Math.floor(points) || "") + (points % 1 ? "½" : ""), NOTHING_LEFT = "You've set aside everything you picked. Bring some back above, or pick more.";

// src/drill/progress-keeper.js
var REASONS_KEPT = 50, progressKeeper = {
  /** What this browser remembers for a course, as state. */
  storedProgress(course) {
    return {
      progress: fromStored(readJson(courseKey(KEYS.progress, course.id)), course),
      repeating: readRepeating(course)
      // { type, misses } or null
    };
  },
  setProgress(progress) {
    writeJson(courseKey(KEYS.progress, this.state.course.id), toStored(progress)), this.setState({ progress });
  },
  /** Another tab saved progress for the same course. */
  progressFromOtherTab(event) {
    let { course } = this.state;
    event.key === courseKey(KEYS.progress, course.id) && this.setState(this.storedProgress(course));
  },
  summary(progress = this.state.progress) {
    return summarise(progress, this.state.course);
  },
  recordResult(result) {
    let question = this.question(), { repeating, repeatUntilRight } = this.state;
    this.setProgress(withResult(this.state.progress, slotOf(question), result));
    let isRepeated = repeating?.type === question.type;
    result === "good" ? isRepeated && this.setRepeating(null) : repeatUntilRight && this.setRepeating({ type: question.type, misses: isRepeated ? repeating.misses + 1 : 1 });
  },
  // ---- repeat until right
  setRepeating(repeating) {
    let stored = repeating && { t: repeating.type, n: repeating.misses };
    writeJson(courseKey(KEYS.repeating, this.state.course.id), stored), this.setState({ repeating });
  },
  toggleRepeat() {
    this.state.repeatUntilRight && this.setRepeating(null), this.setState({ repeatUntilRight: !this.state.repeatUntilRight });
  },
  /** The type to serve again, or ''. */
  typeToRepeat() {
    let { repeating, repeatUntilRight } = this.state;
    return !repeating || !repeatUntilRight ? "" : this.openPool().some(({ type }) => type === repeating.type) ? repeating.type : "";
  },
  /** Is the question on screen there because its type is being repeated? Not while looking back at earlier ones. */
  isRepeating() {
    let { phase, repeating, repeatUntilRight, result } = this.state;
    return !!(repeatUntilRight && phase === "study" && repeating?.type === this.question().type && result !== "good" && !this.later?.length);
  },
  // ---- "Count as right": a typo, or a right answer the key missed
  countAsRight() {
    let { reason, result, repeating, progress } = this.state;
    if (!reason.trim()) {
      this.setState({ reasonMessage: "Add a quick reason first." });
      return;
    }
    let question = this.question();
    this.setProgress(withCountedAsRight(progress, slotOf(question), result)), this.rememberReason(question, reason.trim()), this.setState({ result: "good", countedAsRight: !0, reasonMessage: "", openPanel: null }), repeating?.type === question.type && this.setRepeating(null), this.say("Counted as right. Your reason is saved under Progress.");
  },
  rememberReason(question, reason) {
    let entries = [{ q: question.q.length > 90 ? `${question.q.slice(0, 90)}…` : question.q, w: reason.slice(0, 300), d: Date.now() }, ...this.reasonsGiven()].slice(0, REASONS_KEPT);
    writeJson(courseKey(KEYS.countedAsRight, this.state.course.id), entries);
  },
  /** Newest first: { q: the question, w: why, d: when }. */
  reasonsGiven() {
    let stored = readJson(courseKey(KEYS.countedAsRight, this.state.course.id));
    return Array.isArray(stored) ? stored : [];
  }
};
function readRepeating(course) {
  let stored = readJson(courseKey(KEYS.repeating, course.id));
  return QUESTION_TYPES.includes(stored?.t) ? { type: stored.t, misses: Math.max(1, stored.n | 0) } : null;
}

// src/drill/settings.js
var WIPE_TIME = 920, readSize = () => {
  let size = read(KEYS.questionSize);
  return size === "auto" ? "auto" : Number(size) || 100;
}, settingsState = () => ({
  light: isLightMode(),
  contrast: readSwitch(KEYS.contrast),
  dyslexiaFont: readSwitch(KEYS.dyslexiaFont),
  size: readSize(),
  // percent, or 'auto'
  padPosition: read(KEYS.padPosition, "auto"),
  // auto | below | beside
  cardWidth: read(KEYS.cardWidth, "n"),
  // n(arrow) | m(edium) | w(ide) | a(uto)
  flower: read(KEYS.flowerView) === "same" ? "same" : "side",
  // in practice: the menu's pose, or the side view
  formulasHidden: readSwitch(KEYS.formulasHidden),
  padOpen: !1,
  sizing: !1,
  // the size slider is being used: its preview shows
  previewWidth: null,
  // a card width being looked at in the settings
  wipe: null,
  // light mode is changing: { x, y, radius, open }
  nextLight: null
}), settingsFromStored = (stored) => {
  if (!stored) return null;
  let { hc, dys, formsHidden, padPos, cardW, ...current } = stored, known = Object.entries({ contrast: hc, dyslexiaFont: dys, formulasHidden: formsHidden, padPosition: padPos, cardWidth: cardW }).filter(([, value]) => value !== void 0);
  return { ...Object.fromEntries(known), ...current };
}, settings = {
  settingsToSave() {
    let { light, contrast, dyslexiaFont, size, padPosition, cardWidth, flower: flower2, formulasHidden } = this.state;
    return { light, contrast, dyslexiaFont, size, padPosition, cardWidth, flower: flower2, formulasHidden };
  },
  applySettings(saved) {
    let { flower: flower2, ...rest } = { ...this.settingsToSave(), ...saved };
    writeSwitch(KEYS.lightMode, rest.light), writeSwitch(KEYS.contrast, rest.contrast), writeSwitch(KEYS.dyslexiaFont, rest.dyslexiaFont), writeSwitch(KEYS.formulasHidden, rest.formulasHidden), write(KEYS.questionSize, rest.size), write(KEYS.padPosition, rest.padPosition), write(KEYS.cardWidth, rest.cardWidth), this.setFlower(flower2), rest.light !== this.state.light && this.sendToPopout({ light: rest.light }), this.setState(rest);
  },
  toggleSwitch(name, key) {
    let on = !this.state[name];
    writeSwitch(key, on), this.setState({ [name]: on });
  },
  setPadPosition(padPosition) {
    write(KEYS.padPosition, padPosition), this.setState({ padPosition });
  },
  setCardWidth(cardWidth) {
    write(KEYS.cardWidth, cardWidth), this.setState({ cardWidth });
  },
  // ---- light mode
  /** A circle of the other mode grows from the button, then the page changes under it. */
  toggleLight(event) {
    if (this.state.wipe) return;
    let light = !this.state.light;
    writeSwitch(KEYS.lightMode, light), this.sendToPopout({ light });
    let shell = event.currentTarget?.closest?.(".shell");
    if (this.reducedMotion || !shell) {
      this.setState({ light });
      return;
    }
    let button = event.currentTarget.getBoundingClientRect(), page = shell.getBoundingClientRect(), x = button.left + button.width / 2 - page.left, y = button.top + button.height / 2 - page.top, furthestCorner = Math.hypot(Math.max(x, page.width - x), Math.max(y, page.height - y)), wipe = { x, y, radius: Math.ceil(furthestCorner) + 2 };
    this.setState({ nextLight: light, wipe: { ...wipe, open: !1 } }), requestAnimationFrame(() => requestAnimationFrame(() => this.setState({ wipe: { ...wipe, open: !0 } }))), this.after("endWipe", WIPE_TIME, () => this.setState({ light, wipe: null, nextLight: null }));
  },
  // ---- question size
  setSize(size) {
    size !== this.state.size ? (write(KEYS.questionSize, size), this.setState({ size, sizing: !0 })) : this.state.sizing || this.setState({ sizing: !0 }), this.isDraggingSize || this.hideSizePreviewIn(1200);
  },
  startSizing() {
    this.isDraggingSize = !0, this.cancel("hideSizePreview"), this.setState({ sizing: !0 });
  },
  endSizing() {
    this.isDraggingSize = !1, this.hideSizePreviewIn(700);
  },
  hideSizePreviewIn(ms) {
    this.after("hideSizePreview", ms, () => !this.isDraggingSize && this.setState({ sizing: !1 }));
  },
  toggleAutoSize() {
    let size = this.state.size === "auto" ? 100 : "auto";
    write(KEYS.questionSize, size), this.setState({ size });
  },
  toggleFullScreen() {
    this.setState({ toolsOpen: !1 });
    let blocked = () => this.say("Full screen was blocked here. Open the drill in its own browser tab, or press F11.");
    document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen ? document.documentElement.requestFullscreen().catch(blocked) : blocked();
  }
};

// src/lib/save-code.js
var ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
var PAD_POSITIONS = ["auto", "below", "beside"], CARD_WIDTHS = ["n", "m", "w", "a"];
var bitsNeeded = (slots) => 36 + 7 * slots, codeLength = (slots) => Math.ceil(bitsNeeded(slots) / 5), groupInFours = (code) => (code.match(/.{1,4}/g) ?? []).join("-");
function encodeSave({ courseId, progress, settings: settings2 }) {
  let bits = [], put = (value, width) => {
    for (let place2 = width - 1; place2 >= 0; place2--) bits.push(value >> place2 & 1);
  };
  for (put(settings2.flower === "same" ? 6 : 5, 4), put(courseId & 255, 8), progress.mastery.forEach((mastery, slot) => {
    put(mastery, 4), put(progress.attempts[slot], 2);
  }), progress.aside.forEach((aside) => put(aside ? 1 : 0, 1)), put(settings2.light ? 1 : 0, 1), put(settings2.dyslexiaFont ? 1 : 0, 1), put(settings2.formulasHidden ? 1 : 0, 1), put(packSize(settings2.size), 4), put(packLayout(settings2), 5), put(checksum(bits), 12); bits.length % 5; ) bits.push(0);
  scramble(bits);
  let code = "";
  for (let i = 0; i < bits.length; i += 5) code += ALPHABET[toNumber(bits.slice(i, i + 5))];
  return groupInFours(code);
}
function decodeSave(typed, { courseId, slots }) {
  let code = String(typed ?? "").toUpperCase().replace(/[\s-]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
  if (!code) return { error: "Type or paste your save code." };
  let stranger = [...code].find((character) => !ALPHABET.includes(character));
  if (stranger) return { error: `“${stranger}” isn't used in save codes. Check that character.` };
  let length = codeLength(slots);
  if (code.length !== length)
    return { error: `A save code for this course has ${length} letters and numbers. This one has ${code.length}.` };
  let bits = [...code].flatMap((character) => toBits(ALPHABET.indexOf(character), 5));
  scramble(bits);
  let end = bitsNeeded(slots), body = bits.slice(0, end - 12);
  if (!(toNumber(bits.slice(end - 12, end)) === checksum(body) && !bits.slice(end).includes(1))) return { error: "That code doesn't look right. Check for a mistyped character." };
  let position = 0, take = (width) => toNumber(bits.slice(position, position += width)), version = take(4);
  if (version > 6)
    return { error: "This code is from a newer version of the drill. Open the latest version and try again." };
  if (version < 5) return { error: "This code is from an older version of the drill, so it can't be loaded." };
  let codeCourse = take(8), progress = { mastery: [], attempts: [], aside: [] };
  for (let slot = 0; slot < slots; slot++)
    progress.mastery.push(take(4)), progress.attempts.push(take(2));
  for (let slot = 0; slot < slots; slot++) progress.aside.push(take(1) === 1);
  let settings2 = {
    light: take(1) === 1,
    dyslexiaFont: take(1) === 1,
    formulasHidden: take(1) === 1,
    size: unpackSize(take(4)),
    ...unpackLayout(take(5)),
    flower: version > 5 ? "same" : "side"
  };
  return codeCourse !== (courseId & 255) ? { error: "This code is for a different course." } : { progress, settings: settings2 };
}
var toBits = (value, width) => Array.from({ length: width }, (_, i) => value >> width - 1 - i & 1), toNumber = (bits) => bits.reduce((value, bit) => value << 1 | bit, 0);
function packSize(size) {
  if (size === "auto") return 0;
  let percent = Math.max(90, Math.min(175, Number(size) || 100)), step = Math.round((percent - 90) / 85 * 14) + 1;
  return Math.max(1, Math.min(15, step));
}
var unpackSize = (step) => step === 0 ? "auto" : Math.round(90 + (step - 1) * 85 / 14);
function packLayout({ contrast, padPosition, cardWidth }) {
  let position = Math.max(0, PAD_POSITIONS.indexOf(padPosition)), width = Math.max(0, CARD_WIDTHS.indexOf(cardWidth));
  return (contrast ? 12 : 0) + position * 4 + width;
}
function unpackLayout(packed) {
  let layout = Math.min(11, packed % 12);
  return {
    contrast: packed >= 12,
    padPosition: PAD_POSITIONS[Math.floor(layout / 4)],
    cardWidth: CARD_WIDTHS[layout % 4]
  };
}
function checksum(bits) {
  let sum = 0;
  for (let bit of bits) {
    let carry = sum >> 11 & 1 ^ bit;
    sum = sum << 1 & 4095, carry && (sum ^= 2063);
  }
  return sum;
}
function scramble(bits) {
  let seed = 49721811;
  for (let i = 4; i < bits.length; i++)
    seed = Math.imul(seed, 1103515245) + 12345 >>> 0, bits[i] ^= seed >>> 16 & 1;
}

// src/drill/saving.js
var REMIND_AFTER = 300, REMINDER_STAYS = 1e4, ADDRESS_ON_CANVAS = "https://your-course-site.example/", savingState = () => ({
  codeTyped: "",
  codeError: "",
  linkQuestion: "",
  // a save link asks before it replaces progress
  saveTipOpen: !1,
  reminderOpen: !1
}), saving = {
  saveCode() {
    let { course, progress } = this.state;
    return encodeSave({ courseId: course.id, progress, settings: this.settingsToSave() });
  },
  saveLink() {
    let [address] = location.href.split("#");
    return `${/^https?:/.test(address) ? address : ADDRESS_ON_CANVAS}#save=${this.saveCode().replace(/-/g, "")}`;
  },
  decode(code) {
    let { course } = this.state;
    return decodeSave(code, { courseId: course.id, slots: slotCount(course) });
  },
  tidyCode(typed) {
    let characters = typed.toUpperCase().replace(/[^0-9A-Z]/g, "");
    return groupInFours(characters.slice(0, codeLength(slotCount(this.state.course))));
  },
  openSaveSheet() {
    this.secondsUnsaved = 0, this.cancel("hideReminder"), this.dismissSaveTip(), this.noteSaved(), this.setState({ sheet: "save", reminderOpen: !1, navOpen: !1, settingsOpen: !1, toolsOpen: !1 });
  },
  noteSaved() {
    write(KEYS.lastSaveCode, this.saveCode());
  },
  async copy(text, message) {
    this.noteSaved();
    try {
      await navigator.clipboard.writeText(text), this.say(message);
    } catch {
      this.say("Couldn't copy. Select the code and copy it yourself.");
    }
  },
  // ---- loading
  loadCode(code) {
    let save = this.decode(code);
    if (save.error) {
      this.setState({ codeError: save.error });
      return;
    }
    this.replaceProgress(save), this.closeSheet(), this.setState({ codeTyped: "" });
    let { course } = this.summary(save.progress);
    this.say(`Progress and settings loaded: ${course}% course mastery.`, { undo: () => this.undoLoad() });
  },
  /** Replacing progress always keeps what was there (unless that was nothing), so it can be brought back. */
  replaceProgress({ progress, settings: settings2 }) {
    let before = { progress: this.state.progress, settings: this.settingsToSave() };
    this.beforeLoad = before, isUntouched(before.progress) || writeJson(courseKey(KEYS.previousProgress, this.state.course.id), {
      pr: toStored(before.progress),
      set: before.settings,
      d: Date.now()
    }), this.setProgress(progress), settings2 && this.applySettings(settings2);
  },
  undoLoad() {
    if (!this.beforeLoad) return;
    let { progress, settings: settings2 } = this.beforeLoad;
    this.beforeLoad = null, this.setProgress(progress), this.applySettings(settings2), this.say("Back to the progress you had before.");
  },
  /** What was here before the last load: { progress, settings, date }, or null. */
  previousProgress() {
    let { course } = this.state, stored = readJson(courseKey(KEYS.previousProgress, course.id));
    return stored?.pr?.m?.length !== slotCount(course) ? null : {
      progress: fromStored(stored.pr, course),
      settings: settingsFromStored(stored.set),
      date: Number(stored.d) || 0
    };
  },
  restorePrevious() {
    let previous = this.previousProgress();
    previous && (this.replaceProgress(previous), this.closeSheet(), this.setState({ codeTyped: "" }), this.say("Your earlier progress is back.", { undo: () => this.undoLoad() }));
  },
  /** A link with a save code in it. It loads by itself only where there is no progress yet; otherwise it asks. */
  loadFromLink() {
    let code = /[#&]save=([0-9A-Za-z-]+)/.exec(location.hash)?.[1];
    if (!code) return;
    try {
      history.replaceState(null, "", location.href.split("#")[0]);
    } catch {
    }
    let save = this.decode(code), typed = this.tidyCode(code);
    if (save.error) {
      this.setState({ sheet: "load", codeTyped: typed, codeError: save.error, linkQuestion: "" });
      return;
    }
    if (typed === this.saveCode()) {
      this.say("This link has the progress you already have here.");
      return;
    }
    if (isUntouched(this.state.progress)) {
      this.loadCode(code);
      return;
    }
    let [there, here] = [this.summary(save.progress).course, this.summary().course], linkQuestion = `This link has ${there}% course mastery. You have ${here}% here. Load the link’s progress instead?`;
    this.setState({ sheet: "load", codeTyped: typed, codeError: "", linkQuestion });
  },
  // ---- reminders
  watchSaves() {
    this.listen(window, "hashchange", () => this.state.courseReady && this.loadFromLink()), this.listen(window, "storage", (event) => this.progressFromOtherTab(event)), this.every("second", 1e3, () => {
      this.remindToSave(), this.tellPopoutImHere();
    });
  },
  /** After five minutes, at the next quiet moment, if there is something new to save. */
  remindToSave() {
    if (document.visibilityState === "hidden") return;
    this.secondsUnsaved = (this.secondsUnsaved ?? 0) + 1;
    let isBusy = this.state.reminderOpen || this.state.sheet;
    this.secondsUnsaved < REMIND_AFTER || isBusy || this.saveCode() === read(KEYS.lastSaveCode) || (this.secondsUnsaved = 0, this.setState({ reminderOpen: !0 }), this.after("hideReminder", REMINDER_STAYS, () => this.setState({ reminderOpen: !1 })));
  },
  closeReminder() {
    this.cancel("hideReminder"), this.setState({ reminderOpen: !1 });
  },
  /** Once ever, after the first answer: what Save progress is for. */
  showSaveTipSoon() {
    readSwitch(KEYS.saveTipSeen) || this.saveTipPlanned || (this.saveTipPlanned = !0, this.after("saveTip", 900, () => {
      this.state.phase === "study" && !readSwitch(KEYS.saveTipSeen) && this.setState({ saveTipOpen: !0 });
    }));
  },
  dismissSaveTip() {
    writeSwitch(KEYS.saveTipSeen, !0), this.setState({ saveTipOpen: !1 });
  }
};

// src/drill/view/card.js
var NORMAL_TEXT = 21, RESULT_WORDS = { good: "right", part: "part marks", bad: "wrong" }, cardView = (page) => {
  let { padOpen, strokes } = page.state;
  return {
    cardClass: [padOpen && "writing", padOpen && page.padIsBeside() && "beside"].filter(Boolean).join(" "),
    cardStyle: `width: min(${page.cardWidthNow()}px, 100%); --text-scale: ${textScale(page)}`,
    padStyle: showIf(padOpen),
    padHintStyle: `position: absolute; inset: 0; display: ${strokes.length || page.currentStroke ? "none" : "flex"}; align-items: center; justify-content: center; pointer-events: none; opacity: .7`,
    ...questionView(page),
    ...boxesView(page),
    ...optionsView(page),
    ...actionsView(page),
    ...afterMarkingView(page)
  };
}, textScale = (page) => {
  let { size } = page.state;
  return (size === "auto" ? Math.min(1.5, page.autoTextSize() / NORMAL_TEXT) : size / 100).toFixed(2);
}, questionView = (page) => {
  let { size, formulasHidden, formulasTucked, hints, result, openPanel, repeating } = page.state, question = page.question(), isRepeating = page.isRepeating(), formulaIds = question.f ?? [], formulasAway = formulasHidden || formulasTucked, repeatText = "";
  return isRepeating && (repeatText = result ? "Next: the same type again" : `Repeating until right · try ${repeating.misses + 1}`), {
    repeatText,
    repeatStyle: showIf(isRepeating && openPanel !== "reason"),
    questionText: question.q,
    questionStyle: size === "auto" ? `font-size: calc(${page.autoTextSize()}px * var(--fit, 1))` : "",
    formulas: formulaIds.map((id) => page.formula(id)),
    formulasStyle: showIf(!formulasAway),
    showFormulasStyle: showIf(formulasAway),
    formulaCount: String(formulaIds.length),
    toggleFormulas: () => page.toggleFormulas(),
    hints: (question.hints ?? []).slice(0, hints).map((text) => ({ text }))
  };
}, boxesView = (page) => {
  let { state } = page, { type, ans, parts = [] } = page.question(), boxWidth = (characters) => `width: calc(${characters + 1}ch + 30px)`, box = (name, smallest) => ({
    [name]: state[name],
    [`${name}Style`]: boxWidth(Math.max(smallest, state[name].length)),
    [`set${name[0].toUpperCase()}${name.slice(1)}`]: ({ target }) => {
      target.value !== page.state[name] && page.setState({ [name]: target.value, error: "" });
    }
  }), isNumber2 = type === "num", [first, second] = [page.boxColours(0), page.boxColours(1)], none = { value: "", unit: "" }, [single, partA, partB] = isNumber2 ? [first, none, none] : [none, first, second];
  return {
    numericStyle: showIf(isNumber2),
    ...box("value", Math.max(5, isNumber2 ? String(ans?.v ?? "").length : 0)),
    ...box("unit", Math.max(4, isNumber2 ? firstUnit(ans).length : 0)),
    valueClass: single.value,
    unitClass: single.unit,
    valueInvalid: yesNo(state.error),
    partsStyle: showIf(type === "multi"),
    partAText: parts[0]?.p ?? "",
    partBText: parts[1]?.p ?? "",
    ...box("valueA", 5),
    ...box("unitA", 4),
    ...box("valueB", 5),
    ...box("unitB", 4),
    valueAClass: partA.value,
    unitAClass: partA.unit,
    valueBClass: partB.value,
    unitBClass: partB.unit,
    partAResult: inWords(partA),
    partBResult: inWords(partB),
    isMarked: !!state.result,
    error: state.error || " ",
    errorStyle: showIf(state.error)
  };
}, firstUnit = (key) => String([key?.u ?? ""].flat()[0] ?? ""), inWords = ({ value, unit }) => value ? `Value ${RESULT_WORDS[value]}, unit ${RESULT_WORDS[unit]}` : "", optionsView = (page) => {
  let { choice: choice2, result } = page.state, { type, opts = [], key } = page.question();
  return {
    optionsStyle: showIf(type === "mc"),
    options: opts.map((text, index) => {
      let isChosen = choice2 === String(index), mark = "";
      return result && index === key ? mark = " right" : result && isChosen && (mark = " wrong"), {
        index: String(index),
        letter: String.fromCharCode(65 + index),
        text,
        checked: yesNo(isChosen),
        class: buttonClass("btn opt", isChosen) + mark
      };
    }),
    pickOption: (event) => page.chooseOption(Number(event.currentTarget.dataset.value))
  };
}, actionsView = (page) => {
  let { result, askToMoveOn } = page.state, hasEarlier = !!page.earlier?.length, hintsLeft = page.hintsLeft();
  return {
    actionsStyle: showIf(!result),
    actionsClass: classIf(hasEarlier, "hasprev"),
    checkOrNext: () => page.checkOrNext(),
    showHint: () => page.showHint(),
    noHintsLeft: hintsLeft === 0,
    hintsLeft,
    previousStyle: showIf(hasEarlier),
    previousQuestion: () => page.previousQuestion(),
    skipLabel: page.later?.length ? "Next" : "Skip",
    skipQuestion: () => page.skipQuestion(),
    askPopup: page.isRepeating() ? "dialog" : "false",
    askOpen: yesNo(askToMoveOn),
    askClass: classIf(askToMoveOn, "open"),
    moveOn: () => page.moveOnFromType(),
    anotherLikeThis: () => page.anotherLikeThis()
  };
}, afterMarkingView = (page) => {
  let { result, openPanel, reason, reasonMessage } = page.state, question = page.question(), toggle = (panel) => () => page.setState({ openPanel: page.state.openPanel === panel ? null : panel }), answerOpen = openPanel === "answer", reasonOpen = openPanel === "reason";
  return {
    markedStyle: showIf(result),
    feedback: page.feedback(),
    answerOpen: yesNo(answerOpen),
    answerButtonClass: buttonClass("btn", answerOpen),
    toggleAnswer: toggle("answer"),
    answerPanelStyle: showIf(result && answerOpen),
    answerSteps: (question.sol ?? []).map((text) => ({ text })),
    finalAnswer: question.fin ?? "",
    reasonOpen: yesNo(reasonOpen),
    reasonButtonClass: buttonClass("btn", reasonOpen),
    reasonButtonStyle: showIf(result !== "good"),
    toggleReason: toggle("reason"),
    reasonPanelStyle: showIf(result && reasonOpen),
    reason,
    setReason: (event) => page.setState({ reason: event.target.value }),
    reasonMessage: reasonMessage || " ",
    reasonMessageStyle: showIf(reasonMessage),
    countAsRight: () => page.countAsRight()
  };
};

// src/drill/view/menu.js
var menuView = (page) => {
  let { course, courseReady, courseError, navOpen, settingsOpen, sheet } = page.state, whenReady = (action) => () => page.courseIsMissing() || action();
  return {
    courseTitle: courseReady ? course.title : " ",
    startStyle: showIf(!courseError),
    courseErrorStyle: showIf(courseError),
    courseErrorText: courseError === "empty" ? "This course has no questions this page can use yet." : "The course couldn’t load. Check your connection. Your progress is safe in this browser.",
    retryCourse: () => page.loadCourse(),
    navOpen: yesNo(navOpen),
    navClass: classIf(navOpen, "open"),
    toggleNav: () => page.setState({ navOpen: !page.state.navOpen, settingsOpen: !1 }),
    settingsOpen: yesNo(settingsOpen),
    settingsClass: classIf(settingsOpen, "open"),
    toggleSettings: () => page.setState({ settingsOpen: !page.state.settingsOpen, navOpen: !1 }),
    openSetup: whenReady(() => {
      page.setState({ setupError: "" }), page.openSheetNamed("setup");
    }),
    openProgress: whenReady(() => page.openSheetNamed("progress")),
    openFormulaSheet: whenReady(() => page.setState({ formulaSheetOpen: !0, navOpen: !1 })),
    openSave: whenReady(() => page.openSaveSheet()),
    openLoad: whenReady(() => {
      page.setState({ codeError: "", linkQuestion: "" }), page.openSheetNamed("load");
    }),
    openShortcuts: () => page.openSheetNamed("shortcuts"),
    shortcutsClass: classIf(sheet === "shortcuts", "open"),
    ...fullScreenView(),
    toggleFullScreen: () => page.toggleFullScreen()
  };
};

// src/drill/view/practice.js
var TOOL = "btn btn-quiet btn-icon tip", practiceView = (page) => {
  let { phase, padOpen, formulaSheetOpen, toolsOpen, practiceSettingsOpen, saveTipOpen, reminderOpen } = page.state, mastery = page.summary().course, questionsBack = page.later?.length ?? 0, isLookingBack = questionsBack > 0 && phase === "study";
  return {
    practiceClass: classIf(formulaSheetOpen, "beside-drawer"),
    mastery,
    masteryText: `Mastery ${mastery}%`,
    masteryBarStyle: `width: ${mastery}%`,
    masteryLabelStyle: `left: clamp(60px, ${mastery}%, calc(100% - 60px))`,
    backToMenu: () => page.backToMenu(),
    earlierStyle: showIf(isLookingBack),
    questionsBack,
    backToCurrent: () => page.currentQuestion(),
    toolsOpen: yesNo(toolsOpen),
    toolsClass: classIf(toolsOpen, "open"),
    toggleTools: () => page.setState({ toolsOpen: !page.state.toolsOpen }),
    openDotStyle: showIf((padOpen || formulaSheetOpen) && !toolsOpen),
    // something behind the folded button is open
    padOn: yesNo(padOpen),
    padButtonClass: buttonClass(TOOL, padOpen),
    togglePad: () => page.setState({ padOpen: !page.state.padOpen }),
    formulaSheetOn: yesNo(formulaSheetOpen),
    formulaSheetButtonClass: buttonClass(TOOL, formulaSheetOpen),
    popoutStyle: showIf(!isInsideClaude()),
    openPopout: () => page.openPopout(),
    setTypeAside: () => page.setTypeAside(),
    practiceSettingsOpen: yesNo(practiceSettingsOpen),
    practiceSettingsClass: classIf(practiceSettingsOpen, "open"),
    practiceSettingsButtonClass: buttonClass(TOOL, practiceSettingsOpen),
    togglePracticeSettings: () => page.setState({ practiceSettingsOpen: !page.state.practiceSettingsOpen }),
    saveButtonClass: classIf(toolsOpen, "covered"),
    saveTipClass: classIf(saveTipOpen && phase === "study", "on"),
    closeSaveTip: () => page.dismissSaveTip(),
    reminderClass: `${classIf(reminderOpen, "on")} ${classIf(isLookingBack, "lower")}`,
    reminderHidden: yesNo(!reminderOpen),
    reminderTab: reminderOpen ? "0" : "-1",
    closeReminder: () => page.closeReminder()
  };
};

// src/drill/view/progress.js
var progressView = (page) => {
  let { sheet, course, progress } = page.state, { course: mastery, sections, mastered, inProgress, notStarted } = page.summary(), isOpen = sheet === "progress", asideTypes = setAsideTypes(course, progress), reasons = isOpen ? page.reasonsGiven() : [];
  return {
    progressClass: classIf(isOpen, "open"),
    demoTag: course.demoProgress ? "DEMO DATA" : "",
    masteryPercent: `${mastery}%`,
    typeCounts: `${mastered} MASTERED · ${inProgress} IN PROGRESS · ${notStarted} NOT STARTED`,
    sectionRows: course.sections.map((name, index) => ({
      index: String(index),
      name,
      percent: `${sections[index]}%`,
      barStyle: `width: ${sections[index]}%`
    })),
    practiseSection: (event) => {
      let chosen = Number(event.currentTarget.dataset.value);
      page.setState({ setupError: "", pickedSections: course.sections.map((_, index) => index === chosen) }), page.openSheetNamed("setup");
    },
    asideTypes,
    noneAsideStyle: showIf(!asideTypes.length),
    bringBack: (event) => page.bringBack(Number(event.currentTarget.dataset.value)),
    bringAllStyle: asideTypes.length > 1 ? "align-self: flex-start" : "display: none",
    bringAllBack: () => page.bringAllBack(),
    noReasonsStyle: showIf(!reasons.length),
    reasonRows: reasons.map(({ q, w, d }) => ({ question: q, reason: w, date: new Date(d).toLocaleDateString() }))
  };
}, setAsideTypes = (course, progress) => {
  let types = [];
  return progress.aside.forEach((isAside, slot) => {
    if (!isAside) return;
    let section = course.sections[Math.floor(slot / QUESTION_TYPES.length)].split(" — ")[0];
    types.push({ slot: String(slot), name: `${TYPE_NAMES[slot % QUESTION_TYPES.length]} · ${section}` });
  }), types;
};

// src/lib/qr.js
function qrPath(text) {
  try {
    let code = window.qrcode(0, "M");
    code.addData(text), code.make();
    let size = code.getModuleCount(), path = "";
    for (let row = 0; row < size; row++)
      for (let column = 0; column < size; column++)
        code.isDark(row, column) && (path += `M${column + 4} ${row + 4}h1v1h-1z`);
    let side = size + 2 * 4;
    return { viewBox: `0 0 ${side} ${side}`, path };
  } catch {
    return null;
  }
}

// src/drill/view/saving.js
var savingView = (page) => {
  let { sheet } = page.state;
  return {
    modKey: isMac() ? "⌘" : "Ctrl",
    ...saveSheetView(page, sheet === "save"),
    ...loadSheetView(page, sheet === "load")
  };
}, saveSheetView = (page, isOpen) => {
  let code = page.saveCode(), hasAddress = !isInsideClaude();
  isOpen && page.qrCodeOf !== code && (page.qrCodeOf = code, page.qrCode = qrPath(page.saveLink()));
  let qr = hasAddress ? page.qrCode : null;
  return {
    saveClass: classIf(isOpen, "open"),
    saveCode: code,
    saveCodeSpoken: `Save code: ${[...code].join(" ")}`,
    copyCode: () => page.copy(code, "Save code copied."),
    linkStyle: showIf(hasAddress),
    copyLink: () => page.copy(page.saveLink(), "Link copied. Opening it loads this progress."),
    qrStyle: showIf(qr),
    qrViewBox: qr?.viewBox ?? "0 0 1 1",
    qrPath: qr?.path ?? ""
  };
}, loadSheetView = (page, isOpen) => {
  let { codeTyped, codeError, linkQuestion, course } = page.state, previous = isOpen ? page.previousProgress() : null, load = () => page.loadCode(page.state.codeTyped);
  return {
    loadClass: classIf(isOpen, "open"),
    codeTyped,
    codePlaceholder: groupInFours("X".repeat(codeLength(slotCount(course)))),
    typeCode: (event) => page.setState({ codeTyped: page.tidyCode(event.target.value), codeError: "" }),
    pressCodeKey: (event) => {
      event.key === "Enter" && (event.preventDefault(), load());
    },
    loadTypedCode: load,
    codeInvalid: yesNo(codeError),
    codeError: codeError || " ",
    codeErrorStyle: showIf(codeError),
    linkQuestion: linkQuestion || " ",
    linkQuestionStyle: showIf(linkQuestion),
    loadHelpStyle: showIf(!linkQuestion),
    cancelLoadLabel: linkQuestion ? "Keep mine" : "Cancel",
    previousProgressStyle: showIf(previous),
    previousProgressText: previous ? describe(previous, course) : "",
    restorePrevious: () => page.restorePrevious()
  };
}, describe = ({ progress, date }, course) => {
  let day = date && new Date(date).toLocaleDateString(void 0, { month: "short", day: "numeric" });
  return `Before your last load: ${summarise(progress, course).course}% mastery${day ? `, ${day}` : ""}`;
};

// src/drill/view/settings.js
var PREVIEW_SCREEN = 1440, PREVIEW_TEXT = 21, CHOICE = "btn btn-quiet btn-small", settingsView = (page) => {
  let { light, nextLight, dyslexiaFont, contrast, padPosition } = page.state, goesLight = nextLight ?? light;
  return {
    lightPressed: yesNo(goesLight),
    lightLabel: goesLight ? "Dark mode" : "Light mode",
    toggleLight: (event) => page.toggleLight(event),
    dyslexiaFontOn: yesNo(dyslexiaFont),
    dyslexiaSwitchClass: buttonClass("switch", dyslexiaFont),
    toggleDyslexiaFont: () => page.toggleSwitch("dyslexiaFont", KEYS.dyslexiaFont),
    contrastOn: yesNo(contrast),
    contrastSwitchClass: buttonClass("switch", contrast),
    toggleContrast: () => page.toggleSwitch("contrast", KEYS.contrast),
    ...choice("padBelow", CHOICE, padPosition === "below"),
    ...choice("padBeside", CHOICE, padPosition === "beside"),
    ...choice("padAuto", CHOICE, padPosition === "auto"),
    pickPadBelow: () => page.setPadPosition("below"),
    pickPadBeside: () => page.setPadPosition("beside"),
    pickPadAuto: () => page.setPadPosition("auto"),
    ...sizeView(page),
    ...widthView(page),
    ...flowerView(page)
  };
}, sizeView = (page) => {
  let { size, sizing, dyslexiaFont } = page.state, isAuto = size === "auto", percent = isAuto ? 100 : size, font = dyslexiaFont ? "font-family: 'Atkinson Hyperlegible', Verdana, sans-serif; font-weight: 400" : "font-family: 'Source Serif 4', Georgia, serif; font-weight: 350";
  return {
    sizeValue: percent,
    sizeIsAuto: isAuto,
    sizeLabel: isAuto ? "AUTO" : `${size}%`,
    setSize: (event) => {
      let typed = Number(event.target.value) || 100;
      page.setSize(Math.max(90, Math.min(175, typed)));
    },
    startSizing: () => page.startSizing(),
    endSizing: () => page.endSizing(),
    sizePreviewClass: classIf(sizing && !isAuto, "on"),
    sizePreviewStyle: `font-size: ${(PREVIEW_TEXT * percent / 100).toFixed(1)}px; ${font}`,
    ...choice("autoSize", CHOICE, isAuto),
    toggleAutoSize: () => page.toggleAutoSize()
  };
}, widthView = (page) => {
  let { cardWidth, previewWidth } = page.state, shown = previewWidth ?? cardWidth, pixels = page.widthFor(shown), preview = (width) => () => page.setState({ previewWidth: width });
  return {
    ...choice("widthAuto", CHOICE, cardWidth === "a"),
    ...choice("widthNarrow", CHOICE, cardWidth === "n"),
    ...choice("widthMedium", CHOICE, cardWidth === "m"),
    ...choice("widthWide", CHOICE, cardWidth === "w"),
    pickWidthAuto: () => page.setCardWidth("a"),
    pickWidthNarrow: () => page.setCardWidth("n"),
    pickWidthMedium: () => page.setCardWidth("m"),
    pickWidthWide: () => page.setCardWidth("w"),
    previewAuto: preview("a"),
    previewNarrow: preview("n"),
    previewMedium: preview("m"),
    previewWide: preview("w"),
    endPreview: () => page.state.previewWidth && page.setState({ previewWidth: null }),
    widthPreviewStyle: `width: ${(pixels / PREVIEW_SCREEN * 100).toFixed(1)}%`,
    widthPreviewText: shown === "a" ? `AUTO · ${pixels} PX FOR THIS QUESTION` : `${pixels} PX`
  };
}, flowerView = (page) => {
  let isSame = page.state.flower === "same";
  return {
    flowerChoiceClass: classIf(page.isPhone(), "off"),
    // phones always have the menu's pose
    ...choice("sideView", "btn btn-quiet", !isSame),
    ...choice("menuView", "btn btn-quiet", isSame),
    pickSideView: () => page.setFlower("side"),
    pickMenuView: () => page.setFlower("same")
  };
};

// src/drill/view/setup.js
var setupView = (page) => {
  let { sheet, course, pickedSections, pickedTypes, repeatUntilRight, repeating, setupError, progress } = page.state, choices = (names, picked) => names.map((name, index) => ({
    index: String(index),
    name,
    on: yesNo(picked[index]),
    class: buttonClass("btn btn-quiet btn-small chip", picked[index])
  })), toggle = (field) => (event) => {
    let picked = [...page.state[field]], index = Number(event.currentTarget.dataset.value);
    picked[index] = !picked[index], page.setState({ [field]: picked, setupError: "" });
  }, someAside = progress.aside.some(Boolean);
  return {
    setupClass: classIf(sheet === "setup", "open"),
    sectionChoices: choices(course.sections, pickedSections),
    toggleSection: toggle("pickedSections"),
    typeChoices: choices(TYPE_NAMES, pickedTypes),
    toggleType: toggle("pickedTypes"),
    repeatOn: yesNo(repeatUntilRight),
    repeatSwitchClass: buttonClass("switch", repeatUntilRight),
    toggleRepeat: () => page.toggleRepeat(),
    repeatingStyle: showIf(repeatUntilRight && repeating),
    repeatingText: repeating ? `Repeating now: ${typeName(repeating.type)}` : "",
    stopRepeating: () => page.setRepeating(null),
    asideBoxStyle: someAside ? "display: flex; flex-direction: column; gap: 8px" : "display: none",
    setupError: setupError || " ",
    setupErrorStyle: setupError ? "margin: 0" : "display: none",
    startPractice: () => page.startPractice()
  };
};

// src/drill/view/index.js
var pageView = (page) => {
  let { phase, result, light, dyslexiaFont, contrast, video, videoBelow, blurred, flower: flower2, wipe, sheet } = page.state, { message, messageHasUndo, formulaSheetOpen, course } = page.state, entry = ({ text, src }) => ({ text, source: src }), extra = course.formulas.filter((formula) => formula.offSheet);
  return {
    phase,
    resultClass: result,
    lightClass: classIf(light, "light"),
    dyslexiaClass: classIf(dyslexiaFont, "dyslexia"),
    contrastClass: classIf(contrast, "contrast"),
    wipeStyle: wipe ? wipeStyle(wipe) : "display: none",
    videoClass: `show-${video}`,
    videoBelowClass: videoBelow && `under-${videoBelow}`,
    blurClass: classIf(blurred, "blurred"),
    flowerClass: classIf(flower2 === "same" && !page.isPhone(), "menu-pose"),
    drawerClass: classIf(formulaSheetOpen, "open"),
    drawerHidden: formulaSheetOpen ? "false" : "true",
    toggleFormulaSheet: () => page.setState({ formulaSheetOpen: !page.state.formulaSheetOpen }),
    sheetFormulas: course.formulas.filter((formula) => !formula.offSheet).map(entry),
    otherFormulas: extra.map(entry),
    otherFormulasStyle: showIf(extra.length),
    scrimClass: classIf(sheet, "open"),
    closeSheet: () => page.closeSheet(),
    message: message || " ",
    messageClass: `${classIf(message, "on")} ${classIf(messageHasUndo, "act")}`,
    messageUndoStyle: showIf(messageHasUndo),
    messageUndoTab: messageHasUndo ? "0" : "-1",
    undoFromMessage: () => page.undoFromMessage()
  };
}, wipeStyle = ({ open, radius, x, y }) => {
  let circle = `clip-path: circle(${open ? radius : 0}px at ${x.toFixed(0)}px ${y.toFixed(0)}px)`;
  return open ? circle : `${circle}; transition: none`;
}, view2 = {
  renderVals() {
    return this.keepFrames(), this.updatePopout(), Object.assign(
      pageView(this),
      menuView(this),
      settingsView(this),
      practiceView(this),
      cardView(this),
      setupView(this),
      progressView(this),
      savingView(this),
      this.padView()
    );
  }
};

// src/drill/index.js
var FRAMES_AFTER_CHANGE = 2e3, Drill = class extends Component {
  constructor(props) {
    super(props), this.startPad();
    let course = courseState();
    this.state = {
      phase: "menu",
      // menu | study
      ...course,
      ...this.storedProgress(course.course),
      ...practiceState(course.course),
      ...emptyAnswer(),
      ...padState(),
      ...settingsState(),
      ...savingState(),
      ...dialogState(),
      video: "menu",
      // which of the flower's videos is on top
      videoBelow: "",
      blurred: !1
    }, this.confetti = createConfetti();
  }
  componentDidMount() {
    this.beginLifetime(), this.reducedMotion = prefersReducedMotion(), this.followSystemColours(), this.listenForKeys(), this.listen(document, "fullscreenchange", () => this.forceUpdate()), this.listen(document, "scroll", () => this.markLongPanels(), { capture: !0 }), this.listen(window, "resize", () => {
      this.flowerAfterResize(), this.markLongPanels(), this.forceUpdate();
    }), this.listen(window, "online", () => this.state.courseError && this.loadCourse()), this.startFlower(), this.loadCourse(), this.watchSaves(), this.openPopoutChannel(), document.fonts?.ready.then(() => this.keepFrames()), this.keepFrames();
  }
  componentWillUnmount() {
    this.endLifetime(), this.closePopoutChannel(), this.detachPad(), this.confetti.stop(), Object.values(this.streams ?? {}).forEach((stream) => stream.stopped = !0), cancelAnimationFrame(this.frame);
  }
  /**
   * The frame loop, for fitting the card to the screen and moving the focus into sheets. It runs for two seconds after every
   * change and then sleeps, so a page nobody touches does nothing.
   */
  keepFrames() {
    if (!this.mounted || (this.framesUntil = performance.now() + FRAMES_AFTER_CHANGE, this.frame)) return;
    let last = performance.now(), step = (now) => {
      let seconds = Math.max(0, Math.min(0.1, (now - last) / 1e3));
      last = now, this.frame = 0, this.followSheets(), this.markLongPanelsNowAndThen(), this.fitCard(seconds);
      let isAwake = this.viewChange || now < this.framesUntil;
      this.mounted && !this.frame && isAwake && (this.frame = requestAnimationFrame(step));
    };
    this.frame = requestAnimationFrame(step);
  }
};
mixin(
  Drill,
  lifetime,
  lightMode,
  ...writingPad,
  cardFit,
  courseData,
  dialogs,
  flower,
  flowerCheck,
  flowerStream,
  keyboard,
  popoutLink,
  practice,
  progressKeeper,
  saving,
  settings,
  view2
);
var drill_default = Drill;

// src/drill/view/page.html
import { h, Fragment } from "./preact.js";
var page_default = (values) => [
  h("div", { class: "shell", style: "position: relative" }, h("div", { class: "stage " + values.phase + " " + values.lightClass + " " + values.resultClass + " " + values.dyslexiaClass + " " + values.contrastClass }, h("div", { class: "flower " + values.videoClass + " " + values.videoBelowClass + " " + values.blurClass + " " + values.flowerClass, "aria-hidden": "true" }, h("video", { class: "menu", "data-src": "media/menu-small.mp4", poster: "media/menu.jpg", loop: !0, playsinline: !0, preload: "auto" }), h("video", { class: "study", "data-src": "media/study-small.mp4", poster: "media/study.jpg", loop: !0, playsinline: !0, preload: "metadata" })), h("div", { class: "menuUI" }, h("div", { class: "menu-top" }, h("div", { class: "pop" }, h("button", { onclick: values.toggleNav, "aria-expanded": values.navOpen, "aria-haspopup": "menu", "aria-label": "Progress, formula sheet and shortcuts", class: "btn btn-icon glass" }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "aria-hidden": "true" }, h("rect", { x: "4.5", y: "3.5", width: "15", height: "17", rx: "2.5" }), h("path", { d: "M8.5 9h7M8.5 12.5h7M8.5 16h4.5" }))), h("div", { role: "menu", "aria-label": "Progress, formula sheet and shortcuts", class: "glass dropdown " + values.navClass }, h("button", { role: "menuitem", onclick: values.openProgress, class: "btn btn-quiet" }, "Progress"), h("button", { role: "menuitem", onclick: values.openFormulaSheet, class: "btn btn-quiet" }, "Formula sheet"), h("button", { role: "menuitem", onclick: values.openSave, class: "btn btn-quiet" }, "Save progress"), h("button", { role: "menuitem", onclick: values.openShortcuts, class: "btn btn-quiet" }, "Shortcuts"))), h("div", { class: "course-title" }, h("h1", { class: "cname" }, values.courseTitle)), h("div", { class: "pop" }, h("button", { onclick: values.toggleSettings, "aria-expanded": values.settingsOpen, "aria-haspopup": "true", "aria-label": "Settings", class: "btn btn-icon glass" }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("circle", { cx: "12", cy: "12", r: "3" }), h("path", { d: "M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" }))), h("div", { role: "group", "aria-label": "Settings", class: "glass dropdown from-right settings " + values.settingsClass }, h("span", { class: "mono muted", style: "padding: 6px 10px 2px" }, "SETTINGS"), h("button", { onclick: values.toggleLight, "aria-pressed": values.lightPressed, class: "btn btn-quiet mode-button" }, h("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "aria-hidden": "true" }, h("circle", { cx: "12", cy: "12", r: "4.5" }), h("path", { d: "M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" })), " " + values.lightLabel), h("button", { onclick: values.toggleFullScreen, "aria-pressed": values.isFullScreen, class: "btn btn-quiet full-screen" }, h("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: values.fullScreenIcon })), " " + values.fullScreenLabel), h("span", { class: "group-name heading" }, "Reading"), h("span", { class: "mono muted setting-name" }, "QUESTION SIZE"), h("div", { class: "size-row" }, h("span", { "aria-hidden": "true", style: "font-size: 12px" }, "A"), h("input", { type: "range", min: "90", max: "175", step: "5", value: values.sizeValue, oninput: values.setSize, onchange: values.setSize, onpointerdown: values.startSizing, onpointerup: values.endSizing, onpointercancel: values.endSizing, onblur: values.endSizing, disabled: values.sizeIsAuto, "aria-label": "Question size", "aria-valuetext": values.sizeLabel, class: "size-slider" }), h("span", { "aria-hidden": "true", style: "font-size: 18px" }, "A"), h("span", { class: "mono muted size-value" }, values.sizeLabel)), h("div", { class: "size-preview " + values.sizePreviewClass, "aria-hidden": "true" }, h("p", { style: values.sizePreviewStyle }, "Given A = 12.0 s and B = 3.0 s, find X.")), h("button", { onclick: values.toggleAutoSize, "aria-pressed": values.autoSizeOn, class: values.autoSizeClass }, "Auto: widen for long questions"), h("span", { class: "mono muted setting-name" }, "READING FONT"), h("button", { onclick: values.toggleDyslexiaFont, role: "switch", "aria-checked": values.dyslexiaFontOn, class: "btn btn-quiet switch-row" }, h("span", { class: "switch-label" }, "Dyslexia-friendly ", h("small", { class: "muted" }, "Atkinson Hyperlegible, whole interface")), h("span", { class: values.dyslexiaSwitchClass, "aria-hidden": "true" }, h("i", null))), h("span", { class: "mono muted setting-name" }, "CONTRAST"), h("button", { onclick: values.toggleContrast, role: "switch", "aria-checked": values.contrastOn, class: "btn btn-quiet switch-row" }, h("span", { class: "switch-label" }, "High contrast ", h("small", { class: "muted" }, "Brighter text, stronger borders, solid panels")), h("span", { class: values.contrastSwitchClass, "aria-hidden": "true" }, h("i", null))), h("span", { class: "group-name heading" }, "Layout"), h("span", { class: "mono muted setting-name " + values.flowerChoiceClass }, "FLOWER IN PRACTICE"), h("div", { class: "segments flower-choice " + values.flowerChoiceClass, role: "group", "aria-label": "Flower in practice" }, h("button", { onclick: values.pickSideView, "aria-pressed": values.sideViewOn, class: values.sideViewClass }, h("span", { class: "flower-picture", "aria-hidden": "true" }, h("i", { class: "menu-view" }), h("i", { class: "side-view" }), h("u", null)), " Side view"), h("button", { onclick: values.pickMenuView, "aria-pressed": values.menuViewOn, class: values.menuViewClass }, h("span", { class: "flower-picture menu-pose", "aria-hidden": "true" }, h("i", null), h("u", null)), " Same as menu")), h("span", { class: "mono muted setting-name" }, "WRITING PAD"), h("div", { class: "segments three", role: "group", "aria-label": "Writing pad position" }, h("button", { onclick: values.pickPadBelow, "aria-pressed": values.padBelowOn, class: values.padBelowClass }, "Below"), h("button", { onclick: values.pickPadBeside, "aria-pressed": values.padBesideOn, class: values.padBesideClass }, "Beside"), h("button", { onclick: values.pickPadAuto, "aria-pressed": values.padAutoOn, class: values.padAutoClass }, "Auto")), h("span", { class: "mono muted setting-name" }, "CARD WIDTH"), h("div", { class: "width-preview", "aria-hidden": "true" }, h("div", { class: "preview-card", style: values.widthPreviewStyle }, h("i", { style: "width: 100%" }), h("i", { style: "width: 88%" }), h("i", { style: "width: 56%" }), h("b", null))), h("span", { class: "mono muted preview-caption", role: "status" }, values.widthPreviewText), h("div", { class: "segments", role: "group", "aria-label": "Card width" }, h("button", { onclick: values.pickWidthAuto, onpointerenter: values.previewAuto, onpointerleave: values.endPreview, onfocus: values.previewAuto, onblur: values.endPreview, "aria-pressed": values.widthAutoOn, class: values.widthAutoClass }, "Auto fit"), h("button", { onclick: values.pickWidthNarrow, onpointerenter: values.previewNarrow, onpointerleave: values.endPreview, onfocus: values.previewNarrow, onblur: values.endPreview, "aria-pressed": values.widthNarrowOn, class: values.widthNarrowClass }, "Narrow"), h("button", { onclick: values.pickWidthMedium, onpointerenter: values.previewMedium, onpointerleave: values.endPreview, onfocus: values.previewMedium, onblur: values.endPreview, "aria-pressed": values.widthMediumOn, class: values.widthMediumClass }, "Medium"), h("button", { onclick: values.pickWidthWide, onpointerenter: values.previewWide, onpointerleave: values.endPreview, onfocus: values.previewWide, onblur: values.endPreview, "aria-pressed": values.widthWideOn, class: values.widthWideClass }, "Wide"))))), h("div", { class: "start", style: values.startStyle }, h("button", { onclick: values.openSetup, "aria-haspopup": "dialog", class: "btn btn-primary start-button" }, "Practice"), h("button", { onclick: values.openLoad, "aria-haspopup": "dialog", class: "btn btn-quiet btn-small" }, "Load progress")), h("div", { class: "start", role: "alert", style: values.courseErrorStyle }, h("p", { class: "course-error" }, values.courseErrorText), h("button", { onclick: values.retryCourse, class: "btn btn-primary start-button" }, "Try again"))), h("div", { class: "studyUI " + values.practiceClass }, h("div", { class: "mastery", tabindex: "0", role: "progressbar", "aria-label": "Mastery", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": values.mastery, "aria-valuetext": values.masteryText }, h("div", { class: "track" }, h("div", { style: values.masteryBarStyle })), h("span", { class: "mastery-label", style: values.masteryLabelStyle }, values.masteryText)), h("button", { onclick: values.backToMenu, class: "btn btn-quiet btn-small back-button" }, "← Menu"), h("div", { class: "earlier-bar", role: "status", style: values.earlierStyle }, h("span", { class: "mono muted caption" }, "EARLIER QUESTION · " + values.questionsBack + " BACK"), h("button", { onclick: values.backToCurrent, class: "btn btn-quiet btn-small" }, "Back to current")), h("div", { class: "practice-tools" }, h("div", { class: "save-button " + values.saveButtonClass }, h("button", { onclick: values.openSave, "aria-haspopup": "dialog", class: "btn btn-quiet btn-small save-label" }, h("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.7", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: "M6 3.5h9.5L19.5 7.5v13H6a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5z" }), h("path", { d: "M8.5 3.5v5h6v-5M8.5 20.5v-6h7v6" })), " Save progress"), h("div", { role: "note", class: "glass save-tip " + values.saveTipClass }, h("p", null, h("b", null, "Save progress"), " gives you a code. On any device, choose ", h("b", null, "Load progress"), " on the menu and enter it to pick up where you left off."), h("button", { onclick: values.closeSaveTip, class: "btn btn-small" }, "Got it"))), h("div", { class: "pop fold to-left " + values.toolsClass }, h("button", { onclick: values.toggleTools, "aria-expanded": values.toolsOpen, "aria-controls": "ptools", "aria-label": "Tools", "data-tip": "Tools", class: "btn btn-quiet btn-icon tip" }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("rect", { x: "4", y: "4", width: "6.5", height: "6.5", rx: "1.5" }), h("rect", { x: "13.5", y: "4", width: "6.5", height: "6.5", rx: "1.5" }), h("rect", { x: "4", y: "13.5", width: "6.5", height: "6.5", rx: "1.5" }), h("rect", { x: "13.5", y: "13.5", width: "6.5", height: "6.5", rx: "1.5" }))), h("span", { class: "open-dot", style: values.openDotStyle, "aria-hidden": "true" }), h("div", { id: "ptools", role: "toolbar", "aria-label": "Practice tools", class: "glass fold-row" }, h("button", { onclick: values.togglePad, "aria-pressed": values.padOn, "aria-label": "Writing pad (W)", "data-tip": "Writing pad · W", class: values.padButtonClass }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: "M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20z" }), h("path", { d: "M14 7l3 3" }))), h("button", { onclick: values.toggleFormulaSheet, "aria-pressed": values.formulaSheetOn, "aria-label": "Formula sheet (F)", "data-tip": "Formula sheet · F", class: values.formulaSheetButtonClass }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: "M6 3.5h9l3.5 3.5V20a.5.5 0 0 1-.5.5H6a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5z" }), h("path", { d: "M14.5 3.5V7.5h4" }), h("path", { d: "M9 12.5h1.6l1.4 4 2-7h1.5" }))), h("button", { onclick: values.toggleFullScreen, "aria-pressed": values.isFullScreen, "aria-label": values.fullScreenLabel, "data-tip": values.fullScreenLabel, class: "btn btn-quiet btn-icon tip" }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: values.fullScreenIcon }))), h("span", { class: "sep" }), h("button", { onclick: values.openPopout, style: values.popoutStyle, "aria-label": "Pop out pad", "data-tip": "Pop out pad", class: "btn btn-quiet btn-icon tip" }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: "M14 4h6v6" }), h("path", { d: "M20 4l-8.5 8.5" }), h("path", { d: "M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" }))), h("button", { onclick: values.setTypeAside, "aria-label": "I've got this type", "data-tip": "I've got this type", class: "btn btn-quiet btn-icon tip" }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("circle", { cx: "12", cy: "12", r: "8.5" }), h("path", { d: "M8.3 12.3l2.5 2.5 5-5.3" }))), h("span", { class: "sep" }), h("button", { onclick: values.togglePracticeSettings, "aria-expanded": values.practiceSettingsOpen, "aria-label": "Settings", "data-tip": "Settings", class: values.practiceSettingsButtonClass }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("circle", { cx: "12", cy: "12", r: "3" }), h("path", { d: "M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" })))), h("div", { role: "group", "aria-label": "Practice settings", class: "glass dropdown from-right settings practice-settings " + values.practiceSettingsClass }, h("span", { class: "mono muted", style: "padding: 6px 10px 2px" }, "SETTINGS"), h("span", { class: "group-name heading" }, "Reading"), h("span", { class: "mono muted setting-name" }, "QUESTION SIZE"), h("div", { class: "size-row" }, h("span", { "aria-hidden": "true", style: "font-size: 12px" }, "A"), h("input", { type: "range", min: "90", max: "175", step: "5", value: values.sizeValue, oninput: values.setSize, onchange: values.setSize, onpointerdown: values.startSizing, onpointerup: values.endSizing, onpointercancel: values.endSizing, onblur: values.endSizing, disabled: values.sizeIsAuto, "aria-label": "Question size", "aria-valuetext": values.sizeLabel, class: "size-slider" }), h("span", { "aria-hidden": "true", style: "font-size: 18px" }, "A"), h("span", { class: "mono muted size-value" }, values.sizeLabel)), h("div", { class: "size-preview " + values.sizePreviewClass, "aria-hidden": "true" }, h("p", { style: values.sizePreviewStyle }, "Given A = 12.0 s and B = 3.0 s, find X.")), h("button", { onclick: values.toggleAutoSize, "aria-pressed": values.autoSizeOn, class: values.autoSizeClass }, "Auto: widen for long questions"), h("span", { class: "mono muted setting-name" }, "READING FONT"), h("button", { onclick: values.toggleDyslexiaFont, role: "switch", "aria-checked": values.dyslexiaFontOn, class: "btn btn-quiet switch-row" }, h("span", { class: "switch-label" }, "Dyslexia-friendly ", h("small", { class: "muted" }, "Atkinson Hyperlegible, whole interface")), h("span", { class: values.dyslexiaSwitchClass, "aria-hidden": "true" }, h("i", null))), h("span", { class: "mono muted setting-name" }, "CONTRAST"), h("button", { onclick: values.toggleContrast, role: "switch", "aria-checked": values.contrastOn, class: "btn btn-quiet switch-row" }, h("span", { class: "switch-label" }, "High contrast ", h("small", { class: "muted" }, "Brighter text, stronger borders, solid panels")), h("span", { class: values.contrastSwitchClass, "aria-hidden": "true" }, h("i", null))), h("span", { class: "group-name heading" }, "Layout"), h("span", { class: "mono muted setting-name " + values.flowerChoiceClass }, "FLOWER IN PRACTICE"), h("div", { class: "segments flower-choice " + values.flowerChoiceClass, role: "group", "aria-label": "Flower in practice" }, h("button", { onclick: values.pickSideView, "aria-pressed": values.sideViewOn, class: values.sideViewClass }, h("span", { class: "flower-picture", "aria-hidden": "true" }, h("i", { class: "menu-view" }), h("i", { class: "side-view" }), h("u", null)), " Side view"), h("button", { onclick: values.pickMenuView, "aria-pressed": values.menuViewOn, class: values.menuViewClass }, h("span", { class: "flower-picture menu-pose", "aria-hidden": "true" }, h("i", null), h("u", null)), " Same as menu")), h("span", { class: "mono muted setting-name" }, "WRITING PAD"), h("div", { class: "segments three", role: "group", "aria-label": "Writing pad position" }, h("button", { onclick: values.pickPadBelow, "aria-pressed": values.padBelowOn, class: values.padBelowClass }, "Below"), h("button", { onclick: values.pickPadBeside, "aria-pressed": values.padBesideOn, class: values.padBesideClass }, "Beside"), h("button", { onclick: values.pickPadAuto, "aria-pressed": values.padAutoOn, class: values.padAutoClass }, "Auto")), h("span", { class: "mono muted setting-name" }, "CARD WIDTH"), h("div", { class: "width-preview", "aria-hidden": "true" }, h("div", { class: "preview-card", style: values.widthPreviewStyle }, h("i", { style: "width: 100%" }), h("i", { style: "width: 88%" }), h("i", { style: "width: 56%" }), h("b", null))), h("span", { class: "mono muted preview-caption", role: "status" }, values.widthPreviewText), h("div", { class: "segments", role: "group", "aria-label": "Card width" }, h("button", { onclick: values.pickWidthAuto, onpointerenter: values.previewAuto, onpointerleave: values.endPreview, onfocus: values.previewAuto, onblur: values.endPreview, "aria-pressed": values.widthAutoOn, class: values.widthAutoClass }, "Auto fit"), h("button", { onclick: values.pickWidthNarrow, onpointerenter: values.previewNarrow, onpointerleave: values.endPreview, onfocus: values.previewNarrow, onblur: values.endPreview, "aria-pressed": values.widthNarrowOn, class: values.widthNarrowClass }, "Narrow"), h("button", { onclick: values.pickWidthMedium, onpointerenter: values.previewMedium, onpointerleave: values.endPreview, onfocus: values.previewMedium, onblur: values.endPreview, "aria-pressed": values.widthMediumOn, class: values.widthMediumClass }, "Medium"), h("button", { onclick: values.pickWidthWide, onpointerenter: values.previewWide, onpointerleave: values.endPreview, onfocus: values.previewWide, onblur: values.endPreview, "aria-pressed": values.widthWideOn, class: values.widthWideClass }, "Wide"))))), h("article", { class: "glass card " + values.cardClass, style: values.cardStyle, "aria-label": "Question" }, h("div", { class: "question-column" }, h("p", { class: "mono muted repcap", role: "status", style: values.repeatStyle }, values.repeatText), h("p", { class: "qtext", style: values.questionStyle }, values.questionText), h("div", { class: "formulas", style: values.formulasStyle }, h("div", { class: "formula-list", role: "list", "aria-label": "Formulas for this question" }, values.formulas.map((formula) => h(Fragment, null, h("div", { class: "formula", role: "listitem" }, h("span", { class: "formula-text" }, formula.text), h("span", { class: "mono muted formula-source" }, formula.source))))), h("button", { onclick: values.toggleFormulas, "aria-label": "Hide formulas", "data-tip": "Hide formulas", class: "btn btn-quiet btn-icon tip hide-formulas" }, h("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: "M3 3l18 18" }), h("path", { d: "M10.6 6.1A9.6 9.6 0 0 1 12 6c5 0 8.5 4.6 9.5 6-.5.7-1.5 2-3 3.3M6.6 6.6C4.6 8 3.1 10 2.5 12c1 1.4 4.5 6 9.5 6 1.6 0 3-.4 4.3-1.1" }), h("path", { d: "M9.9 9.9a3 3 0 0 0 4.2 4.2" })))), h("button", { onclick: values.toggleFormulas, "aria-expanded": "false", class: "btn btn-quiet btn-small show-formulas", style: values.showFormulasStyle }, h("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: "M2.5 12c1-1.4 4.5-6 9.5-6s8.5 4.6 9.5 6c-1 1.4-4.5 6-9.5 6s-8.5-4.6-9.5-6z" }), h("circle", { cx: "12", cy: "12", r: "3" })), " Show formulas ", h("span", { class: "mono muted" }, values.formulaCount)), values.hints.map((hint) => h(Fragment, null, h("p", { class: "hint" }, hint.text))), h("div", { class: "ans", style: values.numericStyle }, h("label", { class: "label" }, h("span", { class: "mono muted caption" }, "VALUE"), h("input", { class: "field " + values.valueClass, "aria-invalid": values.valueInvalid, "aria-describedby": "anserr", value: values.value, onchange: values.setValue, oninput: values.setValue, readonly: values.isMarked, style: values.valueStyle })), h("label", { class: "label" }, h("span", { class: "mono muted caption" }, "UNIT"), h("input", { class: "field " + values.unitClass, value: values.unit, onchange: values.setUnit, oninput: values.setUnit, readonly: values.isMarked, style: values.unitStyle }))), h("div", { class: "ansmc", role: "radiogroup", "aria-label": "Options", style: values.optionsStyle }, values.options.map((option) => h(Fragment, null, h("button", { onclick: values.pickOption, "data-value": option.index, role: "radio", "aria-checked": option.checked, disabled: values.isMarked, class: option.class }, h("span", { class: "mono option-letter" }, option.letter), h("span", { class: "option-text" }, option.text))))), h("div", { class: "ansmulti", style: values.partsStyle }, h("div", { class: "answer-part" }, h("span", { class: "part-text" }, h("span", { class: "mono muted" }, "(a)"), " " + values.partAText), h("div", { class: "part-boxes" }, h("label", { class: "label" }, h("span", { class: "mono muted caption" }, "VALUE"), h("input", { class: "field " + values.valueAClass, value: values.valueA, oninput: values.setValueA, onchange: values.setValueA, readonly: values.isMarked, style: values.valueAStyle })), h("label", { class: "label" }, h("span", { class: "mono muted caption" }, "UNIT"), h("input", { class: "field " + values.unitAClass, value: values.unitA, oninput: values.setUnitA, onchange: values.setUnitA, readonly: values.isMarked, style: values.unitAStyle })), h("span", { class: "spoken-only" }, values.partAResult))), h("div", { class: "answer-part" }, h("span", { class: "part-text" }, h("span", { class: "mono muted" }, "(b)"), " " + values.partBText), h("div", { class: "part-boxes" }, h("label", { class: "label" }, h("span", { class: "mono muted caption" }, "VALUE"), h("input", { class: "field " + values.valueBClass, value: values.valueB, oninput: values.setValueB, onchange: values.setValueB, readonly: values.isMarked, style: values.valueBStyle })), h("label", { class: "label" }, h("span", { class: "mono muted caption" }, "UNIT"), h("input", { class: "field " + values.unitBClass, value: values.unitB, oninput: values.setUnitB, onchange: values.setUnitB, readonly: values.isMarked, style: values.unitBStyle })), h("span", { class: "spoken-only" }, values.partBResult)))), h("p", { id: "anserr", class: "error", role: "alert", style: values.errorStyle }, values.error), h("div", { class: "panel", style: values.answerPanelStyle }, h("span", { class: "heading" }, "Model answer"), h("ol", { class: "steps" }, values.answerSteps.map((step) => h(Fragment, null, h("li", null, step.text)))), h("p", { class: "final-answer" }, values.finalAnswer)), h("div", { class: "panel", style: "flex: none; " + values.reasonPanelStyle }, h("span", { class: "heading" }, "Count this as right?"), h("p", { class: "note" }, "Made a typo, or wrote a right answer another way? Add a quick reason and it counts as right."), h("div", { class: "line" }, h("textarea", { class: "field reason-box", rows: "1", style: "min-height: 48px; padding: 11px 14px; flex: 1; min-width: 0; resize: none", placeholder: "e.g. typo", "aria-label": "Reason", value: values.reason, oninput: values.setReason, onchange: values.setReason }), h("button", { onclick: values.countAsRight, class: "btn", style: "height: 48px; flex: none" }, "Count it as right")), h("p", { class: "message", role: "status", style: values.reasonMessageStyle }, values.reasonMessage)), h("div", { class: "acts " + values.actionsClass, style: values.actionsStyle }, h("button", { onclick: values.checkOrNext, class: "btn btn-primary", style: "padding: 0 24px" }, "Check"), h("button", { onclick: values.showHint, disabled: values.noHintsLeft, class: "btn" }, "Hint · " + values.hintsLeft), h("span", { class: "next-buttons" }, h("button", { onclick: values.previousQuestion, class: "btn btn-quiet prevb", style: values.previousStyle }, "‹ Previous"), h("span", { class: "pop skip" }, h("button", { onclick: values.skipQuestion, "aria-expanded": values.askOpen, "aria-haspopup": values.askPopup, class: "btn btn-quiet" }, values.skipLabel), h("span", { class: "glass askp " + values.askClass, role: "dialog", "aria-label": "Move on from this type?" }, h("span", null, "Move on from this type?"), h("span", { class: "ask-buttons" }, h("button", { onclick: values.moveOn, class: "btn btn-primary" }, "Move on"), h("button", { onclick: values.anotherLikeThis, class: "btn" }, "Another like this")))))), h("div", { class: "acts marked", style: values.markedStyle }, h("span", { role: "status", class: "fb" }, values.feedback), h("button", { onclick: values.toggleAnswer, "aria-expanded": values.answerOpen, class: values.answerButtonClass }, "Show answer"), h("button", { onclick: values.toggleReason, "aria-expanded": values.reasonOpen, class: values.reasonButtonClass, style: values.reasonButtonStyle }, "Count as right"), h("span", { class: "next-buttons" }, h("button", { onclick: values.previousQuestion, class: "btn btn-quiet prevb", style: values.previousStyle }, "‹ Previous"), h("button", { onclick: values.checkOrNext, class: "btn btn-primary", style: "padding: 0 24px" }, "Next question")))), h("div", { class: "pad-box", style: values.padStyle }, h("div", { class: "padarea" }, h("svg", { class: "inksvg", role: "img", "aria-label": "Writing pad" }, h("g", { class: "inkt", fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, h("g", { class: "selw" }), h("g", { class: "inkw" }), h("g", { class: "livet" }), h("g", { class: "liftw" }), h("g", { class: "livew" })), h("g", { class: "ov" })), h("div", { class: "inksb", "aria-hidden": "true" }, h("i", null), h("i", null)), h("div", { class: "inkui" }), h("div", { class: "glass padpill", role: "toolbar", "aria-label": "Writing pad", style: "left: 10px" }, h("button", { onclick: values.undo, disabled: values.undoDisabled, "aria-label": "Undo", "data-tip": "Undo", class: "btn btn-quiet btn-icon tip" }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: "M9 14L4 9l5-5" }), h("path", { d: "M4 9h10.5a5.5 5.5 0 0 1 0 11H11" }))), h("button", { onclick: values.clear, disabled: values.clearDisabled, "aria-label": "Clear page", "data-tip": "Clear page", class: "btn btn-quiet btn-icon tip on-wide" }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: "M4.5 7h15" }), h("path", { d: "M9.5 7V4.8a.8.8 0 0 1 .8-.8h3.4a.8.8 0 0 1 .8.8V7" }), h("path", { d: "M6.5 7l.8 12a1.2 1.2 0 0 0 1.2 1h7a1.2 1.2 0 0 0 1.2-1l.8-12" }))), h("div", { class: "pop fold to-right " + values.penToolsClass }, h("button", { onclick: values.togglePenTools, "aria-expanded": values.penToolsOpen, "aria-controls": "pen-tools", "aria-label": "Pen tools (" + values.toolName + ")", class: "btn btn-quiet btn-icon on" }, h("span", { style: "" + values.penIconStyle + "; " + values.penTint }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: "M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20z" }), h("path", { d: "M14 7l3 3" }))), h("span", { style: values.eraserIconStyle }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: "M8 20h12" }), h("path", { d: "M4.6 14.6l8.9-8.9a2 2 0 0 1 2.8 0l2.9 2.9a2 2 0 0 1 0 2.8L11 19.6H8.4l-3.8-3.8a.9.9 0 0 1 0-1.2z" }), h("path", { d: "M9 10.2l5.6 5.6" }))), h("span", { style: values.lassoIconStyle }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { "stroke-dasharray": "3 3", d: "M12 4.5c4.7 0 8.5 2.5 8.5 5.7s-3.8 5.8-8.5 5.8-8.500-2.600-8.500-5.800S7.300 4.500 12 4.500z" }), h("path", { d: "M7.500 15.200c-1.300.6-1.900 1.500-1.500 2.400.5 1 2.200.8 2.200 2.900" })))), h("div", { id: "pen-tools", role: "toolbar", "aria-label": "Pen tools", class: "glass fold-row" }, h("button", { onclick: values.pickPen, "aria-pressed": values.penOn, "aria-label": "Pen", "data-tip": "Pen", class: values.penClass, style: values.penTint }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: "M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20z" }), h("path", { d: "M14 7l3 3" }))), h("button", { onclick: values.pickEraser, "aria-pressed": values.eraserOn, "aria-label": "Eraser", "data-tip": "Eraser", class: values.eraserClass }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: "M8 20h12" }), h("path", { d: "M4.6 14.6l8.9-8.9a2 2 0 0 1 2.8 0l2.9 2.9a2 2 0 0 1 0 2.8L11 19.6H8.4l-3.8-3.8a.9.9 0 0 1 0-1.2z" }), h("path", { d: "M9 10.2l5.6 5.6" }))), h("button", { onclick: values.pickLasso, "aria-pressed": values.lassoOn, "aria-label": "Select", "data-tip": "Select", class: values.lassoClass }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { "stroke-dasharray": "3 3", d: "M12 4.5c4.7 0 8.5 2.5 8.5 5.7s-3.8 5.8-8.5 5.8-8.500-2.600-8.500-5.800S7.300 4.500 12 4.500z" }), h("path", { d: "M7.500 15.200c-1.300.6-1.900 1.500-1.500 2.400.5 1 2.200.8 2.200 2.900" }))), h("button", { onclick: values.toggleFinger, "aria-pressed": values.fingerOn, "aria-label": "Write with finger", "data-tip": "Write with finger", class: values.fingerClass, style: values.fingerStyle }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: "M9 12.500V5.700a1.600 1.600 0 0 1 3.200 0v5" }), h("path", { d: "M12.200 10.700a1.500 1.500 0 0 1 3 0v.8a1.500 1.500 0 0 1 3 0v3.700c0 3.300-2 5.300-5 5.300-2.500 0-3.700-1-5-3l-2.500-3.800c-.8-1.300.9-2.500 2-1.400L9 13.700" }))), h("span", { class: "zoom-group" }, h("span", { class: "sep" }), h("button", { onclick: values.zoomOut, "aria-label": "Zoom out", "data-tip": "Zoom out", class: "btn btn-quiet btn-icon tip" }, "−"), h("button", { onclick: values.zoomHome, "aria-label": "Back to 100% and the start of the page", "data-tip": "Back to start", class: "btn btn-quiet tip zl" }, "100%"), h("button", { onclick: values.zoomIn, "aria-label": "Zoom in", "data-tip": "Zoom in", class: "btn btn-quiet btn-icon tip" }, "+"))))), h("div", { class: "mono muted", style: values.padHintStyle }, "WRITE YOUR WORKING HERE"))))), h("aside", { class: "glass drawer " + values.drawerClass, "aria-label": "Formula sheet", "aria-hidden": values.drawerHidden }, h("div", { style: "display: flex; align-items: center; justify-content: space-between" }, h("span", { class: "heading" }, "Formula sheet"), h("button", { onclick: values.toggleFormulaSheet, "aria-label": "Close formula sheet", class: "btn btn-quiet btn-icon" }, "✕")), values.sheetFormulas.map((formula) => h(Fragment, null, h("div", { class: "formula-entry" }, h("span", null, formula.text), h("span", { class: "mono muted" }, formula.source)))), h("span", { class: "mono muted", style: "" + values.otherFormulasStyle + "; padding-top: 18px; border-top: 1px solid var(--line)" }, "NOT ON THE SHEET"), values.otherFormulas.map((formula) => h(Fragment, null, h("div", { class: "formula-entry" }, h("span", null, formula.text), h("span", { class: "mono muted" }, formula.source))))), h("div", { class: "scrim " + values.scrimClass, onclick: values.closeSheet, "aria-hidden": "true" }), h("div", { role: "dialog", "aria-modal": "true", "aria-labelledby": "setupT", class: "glass sheet " + values.setupClass }, h("div", { class: "sheet-head" }, h("h2", { id: "setupT", class: "heading" }, "Practice setup"), h("button", { onclick: values.closeSheet, "aria-label": "Close", class: "btn btn-quiet btn-icon" }, "✕")), h("span", { class: "mono muted caption" }, "SECTIONS"), h("div", { class: "chips" }, values.sectionChoices.map((choice2) => h(Fragment, null, h("button", { onclick: values.toggleSection, "data-value": choice2.index, "aria-pressed": choice2.on, class: choice2.class }, choice2.name)))), h("span", { class: "mono muted caption" }, "QUESTION TYPES"), h("div", { class: "chips" }, values.typeChoices.map((choice2) => h(Fragment, null, h("button", { onclick: values.toggleType, "data-value": choice2.index, "aria-pressed": choice2.on, class: choice2.class }, choice2.name)))), h("button", { onclick: values.toggleRepeat, role: "switch", "aria-checked": values.repeatOn, class: "btn btn-quiet switch-row" }, h("span", { class: "switch-label" }, "Repeat until right ", h("small", { class: "muted" }, "Brings a type back until you get it right. You can move on any time")), h("span", { class: values.repeatSwitchClass, "aria-hidden": "true" }, h("i", null))), h("div", { class: "repeating", style: values.repeatingStyle }, h("span", null, values.repeatingText), h("button", { onclick: values.stopRepeating, class: "btn btn-small" }, "Stop repeating")), h("div", { style: values.asideBoxStyle }, h("span", { class: "mono muted caption" }, "SET ASIDE"), values.asideTypes.map((type) => h(Fragment, null, h("div", { class: "list-row" }, h("span", { class: "row-name" }, type.name), h("button", { onclick: values.bringBack, "data-value": type.slot, class: "btn btn-quiet btn-small", style: "margin-left: auto" }, "Bring back")))), h("button", { onclick: values.bringAllBack, class: "btn btn-small", style: values.bringAllStyle }, "Bring them all back")), h("p", { class: "error", role: "alert", style: values.setupErrorStyle }, values.setupError), h("div", { class: "line", style: "margin-top: 6px" }, h("button", { onclick: values.startPractice, class: "btn btn-primary", style: "padding: 0 24px" }, "Start practice"), h("button", { onclick: values.closeSheet, class: "btn btn-quiet" }, "Cancel"))), h("div", { role: "dialog", "aria-modal": "true", "aria-labelledby": "progT", class: "glass sheet wide " + values.progressClass }, h("div", { class: "sheet-head" }, h("h2", { id: "progT", class: "heading" }, "Progress"), h("span", { class: "mono muted", style: "margin-left: auto; margin-right: 8px" }, values.demoTag), h("button", { onclick: values.closeSheet, "aria-label": "Close", class: "btn btn-quiet btn-icon" }, "✕")), h("div", { class: "mastery-box" }, h("div", { class: "mastery-head" }, h("span", null, "Course mastery"), h("span", { class: "mono" }, values.masteryPercent)), h("div", { class: "progress-bar" }, h("div", { style: values.masteryBarStyle })), h("span", { class: "mono muted", style: "font-size: 11.5px" }, values.typeCounts)), h("span", { class: "mono muted caption" }, "SECTIONS"), values.sectionRows.map((section) => h(Fragment, null, h("div", { class: "list-row" }, h("span", { class: "row-name" }, section.name), h("div", { class: "progress-bar small" }, h("div", { style: section.barStyle })), h("span", { class: "mono muted" }, section.percent), h("button", { onclick: values.practiseSection, "data-value": section.index, class: "btn btn-quiet btn-small" }, "Practise")))), h("span", { class: "mono muted caption" }, "SET-ASIDE TYPES"), h("p", { class: "note", style: values.noneAsideStyle }, "None yet. Use “I've got this type” on a question to set it aside."), values.asideTypes.map((type) => h(Fragment, null, h("div", { class: "list-row" }, h("span", { class: "row-name" }, type.name), h("button", { onclick: values.bringBack, "data-value": type.slot, class: "btn btn-quiet btn-small", style: "margin-left: auto" }, "Bring back")))), h("button", { onclick: values.bringAllBack, class: "btn btn-small", style: values.bringAllStyle }, "Bring them all back"), h("span", { class: "mono muted caption" }, "ANSWERS YOU COUNTED AS RIGHT"), h("p", { class: "note", style: values.noReasonsStyle }, "None yet."), values.reasonRows.map((entry) => h(Fragment, null, h("div", { class: "list-row" }, h("span", { class: "row-name", style: "white-space: normal" }, "" + entry.question + " ", h("small", { class: "muted", style: "display: block" }, entry.reason)), h("span", { class: "mono muted", style: "margin-left: auto" }, entry.date))))), h("div", { role: "dialog", "aria-modal": "true", "aria-labelledby": "keysT", class: "glass sheet shortcuts " + values.shortcutsClass }, h("div", { class: "sheet-head" }, h("h2", { id: "keysT", class: "heading" }, "Shortcuts"), h("button", { onclick: values.closeSheet, "aria-label": "Close", class: "btn btn-quiet btn-icon" }, "✕")), h("div", { class: "key-columns" }, h("div", null, h("span", { class: "mono muted caption" }, "ANSWERING"), h("dl", { class: "keys" }, h("div", { class: "key-row" }, h("dt", null, h("kbd", null, "Enter")), h("dd", null, "Go to the first empty box, then round the rest. Once they’re all full, check the answer. After that, next question.")), h("div", { class: "key-row" }, h("dt", null, h("kbd", null, "↑"), h("kbd", null, "↓")), h("dd", null, "Move through multiple choice options")), h("div", { class: "key-row" }, h("dt", null, h("kbd", null, "A"), h("kbd", null, "B"), h("kbd", null, "C"), h("kbd", null, "D")), h("dd", null, "Pick the option with that letter")), h("div", { class: "key-row" }, h("dt", null, h("kbd", null, "H")), h("dd", null, "Show a hint")), h("div", { class: "key-row" }, h("dt", null, h("kbd", null, "N")), h("dd", null, "Skip the question")), h("div", { class: "key-row" }, h("dt", null, h("kbd", null, "←"), h("kbd", null, "→")), h("dd", null, "Previous question, or next once this one is marked")))), h("div", null, h("span", { class: "mono muted caption" }, "TOOLS"), h("dl", { class: "keys" }, h("div", { class: "key-row" }, h("dt", null, h("kbd", null, "W")), h("dd", null, "Writing pad")), h("div", { class: "key-row" }, h("dt", null, h("kbd", null, "F")), h("dd", null, "Formula sheet")), h("div", { class: "key-row" }, h("dt", null, h("kbd", null, values.modKey), h("kbd", null, "Z")), h("dd", null, "Undo on the writing pad")), h("div", { class: "key-row" }, h("dt", null, h("kbd", null, values.modKey), h("kbd", null, "C"), h("kbd", null, "X"), h("kbd", null, "V")), h("dd", null, "Copy, cut or paste on the pad")), h("div", { class: "key-row" }, h("dt", null, h("kbd", null, values.modKey), h("kbd", null, "D"), h("kbd", null, "A")), h("dd", null, "Duplicate, or select all")), h("div", { class: "key-row" }, h("dt", null, h("kbd", null, "Del")), h("dd", null, "Delete what’s selected on the pad")), h("div", { class: "key-row" }, h("dt", null, h("kbd", null, "Esc")), h("dd", null, "Leave an answer box, or close what’s open")), h("div", { class: "key-row" }, h("dt", null, h("kbd", null, "P")), h("dd", null, "Confetti")), h("div", { class: "key-row" }, h("dt", null, h("kbd", null, "?")), h("dd", null, "Open this list"))))), h("p", { class: "note" }, "In a unit box, or a box with something in it, keys type as normal. Press Esc first to use them as shortcuts. On the pop-out pad, Enter, H, N and all the writing pad keys work too.")), h("div", { role: "dialog", "aria-modal": "true", "aria-labelledby": "saveT", class: "glass sheet " + values.saveClass }, h("div", { class: "sheet-head" }, h("h2", { id: "saveT", class: "heading" }, "Save your progress"), h("button", { onclick: values.closeSheet, "aria-label": "Close", class: "btn btn-quiet btn-icon", style: "margin-left: auto" }, "✕")), h("p", { class: "note" }, "This code holds your progress and settings. Copy it, then on any device choose ", h("b", { class: "strong" }, "Load progress"), " on the menu and enter it."), h("div", { class: "savecode mono", "aria-label": values.saveCodeSpoken }, values.saveCode), h("div", { class: "save-row" }, h("svg", { class: "qr", viewBox: values.qrViewBox, style: values.qrStyle, role: "img", "aria-label": "QR code: opens the drill with this progress", "shape-rendering": "crispEdges" }, h("rect", { width: "100%", height: "100%", fill: "#fff" }), h("path", { d: values.qrPath, fill: "#000" })), h("div", { class: "save-buttons" }, h("button", { onclick: values.copyCode, "data-autofocus": "", class: "btn" }, "Copy code"), h("button", { onclick: values.copyLink, class: "btn", style: values.linkStyle }, "Copy link"), h("span", { class: "mono muted caption qr-caption", style: values.qrStyle }, "SCAN ON ANOTHER DEVICE"))), h("p", { class: "note" }, "Progress is also kept in this browser automatically. Keep the code for a new device, or in case your browser data is cleared.")), h("div", { role: "dialog", "aria-modal": "true", "aria-labelledby": "codeT", class: "glass sheet " + values.loadClass }, h("div", { class: "sheet-head" }, h("h2", { id: "codeT", class: "heading" }, "Load progress"), h("button", { onclick: values.closeSheet, "aria-label": "Close", class: "btn btn-quiet btn-icon", style: "margin-left: auto" }, "✕")), h("p", { class: "codeask", role: "status", style: values.linkQuestionStyle }, values.linkQuestion), h("p", { class: "note", style: values.loadHelpStyle }, "Enter your save code to pick up where you left off. To get one, choose ", h("b", { class: "strong" }, "Save progress"), " in the browser you used before."), h("label", { class: "mono muted caption", for: "codeIn" }, "SAVE CODE"), h("input", { id: "codeIn", "data-autofocus": "", class: "field code-box", autocomplete: "off", autocapitalize: "characters", spellcheck: "false", placeholder: values.codePlaceholder, value: values.codeTyped, oninput: values.typeCode, onkeydown: values.pressCodeKey, "aria-invalid": values.codeInvalid, "aria-describedby": "codeErr" }), h("p", { id: "codeErr", class: "error", role: "alert", style: values.codeErrorStyle }, values.codeError), h("p", { class: "note" }, "This replaces the progress and settings in this browser. What’s here now is kept, so you can get it back from this window."), h("div", { class: "line" }, h("button", { onclick: values.loadTypedCode, class: "btn btn-primary", style: "padding: 0 24px" }, "Load"), h("button", { onclick: values.closeSheet, class: "btn btn-quiet" }, values.cancelLoadLabel)), h("div", { class: "previous-progress", style: values.previousProgressStyle }, h("span", null, values.previousProgressText), h("button", { onclick: values.restorePrevious, class: "btn btn-small" }, "Restore"))), h("div", { role: "status", class: "glass toast " + values.messageClass, style: "font-size: 13px" }, h("span", null, values.message), h("button", { onclick: values.undoFromMessage, class: "btn btn-small", style: values.messageUndoStyle, tabindex: values.messageUndoTab }, "Undo")), h("div", { role: "status", class: "glass reminder " + values.reminderClass, "aria-hidden": values.reminderHidden }, h("span", null, "Don't lose your progress: grab your latest save code."), h("button", { onclick: values.openSave, class: "btn btn-small", tabindex: values.reminderTab }, "Show code"), h("button", { onclick: values.closeReminder, "aria-label": "Dismiss", class: "btn btn-quiet btn-icon btn-small", tabindex: values.reminderTab }, "✕"))), h("div", { class: "wipe", "aria-hidden": "true", style: values.wipeStyle }))
];

// <stdin>
drill_default.prototype.render = function() {
  return page_default(this.renderVals());
};
var stdin_default = drill_default;
export {
  stdin_default as default
};
