{
const $ = id => document.getElementById(id);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
// Costruisce elementi: i testi passano sempre da textContent.
const el = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "class") e.className = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  e.append(...kids.flat(Infinity).filter(x => x != null && x !== false));
  return e;
};
const icon = id => { const t = document.createElement("template"); t.innerHTML = `<svg class="i" aria-hidden="true"><use href="#${id}"/></svg>`; return t.content.firstChild; };
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const press = (box, v) => $$("button", box).forEach(b => b.setAttribute("aria-pressed", b.dataset.v === v));

/* ---------- avvisi e finestre ---------- */
let toastT;
const toast = (msg, undo) => {
  const t = $("toast"), b = t.querySelector("button");
  t.querySelector("span").textContent = msg; b.hidden = !undo; t.hidden = false;
  b.onclick = () => { t.hidden = true; undo?.(); };
  clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, undo ? 9000 : 4500);
};
$$("dialog").forEach(d => d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) d.close(); }));

/* ---------- memoria: solo in questo browser, una voce per ogni cosa ---------- */
const S = {}, KEY = "amore-lilla/";
const LISTS = { notes: () => drawNotes(), profiles: () => { fillProfiles(); drawPerson(); drawPhases(); hello(); drawBrowse(); }, checks: () => { drawNeeds(); drawOverview(); drawSum(); }, saved: () => drawPhrases(), lessons: () => fillLessons(), vocab: () => drawVoc(), prefs: () => drawPref() };
let mode = "db";
try { localStorage.setItem(KEY + "test", "1"); localStorage.removeItem(KEY + "test"); } catch { mode = "mem"; }
const load = () => {
  for (const k in LISTS) S[k] = { map: new Map(), fresh: true };
  if (mode !== "db") return;
  for (let i = 0; i < localStorage.length; i++) {
    const [, list, id] = localStorage.key(i).split("/");
    if (!localStorage.key(i).startsWith(KEY) || !S[list] || !id) continue;
    try { const v = JSON.parse(localStorage.getItem(localStorage.key(i))); if (v && typeof v === "object") S[list].map.set(id, v); } catch {}
  }
};
load();
const put = async (list, id, data) => { if (mode === "db") localStorage.setItem(KEY + list + "/" + id, JSON.stringify(data)); S[list].map.set(id, data); LISTS[list](); };
const del = async (list, id) => { if (mode === "db") localStorage.removeItem(KEY + list + "/" + id); S[list].map.delete(id); LISTS[list](); };
addEventListener("storage", e => { if (!e.key || e.key.startsWith(KEY)) { load(); Object.values(LISTS).forEach(f => f()); } });
const failed = () => toast("Il salvataggio è saltato. Forse la memoria del browser è piena.");
const showState = () => {
  const t = mode === "db" ? "" : "Questo browser blocca la memoria: quello che scrivi resta solo finché tieni aperta la pagina.";
  $("noteState").textContent = t; $("noteState").hidden = !t;
  $("infoState").textContent = t || "Tutto quello che scrivi resta su questo dispositivo.";
  $$("[data-profsave],[data-lessave]").forEach(b => b.disabled = false);
};
// Copia di sicurezza
$("backup").onclick = () => {
  const out = {}; for (const k in LISTS) out[k] = Object.fromEntries(S[k].map);
  const a = el("a", { href: URL.createObjectURL(new Blob([JSON.stringify({ app: "amore-lilla", v: 1, data: out }, null, 1)], { type: "application/json" })), download: `amore-lilla-${dayKey()}.json` });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
};
$("restore").onchange = async e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try {
    const j = JSON.parse(await f.text()); if (j.app !== "amore-lilla" || !j.data) throw 0;
    let n = 0;
    for (const k in LISTS) for (const [id, v] of Object.entries(j.data[k] || {})) if (/^[\w.-]{1,80}$/.test(id) && v && typeof v === "object" && !Array.isArray(v)) { if (mode === "db") localStorage.setItem(KEY + k + "/" + id, JSON.stringify(v)); S[k].map.set(id, v); n++; }
    Object.values(LISTS).forEach(d => d()); toast(`Recuperate ${n} voci.`);
  } catch { toast("Questo file non sembra una copia di Amore Lilla."); }
};

/* ---------- navigazione ---------- */
const TABS = [["consiglio", "Consiglio", "M4 5h16v11H10l-5 4v-4H4z"], ["noi", "Noi", "M12 4l9 16H3zM7.500 12h9M5.500 16h13"], ["fasi", "Fasi", "M12 21v-9M12 12c0-5-3-7-7-7 0 5 3 7 7 7zM12 14c0-4 3-6 7-6 0 4-3 6-7 6z"], ["parole", "Parole", "M5 17c-3-6 0-11 5-12M14 17c-3-6 0-11 5-12M5 17h4v-5H4M14 17h4v-5h-5"], ["imparare", "Imparare", "M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v13"], ["note", "Note", "M5 20l1-5L17 4l3 3L9 18zM14 7l3 3"]];
let tab = "consiglio";
$("nav").innerHTML = TABS.map(([id, n, d]) => `<a href="#${id}" data-tab="${id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${n}</a>`).join("");
const go = (t, top = true) => {
  if (t !== "metodo" && !TABS.some(x => x[0] === t)) t = "consiglio";
  tab = t;
  $$("[data-view]").forEach(v => v.hidden = v.id !== "v-" + t);
  $$("#nav a").forEach(b => b.dataset.tab === t ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  try { history.replaceState(null, "", "#" + t); } catch {}
  if (top) scrollTo(0, 0);
  dispatchEvent(new Event("tab"));
};
$("nav").onclick = e => { const b = e.target.closest("a"); if (b) { e.preventDefault(); go(b.dataset.tab); } };
document.addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) go(b.dataset.go); });
addEventListener("hashchange", () => go(location.hash.slice(1)));

/* ---------- profili ---------- */
const prof = p => S.profiles.map.get(p) || {};
const ageOf = birth => {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(birth || ""); if (!m) return null;
  const n = new Date(); let y = n.getFullYear() - m[1];
  if (n.getMonth() + 1 < +m[2] || (n.getMonth() + 1 === +m[2] && n.getDate() < +m[3])) y--;
  return y < 0 || y > 40 ? null : y;
};
const phaseOf = a => a == null ? null : a < 2 ? 1 : a < 6 ? 2 : a < 9 ? 3 : 4;
const PEOPLE = { io: "Io", figlio: "Figlio", compagna: "Compagna" };
const nameOf = p => p === "io" ? "Io" : (prof(p).name || PEOPLE[p]);
const hello = () => { const n = prof("io").name; $("hello").textContent = n ? `Ciao ${n}. Che succede?` : "Che succede?"; $$("#about button").forEach(b => b.textContent = nameOf(b.dataset.v)); };
const FORMS = [["io", "Io"], ["figlio", "Mio figlio o mia figlia"], ["compagna", "La mia compagna"]];
const dirty = new Set();
$("profiles").append(...FORMS.map(([p, title]) => el("div", { class: "pf", id: `pf-${p}`, hidden: p !== "io" },
  el("h3", {}, p === "io" ? "Conoscermi" : `Conoscere: ${title.toLowerCase()}`), el("p", { class: "sm", id: `pr-${p}-sum` }),
  ...[
    el("label", { for: `pr-${p}-name` }, "Nome"), el("input", { id: `pr-${p}-name`, "data-p": p, "data-f": "name", autocomplete: "off", maxlength: 40 }),
    p === "figlio" && [el("label", { for: "pr-figlio-birth" }, "Data di nascita"), el("input", { id: "pr-figlio-birth", type: "date", "data-p": p, "data-f": "birth", max: dayKey() }),
      el("label", { for: "pr-figlio-sex" }, "Quando ne parlo dico"), el("select", { id: "pr-figlio-sex", "data-p": p, "data-f": "sex" }, el("option", { value: "" }, "Scegli"), el("option", { value: "lui" }, "lui"), el("option", { value: "lei" }, "lei"))],
    el("label", { for: `pr-${p}-tank` }, p === "io" ? "Cosa mi riempie il serbatoio?" : "Cosa riempie il serbatoio?"), el("textarea", { id: `pr-${p}-tank`, "data-p": p, "data-f": "tank", style: "min-height:84px", placeholder: { io: "Correre, un caffè in silenzio, ridere con lei", figlio: "La lotta sul tappeto, la stessa storia tre volte", compagna: "Mezz'ora da sola, un messaggio a metà giornata" }[p] }),
    el("label", { for: `pr-${p}-palme` }, p === "io" ? "Cosa mi manda in bestia?" : "Cosa manda in bestia?"), el("textarea", { id: `pr-${p}-palme`, "data-p": p, "data-f": "palme", style: "min-height:84px", placeholder: { io: "Essere interrotto, il rumore dopo cena", figlio: "I cambi improvvisi, le etichette dei vestiti", compagna: "Dover chiedere tutto due volte" }[p] }),
    el("button", { class: "btn main", "data-profsave": p, disabled: true, onclick: async e => {
      const b = e.currentTarget, data = {}; $$(`[data-p=${p}]`).forEach(f => data[f.dataset.f] = f.value.trim());
      b.disabled = true;
      try { await put("profiles", p, data); dirty.delete(p); toast("Salvato."); } catch (x) { failed(x); }
      showState();
    } }, "Salva"),
    el("small", {}, "Queste informazioni scelgono i consigli e finiscono nella domanda per Claude, se la copi.")].flat().filter(Boolean))));
