/*
  Uji family tree. No libraries.
  Lays the tree out once, then pans and zooms by moving a single element.
  Data comes from /ujis/data.json, which is built from the _members folder.
*/
(() => {
  const GAP_X = 124; // space between siblings
  const GAP_Y = 176; // space between generations
  const PAD = 90; // space around the tree
  const MIN = 0.15;
  const MAX = 2.5;
  const SVG = "http://www.w3.org/2000/svg";

  const app = document.getElementById("uji");
  const $ = (selector) => app.querySelector(selector);
  const view = $(".uji-view");
  const input = $(".uji-search input");
  const results = $(".uji-results");
  const select = $("select");
  const panel = $(".uji-panel");

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };

  fetch(app.dataset.src)
    .then((response) => {
      if (!response.ok) throw new Error(response.status);
      return response.json();
    })
    .then(start)
    .catch((error) => {
      console.error("Uji tree failed to load:", error);
      view.append(el("p", "uji-error", "The family tree couldn't load. Refresh to try again."));
    });

  function start(members) {
    /* ---------- build the tree ---------- */

    const root = { id: 0, label: "OSU Lambdas", name: "OSU Lambdas", image: app.dataset.rootImage, children: [], depth: 0 };
    const people = new Map([[0, root]]);
    members.forEach((m) => people.set(m.id, { ...m, children: [] }));
    members.forEach((m) => {
      const person = people.get(m.id);
      person.parent = people.get(m.father) || root;
      person.parent.children.push(person);
    });

    const lineUp = (p) => (p ? [p, ...lineUp(p.parent)] : []);
    const lineDown = (p) => [p, ...p.children.flatMap(lineDown)];
    const title = (p) => (p.id ? `#${p.id} ${p.label}` : p.label);

    /* ---------- lay it out ---------- */

    // Packs subtrees as close as their outlines allow. Returns the subtree's
    // left/right edge at each depth, relative to its own centre.
    function pack(p, depth) {
      p.depth = depth;
      const left = [];
      const right = [];
      p.children.forEach((child) => {
        const edge = pack(child, depth + 1);
        let shift = 0;
        edge.left.forEach((l, i) => {
          if (i < right.length) shift = Math.max(shift, right[i] + 1 - l);
        });
        child.offset = shift;
        edge.left.forEach((l, i) => {
          if (i >= left.length) left[i] = l + shift;
          right[i] = edge.right[i] + shift;
        });
      });
      const mid = p.children.length ? (p.children[0].offset + p.children.at(-1).offset) / 2 : 0;
      p.children.forEach((child) => (child.offset -= mid));
      return {
        left: [0, ...left.map((x) => x - mid)],
        right: [0, ...right.map((x) => x - mid)],
      };
    }

    const edges = pack(root, 0);
    const minX = Math.min(...edges.left);
    const width = (Math.max(...edges.right) - minX) * GAP_X + PAD * 2;
    const height = (edges.left.length - 1) * GAP_Y + PAD * 2;
    (function place(p, x) {
      p.x = (x - minX) * GAP_X + PAD;
      p.y = p.depth * GAP_Y + PAD;
      p.children.forEach((child) => place(child, x + child.offset));
    })(root, 0);

    /* ---------- draw it once ---------- */

    const world = el("div", "uji-world");
    world.style.width = `${width}px`;
    world.style.height = `${height}px`;
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("width", width);
    svg.setAttribute("height", height);
    svg.setAttribute("aria-hidden", "true");
    world.append(svg);

    function avatar(p) {
      const face = el("span", "uji-face", p.id ? p.name.split(" ").map((w) => w[0]).slice(0, 2).join("") : "ΛΦΕ");
      if (p.image) {
        const img = new Image(192, 192);
        img.alt = "";
        img.decoding = "async";
        img.draggable = false;
        img.onerror = () => img.remove(); // leaves the initials
        img.src = p.image;
        face.append(img);
      }
      return face;
    }

    people.forEach((p) => {
      if (p.parent) {
        // from below the big's name to the top of the little's photo
        const x = p.parent.x;
        const y = p.parent.y + 82;
        const end = p.y - 38;
        const mid = (y + end) / 2;
        p.path = document.createElementNS(SVG, "path");
        p.path.setAttribute("d", `M${x} ${y}C${x} ${mid} ${p.x} ${mid} ${p.x} ${end}`);
        svg.append(p.path);
      }
      p.node = el("button", p.id ? "uji-node" : "uji-node uji-root");
      p.node.type = "button";
      p.node.dataset.id = p.id;
      p.node.style.left = `${p.x}px`;
      p.node.style.top = `${p.y}px`;
      p.node.setAttribute("aria-label", p.id ? `${title(p)}, ${p.name}` : p.label);
      p.node.append(avatar(p), el("span", "uji-number", p.id ? `#${p.id}` : "OSU"), el("span", "uji-label", p.label));
      world.append(p.node);
    });
    view.append(world);

    /* ---------- camera ---------- */

    let cam = { x: 0, y: 0, k: 1 };
    let frame = 0;
    let tween = 0;
    let settle = 0;
    let framed = null; // what the camera was last asked to show

    const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

    function draw() {
      frame = 0;
      world.style.transform = `translate(${cam.x}px, ${cam.y}px) scale(${cam.k})`;
      world.classList.toggle("is-far", cam.k < 0.6);
    }

    function move(next) {
      cam = next;
      if (!frame) frame = requestAnimationFrame(draw);
      // own GPU layer while moving, then redraw sharp once it stops
      if (!settle) world.style.willChange = "transform";
      clearTimeout(settle);
      settle = setTimeout(() => {
        settle = 0;
        world.style.willChange = "";
      }, 200);
    }

    // Animate the camera: ease in and out, zooming at an even pace.
    function glide(to, ms = 800) {
      cancelAnimationFrame(tween);
      const from = cam;
      const begin = performance.now();
      const step = (now) => {
        const t = clamp((now - begin) / ms, 0, 1);
        const e = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
        const k = from.k * (to.k / from.k) ** e;
        // tie the pan to the zoom so it heads straight for the target
        const zooming = Math.abs(to.k / from.k - 1) > 0.01;
        const s = zooming ? (k - from.k) / (to.k - from.k) : e;
        move(t < 1 ? { x: from.x + (to.x - from.x) * s, y: from.y + (to.y - from.y) * s, k } : to);
        if (t < 1) tween = requestAnimationFrame(step);
      };
      tween = requestAnimationFrame(step);
    }

    function grab() {
      cancelAnimationFrame(tween);
      framed = null;
    }

    function zoomAt(x, y, factor, smooth) {
      grab();
      const k = clamp(cam.k * factor, MIN, MAX);
      const r = k / cam.k;
      const to = { x: x - (x - cam.x) * r, y: y - (y - cam.y) * r, k };
      if (smooth) glide(to, 300);
      else move(to);
    }

    // Fit a group of people in view, clear of the search bar and the panel.
    function frameOn(group, instant, maxScale = 1.1) {
      framed = { group, maxScale };
      const box = view.getBoundingClientRect();
      const narrow = box.width < 700;
      const open = panel.hidden ? null : panel.getBoundingClientRect();
      const area = {
        left: 0,
        top: 64,
        right: open && !narrow ? box.width - open.width - 24 : box.width,
        bottom: open && narrow ? box.height - open.height - 12 : box.height,
      };
      const xs = group.map((p) => p.x);
      const ys = group.map((p) => p.y);
      const x0 = Math.min(...xs) - 70;
      const x1 = Math.max(...xs) + 70;
      const y0 = Math.min(...ys) - 56;
      const y1 = Math.max(...ys) + 84;
      const k = clamp(Math.min((area.right - area.left) / (x1 - x0), (area.bottom - area.top) / (y1 - y0)), MIN, maxScale);
      const to = {
        x: (area.left + area.right) / 2 - ((x0 + x1) / 2) * k,
        y: (area.top + area.bottom) / 2 - ((y0 + y1) / 2) * k,
        k,
      };
      if (instant) {
        cancelAnimationFrame(tween);
        move(to);
      } else glide(to);
    }

    /* ---------- selecting people ---------- */

    function highlight(group) {
      const on = new Set(group);
      world.classList.toggle("is-focused", on.size > 0);
      people.forEach((p) => {
        p.node.classList.toggle("is-on", on.has(p));
        p.path?.classList.toggle("is-on", on.has(p) && on.has(p.parent));
        // lit lines draw above dimmed ones
        if (p.path?.classList.contains("is-on")) svg.append(p.path);
      });
    }

    const familyOf = (head) => [root, ...lineDown(head)];

    function showFamily(id) {
      select.value = String(id);
      mark(null);
      const head = people.get(id);
      if (!head || !id) {
        highlight([]);
        frameOn([...people.values()]);
      } else {
        highlight(familyOf(head));
        frameOn(lineDown(head));
      }
    }

    function mark(p) {
      app.querySelector(".uji-node.is-picked")?.classList.remove("is-picked");
      panel.hidden = !p;
      if (p) p.node.classList.add("is-picked");
      history.replaceState(null, "", p ? `#${p.id}` : location.pathname + location.search);
    }

    function pick(p, instant) {
      if (!p.id) return showFamily(0);
      fillPanel(p);
      mark(p);
      highlight([...lineUp(p), ...lineDown(p)]);
      select.value = String(lineUp(p).at(-2).id);
      // a charter shows their whole line, anyone else their big and littles
      frameOn(p.parent === root ? lineDown(p) : [p.parent, p, ...p.children], instant);
    }

    function fillPanel(p) {
      const close = el("button", "uji-close", "×");
      close.type = "button";
      close.setAttribute("aria-label", "Close");
      close.onclick = clear;

      const head = el("div", "uji-who");
      const text = el("div");
      text.append(el("strong", "", title(p)), el("span", "", p.name), el("span", "uji-class", `${p.class} Class`));
      head.append(avatar(p), text);

      const row = (label, list) => {
        const div = el("div", "uji-kin");
        div.append(el("span", "", label));
        list.forEach((k) => {
          const button = el("button", "", title(k));
          button.type = "button";
          button.onclick = () => pick(k);
          div.append(button);
        });
        return div;
      };

      const link = el("a", "uji-link", "View profile");
      link.href = p.url;
      panel.replaceChildren(close, head);
      if (p.parent.id) panel.append(row("Big", [p.parent]));
      if (p.children.length) panel.append(row(p.children.length > 1 ? "Littles" : "Little", p.children));
      panel.append(link);
    }

    // Close the panel and zoom back out to everyone.
    function clear() {
      const picked = app.querySelector(".uji-node.is-picked");
      mark(null);
      highlight([]);
      select.value = "0";
      picked?.focus({ preventScroll: true });
      frameOn([...people.values()]); // last, so it wins over the focus zoom
    }

    /* ---------- mouse, touch and wheel ---------- */

    const pointers = new Map();
    let dragged = false;
    let origin = null;

    const local = (event) => {
      const box = view.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };

    view.addEventListener("pointerdown", (event) => {
      if (event.button) return;
      if (!pointers.size) {
        dragged = false;
        origin = local(event);
      }
      pointers.set(event.pointerId, local(event));
      cancelAnimationFrame(tween);
    });

    view.addEventListener("pointermove", (event) => {
      const last = pointers.get(event.pointerId);
      if (!last) return;
      const now = local(event);
      if (!dragged) {
        if (pointers.size < 2 && Math.hypot(now.x - origin.x, now.y - origin.y) < 6) return;
        dragged = true;
        view.classList.add("is-dragging");
      }
      if (!view.hasPointerCapture(event.pointerId)) view.setPointerCapture(event.pointerId);
      grab();
      if (pointers.size === 2) {
        const other = [...pointers].find(([id]) => id !== event.pointerId)[1];
        const before = Math.hypot(last.x - other.x, last.y - other.y);
        const after = Math.hypot(now.x - other.x, now.y - other.y);
        // the midpoint between two fingers moves half as far as one finger
        move({ ...cam, x: cam.x + (now.x - last.x) / 2, y: cam.y + (now.y - last.y) / 2 });
        if (before > 0) zoomAt((now.x + other.x) / 2, (now.y + other.y) / 2, after / before);
      } else if (pointers.size === 1) {
        move({ ...cam, x: cam.x + now.x - last.x, y: cam.y + now.y - last.y });
      }
      pointers.set(event.pointerId, now);
    });

    const release = (event) => {
      pointers.delete(event.pointerId);
      if (!pointers.size) view.classList.remove("is-dragging");
    };
    // on window, so letting go outside the tree still ends the drag
    addEventListener("pointerup", release);
    addEventListener("pointercancel", release);
    // ignore the event from a node handing its touch over to the view
    view.addEventListener("lostpointercapture", (event) => {
      if (event.target === view) release(event);
    });

    view.addEventListener("click", (event) => {
      // keyboard clicks have detail 0 and are never the end of a drag
      if (dragged && event.detail) return;
      const node = event.target.closest(".uji-node");
      if (node) pick(people.get(Number(node.dataset.id)));
      else if (world.classList.contains("is-focused")) clear();
    });

    view.addEventListener(
      "wheel",
      (event) => {
        event.preventDefault();
        const { x, y } = local(event);
        const lines = event.deltaMode === 1 ? 30 : 1;
        const delta = clamp(event.deltaY * lines, -150, 150);
        zoomAt(x, y, Math.exp(-delta * (event.ctrlKey ? 0.01 : 0.0018)));
      },
      { passive: false }
    );

    /* ---------- keyboard ---------- */

    view.addEventListener("keydown", (event) => {
      const p = people.get(Number(event.target.closest(".uji-node")?.dataset.id));
      if (!p) return;
      const row = [...people.values()].filter((q) => q.depth === p.depth).sort((a, b) => a.x - b.x);
      const to = {
        ArrowUp: p.parent,
        ArrowDown: p.children[0],
        ArrowLeft: row[row.indexOf(p) - 1],
        ArrowRight: row[row.indexOf(p) + 1],
      }[event.key];
      if (!to) return;
      event.preventDefault();
      to.node.focus({ preventScroll: true });
    });

    // bring someone reached by keyboard into view
    view.addEventListener("focusin", (event) => {
      const p = people.get(Number(event.target.dataset?.id));
      if (!p || !event.target.matches(":focus-visible")) return;
      const k = Math.max(cam.k, 0.7);
      glide({ x: view.clientWidth / 2 - p.x * k, y: view.clientHeight / 2 - p.y * k, k }, 400);
    });

    app.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (!results.hidden) closeResults();
      else if (world.classList.contains("is-focused")) clear();
    });

    /* ---------- toolbar ---------- */

    root.children.forEach((p) => {
      const option = el("option", "", `${title(p)} (${lineDown(p).length})`);
      option.value = p.id;
      select.append(option);
    });
    select.onchange = () => showFamily(Number(select.value));

    $(".uji-zoom").addEventListener("click", (event) => {
      const kind = event.target.dataset.zoom;
      if (kind === "fit") frameOn([...people.values()]);
      else if (kind) zoomAt(view.clientWidth / 2, view.clientHeight / 2, kind === "in" ? 1.5 : 1 / 1.5, true);
    });

    // lets "supernova" find "SUPERNOVΛ" and "hyuga" find "H.Y.U.G.A"
    const plain = (text) =>
      text
        .replace(/[Λλ]/g, "a")
        .replace(/ø/gi, "o")
        .normalize("NFD")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

    members.forEach((m) => {
      const p = people.get(m.id);
      p.keys = [plain(p.label), plain(p.name), ...p.name.split(" ").map(plain)];
    });

    function search(text) {
      const query = plain(text);
      if (!query) return [];
      if (/^\d+$/.test(query) && people.has(Number(query)) && Number(query)) return [people.get(Number(query))];
      const all = members.map((m) => people.get(m.id));
      const first = all.filter((p) => p.keys.some((key) => key.startsWith(query)));
      const rest = all.filter((p) => !first.includes(p) && p.keys.some((key) => key.includes(query)));
      return [...first, ...rest].slice(0, 6);
    }

    function closeResults() {
      results.hidden = true;
      results.replaceChildren();
    }

    function choose(p) {
      input.value = "";
      closeResults();
      input.blur();
      pick(p);
    }

    input.addEventListener("input", () => {
      const found = search(input.value);
      results.replaceChildren(
        ...found.map((p) => {
          const button = el("button");
          button.type = "button";
          button.append(el("strong", "", title(p)), el("span", "", p.name));
          button.onclick = () => choose(p);
          return button;
        })
      );
      if (!found.length) results.append(el("p", "", "No brother found"));
      results.hidden = !plain(input.value);
    });

    $(".uji-search").addEventListener("keydown", (event) => {
      const items = [...results.querySelectorAll("button")];
      if (event.key === "Enter" && event.target === input && items[0]) {
        event.preventDefault();
        items[0].click();
      }
      const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
      if (step && items.length) {
        event.preventDefault();
        (items[items.indexOf(document.activeElement) + step] || input).focus();
      }
    });
    addEventListener("pointerdown", (event) => {
      if (!event.target.closest(".uji-search")) closeResults();
    });

    /* ---------- go ---------- */

    const fromHash = () => people.get(Number(location.hash.slice(1)) || -1);
    const linked = fromHash();
    if (linked) pick(linked, true);
    else frameOn([...people.values()], true);

    addEventListener("hashchange", () => {
      const p = fromHash();
      if (p) pick(p);
    });

    // keep the same people framed when the window changes size
    new ResizeObserver(() => {
      if (framed) frameOn(framed.group, true, framed.maxScale);
    }).observe(view);
  }
})();
