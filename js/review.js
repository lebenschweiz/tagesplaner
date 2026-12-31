// Reiter „Rückblick“: Woche, Monat oder Jahr im Vergleich zum Zeitraum davor.
// Tageswert-Verlauf, Lebensbereiche (Zeit, To-dos, Lebensrad), Gewohnheiten, Ziele, Erfolge
// und ein eigener Rückblick (gespeichert unter meta/review-<art>-<zeitraum>).
import { AREAS, summarizeDay } from "./areas.js";
import { dayScore, addDays, mondayOf, UP, DOWN } from "./score.js";

const pad = n => String(n).padStart(2, "0");
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const avg = xs => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
const num = (v, d = 0) => v == null ? "–" : v.toLocaleString("de-CH", { minimumFractionDigits: d, maximumFractionDigits: d });
const hours = min => num(min / 60, min && min < 600 ? 1 : 0);
const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const KINDS = { week: "Woche", month: "Monat", year: "Jahr" };
const QUESTIONS = [
  ["good", "Was lief gut? Worauf bin ich stolz?"],
  ["learned", "Was habe ich gelernt? Was hat nicht funktioniert?"],
  ["next", "Was mache ich im nächsten Zeitraum anders? Mein Fokus:"]
];

/** Zeitraum (von, bis, Titel, Schlüssel) der Art kind, in dem ref liegt. */
export function period(kind, ref) {
  const d = parse(ref);
  if (kind === "week") {
    const from = mondayOf(ref), to = addDays(from, 6), kw = isoWeek(from);
    // Der Donnerstag bestimmt das ISO-Wochenjahr, auch bei Beginn im Dezember.
    const year = addDays(from, 3).slice(0, 4);
    return { kind, from, to, key: `${year}-W${pad(kw)}`, title: `KW ${kw} / ${year} · ${fmtShort(from)} – ${fmtShort(to)}` };
  }
  if (kind === "month") {
    const from = iso(new Date(d.getFullYear(), d.getMonth(), 1)), to = iso(new Date(d.getFullYear(), d.getMonth() + 1, 0));
    return { kind, from, to, key: from.slice(0, 7), title: `${MONTHS[d.getMonth()]} ${d.getFullYear()}` };
  }
  return { kind, from: `${d.getFullYear()}-01-01`, to: `${d.getFullYear()}-12-31`, key: String(d.getFullYear()), title: `Jahr ${d.getFullYear()}` };
}
const previous = p => period(p.kind, addDays(p.from, -1));
const next = p => period(p.kind, addDays(p.to, 1));

// Nur den Vergleich kürzen, nie den Zeitraum für die Navigation.
export function comparisonPeriod(p, today) {
  const prev = previous(p);
  if (p.kind !== "month" || today < p.from || today >= p.to) return prev;
  const cutoff = prev.from.slice(0, 8) + today.slice(8);
  return { ...prev, to: cutoff < prev.to ? cutoff : prev.to };
}

function isoWeek(s) {
  const d = parse(s), wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() + 3 - wd);
  const jan4 = new Date(d.getFullYear(), 0, 4);
  return 1 + Math.round(((d - jan4) / 864e5 - 3 + ((jan4.getDay() + 6) % 7)) / 7);
}
function fmtShort(s) { return parse(s).toLocaleDateString("de-CH", { day: "numeric", month: "short" }); }
function daysOf(from, to) { const out = []; for (let s = from; s <= to; s = addDays(s, 1)) out.push(s); return out; }