$("profiles").addEventListener("input", e => dirty.add(e.target.dataset.p));
const fillProfiles = () => {
  for (const [p] of FORMS) {
    if (!dirty.has(p)) $$(`[data-p=${p}]`).forEach(f => { const v = prof(p)[f.dataset.f] || ""; if (f.value !== v) f.value = v; });
    const a = p === "figlio" ? ageOf(prof(p).birth) : null, ph = phaseOf(a);
    $(`pr-${p}-sum`).textContent = [prof(p).name, a != null && (a === 1 ? "1 anno" : `${a} anni`), ph && LEVELS[ph - 1].phase].filter(Boolean).join(", ") || "Ancora vuoto";
  }
};

/* ---------- piramide e bisogni ---------- */
let level = 2, person = "io";
const FILL = ["#4c5a35", "#5d6d40", "#c5ceae", "#e6eada"];
$("pyr").append(...[4, 3, 2, 1].map((n, i) => el("button", { "data-n": n, "aria-pressed": "false", style: `background:${FILL[n - 1]};color:${n > 2 ? "#151c20" : "#fff"};width:${[52, 68, 84, 100][i]}%;--i:${[15.5, 11.8, 9.5, 8][i]}%`, onclick: () => { level = n; drawLevel(); } }, el("b", {}, LEVELS[n - 1].name), el("span", {}, PYR[n - 1].v))));
const drawLevel = () => {
  const l = LEVELS[level - 1], p = PYR[level - 1];
  $$("#pyr button").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.n === level)));
  $("lvBox").replaceChildren(el("h1", { style: "font-size:32px", id: "lvTitle" }, l.name), el("p", {}, p.p),
    el("p", {}, el("b", {}, "La tua parte: "), `${p.v}. In primo piano: ${l.age}.`), el("p", {}, el("b", {}, "Da qui cresce: "), `«${p.g}»`),
    el("ul", {}, p.s.map(x => el("li", {}, x))), el("small", {}, "Si comincia dal basso, in alto si fiorisce. I quattro piani restano insieme tutta la vita, anche in te."));
};
const markOf = (p, n) => S.checks.map.get(`${dayKey()}.${p}.${n}`)?.s;
const mark = (p, n, s) => {
  const id = `${dayKey()}.${p}.${n}`;
  return (s ? put("checks", id, { d: dayKey(), p, n, s }) : del("checks", id)).catch(failed);
};
const MARKS = [["manca", "manca"], ["cosi", "così così"], ["sazio", "sazio"]];
const drawPerson = () => {
  $("person").replaceChildren(...Object.keys(PEOPLE).map(p => el("button", { "data-v": p, "aria-pressed": String(p === person), onclick: () => { person = p; drawPerson(); drawNeeds(); drawOverview(); } }, nameOf(p))));
  for (const p in PEOPLE) $(`pf-${p}`).hidden = p !== person;
  $("guess").textContent = person === "io" ? "" : "Questa è una tua ipotesi. Chiedi: «Può essere che ti serva …?» Anche un no ti porta avanti.";
  $("ovTitle").textContent = person === "io" ? "Cosa ti manca più spesso" : `Cosa manca più spesso: ${nameOf(person)}`;
};
const drawNeeds = () => {
  const box = $("needs");
  if (!box.children.length) box.append(...LEVELS.map(l => el("div", { class: "box" }, el("h3", {}, l.name), el("div", { class: "chips" }, l.needs.map(([id, n, info]) =>
    el("button", { "data-n": id, title: info, onclick: () => { const i = MARKS.findIndex(m => m[0] === markOf(person, id)); mark(person, id, MARKS[i + 1]?.[0]); } }, n))))));
  $$("[data-n]", box).forEach(b => {
    const i = MARKS.findIndex(m => m[0] === markOf(person, b.dataset.n));
    b.className = i < 0 ? "" : "n" + (i + 1); b.textContent = NEEDS[b.dataset.n].name + (i < 0 ? "" : " · " + MARKS[i][1]);
  });
};
const today = () => {
  const o = { io: [], figlio: [], compagna: [] }, k = dayKey();
  S.checks.map.forEach(c => { if (c.d === k && o[c.p] && NEEDS[c.n]) o[c.p].push(c); });
  return o;
};
const listMarks = arr => MARKS.map(([s, t]) => { const x = arr.filter(c => c.s === s).map(c => NEEDS[c.n].name.toLowerCase()); return x.length && `${t}: ${x.join(", ")}`; }).filter(Boolean).join("; ");
const drawSum = () => {
  const o = today(), t = Object.keys(o).filter(p => o[p].length).map(p => `${nameOf(p)}: ${listMarks(o[p])}.`);
  $("solSum").textContent = t.length ? "Oggi. " + t.join(" ") : "Segna qualcosa per ognuno. Poi cerchiamo una strada che tenga dentro tutti.";
};
$("clearBtn").onclick = async () => {
  const p = person, old = today()[p]; if (!old.length) return toast("Qui è già tutto vuoto.");
  for (const c of old) await mark(p, c.n);
  toast("Scelte svuotate.", async () => { for (const c of old) await mark(p, c.n, c.s); });
};
const drawOverview = () => {
  const c = {};
  S.checks.map.forEach(x => { if (x.p === person && NEEDS[x.n] && x.s !== "sazio" && x.d >= dayKey(new Date(Date.now() - 30 * 864e5))) { c[x.n] ??= { manca: 0, cosi: 0 }; c[x.n][x.s]++; } });
  const rows = Object.entries(c).sort((a, b) => b[1].manca * 2 + b[1].cosi - a[1].manca * 2 - a[1].cosi).slice(0, 6);
  const max = Math.max(1, ...rows.map(([, v]) => v.manca + v.cosi)), g = n => n === 1 ? "1 giorno" : `${n} giorni`;
  $("overview").replaceChildren(...rows.length ? rows.map(([n, v]) => {
    const a = el("b"), b = el("u"); a.style.width = v.manca / max * 100 + "%"; b.style.width = v.cosi / max * 100 + "%";
    return el("div", { class: "bar" }, el("span", {}, NEEDS[n].name), el("i", {}, a, b), el("small", {}, [v.manca && `manca: ${g(v.manca)}`, v.cosi && `così così: ${g(v.cosi)}`].filter(Boolean).join(", ")));
  }) : [el("p", {}, "Ancora niente da mostrare. Segna i bisogni per qualche giorno e qui vedi cosa torna spesso.")]);
};
$("feel").append(...FEELINGS.map(([f, needs, good]) => el("button", { "aria-pressed": "false", onclick: e => {
  $$("#feel button").forEach(b => b.setAttribute("aria-pressed", String(b === e.currentTarget)));
  $("feelOut").replaceChildren(el("div", { class: "stack" }, el("p", {}, good ? "Che bello. Forse è sazio uno di questi bisogni. Quale?" : "Forse ti manca uno di questi. Quale ti fa dire «ecco, sì»?"),
    el("div", { class: "chips" }, needs.map(n => el("button", { onclick: async () => { const s = good ? "sazio" : "manca"; await mark("io", n, s); toast(`${NEEDS[n].name}: segnato per te come «${s}».`); } }, NEEDS[n].name)))));
} }, f)));

