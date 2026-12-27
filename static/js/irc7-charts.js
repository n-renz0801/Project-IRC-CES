(function () {
  const box = document.getElementById("irc7-charts");
  if (!box) return;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  const style = el("style", "", `
    .ch{--ce:rgb(180,83,9);--cs:rgb(4,120,87);--cn:#636366;background:#f2f2f7;color:#1c1c1e;border-radius:24px;padding:14px;font-variant-numeric:tabular-nums}
    .ch.ch-off{--ce:#25489F;--cs:#25489F}
    .ch.ch-off .ch-track i{background:var(--cs)!important}
    .ch [hidden],.ch.ch-off .ch-lvl{display:none}
    .ch-head{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
    .ch-head h3{margin:0 auto 0 0;font-size:28px;font-weight:700;letter-spacing:-.5px;color:#1c1c1e}
    .ch button{font:inherit;font-size:13px;font-weight:600;border:0;border-radius:11px;min-height:40px;padding:0 16px;background:#fff;color:#1c1c1e;cursor:pointer}
    .ch button:focus-visible{outline:2px solid #25489F;outline-offset:2px}
    .ch-seg{display:flex;background:#e3e3e8;border-radius:13px;padding:3px}
    .ch .ch-seg button{background:transparent;color:#3a3a3c;min-height:34px}
    .ch .ch-seg button[aria-pressed="true"]{background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.12)}
    /* zoom scales the plot cards only; the title and buttons keep their size. */
    .ch-body{display:flex;flex-direction:column;gap:11px;margin-top:14px;zoom:.9}
    .ch-card{box-sizing:border-box;min-width:0;background:#fff;border-radius:22px;padding:20px 24px;box-shadow:0 1px 2px rgba(0,0,0,.04);overflow-wrap:anywhere}
    .ch-track{display:flex;gap:2px;overflow:hidden;background:#ececf0}
    .ch-track{transition:gap .5s ease .25s}
    .ch-off .ch-track{gap:0;transition:none}
    @media (prefers-reduced-motion:reduce){.ch-track{transition:none}}
    .ch-track i{display:block;height:100%;background:var(--ce)}
    .ch-track i.ch-s{background:var(--cs)}
    .ch-e-text{color:var(--ce)}
    .ch-s-text{color:var(--cs)}
    .ch-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(max(220px,calc((100% - 33px) / 4)),1fr));gap:11px}
    .ch-card.ch-solo{display:grid;grid-template-rows:subgrid;grid-row:span 4;row-gap:0;align-content:start;padding:14px 16px}
    .ch-solo h4{margin:0;font-size:21px;font-weight:800;letter-spacing:-.5px;line-height:1.2}
    .ch-solo .ch-sum{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 8px;align-self:end;margin:0;padding:6px 0 7px;text-align:left}
    .ch-card.ch-group{padding:16px 22px 7px}
    .ch-title{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:8px 16px;padding-bottom:12px}
    .ch-title h4{margin:0;font-size:24px;font-weight:800;letter-spacing:-.8px;line-height:1.15;color:#1c1c1e}
    .ch-legend{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:4px;font-size:13px;font-weight:600}
    .ch-dot{display:inline-block;width:9px;height:9px;border-radius:5px;margin-right:6px}
    .ch-sum{margin-left:auto;text-align:right}
    .ch-sum,.ch-share{font-size:28px;font-weight:700;letter-spacing:-.5px;line-height:1.1}
    .ch-sum small,.ch-share small{display:block;font-size:13px;font-weight:500;letter-spacing:0;color:#636366}
    .ch-row{display:grid;grid-template-columns:minmax(110px,170px) minmax(0,1fr) 100px;grid-template-areas:"name bar share";gap:4px 16px;align-items:center;padding:9px 0;border-top:1px solid #e5e5ea}
    .ch-label{grid-area:name;font-size:14px;font-weight:600;color:#48484a}
    .ch-graph{grid-area:bar;min-width:0}
    .ch-bar{height:34px;border-radius:10px;overflow:hidden;background:#efeff4}
    .ch-bar .ch-fill{height:100%;min-width:8px;border-radius:10px}
    .ch-split{display:flex;flex-wrap:wrap;gap:2px 14px;margin-top:5px;font-size:12px;font-weight:600}
    .ch-share{grid-area:share;text-align:right}
    @media (max-width:640px){
      .ch{padding:10px}
      .ch-card{padding:16px}
      .ch-card.ch-solo{padding:12px 14px}
      .ch-card.ch-group{padding:14px 14px 5px}
      .ch-row{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"name share" "bar bar"}
      .ch-sum,.ch-share{font-size:22px}
    }
    /* Save to PDF: always print the charts, even when hidden on screen, in
       the view picked with the Combined / By level toggle. */
    @media print{
      #irc7-charts{margin:0 0 12px!important}
      #irc7-charts:has(.ch-none){display:none}
      #irc7-charts:not(:has(.ch-none)) ~ .irc7-flow{break-before:page}
      .ch{padding:0;background:none;border-radius:0}
      .ch .ch-seg,.ch .ch-head button{display:none}
      .ch-head h3{font-size:16px}
      .ch .ch-body,.ch .ch-body[hidden]{display:flex;margin-top:8px;zoom:.57}
      .ch-cards{grid-template-columns:repeat(4,minmax(0,1fr))}
      .ch-card{box-shadow:none;border:1px solid #d8dce6;break-inside:avoid}
      .ch-row{break-inside:avoid}
      .ch-title{break-inside:avoid;break-after:avoid}
      .ch-track{transition:none}
    }
  `);

  const card = el("div", "ch");
  const head = el("div", "ch-head");
  const seg = el("div", "ch-seg");
  seg.setAttribute("role", "group");
  seg.setAttribute("aria-label", "Chart view");
  const combinedBtn = el("button", "", "Combined");
  const levelBtn = el("button", "", "By level");
  combinedBtn.type = levelBtn.type = "button";
  seg.append(combinedBtn, levelBtn);
  seg.hidden = true;
  const toggle = el("button", "", "Show charts");
  toggle.type = "button";
  toggle.setAttribute("aria-expanded", "false");
  head.append(el("h3", "", "Charts"), seg, toggle);
  const body = el("div", "ch-body");
  body.hidden = true;
  card.append(head, body);
  box.replaceChildren(style, card);

  let open = false, timer, latest = 0;
  const fmt = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });
  const isBox = (c) => c.type === "checkbox";

  // Elementary offering -> "E"; Secondary and "JHS with SHS" -> "S".
  const levelOf = (r) => {
    const o = String(r.curricularOffering ?? r.curricular_offering ?? "").trim().toLowerCase();
    if (!o) return null;
    return o === "elementary" ? "E" : "S";
  };

  // Totals for one column: overall, per level, and how many entries count.
  function stats(col, data) {
    const t = { all: 0, E: 0, S: 0, count: 0 };
    data.rows.forEach((r) => {
      const raw = String(data.values[`${r.id}:${col.id}`] ?? "").trim();
      const n = isBox(col) ? (raw === "1" || raw === "true" ? 1 : 0) : Number(raw);
      if (raw === "" || !Number.isFinite(n) || (isBox(col) && !n)) return;
      const level = levelOf(r);
      t.all += n;
      t.count += 1;
      if (level) t[level] += n;
    });
    return t;
  }

  // A bar with an elementary and a secondary segment, out of `whole`.
  function track(t, whole) {
    const bar = el("div", "ch-track");
    const rest = t.all - t.E - t.S; // schools with no curricular offering
    [["", t.E], ["ch-s", t.S], ["", rest]].forEach(([cls, n], index) => {
      if (n <= 0 || whole <= 0) return;
      const seg = el("i", cls);
      seg.style.width = (n / whole) * 100 + "%";
      if (index === 2) seg.style.background = "#8e8e93";
      bar.appendChild(seg);
    });
    return bar;
  }

  // "40%" style text; a small non-zero share never reads as 0%.
  function share(n, total) {
    if (!total || n <= 0) return "0%";
    const p = (n / total) * 100;
    if (p < 1) return "<1%";
    if (p > 99 && n < total) return ">99%";
    return Math.round(p) + "%";
  }

  // Elementary and secondary shares of t.all, as [text, color variable].
  function levelShares(t) {
    const rest = Math.round((t.all - t.E - t.S) * 100) / 100;
    const e = share(t.E, t.all);
    let s = share(t.S, t.all);
    // Keep the pair adding up to 100% when both would round up.
    if (!rest && /^\d+%$/.test(e) && /^\d+%$/.test(s)) s = 100 - parseInt(e, 10) + "%";
    const list = [
      [`Elementary ${e} (${fmt(t.E)})`, "--ce"],
      [`Secondary ${s} (${fmt(t.S)})`, "--cs"],
    ];
    if (rest > 0) list.push([`No level ${share(rest, t.all)} (${fmt(rest)})`, "--cn"]);
    return list;
  }

  function levelLine(cls, t, dots) {
    const line = el("div", `${cls} ch-lvl`);
    levelShares(t).forEach(([text, color]) => {
      const item = el("span");
      if (dots) {
        const dot = el("span", "ch-dot");
        dot.style.background = `var(${color})`;
        item.appendChild(dot);
      } else {
        item.style.color = `var(${color})`;
      }
      item.append(text);
      line.appendChild(item);
    });
    return line;
  }

  // The thick bar: its filled length is t.all out of `whole`.
  function plot(t, whole) {
    const bar = el("div", "ch-bar");
    if (t.all > 0 && whole > 0) {
      const fill = track(t, t.all);
      fill.classList.add("ch-fill");
      fill.style.width = Math.min(100, (t.all / whole) * 100) + "%";
      bar.appendChild(fill);
    }
    return bar;
  }

  // Card for a standalone column, up to four per row. A number column has no group
  // total, so its whole bar is its own total.
  function summary(col, data) {
    const t = stats(col, data);
    const total = data.rows.length;
    const ticks = isBox(col);

    const figure = el("div", "ch-sum", ticks ? share(t.all, total) : t.count ? fmt(t.all) : "\u2014");
    figure.appendChild(el("small", "", ticks
      ? `${t.all} of ${total}`
      : t.count ? `from ${t.count} ${t.count === 1 ? "entry" : "entries"}` : "no values yet"));


    const c = el("div", "ch-card ch-solo");
    c.append(el("h4", "", col.name), figure, plot(t, ticks ? total : t.all));
    if (t.all > 0) c.appendChild(levelLine("ch-split", t, false));
    return c;
  }

  // Grouped columns: each bar's length is that column's share of the group.
  function groupCard(name, cols, data) {
    const total = data.rows.length;
    const list = cols.map((col) => ({ col, t: stats(col, data) }));
    // The group total counts number columns only; ticks are not amounts.
    const sum = { all: 0, E: 0, S: 0 };
    const hasNumbers = cols.some((col) => !isBox(col));
    list.forEach(({ col, t }) => {
      if (isBox(col)) return;
      sum.all += t.all;
      sum.E += t.E;
      sum.S += t.S;
    });

    const c = el("div", "ch-card ch-group");
    const title = el("div", "ch-title");
    const heading = el("div");
    heading.appendChild(el("h4", "", name));
    if (sum.all > 0) heading.appendChild(levelLine("ch-legend", sum, true));
    title.appendChild(heading);
    if (hasNumbers) {
      const figure = el("div", "ch-sum", fmt(sum.all));
      figure.appendChild(el("small", "", "group total"));
      title.appendChild(figure);
    }
    c.appendChild(title);

    list.forEach(({ col, t }) => {
      const whole = isBox(col) ? total : sum.all;
      const graph = el("div", "ch-graph");
      graph.appendChild(plot(t, whole));
      if (t.all > 0) graph.appendChild(levelLine("ch-split", t, false));

      const figure = el("div", "ch-share", share(t.all, whole));
      figure.appendChild(el("small", "", isBox(col) ? `${t.all} of ${total}` : fmt(t.all)));

      const row = el("div", "ch-row");
      row.append(el("div", "ch-label", col.name), graph, figure);
      c.appendChild(row);
    });
    return c;
  }

  function draw(data) {
    body.replaceChildren();
    const cols = data.columns.filter((c) => isBox(c) || c.type === "number");
    if (!cols.length) {
      body.appendChild(el("div", "ch-card ch-none", "Add a checkbox or number column to see charts."));
      return;
    }

    const alone = cols.filter((c) => !c.groupName);
    if (alone.length) {
      const cards = el("div", "ch-cards");
      cards.append(...alone.map((c) => summary(c, data)));
      body.appendChild(cards);
    }

    const groups = new Map();
    cols.forEach((c) => {
      if (!c.groupName) return;
      if (!groups.has(c.groupName)) groups.set(c.groupName, []);
      groups.get(c.groupName).push(c);
    });
    groups.forEach((list, name) => body.appendChild(groupCard(name, list, data)));
  }

  // Drawn even while hidden on screen, so the charts are ready to print.
  async function render() {
    const ticket = ++latest;
    try {
      const res = await fetch(`/irc/irc7/data?year=${new Date().getFullYear()}`);
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      if (ticket === latest) draw(data);
    } catch (err) {
      console.error("IRC7 charts:", err);
      body.replaceChildren(el("div", "ch-card", "Could not load the charts. Hide and show them to try again."));
    }
  }

  function setView(byLevel) {
    card.classList.toggle("ch-off", !byLevel);
    levelBtn.setAttribute("aria-pressed", String(byLevel));
    combinedBtn.setAttribute("aria-pressed", String(!byLevel));
  }
  // Switch views with motion: each bar is coloured left to right (elementary,
  // then secondary), splits apart, and its legend opens. Bars start in turn.
  function animateView(byLevel) {
    if (card.classList.contains("ch-off") !== byLevel) return; // already there
    const segs = () => [...body.querySelectorAll(".ch-track i")];
    const lines = [...body.querySelectorAll(".ch-lvl")];
    [...segs(), ...lines].forEach((n) => n.getAnimations().forEach((a) => a.cancel()));
    const before = new Map(segs().map((n) => [n, getComputedStyle(n).backgroundColor]));
    setView(byLevel);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ease = "cubic-bezier(.32,.72,0,1)";
    const wait = (i) => Math.min(i * 55, 500);
    body.querySelectorAll(".ch-track").forEach((bar, i) => {
      bar.style.transitionDelay = wait(i) + 260 + "ms"; // divide on this bar's turn
      [...bar.children].forEach((n, part) => {
        const from = before.get(n);
        const to = getComputedStyle(n).backgroundColor;
        if (!byLevel) {
          n.animate([{ backgroundColor: from }, { backgroundColor: to }], { duration: 260, easing: "ease" });
          return;
        }
        const image = `linear-gradient(90deg,${to} 50%,${from} 50%)`;
        n.animate(
          [{ backgroundImage: image, backgroundSize: "200% 100%", backgroundPosition: "100% 0" },
           { backgroundImage: image, backgroundSize: "200% 100%", backgroundPosition: "0% 0" }],
          { duration: 420, delay: wait(i) + part * 260, easing: ease, fill: "backwards" });
      });
    });

    lines.forEach((line, i) => {
      line.style.display = "flex"; // stays visible while it closes
      line.style.overflow = "hidden";
      const shut = { height: "0px", marginTop: "0px", opacity: 0 };
      const full = { height: line.offsetHeight + "px", marginTop: getComputedStyle(line).marginTop, opacity: 1 };
      const anim = line.animate(byLevel ? [shut, full] : [full, shut], byLevel
        ? { duration: 450, delay: wait(i) + 200, easing: ease, fill: "backwards" }
        : { duration: 260, easing: ease, fill: "forwards" });
      anim.onfinish = () => {
        line.style.display = line.style.overflow = "";
        anim.cancel();
      };
    });
  }
  combinedBtn.onclick = () => animateView(false);
  levelBtn.onclick = () => animateView(true);
  setView(false);

  toggle.onclick = () => {
    open = !open;
    body.hidden = !open;
    seg.hidden = !open;
    toggle.textContent = open ? "Hide charts" : "Show charts";
    toggle.setAttribute("aria-expanded", String(open));
    render();
  };

  // Redraw after any successful IRC7 save, edit or delete.
  const original = window.fetch;
  const saving = new Set();
  window.fetch = async (...args) => {
    const method = (args[1] && args[1].method) || "GET";
    const isSave = String(args[0]).startsWith("/irc/irc7/") && method !== "GET";
    const request = original(...args);
    if (!isSave) return request;
    saving.add(request);
    try {
      return await request;
    } finally {
      saving.delete(request);
      clearTimeout(timer);
      timer = setTimeout(render, 300);
    }
  };

  // Used by Save to PDF (irc7.js): wait for saves in flight, then redraw.
  window.irc7Charts = {
    async refresh() {
      await Promise.allSettled([...saving]);
      clearTimeout(timer);
      await render();
    },
  };

  // Printing in the middle of a view switch: jump to its end state.
  window.addEventListener("beforeprint", () => {
    body.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    body.querySelectorAll(".ch-lvl").forEach((line) => {
      line.style.display = line.style.overflow = "";
    });
  });

  render();
})();
