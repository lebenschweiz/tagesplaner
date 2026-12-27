// Finanzen aus dem Finanz Cockpit, nur lesen.
// Das Finanz Cockpit hat ein eigenes Firebase-Projekt; der Tagesplaner meldet sich dort zusätzlich mit Google an
// und liest users/{uid}/finanzcockpit (Dokument "settings" und "tx-<Jahr>-<n>"). Im Tagesplaner wird nichts davon gespeichert.
// Die Werte unten sind öffentlich (stehen in jeder Firebase-Web-App); geschützt sind die Daten durch die Regeln des Finanz Cockpits.
const CFG = {
  apiKey: "AIzaSyAaDp_N2I9l5h7ZDje_u8aZV4ZaQ4NE5Y8",
  authDomain: "finanz-cockpit-ba9a3.firebaseapp.com",
  projectId: "finanz-cockpit-ba9a3",
  storageBucket: "finanz-cockpit-ba9a3.firebasestorage.app",
  messagingSenderId: "178716078140",
  appId: "1:178716078140:web:e48ce0e2b943d8a43dd339"
};
const FB = "https://www.gstatic.com/firebasejs/10.14.1/";
const COL = "finanzcockpit";
// Wie im Finanz Cockpit: Transfers zwischen eigenen Konten zählen nicht als Einnahme oder Ausgabe.
// Eigene Stichwörter (z. B. Namen der Kontoinhaber) kommen aus den Einstellungen, nicht aus dem Code.
const TRANSFER_WORDS = ["wise", "revolut", "übertrag", "umbuchung", "eigenübertrag", "vergütung", "zahlungseingang"];
const guessType = n => /hypothek/i.test(n) ? "Hypothek" : "Konto";

const pad = n => String(n).padStart(2, "0");
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const nextDay = s => { const [y, m, d] = s.split("-").map(Number); return iso(new Date(y, m - 1, d + 1)); };

export function createFinance() {
  let fb = null, user = null, data = null, loading = null, error = "";

  async function boot() {
    if (fb) return fb;
    const [app, auth, fs] = await Promise.all([import(FB + "firebase-app.js"), import(FB + "firebase-auth.js"), import(FB + "firebase-firestore.js")]);
    const a = app.getApps().find(x => x.name === "finanz") || app.initializeApp(CFG, "finanz");
    fb = { auth, fs, au: auth.getAuth(a), db: fs.getFirestore(a) };
    await fb.au.authStateReady();
    user = fb.au.currentUser;
    return fb;
  }

  async function load() {
    const f = await boot();
    if (!user) { data = null; return null; }
    const snap = await f.fs.getDocs(f.fs.collection(f.db, "users", user.uid, COL));
    let settings = {}; const parts = [];
    snap.forEach(d => {
      const v = d.data();
      if (d.id === "settings") { try { settings = JSON.parse(v.json || "{}"); } catch {} }
      else if (d.id.startsWith("tx-")) parts.push([d.id, v.json]);
    });
    parts.sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }));
    const transactions = parts.flatMap(([, j]) => { try { return JSON.parse(j || "[]"); } catch { return []; } });
    data = {
      transactions: transactions.filter(t => t && t.date && typeof t.amount === "number"),
      ignoredIds: settings.ignoredIds || {},
      categoryParents: settings.categoryParents || {},
      accountBalances: Array.isArray(settings.accountBalances) ? settings.accountBalances : [],
      accountTypes: settings.accountTypes || {}
    };
    data.sources = [...new Set(data.transactions.map(t => t.source).filter(Boolean))];
    return data;
  }

  return {
    get user() { return user; },
    get error() { return error; },
    get ready() { return !!data; },
    /** Lädt einmal pro Sitzung. Gibt "ready", "signedout" oder "error" zurück. */
    async ensure() {
      if (data) return "ready";
      if (!loading) loading = load().catch(e => { console.error(e); error = e.code || e.message || "Fehler"; return null; }).finally(() => { loading = null; });
      await loading;
      return data ? "ready" : error ? "error" : "signedout";
    },
    async connect() {
      error = "";
      const f = await boot();
      const provider = new f.auth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const res = await f.auth.signInWithPopup(f.au, provider);
      user = res.user;
      data = null;
      return this.ensure();
    },
    async disconnect() { if (fb) await fb.auth.signOut(fb.au); user = null; data = null; },
    async reload() { data = null; return this.ensure(); },

    /** Kennzahlen für den Zeitraum von–bis (inklusive). extraWords: eigene Transfer-Stichwörter. */
    summary(from, to, today, extraWords = []) {
      if (!data) return null;
      const words = [...TRANSFER_WORDS, ...extraWords.map(w => w.toLowerCase()).filter(Boolean)];
      const nonRelevant = t => {
        const o = data.ignoredIds[t.id]; if (o === true) return true; if (o === false) return false;
        const x = (t.text || "").toLowerCase(), c = (t.category || "").toLowerCase();
        return c === "transfer" || words.some(w => x.includes(w));
      };
      let income = 0, expense = 0, saved = 0, n = 0;
      data.transactions.forEach(t => {
        if (t.date < from || t.date > to) return;
        if (t.category === "Sparen" || data.categoryParents[t.category] === "Sparen") saved += t.type === "expense" ? t.amount : -t.amount;
        if (nonRelevant(t)) return;
        n++;
        if (t.type === "income") income += t.amount; else if (t.type === "expense") expense += t.amount;
      });
      // Vermögen: alle Konten mit Kontostand ohne Hypotheken; letzter Kontostand davor plus die Buchungen seither
      const belongs = (t, acct) => !!t.source && (data.sources.includes(acct) ? t.source === acct : t.source.toLowerCase().includes(acct.toLowerCase()));
      const accounts = [...new Set(data.accountBalances.map(b => b.account))].filter(a => (data.accountTypes[a] || guessType(a)) !== "Hypothek");
      const balanceAt = (acct, day) => {
        const ref = data.accountBalances.filter(b => b.account === acct && b.date <= day).sort((a, b) => b.date.localeCompare(a.date))[0];
        if (!ref) return null;
        let v = ref.amount;
        data.transactions.forEach(t => { if (t.date >= ref.date && t.date < day && belongs(t, acct)) v += t.type === "income" ? t.amount : -t.amount; });
        return v;
      };
      const wealthAt = day => { const vs = accounts.map(a => balanceAt(a, day)).filter(v => v != null); return vs.length ? vs.reduce((s, v) => s + v, 0) : null; };
      const end = to < today ? to : today;
      return {
        n, income, expense, surplus: income - expense, rate: income > 0 ? (income - expense) / income : null, saved,
        wealthStart: wealthAt(from), wealthEnd: from <= today ? wealthAt(nextDay(end)) : null
      };
    }
  };
}