/* ---------- fasi ---------- */
let phNow = null, phMine = null;
const drawPhases = () => {
  const mine = phaseOf(ageOf(prof("figlio").birth));
  if (phNow == null || mine !== phMine) phNow = mine || phNow || 2;
  phMine = mine;
  $("phTabs").replaceChildren(...LEVELS.map((l, i) => el("button", { "aria-pressed": String(l.n === phNow), onclick: () => { phNow = l.n; drawPhases(); } }, el("b", {}, PHX[i].t), el("span", {}, l.age))));
  const l = LEVELS[phNow - 1], x = PHX[phNow - 1], name = prof("figlio").name || "Tuo figlio";
  $("phases").replaceChildren(
    el("section", { class: "band" }, el("div", { class: "in" },
      mine === phNow ? el("span", { class: "tag" }, `${name} è qui`) : !mine && el("p", { class: "sm" }, "Metti la data di nascita in «Noi»: qui si apre da sola la fase giusta."),
      el("h2", {}, l.phase), el("p", {}, x.w),
      el("div", { class: "two w" }, el("div", { class: "box" }, el("h3", {}, "Come si vede"), el("ul", {}, l.typical.map(t => el("li", {}, t)))),
        el("div", { class: "box" }, el("h3", {}, `Cosa gli serve da te: ${PYR[phNow - 1].v.toLowerCase()}`), el("p", {}, x.f), el("p", { class: "sm" }, `In primo piano: ${l.name}, per esempio ${l.needs.slice(0, 4).map(n => n[1].toLowerCase()).join(", ")}.`))),
      el("div", {}, el("h3", { style: "margin-bottom:10px" }, "Cosa potrebbe volerti dire"), x.x.map(r => el("div", { class: "tr" }, el("b", {}, r[0]), el("span", {}, r[1])))))),
    el("section", { class: "band dark" }, el("div", { class: "in" }, el("p", { class: "big" }, x.m),
      el("div", { class: "row" }, el("button", { class: "sun", onclick: () => { about = "figlio"; press($("about"), about); libPhase = phNow; drawBrowse(); go("consiglio", false); $("browse").scrollIntoView(); } }, "I consigli per questa fase")),
      el("p", {}, "L'età è solo un'indicazione. Nelle crisi, nei passaggi e nei momenti di stanchezza si scivola spesso un piano più in basso. Allora aiuta quello che sta sotto."))));
};

/* ---------- parole ---------- */
let phF = "tutte";
const FILT = [["tutte", "Tutte"], ["figlio", "Con mio figlio"], ["compagna", "Con la mia compagna"], ["io", "Con me stesso"], ["salvate", "Salvate"]];
$("phFilter").append(...FILT.map(([v, t]) => el("button", { "data-v": v, "aria-pressed": String(v === "tutte"), onclick: () => { phF = v; press($("phFilter"), v); drawPhrases(); } }, t)));
const toggleSaved = (id, data) => (S.saved.map.has(id) ? del("saved", id) : put("saved", id, data)).catch(failed);
const starBtn = (id, data) => el("button", { class: "star", "aria-pressed": String(S.saved.map.has(id)), "aria-label": S.saved.map.has(id) ? "Togli dalle salvate" : "Salva la frase", onclick: () => toggleSaved(id, data) }, icon("star"), S.saved.map.has(id) ? "Salvata" : "Salva");
const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const drawPhrases = () => {
  const q = norm($("phSearch").value.trim());
  const all = PHRASES.map(([w, a, b, n], i) => ({ id: "f" + i, w, a, b, n }));
  S.saved.map.forEach((d, id) => { if (d.text) all.unshift({ id, w: "mie", b: d.text, n: "Dal consiglio", own: d }); });
  const list = all.filter(p => (phF === "salvate" ? S.saved.map.has(p.id) : phF === "tutte" ? !p.own : p.w === phF) && (!q || norm([p.a, p.b, p.n, WHO[p.w]].join(" ")).includes(q)));
  $("phList").replaceChildren(...list.length ? list.map(p => el("article", { class: "wd" },
    el("small", {}, [WHO[p.w], p.w === "mie" && p.n].filter(Boolean).join(" · ")), p.a && el("s", {}, p.a), el("q", {}, p.b), !p.own && el("small", {}, "Bisogno: " + p.n), p.own ? deAsk(p.b, p.id) : dePanel(...DE[+p.id.slice(1)]),
    el("div", { class: "row" }, starBtn(p.id, p.own || { ref: p.id, ts: Date.now() })))) :
    [el("p", { style: "padding:14px 0" }, phF === "salvate" && !q ? "Ancora vuoto. Tocca la stella accanto a una frase e la ritrovi qui." : "Nessuna frase trovata. Prova con un'altra parola.")]);
};
$("phSearch").oninput = drawPhrases;
const CHECK = [["Voglio capire?", "O voglio avere ragione?"], ["Può arrivare un no?", "Ci resto in piedi, anche con un no?"], ["Vedo tutti?", "Lui, lei, e pure me?"]];
const chk = [null, null, null];
$("check").append(...CHECK.map(([t, s], i) => el("div", {}, el("b", {}, t), s,
  el("div", { class: "row" }, ["Sì", "Mica tanto"].map((x, j) => el("button", { "data-v": String(j), "aria-pressed": "false", onclick: e => { chk[i] = j; press(e.currentTarget.parentNode, String(j)); drawCheck(); } }, x))))));
const drawCheck = () => {
  const o = $("checkOut"); if (chk.includes(null)) { o.hidden = true; return; }
  const tips = ["Tieni la prima frase per te e comincia con una domanda: «Come la vedi tu?»", "Allora è un ordine con il fiocco. Chiediti che bisogno hai: per saziarlo esistono altre strade.", "Fai un giro mentale del tavolo: chi manca? Spesso sei tu."];
  const bad = tips.filter((_, i) => chk[i]);
  o.textContent = bad.length ? "Onesto, bene così. " + bad.join(" ") : "Vai pure. Sei nel posto giusto per parlare.";
  o.hidden = false;
};

$("small").append(...SMALL.map(w => el("div", { class: "tr" }, el("span", {}, el("s", {}, w[0]), " → ", el("b", {}, w[1])), el("span", {}, w[2]))));

/* ---------- lezioni e quiz ---------- */
$("lessons").append(...LESSONS.map(([t, ps, q], i) => el("details", {},
  el("summary", {}, el("span", {}, t, el("small", { id: `les-${i}-s` }))),
  el("div", {}, ps.map(p => el("p", {}, p)), el("label", { for: `les-${i}` }, q), el("textarea", { id: `les-${i}`, style: "min-height:90px", oninput: e => e.target.dataset.dirty = 1 }),
    el("button", { class: "btn main", "data-lessave": i, disabled: true, onclick: async e => {
      const b = e.currentTarget, f = $(`les-${i}`); b.disabled = true;
      try { await put("lessons", "l" + i, { text: f.value.trim(), ts: Date.now() }); delete f.dataset.dirty; toast("Salvato. Lezione fatta."); } catch (x) { failed(x); }
      showState();
    } }, "Salva e segna come fatta")))));
