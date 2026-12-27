// 1 %-Tageswert und Kurs: Wird es von Woche zu Woche ein bisschen besser?
// Tageswert 0–100 aus vier Teilen (fehlt ein Teil, zählen die anderen entsprechend mehr):
//   Gewohnheiten 30 · Aufgaben inkl. Fokus 30 · Selbsteinschätzung 20 · Erfolgsjournal 20
// Kurs: Schnitt der letzten 7 Tage im Vergleich zu den 30 Tagen davor.

export const WINS = 5;
const PARTS = [
  { id: "habits", name: "Gewohnheiten", weight: 30 },
  { id: "tasks", name: "Aufgaben & Fokus", weight: 30 },
  { id: "rating", name: "Selbsteinschätzung", weight: 20 },
  { id: "wins", name: "Erfolge", weight: 20 }
];
export const UP = 0.01, DOWN = -0.05;   // ab +1 % besser, ab −5 % schwächer, dazwischen gehalten

const pad = n => String(n).padStart(2, "0");
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export const weekday = s => (parse(s).getDay() + 6) % 7;
export const mondayOf = s => addDays(s, -weekday(s));

/** Tageswert eines Tages. d = gespeicherter Tag, w = Woche dazu. null, wenn an dem Tag nichts erfasst wurde. */
export function dayScore(d, w) {
  if (!d || typeof d !== "object") return null;
  const wd = weekday(d.date);
  const habits = (w?.habits || []).filter(h => h && (h.name || "").trim());
  const habitsDone = habits.filter(h => (h.days || [])[wd]).length;
  const tasks = [...(d.cream || []), ...(d.cherries || []), ...(d.more || [])].filter(x => x && (x.t || "").trim());
  if ((d.focus?.text || "").trim()) tasks.push({ d: !!d.focus.done });
  const tasksDone = tasks.filter(x => x.d).length;
  const rating = typeof d.selfRating === "number" ? d.selfRating : null;
  // Tage von vor dem Erfolgsjournal (ohne Feld „wins“) werden dafür nicht bewertet
  const wins = Array.isArray(d.wins) ? d.wins.filter(x => (x || "").trim()).length : null;
  const tracked = tasks.length || rating != null || wins || habitsDone || Object.keys(d.slots || {}).length;
  if (!tracked) return null;
  const vals = {
    habits: habits.length ? habitsDone / habits.length : null,
    tasks: tasks.length ? tasksDone / tasks.length : null,
    rating: rating != null ? rating / 10 : null,
    wins: wins != null ? Math.min(wins, WINS) / WINS : null
  };
  const used = PARTS.filter(p => vals[p.id] != null);
  if (!used.length) return null;
  const total = used.reduce((a, p) => a + p.weight, 0);
  const score = Math.round(used.reduce((a, p) => a + vals[p.id] * p.weight, 0) / total * 100);
  return {
    score,
    parts: PARTS.map(p => ({ ...p, value: vals[p.id], share: vals[p.id] == null ? 0 : p.weight / total })),
    detail: { habits: [habitsDone, habits.length], tasks: [tasksDone, tasks.length], rating, wins }
  };
}

const avg = xs => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;

/** Kurs bis zum Tag `end`. scores: { "JJJJ-MM-TT": Zahl oder null }. */
export function trend(scores, end, today) {
  const val = s => scores[s] ?? null;
  const span = (from, n) => Array.from({ length: n }, (_, i) => val(addDays(from, i))).filter(v => v != null);
  const last7 = span(addDays(end, -6), 7), prev = span(addDays(end, -36), 30);
  const a7 = avg(last7), aPrev = avg(prev);
  let status = "start", rel = null;
  if (a7 != null && aPrev != null && prev.length >= 3 && aPrev > 0) {
    rel = a7 / aPrev - 1;
    status = rel >= UP ? "up" : rel <= DOWN ? "down" : "flat";
  }
  // Serie: Tage hintereinander mit Eintrag; ein heute noch leerer Tag unterbricht sie nicht
  let streak = 0, s = end;
  if (val(s) == null && end === today) s = addDays(s, -1);
  while (val(s) != null && streak < 3660) { streak++; s = addDays(s, -1); }
  // Nie zweimal auslassen: gestern und vorgestern leer?
  const missedTwice = end === today && val(addDays(end, -1)) == null && val(addDays(end, -2)) == null;
  const series = Array.from({ length: 37 }, (_, i) => { const d = addDays(end, i - 36); return { date: d, v: val(d) }; });
  return { a7, aPrev, n7: last7.length, nPrev: prev.length, rel, status, streak, missedTwice, target: aPrev != null ? aPrev * (1 + UP) : null, series };
}

export const STATUS = {
  up: { text: "Auf Kurs: besser als zuvor", cls: "up" },
  flat: { text: "Gehalten: dranbleiben", cls: "flat" },
  down: { text: "Schwächer: heute gegensteuern", cls: "down" },
  start: { text: "Kurs ab 3 erfassten Tagen im Vormonat", cls: "start" }
};

/** Kleine Verlaufsgrafik: 37 Tage, die letzten 7 hervorgehoben, gestrichelt der Schnitt davor. */
export function sparkline(t) {
  const W = 300, H = 64, P = 4, n = t.series.length, step = (W - 2 * P) / (n - 1);
  const y = v => H - P - v / 100 * (H - 2 * P);
  let bars = "";
  t.series.forEach((p, i) => {
    if (p.v == null) return;
    const x = P + i * step, recent = i >= n - 7;
    bars += `<rect x="${(x - step * .35).toFixed(1)}" y="${y(p.v).toFixed(1)}" width="${(step * .7).toFixed(1)}" height="${(H - P - y(p.v)).toFixed(1)}" rx="1.5" class="${recent ? "r" : "o"}"><title>${parse(p.date).toLocaleDateString("de-CH")}: ${p.v}</title></rect>`;
  });
  const avgLine = t.aPrev != null ? `<line x1="${P}" x2="${W - P}" y1="${y(t.aPrev).toFixed(1)}" y2="${y(t.aPrev).toFixed(1)}" class="avg"/>` : "";
  return `<svg class="op-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Tageswerte der letzten 37 Tage">${bars}${avgLine}</svg>`;
}