/** Kennzahlen eines Zeitraums. days/weeks: gespeicherte Dokumente nach id. */
export function analyze(p, days, weeks, goals, areaMap, today) {
  const end = p.to < today ? p.to : today;
  const list = p.from <= end ? daysOf(p.from, end) : [];
  const scores = {}, areaMin = {}, areaTodo = {}, wins = [];
  AREAS.forEach(a => { areaMin[a.id] = 0; areaTodo[a.id] = [0, 0]; });
  list.forEach(ds => {
    const d = days[ds];
    const r = d ? dayScore({ ...d, date: ds }, weeks[mondayOf(ds)]) : null;
    scores[ds] = r ? r.score : null;
    if (!d) return;
    const sum = summarizeDay(d, areaMap);
    AREAS.forEach(a => { areaMin[a.id] += sum[a.id].done; areaTodo[a.id][0] += sum[a.id].todoDone; areaTodo[a.id][1] += sum[a.id].todo; });
    (Array.isArray(d.wins) ? d.wins : []).forEach(w => { if ((w || "").trim()) wins.push({ date: ds, text: w.trim() }); });
  });
  const vals = Object.values(scores).filter(v => v != null);
  // Lebensrad: Bewertungen der Wochen, deren Montag im Zeitraum liegt
  const rate = {}; AREAS.forEach(a => { rate[a.id] = []; });
  // Gewohnheiten: pro Name erledigte und mögliche Tage
  const habits = new Map();
  Object.entries(weeks).forEach(([mon, w]) => {
    if (!w) return;
    if (mon >= p.from && mon <= p.to) AREAS.forEach(a => { const v = w.areaRatings?.[a.id]; if (typeof v === "number") rate[a.id].push(v); });
    (w.habits || []).forEach(h => {
      const name = (h?.name || "").trim(); if (!name) return;
      const k = name.toLocaleLowerCase("de-CH"), e = habits.get(k) || { name, done: 0, of: 0 };
      for (let j = 0; j < 7; j++) { const ds = addDays(mon, j); if (ds < p.from || ds > end) continue; e.of++; if (h.days?.[j]) e.done++; }
      if (e.of) habits.set(k, e);
    });
  });
  const reached = goals.filter(g => g.done && g.doneAt && g.doneAt >= p.from && g.doneAt <= p.to);
  return {
    p, days: list.length, tracked: vals.length, avg: avg(vals), scores, wins: wins.reverse(),
    areas: AREAS.map(a => ({ ...a, min: areaMin[a.id], todo: areaTodo[a.id], rating: avg(rate[a.id]) })),
    habits: [...habits.values()].sort((a, b) => b.done / b.of - a.done / a.of),
    reached
  };
}