const fillLessons = () => LESSONS.forEach((_, i) => {
  const d = S.lessons.map.get("l" + i), f = $(`les-${i}`);
  $(`les-${i}-s`).textContent = d ? "Fatta" : "2 minuti"; $(`les-${i}-s`).closest("details").classList.toggle("done", !!d);
  if (!f.dataset.dirty && f.value !== (d?.text || "")) f.value = d?.text || "";
});
let qz;
const startQuiz = k => { qz = { k, i: 0, ok: 0, items: [...QUIZ[k].items].sort(() => Math.random() - .5) }; press($("quizSeg"), k); drawQuiz(); };
const drawQuiz = chosen => {
  const Q = QUIZ[qz.k], it = qz.items[qz.i], box = $("quiz");
  if (!it) return box.replaceChildren(el("p", { class: "q serif" }, `Ne hai riconosciute ${qz.ok} su ${qz.items.length}.`), el("p", {}, "Quelle che ti hanno fregato sono le più utili: fregano tutti."), el("button", { class: "btn main", onclick: () => startQuiz(qz.k) }, "Ancora un giro"));
  const good = chosen === it[1];
  box.replaceChildren(el("p", { class: "hint" }, `${qz.i + 1} di ${qz.items.length}`), el("p", { class: "q serif" }, qz.k === "oss" ? `«${it[0]}»` : it[0]),
    ...(chosen ? [el("div", { class: "step" }, el("h3", {}, (good ? "Sì. " : "Ci sta, però è: ") + Q[it[1]] + "."), el("p", {}, it[2])), el("button", { class: "btn main", onclick: () => { qz.i++; drawQuiz(); } }, "Avanti")]
      : [el("div", { class: "row" }, ["a", "b"].map(x => el("button", { class: "btn grow", style: "background:#fff", onclick: () => { if (x === it[1]) qz.ok++; drawQuiz(x); } }, Q[x])))]));
};
$("pod").append(...POD.map(([n, u]) => el("li", {}, el("a", { href: `https://kw-herzenssache.de/podcast/${u}/`, target: "_blank", rel: "noopener noreferrer" }, n))));
$("quizSeg").onclick = e => { const b = e.target.closest("button"); if (b) startQuiz(b.dataset.v); };

/* ---------- note ---------- */
const kinds = { nota: "Nota", rito: "Rito della sera", consiglio: "Consiglio", bimbo: "Il bambino che ero" };
$("noteSeg").onclick = e => { const v = e.target.closest("button")?.dataset.v; if (!v) return; press($("noteSeg"), v); $("noteForm").hidden = v !== "nota"; $("ritoForm").hidden = v !== "rito"; };
const addNote = async (kind, text, btn) => {
  if (btn) btn.disabled = true;
  try { const ts = Date.now(); await put("notes", newId(), { kind, text, ts }); toast(mode === "db" ? "Salvato nelle note." : "Tenuto finché la pagina è aperta."); return true; }
  catch (x) { failed(x); return false; } finally { if (btn) btn.disabled = false; }
};
$("noteForm").onsubmit = async e => { e.preventDefault(); const f = $("noteText"), t = f.value.trim(); if (!t) return f.focus(); if (await addNote("nota", t, e.submitter)) f.value = ""; };
$("ritoForm").onsubmit = async e => {
  e.preventDefault(); const a = $("ritoF").value.trim(), b = $("ritoR").value.trim(); if (!a && !b) return $("ritoF").focus();
  if (await addNote("rito", [a && "Festeggio: " + a, b && "Rimpiango: " + b].filter(Boolean).join("\n\n"), e.submitter)) $("ritoF").value = $("ritoR").value = "";
};
const drawNotes = () => {
  const q = norm($("noteSearch").value.trim());
  const all = [...S.notes.map].sort((a, b) => b[1].ts - a[1].ts), list = all.filter(([, n]) => !q || norm(n.text + " " + kinds[n.kind]).includes(q));
  $("noteList").replaceChildren(...list.length ? list.map(([id, n]) => el("article", { class: "note" },
    el("time", {}, `${kinds[n.kind] || "Nota"} · ${new Date(n.ts).toLocaleString("it-IT", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}${n.upd ? " · modificata" : ""}`),
    el("p", {}, n.text),
    el("div", { class: "row" }, el("button", { class: "btn small", onclick: () => openEdit(id) }, "Modifica"), el("button", { class: "btn small", onclick: () => { const copy = { ...n }; del("notes", id).then(() => toast("Nota eliminata.", () => put("notes", id, copy).catch(failed)), failed); } }, "Elimina")))) :
    mode === "wait" ? [] : [el("p", {}, q ? "Niente con questa parola." : "Ancora nessuna nota. La prima può essere di una riga.")]);
};
$("noteSearch").oninput = drawNotes;
let editing;
const openEdit = id => { editing = id; $("editText").value = S.notes.map.get(id)?.text || ""; $("edit").showModal(); };
$("editSave").onclick = async () => {
  const id = editing, old = S.notes.map.get(id), t = $("editText").value.trim(); if (!t) return $("editText").focus();
  if (!old) { $("edit").close(); return addNote("nota", t); }
  try { await put("notes", id, { ...old, text: t, upd: Date.now() }); $("edit").close(); toast("Modificata.", () => put("notes", id, { ...old }).catch(failed)); } catch (x) { failed(x); }
};

/* ---------- numeri e aiuto subito ---------- */
const numRows = () => HELP.map(([c, rows]) => el("div", { style: "margin-top:12px" }, el("h3", {}, c), rows.map(([n, tel, t]) => el("div", { class: "num" }, el("a", { href: "tel:" + tel }, n), el("span", {}, t)))));
$("numList").append(...numRows());
const helpCard = () => el("div", { class: "help" }, el("h2", {}, "Prima la sicurezza"), el("p", {}, "Quello che scrivi suona serio. Se qualcuno è in pericolo, anche tu, mettetevi al sicuro e chiama. Le parole giuste le cerchiamo dopo."), ...numRows());
const SOS = [["Proteggi", "Mettiti in mezzo. Ferma mani e piedi, con dolcezza e fermezza. «Stop. Restiamo tutti interi.»"], ["Atterra in te", "Tutti e due i piedi per terra. Butta fuori l'aria, più lunga di quando entra. Una mano sul petto. Un bicchiere d'acqua."], ["Esserci", "Giù, alla sua altezza. «Sono qui.» Altre parole adesso servono poco."], ["Dopo", "Coccole, acqua, riposo. «Uff, è stato tanto, eh?» Tutto il resto ve lo dite più tardi."]];
$("sosList").append(...SOS.map(([a, b]) => el("li", {}, el("b", {}, a), b)));
$("openSos").onclick = () => { const s = $("sos"), o = s.hidden; s.hidden = !o; $("openSos").setAttribute("aria-expanded", String(o)); $("openSos").textContent = o ? "Chiudi" : "È un incendio: aiuto subito"; if (o) s.scrollIntoView({ block: "start" }); };
$("sosTell").onclick = () => { $("openSos").click(); scrollTo(0, 0); $("q").focus(); };
$("sosNum").onclick = $("footNum").onclick = () => $("nums").showModal();
$("footInfo").onclick = () => { go("note", false); $("info").scrollIntoView(); };

