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
};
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
var readSwitch = (key) => read(key) === "1";

// src/lib/environment.js
var isMac = () => /Mac|iP(hone|ad)/.test(navigator.platform);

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
    let { history, result, strokes } = this.state;
    return history.length ? !result || sameHandedIn(history.at(-1), strokes) : !1;
  },
  /** The main page keeps the one history for both windows; the pop-out asks it to undo. */
  undoStroke() {
    if (!this.canUndo() || this.action) return;
    if (this.selected = null, this.sharedUndo() !== null) {
      this.sendToOtherPad({ command: "undo" });
      return;
    }
    let { history } = this.state;
    this.draftStrokes = null, this.setState({ strokes: history.at(-1), history: history.slice(0, -1) });
  },
  clearPage() {
    let strokes = this.strokes(), kept = this.state.result ? strokes.filter((stroke) => !isLate(stroke)) : [];
    this.selected = null, kept.length !== strokes.length && this.commitStrokes(kept);
  }
};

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
    let screen = this.screenPoint(event), page2 = this.pagePoint(event), isMouse = event.pointerType === "mouse";
    if (isMouse && event.button === 1) {
      this.action = { kind: "pan", last: screen };
      return;
    }
    if (isErasing(event)) {
      this.startErasing(page2);
      return;
    }
    if (isMouse && event.button === 2) {
      this.action = { kind: "loop", start: screen, points: [page2], opensMenu: !0 };
      return;
    }
    let grip = this.selectionGripAt(screen);
    if (grip) {
      this.startDragging(grip, page2);
      return;
    }
    let hadSelection = !!this.selected;
    hadSelection && (this.selected = null, this.drawPad()), isSideButton(event) || this.state.tool === "lasso" ? this.action = { kind: "loop", start: screen, points: [page2] } : this.state.tool === "eraser" ? this.startErasing(page2) : this.startWriting(screen, page2, { hadSelection });
  },
  pointerMove(event) {
    if (event.pointerType === "pen" && (this.penSeenAt = performance.now()), !this.padRect || this.fingerMove(event) || !this.action || event.pointerId !== this.actionPointer) return;
    let screen = this.screenPoint(event), { action } = this;
    switch (action.kind) {
      case "pan":
        this.panBy(screen[0] - action.last[0], screen[1] - action.last[1]), action.last = screen;
        break;
      case "write":
        this.keepWriting(event, screen);
        break;
      case "erase":
        collectedPoints(event).forEach((point) => this.eraseTo(this.pagePoint(point)));
        break;
      case "loop":
        distance(screen, action.start) > 4 && (action.moved = !0), collectedPoints(event).forEach((point) => action.points.push(this.toPage(this.screenPoint(point)))), this.drawOverlaySoon();
        break;
      default:
        action.at = this.toPage(screen), distance(action.at, action.from) * this.view.zoom > 2 && (action.moved = !0), this.drawOverlaySoon();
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
  startWriting(screen, page2, { hadSelection }) {
    this.action = { kind: "write", start: screen, furthest: 0, onlyDeselects: hadSelection }, this.startStroke(page2), this.watchForHold(screen), this.strokes().length || this.forceUpdate();
  },
  keepWriting(event, screen) {
    let { action } = this;
    action.furthest = Math.max(action.furthest, distance(screen, action.start)), action.lineFrom ? this.aimLine(this.toPage(screen)) : action.isShape || (collectedPoints(event).forEach((point) => this.extendStroke(this.pagePoint(point))), this.watchForHold(screen));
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
  watchForHold(screen) {
    let { action } = this;
    action.heldAt && distance(screen, action.heldAt) < HOLD_WOBBLE || (action.heldAt = screen, this.after("holdStill", HOLD_STILL, () => this.neatenStroke()));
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

// src/pad/empty-page.js
var emptyPage = () => ({ strokes: [], history: [], hints: 0, result: "", closedCards: {}, menuOpen: !1 });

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

// src/pad/flower.js
var FADE = 260, flower = {
  startFlower() {
    let video = document.querySelector("video.flower");
    video && (prepareToAutoplay(video), this.video = video, this.shownFlower = this.state.flower, this.loadFlower(this.state.flower, 0));
  },
  loadFlower(name, time) {
    let { video } = this;
    video.poster = video.getAttribute(`data-${name}-poster`), video.src = video.getAttribute(`data-${name}`), time && seek(video, time), play(video);
  },
  /** Fades out, changes the video at the same moment of the turn, and fades back in. */
  changeFlower(wanted) {
    let name = wanted === "same" ? "same" : "side";
    if (name === this.shownFlower) return;
    this.shownFlower = name;
    let { video } = this;
    if (!video) {
      this.setState({ flower: name });
      return;
    }
    video.classList.add("changing"), this.after("changeFlower", FADE, () => {
      let time = video.currentTime;
      this.setState({ flower: name }), this.loadFlower(name, time);
      let show = () => {
        this.cancel("changeFlower"), video.removeEventListener("playing", show), video.classList.remove("changing");
      };
      video.addEventListener("playing", show), this.after("changeFlower", 3e3, show);
    });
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

// src/pad/main-link.js
var QUIET_FOR = 5e3, GIVE_UP_AFTER2 = 1500, DEMO_HINTS = ["[Hint 1 — a nudge]", "[Hint 2 — a bigger step, not the answer]"], DEMO_RESULTS = ["good", "part", "bad"], mainLink = {
  connect() {
    this.channel = openChannel(
      CHANNEL_NAME,
      (message) => this.receive(message)
    ), this.joinTab(), this.listen(window, "hashchange", () => this.joinTab());
  },
  disconnect() {
    this.channel?.close();
  },
  joinTab() {
    this.tab = /^#pad=(\w+)/.exec(location.hash)?.[1] ?? "", this.hasHeard = !1, this.sendToMain({ command: "hello" });
  },
  sendToMain(message) {
    this.channel?.post({ ...message, from: "pad", ...this.tab && { tab: this.tab } });
  },
  sendToOtherPad(message) {
    this.hasHeard && this.sendToMain(message);
  },
  /** After every render: the ink, if it changed here. */
  sendInk() {
    let { strokes } = this.state;
    strokes !== this.sentStrokes && (this.sentStrokes = strokes, this.sendToOtherPad({ strokes }));
  },
  // ---- receiving
  receive(message) {
    if (!(!(message.from !== "pad" && !message.claim && !message.taken) || this.tab && message.tab !== this.tab)) {
      if (!this.tab) {
        if (!message.alive && !message.screen) return;
        this.tab = message.tab;
      }
      if ((message.alive || message.screen) && this.heardFromMain(message), "writing" in message && this.showIncomingStroke(message.writing), message.clipboard && this.takeClipboard(message.clipboard), message.screen && this.showScreen(message.screen), Array.isArray(message.strokes)) {
        let strokes = this.takeStrokes(message.strokes);
        this.sentStrokes = strokes, this.setState({ strokes, history: [] });
      }
      message.say && this.say(message.say), message.flower && this.changeFlower(message.flower), typeof message.light == "boolean" && this.setState({ light: message.light });
    }
  },
  heardFromMain(message) {
    this.after("mainIsQuiet", QUIET_FOR, () => {
      this.sendToMain({ command: "hello" }), this.after("mainIsQuiet", GIVE_UP_AFTER2, () => {
        this.hasHeard = !1, this.tab = "", this.setState({ connected: !1 }), this.sendToMain({ command: "hello" });
      });
    }), !this.hasHeard && (this.hasHeard = !0, message.screen || this.sendToMain({ command: "hello" }));
  },
  showScreen(screen) {
    let { screen: before, result, closedCards } = this.state, change = {
      screen,
      connected: !!screen.isPractising,
      hints: screen.hints.length,
      result: screen.result
    };
    before?.question !== screen.question ? Object.assign(change, { closedCards: {}, showAllCards: !1 }) : screen.result && !result && (change.closedCards = { ...closedCards, result: !1 }), screen.title && (document.title = `Writing pad · ${screen.title}`), this.setState(change);
  },
  // ---- what the writing pad needs to know
  padQuestion() {
    return this.state.screen?.question;
  },
  sharedUndo() {
    return !!this.state.screen?.canUndo;
  },
  // ---- the buttons
  showHint() {
    this.sendToMain({ command: "hint" });
  },
  checkOrNext() {
    this.sendToMain({ command: this.state.result ? "next" : "check" });
  },
  pressEnter() {
    this.sendToMain({ command: "enter" });
  },
  /** While a type is being repeated the menu opens first, to ask whether to move on. */
  skipQuestion() {
    if (this.state.screen?.asksToMoveOn && !this.state.menuOpen) {
      this.setState({ menuOpen: !0, penToolsOpen: !1 });
      return;
    }
    this.nextQuestion();
  },
  nextQuestion() {
    this.setState({ menuOpen: !1 }), this.sendToMain({ command: "next" });
  },
  moveOnFromType() {
    this.setState({ menuOpen: !1 }), this.sendToMain({ command: "moveOn" });
  },
  endSession() {
    this.setState({ menuOpen: !1 }), this.sendToMain({ command: "end" });
  },
  // ---- the design canvas, where there is no practice page
  receiveDemo(message) {
    message.flower ? this.changeFlower(message.flower) : typeof message.light == "boolean" ? this.setState({ light: message.light }) : "result" in message && this.showDemoResult(message);
  },
  /** The main board on the canvas was marked: { result, time }. It can arrive twice. */
  showDemoResult({ result, time }) {
    time > (this.lastResultAt ?? 0) && (this.lastResultAt = time, DEMO_RESULTS.includes(result) ? this.markDemo(result) : this.state.result && this.nextDemoQuestion());
  },
  markDemo(result) {
    this.setState({ result, closedCards: { ...this.state.closedCards, result: !1 } });
  },
  checkDemo() {
    let { result, strokes } = this.state;
    result ? this.nextDemoQuestion() : strokes.length ? (this.checkCount = (this.checkCount ?? -1) + 1, this.markDemo(DEMO_RESULTS[this.checkCount % DEMO_RESULTS.length])) : this.say("Write your answer, or fill the boxes on the main screen.");
  },
  nextDemoQuestion() {
    this.demoQuestion = (this.demoQuestion ?? 0) + 1, this.setState(emptyPage());
  },
  demoHints() {
    return DEMO_HINTS.slice(0, this.state.hints);
  }
};

// src/pad/view.js
var view2 = {
  renderVals() {
    this.sendInk();
    let { connected, light, dyslexiaFont, flower: flower2, result, screen, menuOpen, message } = this.state, hintsLeft = screen?.hintsLeft ?? 0, asksToMoveOn = !!screen?.asksToMoveOn;
    return {
      lightClass: classIf(light, "light"),
      dyslexiaClass: classIf(dyslexiaFont, "dyslexia"),
      flowerClass: classIf(flower2 === "same", "menu-pose"),
      resultClass: result,
      isOffline: !connected,
      paperClass: classIf(!connected, "off"),
      offMessage: "Start practice on the main screen to write here",
      offMessageStyle: showIf(!connected),
      showHint: () => this.showHint(),
      hintsLeft,
      hintDisabled: !connected || hintsLeft <= 0,
      checkLabel: result ? "Next question" : "Check",
      checkOrNext: () => this.checkOrNext(),
      menuOpen: yesNo(menuOpen),
      menuClass: classIf(menuOpen, "open"),
      toggleMenu: () => this.setState({ menuOpen: !this.state.menuOpen }),
      skipStyle: showIf(!asksToMoveOn),
      askStyle: showIf(asksToMoveOn),
      skipQuestion: () => this.skipQuestion(),
      moveOn: () => this.moveOnFromType(),
      anotherLikeThis: () => this.nextQuestion(),
      endSession: () => this.endSession(),
      ...fullScreenView(),
      toggleFullScreen: () => this.toggleFullScreen(),
      // the design canvas can show what a lost connection looks like
      demoStyle: showIf(!1),
      connectionLabel: connected ? "disconnect the pad" : "reconnect the pad",
      toggleConnection: () => this.setState({ connected: !this.state.connected, menuOpen: !1 }),
      message: message || " ",
      messageClass: classIf(message, "on"),
      ...this.cardsView(),
      ...this.padView()
    };
  },
  /** The hints and the result, along the bottom. Only the newest shows until you ask for all of them. */
  cardsView() {
    let { screen, result, closedCards, showAllCards } = this.state, cards = (screen?.hints ?? []).map((text, i) => ({ key: `hint${i}`, label: `HINT ${i + 1}`, text, tone: "hint" }));
    if (result) {
      let text = screen.feedback;
      cards.push({ key: "result", label: "CHECKED ON THE MAIN SCREEN", text, tone: result });
    }
    let open = cards.filter(({ key }) => !closedCards[key]);
    return {
      cards: showAllCards ? open : open.slice(-1),
      moreCardsStyle: showIf(open.length > 1),
      moreCardsText: showAllCards ? "Show less" : `+${open.length - 1} more`,
      allCardsOpen: yesNo(showAllCards),
      toggleAllCards: () => this.setState({ showAllCards: !this.state.showAllCards }),
      closeCard: (event) => {
        this.setState({ closedCards: { ...this.state.closedCards, [event.currentTarget.dataset.value]: !0 } });
      }
    };
  }
};

// src/pad/index.js
var MESSAGE_STAYS = 2400, Pad = class extends Component {
  constructor(props) {
    super(props), this.startPad(), this.state = {
      connected: !1,
      screen: null,
      // what the practice page last said it shows
      light: isLightMode(),
      dyslexiaFont: readSwitch(KEYS.dyslexiaFont),
      flower: read(KEYS.flowerView) === "same" ? "same" : "side",
      ...padState(),
      ...emptyPage(),
      penToolsOpen: !1,
      showAllCards: !1,
      message: ""
    };
  }
  componentDidMount() {
    this.beginLifetime(), this.followSystemColours(), this.listen(document, "fullscreenchange", () => this.forceUpdate()), this.listen(document, "pointerdown", (event) => {
      this.usesMouse = !0, event.target.closest?.(".pop") || this.closePopups();
    }), this.listen(document, "keydown", (event) => this.pressKey(event)), this.listen(window, "storage", (event) => this.settingFromOtherTab(event)), this.connect(), this.startFlower();
  }
  componentWillUnmount() {
    this.endLifetime(), this.disconnect(), this.detachPad();
  }
}, page = {
  settingFromOtherTab({ key, newValue }) {
    key === KEYS.dyslexiaFont ? this.setState({ dyslexiaFont: newValue === "1" }) : key === KEYS.flowerView ? this.changeFlower(newValue) : key === KEYS.lightMode && newValue !== null ? this.setState({ light: newValue === "1" }) : KEYS.demoResult;
  },
  pressKey(event) {
    if (event.key === "Tab" && (this.usesMouse = !1), this.padKey(event)) return;
    if (event.key === "Escape") {
      this.closePopups();
      return;
    }
    if (!this.state.connected || event.ctrlKey || event.metaKey || event.altKey) return;
    let isChosenWithTab = !this.usesMouse && event.target.tagName === "BUTTON";
    event.key === "Enter" && !isChosenWithTab ? (event.preventDefault(), event.repeat || this.pressEnter()) : !event.repeat && event.key.toLowerCase() === "h" ? this.showHint() : !event.repeat && event.key.toLowerCase() === "n" && this.skipQuestion();
  },
  closePopups() {
    (this.state.menuOpen || this.state.penToolsOpen) && this.setState({ menuOpen: !1, penToolsOpen: !1 });
  },
  say(message) {
    this.setState({ message }), this.after("hideMessage", MESSAGE_STAYS, () => this.setState({ message: "" }));
  },
  toggleFullScreen() {
    this.setState({ menuOpen: !1 });
    let blocked = () => this.say("Full screen was blocked here. Open the pad in its own browser tab, or press F11.");
    document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen ? document.documentElement.requestFullscreen().catch(blocked) : blocked();
  },
  // ---- what the writing pad needs to know
  padEnabled() {
    return this.state.connected;
  }
};
mixin(Pad, page, lifetime, lightMode, ...writingPad, flower, mainLink, view2);
var pad_default = Pad;

// src/pad/page.html
import { h, Fragment } from "./preact.js";
var page_default = (values) => [
  h("div", { class: "stage " + values.lightClass + " " + values.resultClass + " " + values.dyslexiaClass + " " + values.flowerClass }, h("video", { class: "flower", "data-side": "media/study-small.mp4", "data-same": "media/menu-small.mp4", "data-side-poster": "media/study.jpg", "data-same-poster": "media/menu.jpg", autoplay: !0, muted: !0, loop: !0, playsinline: !0, preload: "auto", "aria-hidden": "true" }), h("div", { class: "paper " + values.paperClass }, h("svg", { class: "inksvg", role: "img", "aria-label": "Writing pad" }, h("g", { class: "inkt", fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, h("g", { class: "selw" }), h("g", { class: "inkw" }), h("g", { class: "livet" }), h("g", { class: "liftw" }), h("g", { class: "livew" })), h("g", { class: "ov" })), h("div", { class: "inksb", "aria-hidden": "true" }, h("i", null), h("i", null)), h("div", { class: "inkui" }), h("div", { class: "off-message", role: "status", style: values.offMessageStyle }, values.offMessage)), h("div", { class: "glass pill", style: "left: 16px" }, h("button", { onclick: values.undo, disabled: values.undoDisabled, "aria-label": "Undo", "data-tip": "Undo", class: "btn btn-quiet btn-icon tip" }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: "M9 14L4 9l5-5" }), h("path", { d: "M4 9h10.5a5.5 5.5 0 0 1 0 11H11" }))), h("button", { onclick: values.clear, disabled: values.clearDisabled, "aria-label": "Clear page", "data-tip": "Clear page", class: "btn btn-quiet btn-icon tip on-wide" }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: "M4.5 7h15" }), h("path", { d: "M9.5 7V4.8a.8.8 0 0 1 .8-.8h3.4a.8.8 0 0 1 .8.8V7" }), h("path", { d: "M6.5 7l.8 12a1.2 1.2 0 0 0 1.2 1h7a1.2 1.2 0 0 0 1.2-1l.8-12" }))), h("div", { class: "pop fold to-right " + values.penToolsClass }, h("button", { onclick: values.togglePenTools, "aria-expanded": values.penToolsOpen, "aria-controls": "pen-tools", "aria-label": "Pen tools (" + values.toolName + ")", class: "btn btn-quiet btn-icon on" }, h("span", { style: "" + values.penIconStyle + "; " + values.penTint }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: "M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20z" }), h("path", { d: "M14 7l3 3" }))), h("span", { style: values.eraserIconStyle }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: "M8 20h12" }), h("path", { d: "M4.6 14.6l8.9-8.9a2 2 0 0 1 2.8 0l2.9 2.9a2 2 0 0 1 0 2.8L11 19.6H8.4l-3.8-3.8a.9.9 0 0 1 0-1.2z" }), h("path", { d: "M9 10.2l5.6 5.6" }))), h("span", { style: values.lassoIconStyle }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { "stroke-dasharray": "3 3", d: "M12 4.5c4.7 0 8.5 2.5 8.5 5.7s-3.8 5.8-8.5 5.8-8.500-2.600-8.500-5.800S7.300 4.500 12 4.500z" }), h("path", { d: "M7.500 15.200c-1.300.6-1.900 1.500-1.500 2.400.5 1 2.200.8 2.200 2.900" })))), h("div", { id: "pen-tools", role: "toolbar", "aria-label": "Pen tools", class: "glass fold-row" }, h("button", { onclick: values.pickPen, "aria-pressed": values.penOn, "aria-label": "Pen", "data-tip": "Pen", class: values.penClass, style: values.penTint }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: "M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20z" }), h("path", { d: "M14 7l3 3" }))), h("button", { onclick: values.pickEraser, "aria-pressed": values.eraserOn, "aria-label": "Eraser", "data-tip": "Eraser", class: values.eraserClass }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: "M8 20h12" }), h("path", { d: "M4.6 14.6l8.9-8.9a2 2 0 0 1 2.8 0l2.9 2.9a2 2 0 0 1 0 2.8L11 19.6H8.4l-3.8-3.8a.9.9 0 0 1 0-1.2z" }), h("path", { d: "M9 10.2l5.6 5.6" }))), h("button", { onclick: values.pickLasso, "aria-pressed": values.lassoOn, "aria-label": "Select", "data-tip": "Select", class: values.lassoClass }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { "stroke-dasharray": "3 3", d: "M12 4.5c4.7 0 8.5 2.5 8.5 5.7s-3.8 5.8-8.5 5.8-8.500-2.600-8.500-5.800S7.300 4.500 12 4.500z" }), h("path", { d: "M7.500 15.200c-1.300.6-1.900 1.500-1.500 2.400.5 1 2.200.8 2.200 2.900" }))), h("button", { onclick: values.toggleFinger, "aria-pressed": values.fingerOn, "aria-label": "Write with finger", "data-tip": "Write with finger", class: values.fingerClass, style: values.fingerStyle }, h("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, h("path", { d: "M9 12.500V5.700a1.600 1.600 0 0 1 3.200 0v5" }), h("path", { d: "M12.200 10.700a1.500 1.500 0 0 1 3 0v.8a1.500 1.500 0 0 1 3 0v3.700c0 3.300-2 5.300-5 5.300-2.500 0-3.700-1-5-3l-2.500-3.800c-.8-1.300.9-2.500 2-1.400L9 13.700" }))), h("span", { class: "zoom-group" }, h("span", { class: "sep" }), h("button", { onclick: values.zoomOut, "aria-label": "Zoom out", "data-tip": "Zoom out", class: "btn btn-quiet btn-icon tip" }, "−"), h("button", { onclick: values.zoomHome, "aria-label": "Back to 100% and the start of the page", "data-tip": "Back to start", class: "btn btn-quiet tip zl" }, "100%"), h("button", { onclick: values.zoomIn, "aria-label": "Zoom in", "data-tip": "Zoom in", class: "btn btn-quiet btn-icon tip" }, "+"))))), h("div", { role: "toolbar", "aria-label": "Answer", class: "glass pill", style: "right: 16px" }, h("button", { onclick: values.showHint, disabled: values.hintDisabled, class: "btn btn-quiet" }, "Hint · " + values.hintsLeft), h("button", { onclick: values.checkOrNext, disabled: values.isOffline, class: "btn btn-primary", style: "padding: 0 20px" }, values.checkLabel), h("div", { class: "pop" }, h("button", { onclick: values.toggleMenu, "aria-expanded": values.menuOpen, "aria-haspopup": "menu", "aria-label": "More", class: "btn btn-quiet btn-icon" }, "⋯"), h("div", { role: "menu", "aria-label": "More", class: "glass dropdown " + values.menuClass }, h("button", { role: "menuitem", onclick: values.skipQuestion, class: "btn btn-quiet", style: values.skipStyle }, "Skip question"), h("span", { class: "ask-text", style: values.askStyle }, "Move on from this type?"), h("button", { role: "menuitem", onclick: values.moveOn, class: "btn btn-quiet", style: values.askStyle }, "Move on"), h("button", { role: "menuitem", onclick: values.anotherLikeThis, class: "btn btn-quiet ask-last", style: values.askStyle }, "Another like this"), h("button", { role: "menuitem", onclick: values.clear, disabled: values.clearDisabled, class: "btn btn-quiet on-narrow" }, "Clear page"), h("button", { role: "menuitem", onclick: values.toggleFullScreen, "aria-pressed": values.isFullScreen, class: "btn btn-quiet" }, values.fullScreenLabel), h("button", { role: "menuitem", onclick: values.endSession, class: "btn btn-quiet" }, "End session"), h("button", { role: "menuitem", onclick: values.toggleConnection, class: "btn btn-quiet muted", style: "border-top: 1px solid var(--line); border-radius: 0 0 10px 10px; " + values.demoStyle }, "Prototype: " + values.connectionLabel)))), h("div", { class: "cards" }, h("button", { onclick: values.toggleAllCards, "aria-expanded": values.allCardsOpen, class: "glass btn btn-quiet more-cards", style: values.moreCardsStyle }, values.moreCardsText), values.cards.map((card) => h(Fragment, null, h("div", { role: "status", class: "glass note-card " + card.tone }, h("p", null, h("span", { class: "mono muted" }, card.label), " " + card.text), h("button", { onclick: values.closeCard, "data-value": card.key, "aria-label": "Close", class: "btn btn-quiet btn-icon" }, "✕"))))), h("div", { role: "status", class: "glass toast " + values.messageClass }, values.message))
];

// <stdin>
pad_default.prototype.render = function() {
  return page_default(this.renderVals());
};
var stdin_default = pad_default;
export {
  stdin_default as default
};
