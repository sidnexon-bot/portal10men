// rider-ukoly.js – sdílená logika úkolů z ryderu (viz komentář níže)
// Úkoly z ryderu akce (To-do „Před koncertem“ a „V den koncertu“) pro Přehled 10base a pro Marka.
// Ryder je v /akce/{id}/rider uložený jako JSON text. Položka: { id, co, kdo, poznamka, termin, done }. „Kdo to zařídí“ jsou jména členů oddělená „ / “
// (starší volný text se páruje podle křestního jména nebo přezdívky, jako avPeople v 10base). Odškrtnutí člena leží mimo ryder v /akce/{id}/rider_done/{id}
// ({ done, by, at }), protože ryder smí zapisovat jen správce, Owner a ART. Má přednost před `done` v ryderu.
// Tenhle soubor je v 10base (rider-ukoly.js) i v cloud funkcích (functions/riderUkoly.js) stejný; po úpravě se mění oba.
const NICK = { tonda: "antonin", tonik: "antonin", zdenda: "zdenek", bart: "bartolomej", barty: "bartolomej", vavra: "vavrinec", stepa: "stepan", kaja: "karel", krystof: "krystof", lukas: "lukas" };
const norm = (s) => String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
const FAZE = { todo_pred: "Před koncertem", todo_den: "V den koncertu" };
const CUT_DAYS = 14;   // úkoly dávno proběhlých akcí už nikoho nezajímají (stejně jako u marketingových úkolů)

function parseRider(akce) {
  const r = akce && akce.rider;
  if (!r) return {};
  if (typeof r === "object") return r;
  try { const o = JSON.parse(r); return o && typeof o === "object" ? o : {}; } catch { return {}; }
}

// Osoby z textu „Kdo to zařídí“
const peopleOf = (kdo) => String(kdo || "").split(/\s*(?:\/|,|;|\+|&|\ba\b|\bnebo\b)\s*/i).map((s) => s.trim()).filter(Boolean);

// Člen, kterého osoba označuje (jednoznačně podle celého jména, jinak podle křestního jména nebo přezdívky); jinak null
function memberOfPerson(person, members) {
  const n = norm(person), first = NICK[n] || n;
  const hits = members.filter((m) => { const full = norm(m.name); return full === n || full.split(/\s+/)[0] === first; });
  return hits.length === 1 ? hits[0] : null;
}

const doneOf = (akce, faze, id, item) => {
  const d = akce.rider_done && akce.rider_done[id];
  return d && typeof d === "object" && typeof d.done === "boolean" ? d.done : item.done === true;
};

// Všechny položky ryderu jedné akce i s odškrtnutím (id pro starší položky bez id: faze_pořadí)
function itemsOf(akce) {
  const rider = parseRider(akce), out = [];
  for (const faze of Object.keys(FAZE)) {
    (Array.isArray(rider[faze]) ? rider[faze] : []).forEach((item, i) => {
      if (!item || typeof item !== "object" || !String(item.co || "").trim()) return;
      const id = item.id || `${faze}_${i}`;
      out.push({ id, faze, fazeText: FAZE[faze], co: String(item.co).trim(), kdo: String(item.kdo || "").trim(), poznamka: String(item.poznamka || "").trim(),
        termin: faze === "todo_den" ? String(akce.date || "").slice(0, 10) || null : (item.termin || null), done: doneOf(akce, faze, id, item) });
    });
  }
  return out;
}

// Nevyřízené úkoly nadcházejících akcí; `clenove` jsou členové ({ name, email }), u úkolu je `pro` = členové, kterým je přidělený
function openTasks(akceAll, clenove, today) {
  const cut = new Date(Date.parse(today + "T00:00:00Z") - CUT_DAYS * 864e5).toISOString().slice(0, 10), out = [];
  for (const a of akceAll) {
    if (!a || !a.id || a.is_template === true || /zruš/i.test(a.status || "") || (a.date && String(a.date).slice(0, 10) < cut)) continue;
    for (const t of itemsOf(a)) {
      if (t.done) continue;
      const pro = peopleOf(t.kdo).map((p) => memberOfPerson(p, clenove)).filter(Boolean);
      out.push({ ...t, akceId: a.id, akceNazev: a.name || "", akceDatum: String(a.date || "").slice(0, 10) || null, pro: [...new Set(pro)], osoby: peopleOf(t.kdo) });
    }
  }
  return out.sort((x, y) => String(x.termin || "9999").localeCompare(String(y.termin || "9999")) || x.akceNazev.localeCompare(y.akceNazev, "cs"));
}

const isFor = (task, member) => task.pro.some((m) => String(m.email || "").toLowerCase() === String(member.email || "").toLowerCase());

// Přenese odškrtnutí členů (rider_done) do položek načteného ryderu (detail akce a formulář akce); mění a vrací předaný objekt
function mergeDone(rider, doneMap) {
  if (!rider || typeof rider !== "object" || !doneMap || typeof doneMap !== "object") return rider;
  for (const faze of Object.keys(FAZE)) {
    if (!Array.isArray(rider[faze])) continue;
    rider[faze].forEach((item, i) => {
      if (!item || typeof item !== "object") return;
      const d = doneMap[item.id || `${faze}_${i}`];
      if (d && typeof d === "object" && typeof d.done === "boolean") item.done = d.done;
    });
  }
  return rider;
}

export { FAZE, parseRider, peopleOf, memberOfPerson, itemsOf, openTasks, isFor, mergeDone }