/* ---------- consiglio pronto e domanda per Claude ---------- */
const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return "c" + h.toString(36); };
const context = who => {
  const P = p => { const d = prof(p), a = p === "figlio" ? ageOf(d.birth) : null; return [d.name && `nome ${d.name}`, d.sex && `si parla di ${d.sex}`, a != null && `${a} anni (${LEVELS[phaseOf(a) - 1].phase}, livello ${LEVELS[phaseOf(a) - 1].name})`, d.tank && `riempie il serbatoio: ${d.tank}`, d.palme && `manda in bestia: ${d.palme}`].filter(Boolean).join("; ") || "nessuna informazione"; };
  const o = today(), M = p => o[p].length ? ` Bisogni segnati oggi da lui: ${listMarks(o[p])}.` : "";
  return `CONTESTO\nPapà (chi scrive): ${P("io")}.${M("io")}\nFiglio o figlia: ${P("figlio")}.${M("figlio")}\nCompagna: ${P("compagna")}.${M("compagna")}${who ? `\nLa domanda riguarda soprattutto: ${{ figlio: "il figlio o la figlia", compagna: "la compagna", io: "lui stesso" }[who]}.` : ""}`;
};
// Copia una domanda completa: lui la incolla nel suo account Claude.
const askCard = (title, build) => {
  const area = el("textarea", { readonly: true, "aria-label": "Testo per Claude", style: "min-height:130px;font-size:16px", hidden: true });
  const b = el("button", { class: "btn main", onclick: async () => {
    const t = build(); area.value = t;
    try { await navigator.clipboard.writeText(t); toast("Copiato. Ora apri Claude e incolla."); }
    catch { area.hidden = false; area.focus(); area.select(); toast("Seleziona il testo e copialo a mano."); }
  } }, "Copia la domanda");
  return el("div", { class: "why" }, el("h3", {}, title), el("p", {}, "L'app prepara la domanda con tutte le regole. La copi, la incolli in Claude e ti risponde lì. Basta un account gratuito."),
    el("div", { class: "row" }, b, el("a", { class: "btn", style: "background:#fff;color:inherit;text-decoration:none", href: "https://claude.ai/new", target: "_blank", rel: "noopener noreferrer" }, "Apri Claude")), area,
    el("p", { class: "hint" }, "Nel testo ci sono anche i profili e i bisogni di oggi. Se vuoi, togli i nomi prima di inviare."));
};
const parseSay = s => { const [it, de, voc] = s.split("|"); return { it, tr: { de, voc: voc.split(";").map(x => x.split("=")) } }; };
const sayRow = s => {
  const { it, tr } = parseSay(s), id = hash(it);
  const b = el("button", { class: "star", "aria-label": "Salva la frase", "aria-pressed": String(S.saved.map.has(id)), onclick: async () => { const on = S.saved.map.has(id); await toggleSaved(id, { text: it, tr, ts: Date.now() }); b.setAttribute("aria-pressed", String(S.saved.map.has(id))); toast(on ? "Tolta dalle salvate." : "La ritrovi in Parole, tra le salvate."); } }, icon("star"));
  return el("div", { class: "sayr" }, el("div", { class: "say" }, el("span", {}, `«${it}»`), b), deAsk(it, id, tr));
};
const sayParts = s => {
  const f = phaseOf(ageOf(prof("figlio").birth));
  if (s.d) return [["", s.d]];
  const p = s.p || [], g = s.g || [];
  if (!p.length || !g.length) return [["", p.length ? p : g]];
  return f ? [["", f < 3 ? p : g]] : [["Se è piccolo", p], ["Dai sei anni in su", g]];
};
const lvOf = s => NEEDS[s.b[0]].level;
const compass = s => {
  const l = LEVELS[lvOf(s) - 1], a = phaseOf(ageOf(prof("figlio").birth)), who = prof("figlio").name || "Tuo figlio";
  const ph = s.w !== "figlio" ? "" : a ? `${who} è qui: ${LEVELS[a - 1].phase.toLowerCase()} (${LEVELS[a - 1].age}).` : s.f.length < 4 ? `Capita spesso qui: ${[...s.f].map(n => LEVELS[n - 1].age).join(", ")}.` : "Capita a ogni età.";
  return [ph, `Forse chiama: ${s.b.map(b => NEEDS[b].name.toLowerCase()).join(" e ")}. Livello ${l.name}.`, `Tocca a te: ${COMPASS[s.w][lvOf(s) - 1]}`].filter(Boolean);
};
const part = ([h, t]) => el("div", {}, el("h3", {}, h), el("p", {}, t));
const adviceText = s => ["La bussola", ...compass(s), "Ti vedo", s.v, "Cosa può esserci dietro", s.o, "Perché succede", s.y, "E tu?", s.e, "Dove puoi guardarti dentro", s.m, "Come può andare bene per tutti", s.s, "Cosa puoi dire", ...sayParts(s).flatMap(([t, l]) => [t, ...l.map(x => parseSay(x).it)]), "Il tuo prossimo piccolo passo", s.x].filter(Boolean);
const HEADS = /^(La bussola|Perché succede|Dove puoi guardarti dentro|Ti vedo|Cosa può esserci dietro|E tu\?|Come può andare bene per tutti|Cosa puoi dire|Il tuo prossimo piccolo passo|Se è piccolo|Dai sei anni in su)$/;
const renderAdvice = (s, asked) => {
  const save = el("button", { class: "btn small", onclick: async () => { if (await addNote("consiglio", [asked || s.t, "", ...adviceText(s)].join("\n"))) { save.textContent = "Salvato"; save.disabled = true; } } }, "Salva nelle note");
  const says = sayParts(s), first = says[0][1][0];
  // Prima l'essenziale: quattro righe. Il resto si apre solo se ne ha voglia.
  const cut = (txt, max) => { const a = txt.split(/(?<=[.?!»])\s+(?=[A-ZÈÉ«])/); let o = a.shift(); while (a.length && (o.length < 60 || (o + a[0]).length < max)) o += " " + a.shift(); return o; };
  const ask = s.m.split(/(?<=[.?!])\s+/).find(x => x.endsWith("?")) || cut(s.m, 90);
  const ln = (h, ...k) => el("div", { class: "ln" }, el("h3", {}, h), ...k);
  const { it, tr } = parseSay(first), id = hash(it);
  const star = el("button", { class: "star", "aria-pressed": String(S.saved.map.has(id)), onclick: async () => { await toggleSaved(id, { text: it, tr, ts: Date.now() }); const on = S.saved.map.has(id); star.setAttribute("aria-pressed", String(on)); star.lastChild.textContent = on ? "Salvata" : "Salva"; } }, icon("star"), el("span", {}, S.saved.map.has(id) ? "Salvata" : "Salva"));
  return el("div", { class: "ans", id: "advice" },
    el("div", { class: "brief" }, el("h2", {}, s.t), ln("Perché", el("p", {}, cut(s.y, 130))), ln("Dentro di te", el("p", {}, ask)), ln("Di' così", el("q", {}, it), el("div", { class: "row" }, star), deAsk(it, id, tr)), ln("Fai ora", el("p", {}, s.x))),
    el("div", {},
      el("details", {}, el("summary", {}, "Capire meglio perché"), el("div", {}, part(["Ti vedo", s.v]), part(["Cosa può esserci dietro", s.o]), part(["Perché succede", s.y]), el("div", { class: "compass" }, el("h3", {}, "La bussola"), compass(s).map(x => el("p", {}, x))), s.w === "figlio" && el("div", {}, el("button", { onclick: () => go("fasi") }, "Di più sulle fasi")))),
      el("details", {}, el("summary", {}, "Guardare me"), el("div", {}, part(["E tu?", s.e]), part(["Dove puoi guardarti dentro", s.m]), el("div", {}, el("button", { onclick: () => { inLv = lvOf(s); drawInner(); go("noi", false); $("inner").scrollIntoView(); } }, "Il bambino che eri")))),
      el("details", {}, el("summary", {}, "Cosa fare e altre frasi"), el("div", {}, part(["Come può andare bene per tutti", s.s]), el("div", { class: "sayb" }, el("h3", {}, "Cosa puoi dire"), says.map(([h, l]) => [h && el("p", { class: "hint" }, h), ...l.map(sayRow)]))))),
    el("div", { class: "row" }, speakBtn(() => ["Perché.", cut(s.y, 130), "Dentro di te.", ask, "Di' così.", it, "Fai ora.", s.x].join("\n"), "it", "Ascolta in breve"), speakBtn(() => adviceText(s).map(l => HEADS.test(l) ? l.replace(/\?$/, "") + (l.endsWith("?") ? "?" : ".") : l).join("\n"), "it", "Ascolta tutto"), save));
};
const STOP = new Set("che con per una uno gli del dei della delle sono come quando dopo prima anche cosa questo questa stata stato fatto fare molto poco tutto tutti non vuole voglio vuoi andare vado via mai sempre niente nessuno faccio figlio figli figlia dice suo sua mio mia mie miei nel nella alla allo dal dalla sul sulla".split(" "));
SITUATIONS.forEach(s => { s.keys = s.k.split(" ").filter(Boolean).map(norm); s.words = norm(s.t); });
const words = t => norm(t).split(/[^a-z0-9]+/).filter(w => w.length > 2 && !STOP.has(w));
const score = (s, ws) => {
  let n = 0; const hit = new Set();
  for (const w of ws) for (const k of s.keys) if (!STOP.has(k) && k.length > 2 && !hit.has(k) && (w.startsWith(k) || (w.length > 4 && k.startsWith(w)))) { hit.add(k); n += k.length > 4 ? 3 : 1.5; }
  for (const w of new Set(ws)) if (w.length > 4 && s.words.includes(w.slice(0, -1))) n += 2;
  const a = s.w === "figlio" && phaseOf(ageOf(prof("figlio").birth));
  return n && n + (s.w === about ? 2 : 0) - (a && !s.f.includes(a) ? 2 : 0);
};
let about = "figlio";
const sitBtn = (s, asked) => el("button", { class: "sit", onclick: () => showSit(s, asked) }, s.t);
const others = (list, asked, title) => list.length ? el("div", {}, el("h3", { style: "margin-bottom:8px" }, title), el("div", { class: "sits" }, list.map(s => sitBtn(s, asked)))) : null;
const claudeFor = q => askCard("Il tuo caso è diverso?", () => `${SYSTEM}\n\n${context(about)}\n\n${FORMAT_ADVICE}\nSotto ogni frase da dire aggiungi la versione in tedesco parlato e 2-4 vocaboli (tedesco con articolo = italiano).\n\nMESSAGGIO DI LUI:\n${q || $("q").value.trim() || "(scrivi qui cosa è successo)"}`);
const showSit = (s, asked, more = []) => {
  hush(); $("chat").replaceChildren(...[asked && el("div", { class: "mine" }, asked), renderAdvice(s, asked), others(more.filter(x => x !== s), asked, "Oppure intendevi"), claudeFor(asked || s.t)].filter(Boolean));
  $("restart").hidden = $("chatBand").hidden = false; $("chatBand").scrollIntoView({ block: "start" });
};
let libPhase = null;
const drawBrowse = () => {
  const mine = phaseOf(ageOf(prof("figlio").birth)), a = about === "figlio" ? (libPhase ?? mine ?? 0) : 0;
  const list = SITUATIONS.filter(s => s.w === about && (!a || s.f.includes(a)));
  $("browse").replaceChildren(el("div", { class: "stack" }, el("p", {}, `${list.length} consigli, ordinati per il bisogno che chiama.`),
    about === "figlio" && el("div", { class: "scroll" }, [[0, "Ogni età"], ...LEVELS.map(l => [l.n, l.age])].map(([v, n]) => el("button", { "aria-pressed": String(v === a), onclick: () => { libPhase = v; drawBrowse(); } }, n))),
    el("div", {}, LEVELS.map((l, i) => { const x = list.filter(s => lvOf(s) === l.n); return x.length ? el("details", { open: false }, el("summary", {}, el("span", {}, l.name, el("small", {}, x.length === 1 ? "1 consiglio" : `${x.length} consigli`))), el("div", { class: "sits" }, x.map(s => sitBtn(s, "")))) : null; }))));
};
let inLv = 3;
const drawInner = () => {
  const d = INNER[inLv - 1]; press($("innerLv"), String(inLv));
  $("innerOut").replaceChildren(...d.q.map(q => el("p", {}, q)), el("h3", {}, "Cosa puoi dirgli oggi"), ...d.say.map(t => el("p", { class: "big" }, `«${t}»`)));
};
$("innerLv").append(...LEVELS.map(l => el("button", { "data-v": String(l.n), onclick: () => { inLv = l.n; drawInner(); } }, l.name)));
$("innerForm").onsubmit = async e => { e.preventDefault(); const f = $("innerText"), t = f.value.trim(); if (!t) return f.focus(); if (await addNote("bimbo", t, e.submitter)) f.value = ""; };
$("about").onclick = e => { const v = e.target.closest("button")?.dataset.v; if (v) { about = v; press($("about"), v); drawBrowse(); } };
$("lucky").onclick = () => { const l = SITUATIONS.filter(s => s.w === about); takeoff(() => showSit(l[Math.floor(Math.random() * l.length)], "")); };
$("askForm").onsubmit = e => {
  e.preventDefault(); const t = $("q").value.trim(); if (!t) return $("q").focus();
  if (DANGER.test(t)) return answer(t); // in un'emergenza niente giochi
  takeoff(() => answer(t));
};
const answer = t => { $("q").value = "";
  const ws = words(t).concat(/\b(dice|sempre|solo) (\w+ )?no\b/.test(norm(t)) ? ["opposizione"] : []), list = SITUATIONS.map(s => [score(s, ws), s]).filter(x => x[0] >= 3.5).sort((a, b) => b[0] - a[0]).slice(0, 4), found = list.map(x => x[1]);
  if (DANGER.test(t)) {
    hush(); $("chat").replaceChildren(...[el("div", { class: "mine" }, t), helpCard(), about === "figlio" && others(found.filter(s => s.w === "figlio"), t, "Una lite tra bimbi, e nessuno è in pericolo? Forse cercavi")].filter(Boolean));
    $("restart").hidden = $("chatBand").hidden = false; return $("chatBand").scrollIntoView({ block: "start" });
  }
  if (found.length) return showSit(found[0], t, found);
  hush(); $("chat").replaceChildren(el("div", { class: "mine" }, t), el("p", {}, "Per questa storia manca un consiglio pronto. Scegli una situazione simile qui sotto, oppure fatti rispondere da Claude."), claudeFor(t));
  $("restart").hidden = $("chatBand").hidden = false; $("chatBand").scrollIntoView({ block: "start" });
};
$("restart").onclick = () => { hush(); $("chat").replaceChildren(); $("restart").hidden = $("chatBand").hidden = true; $("q").value = ""; scrollTo(0, 0); };
$("solBtn").onclick = () => {
  const o = today(), extra = $("solText").value.trim(), ps = Object.keys(o).filter(p => o[p].length);
  if (!ps.length) return toast("Segna prima almeno un bisogno, qui sopra.");
  // Un'idea a testa, partendo da ciò che manca; poi si completa fino a tre.
  const need = p => o[p].filter(c => c.s !== "sazio").sort((a, b) => (a.s === "manca" ? 0 : 1) - (b.s === "manca" ? 0 : 1)).map(c => c.n);
  const q = ps.map(need), pickd = []; for (let i = 0; pickd.length < 3 && q.some(l => l[i]); i++) for (const l of q) if (l[i] && !pickd.includes(l[i]) && pickd.length < 3) pickd.push(l[i]);
  $("solOut").replaceChildren(
    el("div", {}, el("h3", {}, "Cosa cerca ognuno"), ps.map(p => el("p", {}, `${nameOf(p)}: ${listMarks(o[p])}.`)), el("p", { class: "hint" }, "Per gli altri sono ipotesi tue. Chiedi: «Ci ho preso?»")),
    pickd.length ? el("div", { class: "why" }, el("h3", {}, "Perché succede"), pickd.map(n => el("p", {}, `${NEEDS[n].name}: ${NEED_WHY[n]}.`)), (a => a ? el("p", {}, `E tuo figlio è nella fase «${LEVELS[a - 1].phase.toLowerCase()}»: qui pesa di più il livello ${LEVELS[a - 1].name}.`) : null)(phaseOf(ageOf(prof("figlio").birth)))) : "",
    el("div", { class: "why" }, el("h3", {}, "Dove puoi guardarti dentro"), el("p", {}, "Quale di questi bisogni ti irrita di più negli altri? Spesso è uno che a te viene concesso poco.")),
    pickd.length ? el("div", {}, el("h3", { style: "margin-bottom:8px" }, "Idee che tengono dentro tutti"), pickd.map(n => el("div", { class: "say", style: "display:block" }, el("strong", {}, NEEDS[n].name + ". "), IDEAS[n]))) : el("p", {}, "Oggi siete tutti sazi. Godetevela."),
    el("div", { class: "sayb" }, el("h3", {}, "Cosa puoi dire"), sayRow("Stasera vorrei che stessimo bene tutti. Di cosa hai voglia tu?|Ich wünsch mir, dass es uns heute Abend allen gut geht. Worauf hast du Lust?|heute Abend=stasera;die Lust=la voglia")),
    el("div", { class: "step" }, el("h3", {}, "Il tuo prossimo piccolo passo"), el("p", {}, "Scegli una sola idea e proponila come invito. Se arriva un no, chiedi cosa andrebbe meglio.")),
    askCard("Volete un'idea su misura?", () => `${SYSTEM}\n\n${context()}\n\nCOMPITO: trova una soluzione che tenga dentro i bisogni di tutti e tre, con lo stesso peso.${extra ? ` Il momento: ${extra}.` : ""} I bisogni di figlio e compagna sono ipotesi di lui: ricordagli di chiedere. Dai: cosa cerca ognuno, perché questi bisogni si scontrano, dove lui può guardarsi dentro, tre idee concrete, due frasi pronte, un piccolo passo. Al massimo 270 parole.`));
};
$("sciBtn").onclick = () => {
  const t = $("sci").value.trim(); if (!t) return $("sci").focus();
  const g = norm(t), ws = words(t), out = [];
  if (DANGER.test(t)) out.push(helpCard());
  const near = PHRASES.map((p, i) => [words(p[1]).filter(w => ws.some(x => x.slice(0, 5) === w.slice(0, 5))).length, i]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 2);
  const tips = [];
  if (/\b(sempre|mai|ogni volta|nessuno|tutto io)\b/.test(g)) tips.push("C'è un «sempre» o un «mai». Prendi un episodio solo: quando, dove, cosa hai visto.");
  if (/\b(devi|dovresti|dovete|bisogna|smettila|basta)\b/.test(g)) tips.push("È un ordine. Che cosa vorresti, di preciso, adesso? E un no ci può stare?");
  if (/\b(sei|siete)\b/.test(g)) tips.push("«Sei…» è un'etichetta. Racconta cosa è successo, come lo vedrebbe una telecamera.");
  if (/\b(ma|pero|comunque)\b/.test(g)) tips.push("Il «ma» cancella quello che c'è prima. Metti un punto.");
  const inside = "Perché ti brucia proprio questa frase? Forse racconta un bisogno che aspetta da tempo, più vecchio di oggi. Di solito lo sciacallo urla quando la richiesta è rimasta in gola.";
  tips.push("Sotto la rabbia, cosa c'è? Stanchezza, paura, solitudine? E di cosa hai bisogno?");
  out.push(el("div", {}, el("h3", {}, "Cosa ci sento"), tips.map(x => el("p", {}, x))),
    el("div", { class: "why" }, el("h3", {}, "Dove puoi guardarti dentro"), el("p", {}, inside)),
    el("div", {}, el("h3", { style: "margin-bottom:8px" }, "Comincia così"), ["Quando ho visto …", "Mi sento …, perché per me conta …", "Ti andrebbe di … ? Anche un no va bene."].map(x => el("div", { class: "say" }, `«${x}»`))));
  if (near.length) out.push(el("div", { class: "sayb" }, el("h3", {}, "Frasi vicine"), near.map(([, i]) => sayRow(`${PHRASES[i][2]}|${DE[i][0]}|${DE[i][1].map(v => v.join("=")).join(";")}`))));
  out.push(askCard("La vuoi tradotta parola per parola?", () => `${SYSTEM}\n\n${context()}\n\nCOMPITO: traduci la frase dello sciacallo in giraffa. Di' cosa può esserci sotto (con "forse") e perché esce così, dove lui può guardarsi dentro, poi due versioni pronte da dire, una breve e una più morbida, e un consiglio prima di dirla. Dai anche la traduzione in tedesco parlato delle due versioni. Al massimo 170 parole.\n\nFRASE DELLO SCIACALLO:\n${t}`));
  $("sciOut").replaceChildren(...out);
};