export function createReview({ root, getStore, getGoals, getAreaMap, today, openDay, toast, finance }) {
  let kind = "month", ref = today(), seq = 0, built = false, cur = null, saveT = null, finWords = null, finMsg = "";
  try { kind = localStorage.getItem("tagesplaner:reviewKind") || "month"; } catch {}
  if (!KINDS[kind]) kind = "month";

  function build() {
    root.innerHTML = `
      <div class="dayhead rv-head">
        <div><div class="label spaced">Rückblick</div><h1 data-rv="title">–</h1></div>
        <div class="rv-nav">
          <div class="moods" role="group" aria-label="Zeitraum">${Object.entries(KINDS).map(([k, n]) => `<button type="button" data-rk="${k}" aria-pressed="${k === kind}">${n}</button>`).join("")}</div>
          <button class="btn icon" data-rv="prev" aria-label="Vorheriger Zeitraum">‹</button>
          <button class="btn" data-rv="now">Aktuell</button>
          <button class="btn icon" data-rv="next" aria-label="Nächster Zeitraum">›</button>
        </div>
      </div>
      <div data-rv="body"><p class="sub">Lädt …</p></div>`;
    root.addEventListener("click", e => {
      const k = e.target.closest("[data-rk]"), b = e.target.closest("[data-rv]"), d = e.target.closest("[data-day]");
      if (k) { kind = k.dataset.rk; try { localStorage.setItem("tagesplaner:reviewKind", kind); } catch {} return load(); }
      if (d) return openDay(d.dataset.day);
      const fa = e.target.closest("[data-fin]");
      if (fa) return finAction(fa.dataset.fin);
      if (!b) return;
      const p = period(kind, ref);
      if (b.dataset.rv === "prev") { ref = previous(p).from; load(); }
      if (b.dataset.rv === "next") { ref = next(p).from; load(); }
      if (b.dataset.rv === "now") { ref = today(); load(); }
    });
    root.addEventListener("change", async e => {
      if (e.target.dataset.finWords == null) return;
      finWords = e.target.value.split(",").map(w => w.trim()).filter(Boolean);
      try { await getStore().set("meta", "finance", { transferWords: finWords, updatedAt: new Date().toISOString() }); } catch (err) { console.error(err); }
      paintFinance();
    });
    root.addEventListener("input", e => {
      const q = e.target.dataset.rq; if (!q || !cur) return;
      cur.notes[q] = e.target.value;
      clearTimeout(saveT); saveT = setTimeout(saveNotes, 800);
    });
    built = true;
  }
  async function saveNotes() {
    if (!cur) return;
    try { await getStore().set("meta", cur.noteId, { ...cur.notes, updatedAt: new Date().toISOString() }); }
    catch (e) { console.error(e); toast("Rückblick konnte nicht gespeichert werden"); }
  }

  async function load() {
    const my = ++seq, store = getStore();
    if (cur && saveT) { clearTimeout(saveT); saveT = null; await saveNotes(); }
    const t = today(), p = period(kind, ref), pp = comparisonPeriod(p, t);
    root.querySelectorAll("[data-rk]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.rk === kind)));
    root.querySelector("[data-rv=title]").textContent = p.title;
    root.querySelector("[data-rv=next]").disabled = next(p).from > today();
    root.querySelector("[data-rv=body]").innerHTML = `<p class="sub">Lädt …</p>`;
    const noteId = `review-${kind}-${p.key}`;
    const [days, weeks, notes] = await Promise.all([
      store.range("days", pp.from, p.to),
      store.range("weeks", mondayOf(pp.from), p.to),
      store.get("meta", noteId)
    ]);
    if (my !== seq) return;
    const goals = getGoals(), map = getAreaMap();
    const a = analyze(p, days || {}, weeks || {}, goals, map, t), b = analyze(pp, days || {}, weeks || {}, goals, map, t);
    cur = { noteId, notes: Object.fromEntries(QUESTIONS.map(([k]) => [k, (notes || {})[k] || ""])) };
    render(a, b, goals, t);
  }

  function delta(x, y, unit = "", pct = true) {
    if (x == null || y == null) return "";
    if (pct) {
      if (!y) return "";
      const r = x / y - 1, cls = r >= UP ? "up" : r <= DOWN ? "down" : "flat";
      if (Math.abs(r) < 0.0005) return `<span class="rv-d flat">±0 %</span>`;
      return `<span class="rv-d ${cls}">${r >= 0 ? "▲ +" : "▼ −"}${num(Math.abs(r * 100), Math.abs(r) < .1 ? 1 : 0)} %</span>`;
    }
    const d = x - y, cls = d > 0.05 ? "up" : d < -0.05 ? "down" : "flat";
    if (cls === "flat") return `<span class="rv-d flat">±0</span>`;
    return `<span class="rv-d ${cls}">${d >= 0 ? "▲ +" : "▼ −"}${num(Math.abs(d), 1)}${unit}</span>`;
  }

  function chart(a) {
    // Woche/Monat: ein Balken pro Tag; Jahr: ein Balken pro Woche (Schnitt)
    let pts;
    if (a.p.kind === "year") {
      const by = new Map();
      Object.entries(a.scores).forEach(([d, v]) => { if (v == null) return; const m = mondayOf(d); by.set(m, [...(by.get(m) || []), v]); });
      pts = daysOf(mondayOf(a.p.from), a.p.to).filter((_, i) => i % 7 === 0).map(m => ({ key: m, label: `KW ${isoWeek(m)}`, v: by.has(m) ? avg(by.get(m)) : null }));
    } else {
      pts = daysOf(a.p.from, a.p.to).map(d => ({ key: d, day: d, label: parse(d).toLocaleDateString("de-CH", { weekday: "short", day: "numeric", month: "short" }), v: a.scores[d] ?? null }));
    }
    const W = 600, H = 120, P = 6, n = pts.length, step = (W - 2 * P) / n, y = v => H - P - v / 100 * (H - 2 * P - 10);
    const bars = pts.map((p, i) => p.v == null ? "" :
      `<rect x="${(P + i * step + step * .15).toFixed(1)}" y="${y(p.v).toFixed(1)}" width="${(step * .7).toFixed(1)}" height="${(H - P - y(p.v)).toFixed(1)}" rx="2"${p.day ? ` data-day="${p.day}" class="go"` : ""}><title>${p.label}: ${Math.round(p.v)}</title></rect>`).join("");
    const line = a.avg != null ? `<line x1="${P}" x2="${W - P}" y1="${y(a.avg).toFixed(1)}" y2="${y(a.avg).toFixed(1)}" class="avg"/>` : "";
    return `<svg class="rv-chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Tageswerte im Zeitraum">${bars}${line}</svg>
      <div class="rv-axis"><span>${pts[0]?.label || ""}</span><span>${a.p.kind === "year" ? "Schnitt pro Woche" : "Ein Balken pro Tag · antippen öffnet den Tag"}</span><span>${pts.at(-1)?.label || ""}</span></div>`;
  }

  function render(a, b, goals, t) {
    const body = root.querySelector("[data-rv=body]");
    const prevName = { week: "Vorwoche", month: "Vormonat", year: "Vorjahr" }[a.p.kind];
    if (a.p.from > t) { body.innerHTML = `<p class="sub">Dieser Zeitraum liegt in der Zukunft.</p>`; return; }
    const winsN = a.wins.length;
    const tiles = `<div class="rv-tiles">
      <div class="rv-tile"><span class="k">Ø Tageswert</span><b>${num(a.avg)}</b><small>${prevName}: ${num(b.avg)} ${delta(a.avg, b.avg)}</small></div>
      <div class="rv-tile"><span class="k">Erfasste Tage</span><b>${a.tracked}<small> / ${a.days}</small></b><small>${prevName}: ${b.tracked} / ${b.days}</small></div>
      <div class="rv-tile"><span class="k">Erfolge notiert</span><b>${winsN}</b><small>${prevName}: ${b.wins.length}</small></div>
      <div class="rv-tile"><span class="k">Ziele erreicht</span><b>${a.reached.length}</b><small>davon A: ${a.reached.filter(g => g.prio === "A").length} · ${prevName}: ${b.reached.length}</small></div>
    </div>`;

    // Lebensbereiche
    const totMin = a.areas.reduce((s, x) => s + x.min, 0);
    const rows = a.areas.map((x, i) => {
      const y = b.areas[i];
      return `<tr><th scope="row"><i class="rv-dot" style="background:var(--a-${x.id})"></i>${esc(x.name)}</th>
        <td>${hours(x.min)} h <small class="sub">${totMin ? num(x.min / totMin * 100) + " %" : ""}</small> ${delta(x.min, y.min)}</td>
        <td>${x.todo[1] ? `${x.todo[0]} / ${x.todo[1]}` : "–"}</td>
        <td>${x.rating != null ? num(x.rating, 1) : "–"} ${delta(x.rating, y.rating, "", false)}</td></tr>`;
    }).join("");
    const rated = a.areas.filter(x => x.rating != null);
    const weakest = rated.length ? rated.reduce((m, x) => x.rating < m.rating ? x : m) : (totMin ? a.areas.reduce((m, x) => x.min < m.min ? x : m) : null);
    const areaHint = weakest ? `<p class="rv-hint">Fokus-Vorschlag für den nächsten Zeitraum: <b>${esc(weakest.name)}</b> ${rated.length ? `(niedrigste Bewertung im Lebensrad, ${num(weakest.rating, 1)})` : "(am wenigsten Zeit)"}. Ein kleiner Schritt dort bringt oft am meisten.</p>` : "";

    // Gewohnheiten
    const prevH = new Map(b.habits.map(h => [h.name.toLocaleLowerCase("de-CH"), h]));
    const habits = a.habits.length ? `<ul class="rv-habits">${a.habits.map(h => {
      const r = h.done / h.of, ph = prevH.get(h.name.toLocaleLowerCase("de-CH"));
      return `<li><span>${esc(h.name)}</span><span>${h.done} / ${h.of} · ${num(r * 100)} % ${ph ? delta(r, ph.done / ph.of) : ""}</span><span class="bar"><i style="width:${r * 100}%"></i></span></li>`;
    }).join("")}</ul>` : `<p class="sub">Keine Gewohnheiten in diesem Zeitraum. Du trägst sie in der Wochenansicht ein.</p>`;

    // Ziele
    const badge = g => ["A", "B", "C"].includes(g.prio) ? `<span class="gl-prio p-${g.prio}">${g.prio}</span>` : "";
    const openA = goals.filter(g => !g.done && g.prio === "A");
    const late = goals.filter(g => !g.done && g.due && g.due < t);
    const gl = (gs, empty) => gs.length ? `<ul class="rv-goals">${gs.map(g => `<li>${badge(g)}${esc(g.title || "Ohne Titel")}${g.due ? ` <small class="sub">bis ${parse(g.due).toLocaleDateString("de-CH")}</small>` : ""}</li>`).join("")}</ul>` : `<p class="sub">${empty}</p>`;

    // Erfolge
    const shown = a.wins.slice(0, 60);
    const wins = winsN ? `<ul class="rv-wins">${shown.map(w => `<li><button type="button" class="linkish" data-day="${w.date}">${parse(w.date).toLocaleDateString("de-CH", { day: "numeric", month: "short" })}</button> ${esc(w.text)}</li>`).join("")}</ul>${winsN > shown.length ? `<p class="sub">… und ${winsN - shown.length} weitere.</p>` : ""}`
      : `<p class="sub">In diesem Zeitraum sind noch keine Erfolge notiert. Das Erfolgsjournal findest du auf der Tagesseite unter „Festhalten“.</p>`;

    const comparison = a.p.kind === "month" && t < a.p.to
      ? `<p class="sub">Vergleich: ${fmtShort(a.p.from)} – ${fmtShort(t)} mit ${fmtShort(b.p.from)} – ${fmtShort(b.p.to)}.</p>` : "";
    body.innerHTML = comparison + tiles +
      `<section class="card rv-sec"><h2>Tageswert</h2>${a.tracked ? chart(a) : `<p class="sub">Noch keine erfassten Tage in diesem Zeitraum.</p>`}</section>` +
      `<section class="card rv-sec"><h2>Lebensbereiche</h2>
        <div class="rv-tablewrap"><table class="rv-areas"><thead><tr><th></th><th>Zeit gemacht</th><th>To-dos</th><th>Lebensrad Ø</th></tr></thead><tbody>${rows}</tbody></table></div>
        <p class="sub">Zeit aus der Spalte „Gemacht“ im Zeitplan, To-dos nach Bereich, Lebensrad aus der Wochenansicht (1–10). Pfeile: Vergleich mit ${prevName === "Vorjahr" ? "dem Vorjahr" : prevName === "Vormonat" ? "dem Vormonat" : "der Vorwoche"}.</p>${areaHint}</section>` +
      (finance ? `<section class="card rv-sec rv-fin" data-rv="fin"><h2>Finanzen</h2><p class="sub">Lädt …</p></section>` : "") +
      `<div class="rv-two">
        <section class="card rv-sec"><h2>Gewohnheiten</h2>${habits}</section>
        <section class="card rv-sec"><h2>Ziele</h2>
          <h3>Erreicht (${a.reached.length})</h3>${gl(a.reached, "In diesem Zeitraum noch kein Ziel abgehakt.")}
          <h3>Offene A-Ziele (${openA.length})</h3>${gl(openA, "Keine offenen A-Ziele. Im Reiter Ziele kannst du Prioritäten setzen.")}
          ${late.length ? `<h3>Überfällig (${late.length})</h3>${gl(late, "")}` : ""}
        </section>
      </div>` +
      `<section class="card rv-sec"><h2>Erfolge (${winsN})</h2>${wins}</section>` +
      `<section class="card rv-sec rv-notes"><h2>Mein Rückblick: ${esc(a.p.title)}</h2>
        ${QUESTIONS.map(([k, q]) => `<label><span class="small-label">${q}</span><textarea rows="3" data-rq="${k}">${esc(cur.notes[k])}</textarea></label>`).join("")}
        <p class="sub">Wird automatisch gespeichert.</p></section>`;
    paintFinance();
  }

  /* ---------- Finanzen aus dem Finanz Cockpit (nur lesen) ---------- */
  const chf = v => v == null ? "–" : "CHF " + Math.round(v).toLocaleString("de-CH");
  async function finAction(a) {
    finMsg = "";
    try {
      if (a === "connect") await finance.connect();
      if (a === "reload") await finance.reload();
      if (a === "disconnect") await finance.disconnect();
    } catch (e) {
      console.error(e);
      finMsg = e.code === "auth/popup-closed-by-user" || e.code === "auth/cancelled-popup-request" ? "Anmeldung abgebrochen."
        : e.code === "auth/popup-blocked" ? "Der Browser hat das Anmeldefenster blockiert. Bitte Pop-ups für diese Seite erlauben."
        : e.code === "auth/unauthorized-domain" ? "Diese Adresse ist im Firebase-Projekt des Finanz Cockpits nicht freigegeben (Authentication → Einstellungen → Autorisierte Domains)."
        : "Verbindung fehlgeschlagen.";
    }
    paintFinance();
  }
  async function paintFinance() {
    const host = root.querySelector("[data-rv=fin]");
    if (!host || !finance) return;
    const t = today(), p = period(kind, ref), pp = comparisonPeriod(p, t), my = seq;
    const st = await finance.ensure();
    if (my !== seq || !host.isConnected) return;
    const head = `<h2>Finanzen <small class="sub">aus dem Finanz Cockpit</small></h2>`;
    if (st !== "ready") {
      host.innerHTML = head + `<p class="sub">${st === "error" ? "Die Finanzdaten konnten nicht geladen werden." : "Einnahmen, Ausgaben, Sparquote und Vermögen aus deinem Finanz Cockpit. Melde dich dafür einmal mit dem Google-Konto des Finanz Cockpits an. Die Daten werden nur gelesen und nicht im Tagesplaner gespeichert."}</p>` +
        `<div><button type="button" class="btn primary" data-fin="${st === "error" ? "reload" : "connect"}">${st === "error" ? "Erneut versuchen" : "Finanz Cockpit verbinden"}</button></div>` +
        (finMsg ? `<p class="rv-hint">${esc(finMsg)}</p>` : "");
      return;
    }
    if (finWords == null) {
      try { finWords = ((await getStore().get("meta", "finance")) || {}).transferWords || []; } catch { finWords = []; }
      if (my !== seq || !host.isConnected) return;
    }
    const end = p.kind === "month" && t < p.to ? t : p.to;
    const a = finance.summary(p.from, end, t, finWords), b = finance.summary(pp.from, pp.to, t, finWords);
    const prevName = { week: "Vorwoche", month: "Vormonat", year: "Vorjahr" }[p.kind];
    const ratePts = a.rate != null && b.rate != null ? (a.rate - b.rate) * 100 : null;
    const wDelta = a.wealthStart != null && a.wealthEnd != null ? a.wealthEnd - a.wealthStart : null;
    host.innerHTML = head +
      (a.n ? `<div class="rv-tiles">
        <div class="rv-tile"><span class="k">Einnahmen</span><b>${chf(a.income)}</b><small>${prevName}: ${chf(b.income)} ${delta(a.income, b.income)}</small></div>
        <div class="rv-tile"><span class="k">Ausgaben</span><b>${chf(a.expense)}</b><small>${prevName}: ${chf(b.expense)} ${b.expense ? `<span class="rv-d ${a.expense <= b.expense ? "up" : "down"}">${a.expense <= b.expense ? "▼" : "▲"} ${num(Math.abs(a.expense / b.expense - 1) * 100)} %</span>` : ""}</small></div>
        <div class="rv-tile"><span class="k">Sparquote</span><b>${a.rate != null ? num(a.rate * 100) + " %" : "–"}</b><small>Überschuss ${chf(a.surplus)}${ratePts != null ? ` · <span class="rv-d ${ratePts > 0.5 ? "up" : ratePts < -0.5 ? "down" : "flat"}">${ratePts >= 0 ? "+" : "−"}${num(Math.abs(ratePts))} Pkt.</span>` : ""}</small></div>
        <div class="rv-tile"><span class="k">Gespart</span><b>${chf(a.saved)}</b><small>Kategorie «Sparen» · ${prevName}: ${chf(b.saved)}</small></div>
      </div>` : `<p class="sub">Für diesen Zeitraum gibt es im Finanz Cockpit noch keine Buchungen.</p>`) +
      (a.wealthEnd != null ? `<p class="rv-wealth">Vermögen ohne Hypotheken: <b>${chf(a.wealthEnd)}</b>${wDelta != null ? ` <span class="rv-d ${wDelta > 0 ? "up" : wDelta < 0 ? "down" : "flat"}">${wDelta >= 0 ? "▲ +" : "▼ −"}${chf(Math.abs(wDelta)).replace("CHF ", "CHF ")}</span> <small class="sub">seit ${parse(p.from).toLocaleDateString("de-CH")}</small>` : ""}</p>` : "") +
      `<details class="rv-finset"><summary class="sub">Einstellungen und Hinweise</summary>
        <label class="small-label">Eigene Überweisungen zusätzlich erkennen an (Stichwörter mit Komma, z. B. die Namen der Kontoinhaber)
          <input type="text" data-fin-words value="${esc(finWords.join(", "))}" placeholder="z. B. Vorname Nachname"></label>
        <p class="sub">Wie im Finanz Cockpit zählen Transfers zwischen eigenen Konten nicht als Einnahme oder Ausgabe. Die Stichwörter werden privat in deinem Konto gespeichert. Die Werte sind eine Kurzfassung; massgebend ist das Finanz Cockpit.</p>
        <div class="rv-nav"><button type="button" class="btn small" data-fin="reload">Neu laden</button><button type="button" class="btn small" data-fin="disconnect">Finanz Cockpit trennen</button><span class="sub">angemeldet als ${esc(finance.user?.email || "")}</span></div>
      </details>`;
  }

  return {
    async show() { if (!built) build(); await load(); },
    flush: async () => { if (saveT) { clearTimeout(saveT); saveT = null; await saveNotes(); } }
  };
}