/* ---------- voce ---------- */
let talking = null; const synth = window.speechSynthesis;
synth?.getVoices();
const hush = () => { try { synth?.cancel(); } catch {} talking?.(); talking = null; };
const speakBtn = (get, lang = "it", name = "Ascolta") => {
  const b = el("button", { class: "btn small", hidden: !synth }, name);
  b.onclick = () => {
    if (talking) { const same = b.dataset.on; hush(); if (same) return; }
    b.dataset.on = 1; b.textContent = "Ferma la voce";
    const me = talking = () => { delete b.dataset.on; b.textContent = name; };
    const end = () => { me(); if (talking === me) talking = null; };
    const v = synth.getVoices().find(v => v.lang.toLowerCase().startsWith(lang)), lines = get().split("\n").filter(Boolean);
    lines.forEach((t, i) => { const u = new SpeechSynthesisUtterance(t); u.lang = lang === "de" ? "de-DE" : "it-IT"; if (v) u.voice = v; u.rate = lang === "de" ? .9 : 1; if (i === lines.length - 1) u.onend = end; u.onerror = x => { if (x.error !== "canceled" && x.error !== "interrupted" && talking === me) { end(); toast("La voce qui è spenta."); } }; synth.speak(u); });
  };
  return b;
};
const setupVoice = () => {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return;
  const mics = $$("[data-mic]"), label = (b, on) => b.querySelector("span").textContent = on ? "Ferma" : "Detta";
  let rec = null;
  const off = () => { mics.forEach(m => { m.hidden = true; }); $("michint").textContent = "Preferisci parlare? Tocca il microfono sulla tastiera del telefono e detta in italiano."; };
  mics.forEach(b => { b.hidden = false; b.onclick = () => {
    if (rec) return rec.stop();
    const f = $(b.dataset.mic), before = f.value.trim(), r = rec = new R();
    r.lang = "it-IT"; r.interimResults = true; r.continuous = false;
    r.onresult = e => { f.value = [before, [...e.results].map(x => x[0].transcript.trim()).join(" ")].filter(Boolean).join(" "); };
    r.onerror = e => { if (e.error === "no-speech" || e.error === "aborted") return; off(); toast("Qui la dettatura è spenta. Usa il microfono della tastiera."); };
    r.onend = () => { rec = null; label(b, false); };
    try { hush(); r.start(); label(b, true); } catch { rec = null; off(); }
  }; });
  $("michint").textContent = "La voce la trascrive il servizio del tuo browser.";
};

/* ---------- tedesco ---------- */
const drawPref = () => { drawSnd(); const off = !!S.prefs.map.get("de")?.off; $("deOn").checked = !off; document.body.classList.toggle("node", off); };
$("deOn").onchange = e => { const off = !e.target.checked; document.body.classList.toggle("node", off); put("prefs", "de", { off }).catch(x => { drawPref(); failed(x); }); };
const dePanel = (text, voc) => el("div", { class: "de" }, el("p", { class: "fr", lang: "de" }, text),
  el("ul", {}, voc.map(([d, i]) => el("li", {}, el("strong", { lang: "de" }, d), " = " + i))), el("div", {}, speakBtn(() => text, "de", "Ascolta in tedesco")));
// Traduzione pronta: si apre al tocco.
const deAsk = (say, id, tr = S.saved.map.get(id)?.tr) => {
  const box = el("div"); if (!tr) return box;
  box.append(el("button", { class: "btn small debtn", onclick: () => box.replaceChildren(dePanel(tr.de, tr.voc)) }, "In tedesco")); return box;
};
const GROUPS = [["tutte", "Tutte"], ["b", "Bisogni"], ["s", "Sentimenti"], ["i", "Inizi di frase"]];
let vG = "tutte", vDir = "de", vCur = null, vOpen = false;
const known = i => S.vocab.map.has("v" + i);
const setKnown = (i, on) => (on ? put("vocab", "v" + i, { ts: Date.now() }) : del("vocab", "v" + i)).catch(failed);
const inGroup = () => CARDS.map((c, i) => i).filter(i => vG === "tutte" || CARDS[i][0] === vG);
const nextCard = () => { const l = inGroup().filter(i => !known(i)), o = l.filter(i => i !== vCur), p = o.length ? o : l; vCur = p.length ? p[Math.floor(Math.random() * p.length)] : null; vOpen = false; drawCard(); };
const drawCard = () => {
  const box = $("card"), all = inGroup(), n = all.filter(known).length;
  if (vCur == null) return box.replaceChildren(el("p", { class: "q serif" }, "Qui le sai tutte."), el("p", {}, "Togli una spunta nell'elenco qui sotto e la parola torna nel giro."));
  const [, de, it, exDe, exIt] = CARDS[vCur], front = vDir === "de" ? de : it, back = vDir === "de" ? it : de;
  box.replaceChildren(el("p", { class: "hint" }, `Imparate: ${n} di ${all.length}`), el("p", { class: "q serif", lang: vDir }, front),
    ...(vOpen ? [el("div", { class: "step" }, el("h3", { lang: vDir === "de" ? "it" : "de" }, back), el("p", { lang: "de", style: "margin-top:6px" }, exDe), el("p", {}, exIt)),
      el("div", { class: "row" }, el("button", { class: "btn grow", style: "background:#fff", onclick: nextCard }, "Ancora un po'"), el("button", { class: "btn main grow", onclick: async e => { e.currentTarget.disabled = true; await setKnown(vCur, true); nextCard(); } }, "La so"))]
      : [el("button", { class: "btn main", onclick: () => { vOpen = true; drawCard(); } }, "Gira la carta")]));
  if (vDir === "de" || vOpen) { const s = speakBtn(() => vOpen ? `${de.replace(/ ?…/g, "")}\n${exDe}` : de.replace(/ ?…/g, ""), "de", "Ascolta in tedesco"); s.style.background = "#fff"; box.append(s); }
};
$("vocGroup").append(...GROUPS.map(([v, t]) => el("button", { "data-v": v, "aria-pressed": String(v === "tutte"), onclick: () => { vG = v; press($("vocGroup"), v); nextCard(); } }, t)));
$("vocDir").onclick = e => { const v = e.target.closest("button")?.dataset.v; if (v) { vDir = v; vOpen = false; press($("vocDir"), v); drawCard(); } };
$("vocList").append(...CARDS.map(([, de, it], i) => el("label", { class: "tick", for: "voc-" + i }, el("input", { type: "checkbox", id: "voc-" + i, onchange: e => setKnown(i, e.target.checked) }), el("span", {}, el("strong", { lang: "de" }, de), " = " + it))));
const drawVoc = () => {
  CARDS.forEach((_, i) => $("voc-" + i).checked = known(i));
  $("vocSum").textContent = `Imparate: ${S.vocab.map.size} di ${CARDS.length}`;
  if (vCur == null || (known(vCur) && !vOpen)) nextCard(); else if (!vOpen) drawCard();
};

/* ---------- aereo, carro armato, suoni ---------- */
let sndOn = true, ac = null;
const calm = matchMedia("(prefers-reduced-motion:reduce)");
const drawSnd = () => { sndOn = !S.prefs.map.get("snd")?.off; $("snd").setAttribute("aria-pressed", String(sndOn)); $("snd").textContent = sndOn ? "Suono acceso" : "Suono spento"; };
$("snd").onclick = () => put("prefs", "snd", { off: sndOn }).then(() => { drawPref(); if (sndOn) beep([660, 880], .09); }, failed);
const audio = () => { if (!sndOn) return null; try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); return ac; } catch { return null; } };
const env = (c, v, len) => { const g = c.createGain(), n = c.currentTime; g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(v, n + Math.min(.06, len / 3)); g.gain.exponentialRampToValueAtTime(.0001, n + len); g.connect(c.destination); return g; };
const tone = (c, type, a, b, len, v, at = 0) => { const o = c.createOscillator(), g = c.createGain(), n = c.currentTime + at; o.type = type; o.frequency.setValueAtTime(a, n); o.frequency.exponentialRampToValueAtTime(b, n + len); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0001, n + len); o.connect(g).connect(c.destination); o.start(n); o.stop(n + len); };
const beep = (f, len) => { const c = audio(); if (c) f.forEach((x, i) => tone(c, "triangle", x, x, len, .14, i * len)); };
const engine = () => {
  const c = audio(); if (!c) return; const len = 1.1, out = env(c, .16, len), f = c.createBiquadFilter(), n = c.currentTime; f.type = "lowpass"; f.frequency.setValueAtTime(500, n); f.frequency.linearRampToValueAtTime(1700, n + .5); f.frequency.linearRampToValueAtTime(300, n + len); f.connect(out);
  for (const d of [1, 1.51]) { const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.setValueAtTime(75 * d, n); o.frequency.linearRampToValueAtTime(150 * d, n + .5); o.frequency.linearRampToValueAtTime(95 * d, n + len); o.connect(f); o.start(n); o.stop(n + len); }
};
const thump = () => { const c = audio(); if (c) tone(c, "square", 170, 45, .16, .12); };
let flying = false;
const takeoff = then => {
  if (flying) return; hush(); engine();
  if (calm.matches || !document.body.animate) return then();
  flying = true; const d = el("div", { id: "fly", "aria-hidden": "true" }); d.innerHTML = '<svg viewBox="0 0 240 110" width="240" height="110"><use href="#plane"/></svg>'; document.body.append(d);
  const w = innerWidth, a = d.animate([{ transform: "translate(-260px,60px) rotate(-4deg)" }, { transform: `translate(${w / 2 - 120}px,-10px) rotate(-10deg)`, offset: .5 }, { transform: `translate(${w + 40}px,-150px) rotate(-16deg)` }], { duration: 1000, easing: "ease-in" });
  let ran = false; const run = () => { if (!ran) { ran = true; flying = false; then(); } };
  setTimeout(run, 600); a.onfinish = a.oncancel = () => { d.remove(); run(); }; setTimeout(() => { d.remove(); run(); }, 1400);
};
{
  let px = -100, py = 14, tx = 30, dir = 1, sock = null, hits = 0, loop = 0, last = 0, seen = true, raf = 0;
  const P = $("gPlane"), T = $("gTank"), K = $("gSock");
  const paint = () => {
    P.setAttribute("transform", `translate(${px} ${py})${loop ? ` rotate(${-360 * (1 - loop)} 46 21)` : ""}`); T.setAttribute("transform", `translate(${tx} 0)`);
    K.setAttribute("visibility", sock ? "visible" : "hidden"); if (sock) K.setAttribute("transform", `translate(${sock.x} ${sock.y}) rotate(${sock.r})`);
  };
  const hit = () => { hits++; loop = 1; sock = null; beep([523, 659, 784], .08); $("score").textContent = hits === 1 ? "Preso! Un calzino consegnato." : hits % 5 ? `Calzini consegnati: ${hits}.` : `${hits} calzini. La lavatrice ti ringrazia.`; };
  const tick = now => {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    const half = $("scene").clientWidth / ($("scene").clientHeight || 146) * 73; px += 62 * dt; if (px > 215 + half) { px = 90 - half; py = 6 + Math.random() * 26; }
    tx += dir * 9 * dt; if (tx > 190) dir = -1; if (tx < 40) dir = 1;
    if (loop) loop = Math.max(0, loop - dt * 1.4);
    if (sock) { sock.x += 38 * dt; sock.y -= 130 * dt; sock.r += 420 * dt; if (Math.abs(sock.x - px - 46) < 50 && Math.abs(sock.y - py - 21) < 21) hit(); else if (sock.y < -12) { sock = null; $("score").textContent = "Mancato! Anticipa un po'."; } }
    paint(); wake();
  };
  const wake = () => { if (!raf && seen && tab === "consiglio" && !document.hidden && !calm.matches) raf = requestAnimationFrame(tick); };
  const fire = () => { if (sock || loop) return; thump(); if (calm.matches) { hit(); loop = 0; return paint(); } sock = { x: tx + 86, y: 92, r: 0 }; wake(); };
  $("scene").onclick = fire; $("scene").onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fire(); } };
  new IntersectionObserver(e => { seen = e[0].isIntersecting; last = performance.now(); wake(); }).observe($("scene"));
  document.addEventListener("visibilitychange", () => { last = performance.now(); wake(); });
  addEventListener("tab", () => { last = performance.now(); wake(); });
  if (calm.matches) px = 130; paint();
}

/* ---------- avvio ---------- */
drawLevel(); drawPerson(); drawNeeds(); drawSum(); drawOverview(); fillProfiles(); drawPhases(); drawPhrases(); fillLessons(); drawNotes(); startQuiz("oss"); drawVoc(); drawPref(); hello(); drawBrowse(); drawInner(); showState(); setupVoice();
go(location.hash.slice(1) || "consiglio", false);
$("install").hidden = matchMedia("(display-mode:standalone)").matches || navigator.standalone === true;
navigator.storage?.persist?.().catch(() => {});
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
Object.assign(window, { $, el, go, beep, thump, takeoff });
}
