// api.js - Firebase wrapper
import { database, auth, ref, get, set, update, remove, push, runTransaction, onValue, onAuthStateChanged } from "./firebase.js"
import { openTasks, isFor } from "./rider-ukoly.js"

const DB = database

export function watchChanges(callback){
  onValue(ref(DB, "/dochazka"),  () => callback("dochazka"))
  onValue(ref(DB, "/akce"),      () => callback("akce"))
  onValue(ref(DB, "/program"),   () => callback("program"))
  onValue(ref(DB, "/aktuality"), () => callback("aktuality"))
  onValue(ref(DB, "/todos"),     () => callback("todos"))
  onValue(ref(DB, "/members"),   () => callback("members"))
}
window.watchChanges = watchChanges

// ===============================
// HELPERS
// ===============================

async function dbGet(path){
  const snapshot = await get(ref(DB, path))
  return snapshot.exists() ? snapshot.val() : null
}

async function dbSet(path, data){
  await set(ref(DB, path), data)
  return {status: "ok"}
}

async function dbUpdate(path, data){
  await update(ref(DB, path), data)
  return {status: "ok"}
}

async function dbRemove(path){
  await remove(ref(DB, path))
  return {status: "ok"}
}

function objToArray(obj){
  if(!obj) return []
  return Object.values(obj)
}

function genId(prefix = "a"){
  return prefix + Date.now() + "_" + Math.random().toString(36).substr(2, 6)
}

function formatDateSimple(dateStr){
  const d = new Date(dateStr)
  return d.toLocaleDateString("cs-CZ", {day: "numeric", month: "long", year: "numeric"})
}

async function addToCalendarQueue(action, eventId, eventData){
  console.log("addToCalendarQueue:", action, eventId, JSON.stringify(eventData))
  const qRef = push(ref(DB, "/calendar_sync_queue"))
  await dbSet("/calendar_sync_queue/" + qRef.key, {
    id:         qRef.key,
    action:     action,
    event_id:   eventId,
    event_data: eventData || {},
    created_at: new Date().toISOString(),
    processed:  false
  })
}

// Obsazenost auta podle počtu míst uloženého v posádce (řidič se počítá do míst)
function posadkaObsazenost(p){
  const mist = Number(p?.auto_mist) || 0
  if(!mist) return null
  const rez = Math.max(0, Math.floor(Number(p.auto_rezervovano) || 0))   // místa obsazená jinými lidmi než členy (rodina, hosté)
  const obs = (p.ridic ? 1 : 0) + (Array.isArray(p.posadka) ? p.posadka.length : 0) + rez
  return {mist, obs, rez, volno: mist - obs}
}

function obsazenostText(o){
  const pro = o.rez ? ` (z toho ${o.rez} pro jiné než členy)` : ""
  if(o.volno < 0) return `${o.obs}/${o.mist}, přeplněno o ${-o.volno}${pro}`
  if(o.volno === 0) return `${o.obs}/${o.mist}, plno${pro}`
  const slovo = o.volno === 1 ? "volné místo" : (o.volno <= 4 ? "volná místa" : "volných míst")
  return `${o.obs}/${o.mist}, ${o.volno} ${slovo}${pro}`
}

function formatPosadkyForDiscord(doprava, dopravaPosadkyJson, membersRaw){
  if(doprava !== "Auta" || !dopravaPosadkyJson) return ""
  let posadky = []
  try{ posadky = JSON.parse(dopravaPosadkyJson) }catch(e){ return "" }
  if(!Array.isArray(posadky) || !posadky.length) return ""

  const members = objToArray(membersRaw)
  const getName = id => {
    const m = members.find(m => m.id === id)
    return m ? m.name : "—"
  }

  let text = "\n\n🚗 **Posádky:**\n"
  posadky.forEach(p => {
    text += `**${p.nazev || "Auto"}:** `
    text += `${p.ridic ? getName(p.ridic) + " (řidič)" : "—"}`
    if(Array.isArray(p.posadka) && p.posadka.length){
      text += ", " + p.posadka.map(id => getName(id)).join(", ")
    }
    const obs = posadkaObsazenost(p)
    if(obs) text += ` _(${p.auto_nazev ? p.auto_nazev + ": " : ""}${obsazenostText(obs)})_`
    text += "\n"
  })
  return text
}

// ===============================
// API FUNKCE
// ===============================

// Řazení členů v seznamech (výběr osob, kontakty, členové): "hlasy" (výchozí) nebo "abeceda" podle příjmení. Mění jen administrátor.
async function getMemberSort(){
  return (await dbGet("/config/razeni_clenu")) === "abeceda" ? "abeceda" : "hlasy"
}
async function saveMemberSort(params){
  if(params.mode !== "hlasy" && params.mode !== "abeceda") throw new Error("Neplatné řazení")
  return await dbSet("/config/razeni_clenu", params.mode)
}

// Profilové fotky členů: /memberPhotos/{e-mail s _ místo . a @} = adresa fotky z Google účtu. Každý člen zapisuje jen svou.
const photoKey = email => String(email || "").toLowerCase().replace(/\./g, "_").replace(/@/g, "_")
async function getMemberPhotos(){
  return await dbGet("/memberPhotos") || {}
}
async function saveMyPhoto(params){
  const url = String(params.url || "")
  if(params.email && !url) return await dbRemove("/memberPhotos/" + photoKey(params.email))
  if(!params.email || !/^https:\/\//.test(url)) return {status: "skip"}
  return await dbSet("/memberPhotos/" + photoKey(params.email), url)
}

async function getMembers(){
  const data = await dbGet("/members")
  return objToArray(data).map(m => ({
    ID:    m.id    || "",
    NAME:  m.name  || "",
    EMAIL: m.email || "",
    DISCORD_ID: m.discord_id || "",
    VOICE: m.voice || "",
    ROLE:  m.role  || "MEMBER",
    PHONE: m.phone || "",
    SINCE: m.since || ""
  }))
}

async function getEvents(){
  const data = await dbGet("/akce")
  return objToArray(data).map(e => ({
    ID:               e.id,
    NAME:             e.name,
    DATE:             e.date,
    DATE_END:         e.date_end || "",
    START:            e.start,
    END:              e.end,
    PLACE:            e.place,
    CALL_URL:         e.call_url || "",
    NOTE:             e.note,
    TYPE:             e.type || "Zkouška",
    STATUS:           e.status,
    DOC_URL:          e.doc_url || "",
    REQUIRES_PROGRAM: e.requires_program !== false,
    IS_TEMPLATE:      e.is_template === true,
    ATTENDANCE_FINAL: e.attendance_final === true,
    TEMPLATE_ID:      e.template_id     || "",
    RECURRENCE_TYPE:  e.recurrence_type || "",
    SRAZ:             e.sraz           || "",
    OBLECENI:         e.obleceni       || "",
    DOPRAVA:          e.doprava        || "",
    DOPRAVA_POSADKY:  e.doprava_posadky || "",
    HOSPODA:          e.hospoda        || "",
    HARMONOGRAM:      e.harmonogram    || "",
    SPACAKY:          e.spacaky        || "",
    STRAVA:           e.strava         || "",
    STRAVA_NOTA:      e.strava_nota    || "",
    OBLECENI_S:       e.obleceni_s     || "",
    OBLECENI_S_TYP:   e.obleceni_s_typ || "",
    IS_GRILOVACKA:    e.is_grilovacka  === true,
    HARMONOGRAM_ITEMS: e.harmonogram_items || "",
    IS_SPOLUPRACE:    e.is_spoluprace  === true,
    SPOLUPRACE_NAZEV: e.spoluprace_nazev || "",
    RIDER:            e.rider || "",
    RIDER_DONE:       e.rider_done || {},

  }))
}

// ===============================
// MARKETING – úkoly z plánu Marka: /akce/{id}/marketing/ukoly/{taskId}
// Zapisuje je server (převod plánu z Marka) i tato aplikace (odškrtnutí, úpravy). Samostatná větev, takže ji
// uložení formuláře akce (updateEvent) nepřepíše.
// ===============================
const MK_KANALY = ["facebook", "instagram", "plakat", "newsletter", "udalost", "mistni", "osobne"]

// Kanály úkolu: nově pole `kanaly`, starší úkoly (a úkoly z Marka) mají jen jeden `kanal`
function kanalyUkolu(t){
  const k = Array.isArray(t?.kanaly) ? t.kanaly.filter(x => MK_KANALY.includes(x)) : []
  return k.length ? k : (t?.kanal ? [t.kanal] : [])
}

function marketingList(m){
  return Object.values((m && m.ukoly) || {})
    .filter(t => t && t.id)
    .map(t => ({
      id: t.id, datum: t.datum || "", cas: t.cas || "", kanal: t.kanal || "", kanaly: kanalyUkolu(t), format: t.format || "",
      ucel: t.ucel || "", napad: t.napad || "", done: t.done === true, doneBy: t.done_by || "", doneAt: t.done_at || "",
      assignee: t.assignee && t.assignee.email ? {email: t.assignee.email, name: t.assignee.name || ""} : null,
      zPlanu: !!t.z_planu, draftId: t.draftId || "", draftStatus: t.draftStatus || "", doneVia: t.doneVia || "", edited: t.edited === true
    }))
    .sort((a, b) => (a.datum + a.cas).localeCompare(b.datum + b.cas) || a.id.localeCompare(b.id))
}

async function myMarketingAccess(){
  const uid = auth.currentUser?.uid
  if(!uid) return false
  try{ return (await dbGet("/marketingAccess/" + uid)) === true }catch(e){ return false }
}

async function setMarketingDone(params){
  const path = "/akce/" + params.id + "/marketing/ukoly/" + params.taskId
  if(!(await dbGet(path))) throw new Error("Úkol už neexistuje")
  await dbUpdate(path, {
    done:    params.done === true,
    done_by: params.done === true ? String(params.by || "") : "",
    done_at: params.done === true ? new Date().toISOString() : "",
    doneVia: params.done === true ? "rucne" : null
  })
  return {status: "updated"}
}

async function saveMarketingTask(params){
  const clip = (v, n) => String(v || "").replace(/\s+/g, " ").trim().slice(0, n)
  const datum = String(params.datum || "")
  if(!/^\d{4}-\d{2}-\d{2}$/.test(datum)) throw new Error("Zadej termín")
  const zadane = Array.isArray(params.kanaly) ? params.kanaly : [params.kanal]
  const kanaly = [...new Set(zadane.filter(k => MK_KANALY.includes(k)))]
  if(!kanaly.length) throw new Error("Vyber aspoň jeden kanál")
  const kanal = kanaly[0]   // první kanál zůstává i ve starém poli `kanal`, které čte Marek
  const ucel = clip(params.ucel, 200), napad = clip(params.napad, 600)
  if(!ucel && !napad) throw new Error("Vyplň účel nebo nápad")
  const cas = /^([01]\d|2[0-3]):[0-5]\d$/.test(params.cas || "") ? params.cas : ""
  const id = params.taskId || genId("m")
  const path = "/akce/" + params.id + "/marketing/ukoly/" + id
  const old = params.taskId ? await dbGet(path) : null
  if(params.taskId && !old) throw new Error("Úkol už neexistuje")
  if(!(await dbGet("/akce/" + params.id + "/name"))) throw new Error("Akce nenalezena")
  const fields = {id, datum, cas, kanal, kanaly, format: clip(params.format, 60), ucel, napad,
    done: old ? old.done === true : false, z_planu: old ? (old.z_planu || null) : null,
    edited: old && old.z_planu ? true : null}
  if(params.assignee !== undefined) fields.assignee = asgn(params.assignee)
  await dbUpdate(path, fields)   // upravený úkol z plánu se při dalším převodu z Marka nepřepíše
  return {status: "saved", id}
}

async function setMarketingAssignee(params){
  const path = "/akce/" + params.id + "/marketing/ukoly/" + params.taskId
  if(!(await dbGet(path))) throw new Error("Úkol už neexistuje")
  await dbUpdate(path, {assignee: asgn(params.assignee)})
  return {status: "updated"}
}

// Moje úkoly: nevyřízené úkoly přidělené členovi (podle e-mailu): společné úkoly a marketingové úkoly akcí
async function getMyTasks(email){
  const me = String(email || "").toLowerCase()
  if(!me) return []
  const [todos, akce] = await Promise.all([dbGet("/todos"), dbGet("/akce")])
  const out = []
  objToArray(todos).forEach(t => {
    if(t && !t.done && t.assignee?.email === me) out.push({kind: "todo", id: t.id, text: t.text || "", datum: t.deadline || ""})
  })
  const cut = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10)   // úkoly dávno proběhlých akcí už nikoho nezajímají
  objToArray(akce).forEach(a => {
    if(!a || !a.marketing?.ukoly || /zruš/i.test(a.status || "") || (a.date && String(a.date).slice(0, 10) < cut)) return   // zrušené akce se nepočítají
    Object.values(a.marketing.ukoly).forEach(t => {
      if(t && !t.done && t.assignee?.email === me)
        out.push({kind: "marketing", id: t.id, akceId: a.id, akceNazev: a.name || "", text: t.ucel || t.napad || "Úkol", datum: t.datum || "", cas: t.cas || "", kanal: t.kanal || "", kanaly: kanalyUkolu(t)})
    })
  })
  // příprava akce: To-do v ryderu (před koncertem / v den koncertu), kde je člen mezi „Kdo to zařídí“
  const clenove = objToArray(await dbGet("/members")).filter(m => m.name)
  const moje = clenove.find(m => String(m.email || "").toLowerCase() === me)
  if(moje) openTasks(objToArray(akce), clenove, new Date().toLocaleDateString("sv-SE")).filter(t => isFor(t, moje)).forEach(t => {
    out.push({kind: "rider", id: t.id, faze: t.faze, fazeText: t.fazeText, akceId: t.akceId, akceNazev: t.akceNazev, text: t.co, poznamka: t.poznamka, datum: t.termin || "", cas: ""})
  })
  return out.sort((a, b) => (a.datum || "9999").localeCompare(b.datum || "9999") || (a.cas || "").localeCompare(b.cas || ""))
}

// Všechny nevyřízené úkoly z ryderu nadcházejících akcí (karta Úkoly na Přehledu, záložka Všechny); `pro` jsou členové, kterým je úkol přidělený
async function getRiderTasks(){
  const clenove = objToArray(await dbGet("/members")).filter(m => m.name)
  return openTasks(objToArray(await dbGet("/akce")), clenove, new Date().toLocaleDateString("sv-SE")).map(t => ({
    kind: "rider", id: t.id, faze: t.faze, fazeText: t.fazeText, akceId: t.akceId, akceNazev: t.akceNazev, text: t.co, poznamka: t.poznamka, datum: t.termin || "",
    pro: t.pro.map(m => ({name: m.name, email: m.email})), osoby: t.osoby
  }))
}

// Odškrtnutí úkolu z ryderu členem: ryder zapisuje jen správce, Owner a ART, proto se stav ukládá vedle (/akce/{id}/rider_done/{úkol})
async function setRiderDone(params){
  if(!params.id || !params.taskId) throw new Error("Chybí akce nebo úkol")
  await dbSet("/akce/" + params.id + "/rider_done/" + params.taskId, {done: params.done === true, by: String(params.by || "").slice(0, 100), at: Date.now()})
  return {status: "updated"}
}

// Všechny nevyřízené marketingové úkoly nadcházejících akcí (karta Úkoly na Přehledu, záložka Všechny)
async function getMarketingTasks(){
  const cut = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10)   // jako u Mých úkolů: dávno proběhlé akce se nezobrazují
  const out = []
  objToArray(await dbGet("/akce")).forEach(a => {
    if(!a || !a.marketing?.ukoly || /zruš/i.test(a.status || "") || (a.date && String(a.date).slice(0, 10) < cut)) return
    Object.values(a.marketing.ukoly).forEach(t => {
      if(!t || !t.id || t.done) return
      out.push({kind: "marketing", id: t.id, akceId: a.id, akceNazev: a.name || "", text: t.ucel || t.napad || "Úkol", datum: t.datum || "", cas: t.cas || "",
        kanal: t.kanal || "", kanaly: kanalyUkolu(t), assignee: t.assignee && t.assignee.email ? {email: t.assignee.email, name: t.assignee.name || ""} : null})
    })
  })
  return out.sort((x, y) => (x.datum || "9999").localeCompare(y.datum || "9999") || (x.cas || "").localeCompare(y.cas || ""))
}

async function deleteMarketingTask(params){
  await dbRemove("/akce/" + params.id + "/marketing/ukoly/" + params.taskId)
  return {status: "deleted"}
}

// Počty skladeb programu podle akce (jedno čtení /program): {akceId: {main, encore}}. Slouží výběru zdroje při převzetí programu.
async function getProgramSummary(){
  const out = {}
  for(const p of objToArray(await dbGet("/program"))){
    if(!p.id_akce) continue
    const o = out[p.id_akce] || (out[p.id_akce] = {main: 0, encore: 0})
    if(Number(p.order) >= 900) o.encore++
    else o.main++
  }
  return out
}

async function getEventDetail(id){
  const akce = await dbGet("/akce/" + id)
  if(!akce) throw new Error("Akce nenalezena: " + id)
  const dochazka  = await dbGet("/dochazka")
  const program   = await dbGet("/program")
  const repertoar = await dbGet("/repertoar")
  const members   = await dbGet("/members")

  const voiceOrder = ["1. TENOR", "2. TENOR", "1. BAS", "2. BAS"]

  const attendance = objToArray(members)
    .filter(m => (m.role || "").toUpperCase() !== "GUEST")
    .map(m => {
      const d = objToArray(dochazka).find(d => d.id_akce === id && d.email === m.email) || {}
      return {
        ID:         d.id || "",
        ID_AKCE:    id,
        EMAIL:      m.email,
        NAME:       m.name || m.email,
        VOICE:      m.voice || "",
        STATUS:     d.status || "",
        REASON:     d.reason || "",
        UPDATED_AT: d.updated_at || "",
        ACTUAL:     d.actual || ""
      }
    })
    .sort((a, b) => {
      const ai = voiceOrder.indexOf(a.VOICE)
      const bi = voiceOrder.indexOf(b.VOICE)
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
    })

  const prog = objToArray(program)
    .filter(p => p.id_akce === id)
    .sort((a,b) => Number(a.order) - Number(b.order))
    .map(p => {
      const song = objToArray(repertoar).find(r => r.id === p.song_id) || {}
      return {
        ID:      p.id,
        ORDER:   p.order,
        SONG_ID: p.song_id,
        NAME:    song.name   || "",
        AUTHOR:  song.author || "",
        PDF:     song.pdf    || "",
        ENCORE:  Number(p.order) >= 900
      }
    })

  return {
    event: {
      ID:              akce.id,
      NAME:            akce.name,
      DATE:            akce.date,
      DATE_END:        akce.date_end || "",
      START:           akce.start,
      END:             akce.end,
      PLACE:           akce.place,
      CALL_URL:        akce.call_url      || "",
      NOTE:            akce.note,
      TYPE:            akce.type          || "Zkouška",
      STATUS:          akce.status,
      ATTENDANCE_FINAL:    akce.attendance_final === true,
      ATTENDANCE_FINAL_AT: akce.attendance_final_at || "",
      DOC_URL:         akce.doc_url       || "",
      REQUIRES_PROGRAM: akce.requires_program !== false,
      TEMPLATE_ID:     akce.template_id   || "",
      RECURRENCE_TYPE: akce.recurrence_type || "",
      SRAZ:            akce.sraz          || "",
      OBLECENI:        akce.obleceni      || "",
      DOPRAVA:         akce.doprava       || "",
      DOPRAVA_POSADKY:  akce.doprava_posadky || "",
      HOSPODA:         akce.hospoda       || "",
      HARMONOGRAM:     akce.harmonogram   || "",
      SPACAKY:         akce.spacaky       || "",
      STRAVA:          akce.strava        || "",
      STRAVA_NOTA:     akce.strava_nota   || "",
      OBLECENI_S:      akce.obleceni_s    || "",
      OBLECENI_S_TYP:  akce.obleceni_s_typ || "",
      IS_GRILOVACKA:   akce.is_grilovacka  === true,
      HARMONOGRAM_ITEMS: akce.harmonogram_items || "",
      IS_SPOLUPRACE:   akce.is_spoluprace  === true,
      SPOLUPRACE_NAZEV: akce.spoluprace_nazev || "",
      RIDER:            akce.rider || "",
      RIDER_DONE:       akce.rider_done || {},
      MARKETING:        marketingList(akce.marketing),
    },
    attendance,
    program: prog
  }
}

async function setAttendance(params){
  const dochazka = await dbGet("/dochazka")
  const entries  = objToArray(dochazka)
  const existing = entries.find(d => d.id_akce === params.event && d.email === params.member)

  const data = {
    id_akce:    params.event,
    email:      params.member,
    status:     params.status,
    reason:     params.reason || "",
    updated_by: params.member,
    updated_at: new Date().toISOString()
  }

  if(existing){
    data.id = existing.id
    await dbUpdate("/dochazka/" + existing.id, data)
  }else{
    const newRef = push(ref(DB, "/dochazka"))
    data.id = newRef.key
    await dbSet("/dochazka/" + data.id, data)
  }
  return {status: "saved"}
}

/* Odškrtnutí docházky (jen administrátor v aplikaci): skutečná účast se ukládá zvlášť (actual = yes / no),
   původní „Přijdu / Možná / Nepřijdu“ zůstává beze změny. Po potvrzení má akce attendance_final = true
   a statistiky (aktivita) se řídí skutečnou účastí. Chybějící záznamy člena se doplní. */
async function finalizeAttendance(params){
  const id      = params.event
  const present = new Set((params.present || []).map(e => String(e).toLowerCase()))
  const members = await dbGet("/members")
  const dochazka = objToArray(await dbGet("/dochazka"))
  const now = new Date().toISOString()

  const memberList = objToArray(members).filter(m => (m.role || "").toUpperCase() !== "GUEST")
  for(const m of memberList){
    const actual = present.has(String(m.email).toLowerCase()) ? "yes" : "no"
    const existing = dochazka.find(d => d.id_akce === id && d.email === m.email)
    const patch = { actual, actual_by: params.by || "", actual_at: now }
    if(existing){
      await dbUpdate("/dochazka/" + existing.id, patch)
    }else{
      const dRef = push(ref(DB, "/dochazka"))
      await dbSet("/dochazka/" + dRef.key, { id: dRef.key, id_akce: id, email: m.email, status: "", reason: "", updated_by: "", updated_at: "", ...patch })
    }
  }
  await dbUpdate("/akce/" + id, { attendance_final: true, attendance_final_by: params.by || "", attendance_final_at: now })
  return {status: "finalized", present: present.size}
}

async function reopenAttendance(params){
  await dbUpdate("/akce/" + params.event, { attendance_final: false })
  return {status: "reopened"}
}

async function getMyAttendance(email){
  const dochazka = await dbGet("/dochazka")
  const map = {}
  objToArray(dochazka)
    .filter(d => d.email === email)
    .forEach(d => {
      map[d.id_akce] = {status: d.status || "", reason: d.reason || ""}
    })
  return map
}

async function getHeatmap(){
  const akce     = await dbGet("/akce")
  const members  = await dbGet("/members")
  const dochazka = await dbGet("/dochazka")

  return {
    events: objToArray(akce)
      .filter(e => !e.is_template)
      .map(e => ({ID: e.id, NAME: e.name, DATE: e.date, DATE_END: e.date_end || "", STATUS: e.status || "", FINAL: e.attendance_final === true})),
    members: objToArray(members)
      .filter(m => (m.role || "").toUpperCase() !== "GUEST")
      .map(m => ({EMAIL: m.email, NAME: m.name, VOICE: m.voice, SINCE: m.since || ""})),
    rows:    objToArray(dochazka).map(d => ({
      ID_AKCE: d.id_akce,
      EMAIL:   d.email,
      STATUS:  d.status || "",
      REASON:  d.reason || "",
      ACTUAL:  d.actual || ""
    }))
  }
}

async function addEvent(params){
  console.log("addEvent called:", params.name)
  const members = await dbGet("/members")
  const id = genId("a")

  await dbSet("/akce/" + id, {
    id,
    name:             params.name,
    date:             params.date,
    date_end:         params.date_end || "",
    start:            params.start   || "",
    end:              params.end     || "",
    place:            params.place   || "",
    call_url:         params.call_url || "",
    note:             params.note    || "",
    type:             params.type    || "Zkouška",
    status:           params.status  || "Plánovaná",
    requires_program: params.requires_program !== false,
    sraz:             params.sraz           || "",
    obleceni:         params.obleceni       || "",
    doprava:          params.doprava        || "",
    doprava_posadky:  params.doprava_posadky || "",
    hospoda:          params.hospoda        || "",
    harmonogram:      params.harmonogram    || "",
    harmonogram_items: params.harmonogram_items || "",
    is_spoluprace:    params.is_spoluprace  || false,
    spoluprace_nazev: params.spoluprace_nazev || "",
    rider:            params.rider || "",
    spacaky:          params.spacaky        || "",
    strava:           params.strava         || "",
    strava_nota:      params.strava_nota    || "",
    obleceni_s:       params.obleceni_s     || "",
    obleceni_s_typ:   params.obleceni_s_typ || "",
    is_grilovacka:    params.is_grilovacka  || false,
    doc_url:          "",
    is_template:      false,
    template_id:      "",
    recurrence_type:  ""
  })

  // vytvoř záznamy docházky pro všechny členy
  const memberList = objToArray(members).filter(m => (m.role || "").toUpperCase() !== "GUEST")
  for(const m of memberList){
    const dRef = push(ref(DB, "/dochazka"))
    await dbSet("/dochazka/" + dRef.key, {
      id:         dRef.key,
      id_akce:    id,
      email:      m.email,
      status:     "",
      reason:     "",
      updated_by: "",
      updated_at: ""
    })
  }

    // Discord oznámení
      if(!params.silent){
        const roleRaw = await dbGet("/config/discord_role_id")
        const roleId = roleRaw
          ? String(roleRaw).replace(/"/g, '').trim()
          : null
        const rolePing = roleId ? ('<@&' + roleId + '>') : ''

        const posadkyText = formatPosadkyForDiscord(params.doprava, params.doprava_posadky, await dbGet("/members"))

        await sendDiscordMessage({
          message: `${rolePing} 📅 **V 10base byla vytvořena nová akce:**\n\n- **${params.name}**\n- **Kdy:** ${params.date ? formatDateSimple(params.date) : "—"}${params.date_end ? " – " + formatDateSimple(params.date_end) : ""}\n- **Slot:** ${params.start ? params.start : "—"}${params.end ? " – " + params.end : ""}\n- **Místo:** ${params.place || (params.call_url ? params.call_url : "—")}${posadkyText}\n\nProsím, potvrďte účast v docházce. 🙏`
        })
      }

    await addToCalendarQueue("create", id, {
    name:  params.name,
    date:  params.date,
    start: params.start || "",
    end:   params.end   || "",
    place: params.place || ""
  })

  return {status: "created", id, attendanceRows: memberList.length}
}

async function updateEvent(params){
  // načti stávající data před update
  const old = await dbGet("/akce/" + params.id)

  await dbUpdate("/akce/" + params.id, {
    name:             params.name,
    date:             params.date,
    date_end:         params.date_end || "",
    start:            params.start  || "",
    end:              params.end    || "",
    place:            params.place  || "",
    call_url:         params.call_url || "",
    note:             params.note   || "",
    type:             params.type   || "Zkouška",
    status:           params.status || "Plánovaná",
    requires_program: params.requires_program !== false,
    sraz:             params.sraz           || "",
    obleceni:         params.obleceni       || "",
    doprava:          params.doprava        || "",
    // posádky aut se upravují jen v kartě Doprava; formulář je při uložení nemění, pouze při změně druhu dopravy se vymažou
    ...((old?.doprava || "") !== (params.doprava || "") ? {doprava_posadky: ""} : {}),
    hospoda:          params.hospoda        || "",
    harmonogram:      params.harmonogram    || "",
    harmonogram_items: params.harmonogram_items || "",
    is_spoluprace:    params.is_spoluprace  || false,
    spoluprace_nazev: params.spoluprace_nazev || "",
    rider:            params.rider || "",
    rider_done:       null,   // formulář načetl i odškrtnutí členů a ukládá je do ryderu; samostatné záznamy už by jen přebíjely
    spacaky:          params.spacaky        || "",
    strava:           params.strava         || "",
    strava_nota:      params.strava_nota    || "",
    obleceni_s:       params.obleceni_s     || "",
    obleceni_s_typ:   params.obleceni_s_typ || "",
    is_grilovacka:    params.is_grilovacka  || false,
    doc_url:          "",
  })

    // porovnej změny
  const zmeny = []
  if(old?.name  !== params.name)  zmeny.push("- **Název:** ~~" + (old?.name || "—") + "~~ → " + params.name)
  if(old?.date  !== params.date)  zmeny.push("- **Datum:** ~~" + (old?.date ? formatDateSimple(old.date) : "—") + "~~ → " + formatDateSimple(params.date))
  if((old?.start || "") !== (params.start || "")) zmeny.push("- **Čas začátku:** ~~" + (old?.start || "—") + "~~ → " + (params.start || "—"))
  if((old?.end   || "") !== (params.end   || "")) zmeny.push("- **Čas konce:** ~~" + (old?.end || "—") + "~~ → " + (params.end || "—"))
  if((old?.place || "") !== (params.place || "")) zmeny.push("- **Místo:** ~~" + (old?.place || "—") + "~~ → " + (params.place || "—"))
  if((old?.status || "") !== (params.status || "")) zmeny.push("- **Status:** ~~" + (old?.status || "—") + "~~ → " + (params.status || "—"))
  if((old?.sraz || "") !== (params.sraz || "")) zmeny.push("- **Sraz:** ~~" + (old?.sraz || "—") + "~~ → " + (params.sraz || "—"))
  if((old?.obleceni || "") !== (params.obleceni || "")) zmeny.push("- **Oblečení:** ~~" + (old?.obleceni || "—") + "~~ → " + (params.obleceni || "—"))
  if((old?.note        || "") !== (params.note        || "")) zmeny.push("- **Poznámka:** upravena")
  if((old?.doprava     || "") !== (params.doprava     || "")) zmeny.push("- **Doprava:** ~~" + (old?.doprava || "—") + "~~ → " + (params.doprava || "—"))
  if((old?.hospoda     || "") !== (params.hospoda     || "")) zmeny.push("- **Hospoda:** upravena")
  if((old?.harmonogram || "") !== (params.harmonogram || "")) zmeny.push("- **Harmonogram:** upraven")
  if((old?.spacaky     || "") !== (params.spacaky     || "")) zmeny.push("- **Spacáky:** ~~" + (old?.spacaky || "—") + "~~ → " + (params.spacaky || "—"))
  if((old?.strava      || "") !== (params.strava      || "")) zmeny.push("- **Strava:** ~~" + (old?.strava || "—") + "~~ → " + (params.strava || "—"))
  if((old?.obleceni_s  || "") !== (params.obleceni_s  || "")) zmeny.push("- **Koncertní oblečení:** ~~" + (old?.obleceni_s || "—") + "~~ → " + (params.obleceni_s || "—"))
  if((old?.call_url    || "") !== (params.call_url    || "")) zmeny.push("- **Online call:** ~~" + (old?.call_url || "—") + "~~ → " + (params.call_url || "—"))
  if((old?.type        || "") !== (params.type        || "")) zmeny.push("- **Typ akce:** ~~" + (old?.type || "—") + "~~ → " + (params.type || "—"))
  if((old?.date_end    || "") !== (params.date_end    || "")) zmeny.push("- **Datum konce:** ~~" + (old?.date_end ? formatDateSimple(old.date_end) : "—") + "~~ → " + (params.date_end ? formatDateSimple(params.date_end) : "—"))

  if(!params.silent && zmeny.length > 0){
    const roleRaw = await dbGet("/config/discord_role_id")
    const roleId = roleRaw
      ? String(roleRaw).replace(/"/g, '').trim()
      : null
    const rolePing = roleId ? ('<@&' + roleId + '>') : ''

    const posadkyText = formatPosadkyForDiscord(params.doprava, (old?.doprava || "") === (params.doprava || "") ? old?.doprava_posadky : "", await dbGet("/members"))

    await sendDiscordMessage({
      message: `${rolePing} ✏️ **Aktualizované info k akci: ${params.name}** (${formatDateSimple(params.date)})\n\n${zmeny.join('\n')}${posadkyText}`
    })
  }

  await addToCalendarQueue("update", params.id, {
    name:  params.name,
    date:  params.date,
    start: params.start || "",
    end:   params.end   || "",
    place: params.place || ""
  })

  return {status: "updated"}
}

async function deleteEvent(id, silent = false){
  const akceData = await dbGet("/akce/" + id)
  const googleEventId = akceData?.google_event_id || ""

  // nastav docházku všech členů na Nepřijdu
  const members  = await dbGet("/members")
  const dochazka = await dbGet("/dochazka")
  const memberList    = objToArray(members).filter(m => (m.role || "").toUpperCase() !== "GUEST")
  const dochazkaList  = objToArray(dochazka)

  for(const m of memberList){
    const existing = dochazkaList.find(d => d.id_akce === id && d.email === m.email)
    const data = {
      id_akce:    id,
      email:      m.email,
      status:     "Nepřijdu",
      reason:     "Zrušeno",
      updated_by: "system",
      updated_at: new Date().toISOString()
    }
    if(existing){
      await dbUpdate("/dochazka/" + existing.id, data)
    }else{
      const dRef = push(ref(DB, "/dochazka"))
      data.id = dRef.key
      await dbSet("/dochazka/" + dRef.key, data)
    }
  }

  // smaž akci, docházku a program
  await dbRemove("/akce/" + id)

  const toDelete = dochazkaList.filter(d => d.id_akce === id)
  for(const d of toDelete) await dbRemove("/dochazka/" + d.id)

  const program = await dbGet("/program")
  const progDel = objToArray(program).filter(p => p.id_akce === id)
  for(const p of progDel) await dbRemove("/program/" + p.id)

  // Discord
  if(!silent){
    const roleRaw = await dbGet("/config/discord_role_id")
    const roleId = roleRaw
      ? String(roleRaw).replace(/"/g, '').trim()
      : null
    const rolePing = roleId ? ('<@&' + roleId + '>') : ''

    const datum = akceData?.date ? formatDateSimple(akceData.date) : "—"
    await sendDiscordMessage({
      message: `${rolePing} ❌ **Pozor, tato akce se RUŠÍ:**\n\n- **${akceData?.name || id}**\n- **Kdy:** ${datum}\n\nAkce byla zrušena, smazána z 10base a odstraněna z kalendáře. Docházka všech členů nastavena na Nepřijdu.`
    })
  }

  // smaž položky grilovačky pokud existují
  await dbRemove("/grilovacka_items/" + id)

  await addToCalendarQueue("delete", id, {
    google_event_id: googleEventId
  })

  await addToCalendarQueue("delete", id, {
    google_event_id: googleEventId
  })

  return {status: "deleted"}
}

async function setProgram(params){
  const id     = params.id
  const songs  = JSON.parse(params.songs  || "[]")
  const encore = JSON.parse(params.encore || "[]")

  const program  = await dbGet("/program")
  const toDelete = objToArray(program).filter(p => p.id_akce === id)
  for(const p of toDelete) await dbRemove("/program/" + p.id)

  for(let i = 0; i < songs.length; i++){
    const pRef = push(ref(DB, "/program"))
    await dbSet("/program/" + pRef.key, {
      id:      pRef.key,
      id_akce: id,
      order:   i + 1,
      song_id: songs[i]
    })
  }

  for(let i = 0; i < encore.length; i++){
    const pRef = push(ref(DB, "/program"))
    await dbSet("/program/" + pRef.key, {
      id:      pRef.key,
      id_akce: id,
      order:   901 + i,
      song_id: encore[i]
    })
  }

    // Discord oznámení
      const akceData = await dbGet("/akce/" + id)
      const roleRaw = await dbGet("/config/discord_role_id")
      const roleId = roleRaw
        ? String(roleRaw).replace(/"/g, '').trim()
        : null
      const rolePing = roleId ? ('<@&' + roleId + '>') : ''
    
      await sendDiscordMessage({
        message: `${rolePing} 📋 **Kája právě doplnil program:**\n\n- **${akceData?.name || ""}**\n- **Kdy:** ${akceData?.date ? formatDateSimple(akceData.date) : "—"}${akceData?.start ? " · " + akceData.start : ""}${akceData?.end ? " – " + akceData.end : ""}\n- **Místo:** ${akceData?.place || "—"}\n\nPodívej se, co budeme zpívat. Noty najdeš v 10space. 🎵`
      })

  return {status: "saved"}
}

async function updateNote(params){
  await dbUpdate("/akce/" + params.id, {note: params.note})
  return {status: "saved"}
}

async function setDocUrl(params){
  await dbUpdate("/akce/" + params.id, {doc_url: params.url})
  return {status: "saved"}
}

async function getRepertoar(){
  const data = await dbGet("/repertoar")
  return objToArray(data).map(r => ({
    ID:          r.id,
    NAME:        r.name,
    AUTHOR:      r.author      || "",
    ARRANGED_BY: r.arranged_by || "",
    TEXT_BY:     r.text_by     || "",
    LENGTH:      r.length      || "",
    STATUS:      r.status      || "",
    PDF:         r.pdf         || "",
    CODE:        r.code        || "",
    VERSION:     r.version     || "",
    NOTE:        r.note        || ""
  }))
}

async function addSong(params){
  const id = "r" + Date.now()
  await dbSet("/repertoar/" + id, {
    id,
    name:        params.name        || "",
    author:      params.author      || "",
    arranged_by: params.arranged_by || "",
    text_by:     params.text_by     || "",
    length:      params.length      || "",
    status:      params.status      || "Aktivní",
    pdf:         params.pdf         || "",
    code:        params.code        || "",
    note:        params.note        || "",
    version:     params.version     || ""
  })
  return {status: "created", id}
}

async function updateSong(params){
  await dbUpdate("/repertoar/" + params.id, {
    name:        params.name        || "",
    author:      params.author      || "",
    arranged_by: params.arranged_by || "",
    text_by:     params.text_by     || "",
    length:      params.length      || "",
    status:      params.status      || "Aktivní",
    pdf:         params.pdf         || "",
    code:        params.code        || "",
    note:        params.note        || "",
    version:     params.version     || ""
  })
  return {status: "updated"}
}

async function deleteSong(id){
  await dbRemove("/repertoar/" + id)
  return {status: "deleted"}
}

async function updateEntireSeries(params){
  const akce = await dbGet("/akce/" + params.id)
  const templateId = akce?.template_id
  if(!templateId) return { status: "no_template" }

  const vsechnyAkce = await dbGet("/akce")
  const toUpdate = objToArray(vsechnyAkce).filter(e => e.template_id === templateId)

  for(const inst of toUpdate){
    await dbUpdate("/akce/" + inst.id, {
      name:             params.name,
      start:            params.start            || "",
      end:              params.end              || "",
      place:            params.place            || "",
      call_url:         params.call_url         || "",
      note:             params.note             || "",
      status:           params.status           || "Plánovaná",
      requires_program: params.requires_program !== false
      // date záměrně NEměníme u celé série
    })
  }

  return { status: "entire_series_updated", count: toUpdate.length }
}

async function getGrilovacka(akceId){
  const data = await dbGet("/grilovacka_items/" + akceId)
  return objToArray(data).map(i => ({
    ID:         i.id,
    CO:         i.co         || "",
    KDO_PRINESE: i.kdo_prinese || "",
    KDO_SI_DA:  i.kdo_si_da  || "",
    ADDED_BY:   i.added_by   || "",
    ADDED_AT:   i.added_at   || ""
  }))
}

async function addGrilovackaItem(params){
  const iRef = push(ref(DB, "/grilovacka_items/" + params.akce_id))
  await dbSet("/grilovacka_items/" + params.akce_id + "/" + iRef.key, {
    id:          iRef.key,
    co:          params.co          || "",
    kdo_prinese: params.kdo_prinese || "",
    kdo_si_da:   params.kdo_si_da   || "",
    added_by:    params.added_by    || "",
    added_at:    new Date().toISOString()
  })
  return {status: "added"}
}

async function deleteGrilovackaItem(itemId, akceId){
  await dbRemove("/grilovacka_items/" + akceId + "/" + itemId)
  return {status: "deleted"}
}

async function getEnergy(){
  const energie = await dbGet("/energie")
  const akce    = await dbGet("/akce")
  return objToArray(energie).map(e => {
    const a = akce[e.id_akce] || {}
    return {
      ID:      e.id,
      ID_AKCE: e.id_akce,
      START:   e.start,
      END:     e.end,
      DATE:    a.date || e.date || ""
    }
  })
}

async function getFavorites(email){
  const data = await dbGet("/favorites/" + email.replace(/\./g,"_").replace(/@/g,"_at_"))
  return data || {}
}

async function toggleFavorite(params){
  const key  = params.email.replace(/\./g,"_").replace(/@/g,"_at_")
  const path = "/favorites/" + key + "/" + params.songId
  const existing = await dbGet(path)
  if(existing){
    await dbRemove(path)
    return {status: "removed"}
  }else{
    await dbSet(path, true)
    return {status: "added"}
  }
}

async function setEnergy(params){
  const akce = await dbGet("/akce/" + params.event)

  if(params.phase === "start"){
    const eRef = push(ref(DB, "/energie"))
    await dbSet("/energie/" + eRef.key, {
      id:      eRef.key,
      id_akce: params.event,
      start:   Number(params.start),
      end:     null,
      date:    akce ? akce.date : new Date().toISOString()
    })
    return {status: "start_saved"}

  }else if(params.phase === "end"){
    const energie = await dbGet("/energie")
    const existing = objToArray(energie).find(e =>
      e.id_akce === params.event && (e.end === null || e.end === undefined || e.end === "")
    )

    if(existing){
      await dbUpdate("/energie/" + existing.id, {end: Number(params.end)})
      return {status: "end_saved"}
    }else{
      const eRef = push(ref(DB, "/energie"))
      await dbSet("/energie/" + eRef.key, {
        id:      eRef.key,
        id_akce: params.event,
        start:   null,
        end:     Number(params.end),
        date:    akce ? akce.date : new Date().toISOString()
      })
      return {status: "end_saved_new"}
    }

  }else{
    const eRef = push(ref(DB, "/energie"))
    await dbSet("/energie/" + eRef.key, {
      id:      eRef.key,
      id_akce: params.event,
      start:   Number(params.start),
      end:     Number(params.end),
      date:    akce ? akce.date : new Date().toISOString()
    })
    return {status: "saved"}
  }
}

async function updateEnergie(params){
  await dbUpdate("/energie/" + params.id, {
    start: Number(params.start),
    end:   Number(params.end)
  })
  return {status: "updated"}
}

async function deleteEnergie(id){
  await dbRemove("/energie/" + id)
  return {status: "deleted"}
}

async function getPayments(email){
  const vybery  = await dbGet("/vybery")
  const platby  = await dbGet("/platby")
  const members = await dbGet("/members")
  const config  = await getPublicConfig()

  const active = objToArray(vybery).filter(v => v.active === "YES")

  return active.map(v => {
    const vsechnyPlatby = objToArray(platby).filter(p => p.id_vyberu === v.id)
    const mojePlatba   = vsechnyPlatby.find(p => p.email === email)

    const memberStatus = objToArray(members)
  .filter(m => (m.role || "").toUpperCase() !== "GUEST")
  .map(m => {
    const p = vsechnyPlatby.find(x => x.email === m.email)
    return {
      name:  m.name,
      email: m.email,
      paid:  p ? Number(p.paid) || 0 : 0,
      date:  p ? p.date : null
    }
  })

    const totalPaid = vsechnyPlatby.reduce((sum, p) => sum + (Number(p.paid) || 0), 0)
    const remaining = (Number(v.amount) * objToArray(members).filter(m => (m.role || "").toUpperCase() !== "GUEST").length)
 - totalPaid

    return {
      id:           v.id,
      name:         v.name,
      amount:       Number(v.amount),
      deadline:     v.deadline,
      totalPaid,
      remaining,
      myPaid:       mojePlatba ? Number(mojePlatba.paid) || 0 : 0,
      members:      memberStatus,
      account:      config.payment_account      || "",
      iban:         config.payment_iban         || "",
      instructions: config.payment_instructions || "",
      qrUrl:        config.payment_qr_url       || ""
    }
  })
}

async function setPayment(params){
  const platby   = await dbGet("/platby")
  const existing = objToArray(platby).find(p => p.id_vyberu === params.id_vyberu && p.email === params.email)

  if(existing){
    await dbUpdate("/platby/" + existing.id, {
      paid: Number(params.paid),
      date: new Date().toISOString()
    })
  }else{
    const pRef = push(ref(DB, "/platby"))
    await dbSet("/platby/" + pRef.key, {
      id:        pRef.key,
      id_vyberu: params.id_vyberu,
      email:     params.email,
      paid:      Number(params.paid),
      date:      new Date().toISOString()
    })
  }
  return {status: "saved"}
}

async function addCollection(params){
  const members = await dbGet("/members")
  const id = "v" + Date.now()

  await dbSet("/vybery/" + id, {
    id,
    name:     params.name,
    amount:   Number(params.amount),
    deadline: params.deadline || "",
    active:   "YES"
  })

  const memberList = objToArray(members).filter(m => (m.role || "").toUpperCase() !== "GUEST")
  for(const m of memberList){
    const pRef = push(ref(DB, "/platby"))
    await dbSet("/platby/" + pRef.key, {
      id:        pRef.key,
      id_vyberu: id,
      email:     m.email,
      paid:      0,
      date:      ""
    })
  }

  return {status: "created", id}
}

async function deleteCollection(id){
  await dbRemove("/vybery/" + id)
  const platby   = await dbGet("/platby")
  const toDelete = objToArray(platby).filter(p => p.id_vyberu === id)
  for(const p of toDelete) await dbRemove("/platby/" + p.id)
  return {status: "deleted"}
}

async function getLastModified(){
  const dochazka = await dbGet("/dochazka")
  const akce     = await dbGet("/akce")
  const program  = await dbGet("/program")

  const dArr = objToArray(dochazka)
  const aArr = objToArray(akce)
  const pArr = objToArray(program)

  const lastUpdated = dArr.reduce((latest, d) => {
    return d.updated_at > latest ? d.updated_at : latest
  }, "")

  return {
    signature: `${lastUpdated}_${aArr.length}_${pArr.length}_${dArr.length}`
  }
}

async function getAktuality(){
  const data = await dbGet("/aktuality")
  return objToArray(data).sort((a,b) => {
    const ad = a.date || ""
    const bd = b.date || ""
    return bd.localeCompare(ad)
  })
}

async function updateAktualita(params){
  await dbUpdate("/aktuality/" + params.id, {text: params.text, date: params.date})
  return {status: "saved"}
}

async function deleteAktualita(id){
  await dbRemove("/aktuality/" + id)
  return {status: "deleted"}
}

async function addAktualita(params){
  const aRef = push(ref(DB, "/aktuality"))
  await dbSet("/aktuality/" + aRef.key, {
    id:   aRef.key,
    text: params.text,
    date: params.date || ""
  })
  return {status: "created"}
}

async function getTodos(){
  const data = await dbGet("/todos")
  return objToArray(data).sort((a,b) => (a.deadline||"").localeCompare(b.deadline||""))
}

// vlastní šablony úkolů ke koncertu: /config/todo_sablony/{id} = {id, nazev, polozky:[text, …]}
const sablonaPolozka = p => String(typeof p === "string" ? p : p?.co || "")

async function getTodoSablony(){
  const data = await dbGet("/config/todo_sablony")
  return objToArray(data)
    .filter(s => s && s.nazev && Array.isArray(s.polozky))
    .map(s => ({...s, polozky: s.polozky.map(sablonaPolozka).filter(Boolean)}))
    .sort((a,b) => String(a.nazev).localeCompare(String(b.nazev), "cs"))
}

async function saveTodoSablona(params){
  const nazev   = String(params.nazev || "").trim().slice(0, 80)
  const polozky = (Array.isArray(params.polozky) ? params.polozky : [])
    .map(sablonaPolozka).map(p => p.trim().slice(0, 200)).filter(Boolean).slice(0, 100)
  if(!nazev)          throw new Error("Zadej název šablony")
  if(!polozky.length) throw new Error("Šablona musí mít aspoň jeden úkol")
  const id = params.id || genId("s")
  await dbSet("/config/todo_sablony/" + id, {id, nazev, polozky})
  return {status: "saved", id}
}

async function deleteTodoSablona(id){
  if(!id) throw new Error("Chybí šablona")
  await dbRemove("/config/todo_sablony/" + id)
  return {status: "deleted"}
}

// zodpovědná osoba úkolu: {email, name}; e-mail malými písmeny, podle něj se úkol páruje s přihlášeným členem
const asgn = a => (a && a.email) ? {email: String(a.email).toLowerCase().slice(0, 120), name: String(a.name || "").slice(0, 80)} : null

async function addTodo(params){
  const tRef = push(ref(DB, "/todos"))
  const assignee = asgn(params.assignee)
  await dbSet("/todos/" + tRef.key, {
    id:       tRef.key,
    text:     params.text,
    deadline: params.deadline || "",
    done:     false,
    ...(assignee ? {assignee} : {})
  })
  return {status: "created"}
}

async function updateTodo(params){
  const updates = {done: params.done === true || params.done === "true"}
  if(params.text     !== undefined) updates.text     = params.text
  if(params.deadline !== undefined) updates.deadline = params.deadline
  if(params.assignee !== undefined) updates.assignee = asgn(params.assignee)   // null úkol uvolní
  await dbUpdate("/todos/" + params.id, updates)
  return {status: "saved"}
}

async function deleteTodo(id){
  await dbRemove("/todos/" + id)
  return {status: "deleted"}
}

// ===============================
// OPAKUJÍCÍ SE UDÁLOSTI
// ===============================

function generateRecurrenceDates(startDate, type, until){
  const dates    = []
  const end      = new Date(until)
  end.setHours(23, 59, 59)
  const current  = new Date(startDate)
  const stepDays = type === "biweekly" ? 14 : 7

  while(current <= end){
    const y = current.getFullYear()
    const m = String(current.getMonth() + 1).padStart(2, "0")
    const d = String(current.getDate()).padStart(2, "0")
    dates.push(`${y}-${m}-${d}`)
    current.setDate(current.getDate() + stepDays)
  }

  return dates
}

async function addRecurring(params){
  const members    = await dbGet("/members")
  const memberList = objToArray(members).filter(m => (m.role || "").toUpperCase() !== "GUEST")

  const templateId = "tmpl_" + Date.now()

  // Ulož šablonu (skrytá)
  await dbSet("/akce/" + templateId, {
    id:               templateId,
    name:             params.name,
    date:             params.date,
    start:            params.start            || "",
    end:              params.end              || "",
    place:            params.place            || "",
    call_url:         params.call_url         || "",
    note:             params.note             || "",
    status:           params.status           || "Plánovaná",
    requires_program: params.requires_program !== false,
    doc_url:          "",
    is_template:      true,
    recurrence_type:  params.recurrence_type,
    recurrence_until: params.recurrence_until
  })

  const dates = generateRecurrenceDates(
    params.date,
    params.recurrence_type,
    params.recurrence_until
  )

  const createdIds = []

  for(let i = 0; i < dates.length; i++){
    // Malá pauza aby Date.now() byl unikátní pro každé ID
    const id = "a" + (Date.now() + i) + "_" + Math.random().toString(36).substr(2, 6)

    await dbSet("/akce/" + id, {
      id,
      name:             params.name,
      date:             dates[i],
      start:            params.start            || "",
      end:              params.end              || "",
      place:            params.place            || "",
      call_url:         params.call_url         || "",
      note:             params.note             || "",
      status:           params.status           || "Plánovaná",
      requires_program: params.requires_program !== false,
      doc_url:          "",
      is_template:      false,
      template_id:      templateId,
      recurrence_type:  params.recurrence_type
    })

    createdIds.push(id)

    for(const m of memberList){
      const dRef = push(ref(DB, "/dochazka"))
      await dbSet("/dochazka/" + dRef.key, {
        id:         dRef.key,
        id_akce:    id,
        email:      m.email,
        status:     "",
        reason:     "",
        updated_by: "",
        updated_at: ""
      })
    }
  }

      await sendDiscordMessage({
      message: `📅 **Nové opakující se akce: ${params.name}**\nVytvořeno ${createdIds.length} akcí`
    })

  return { status: "created", templateId, instances: createdIds.length }
}

async function deleteRecurring(params){
  // mode: "single" | "series" | "from_this"

  if(params.mode === "series" || params.mode === "from_this"){
    const akce = await dbGet("/akce/" + params.id)
    const templateId = akce?.template_id

    if(!templateId){
      await deleteEvent(params.id)
      return { status: "single_deleted_no_template" }
    }

    const vsechnyAkce = await dbGet("/akce")
    const dochazka    = await dbGet("/dochazka")
    const program     = await dbGet("/program")

    let toDelete = objToArray(vsechnyAkce).filter(e =>
      e.template_id === templateId || e.id === templateId
    )

    if(params.mode === "from_this"){
      // zachovej šablonu a instance PŘED touto akcí
      const thisDate = akce.date
      toDelete = toDelete.filter(e =>
        e.is_template !== true && e.date >= thisDate
      )
    }

    for(const inst of toDelete){
      await dbRemove("/akce/" + inst.id)

      const dDel = objToArray(dochazka).filter(d => d.id_akce === inst.id)
      for(const d of dDel) await dbRemove("/dochazka/" + d.id)

      const pDel = objToArray(program).filter(p => p.id_akce === inst.id)
      for(const p of pDel) await dbRemove("/program/" + p.id)
    }

    return { status: params.mode === "from_this" ? "from_this_deleted" : "series_deleted", count: toDelete.length }

  }else{
    await deleteEvent(params.id)
    return { status: "single_deleted" }
  }
}

async function updateSeriesFrom(params){
  console.log("params:", params)
  const akce = await dbGet("/akce/" + params.id)
  const templateId = akce?.template_id
  if(!templateId) return { status: "no_template" }

  const vsechnyAkce = await dbGet("/akce")

  function normalizeDate(d){
    if(!d) return ""
    const parsed = new Date(d)
    if(isNaN(parsed)) return ""
    const y   = parsed.getFullYear()
    const m   = String(parsed.getMonth() + 1).padStart(2, "0")
    const day = String(parsed.getDate()).padStart(2, "0")
    return `${y}-${m}-${day}`
  }

  const thisDate = normalizeDate(akce.date)

  const toUpdate = objToArray(vsechnyAkce)
    .filter(e => e.template_id === templateId && normalizeDate(e.date) >= thisDate)
    .sort((a,b) => normalizeDate(a.date) > normalizeDate(b.date) ? 1 : -1)

  if(!toUpdate.length) return { status: "nothing_to_update" }

  const oldFirst = new Date(normalizeDate(toUpdate[0].date))
  const newFirst = new Date(params.date)
  const diffMs   = newFirst - oldFirst

  for(const inst of toUpdate){
    const origDate = new Date(inst.date)
    if(isNaN(origDate)){
      console.warn("Preskakuji akci s neplatnym datem:", inst.id, inst.date)
      continue
    }

    const newDate = new Date(origDate.getTime() + diffMs)
    const y   = newDate.getFullYear()
    const m   = String(newDate.getMonth() + 1).padStart(2, "0")
    const d   = String(newDate.getDate()).padStart(2, "0")

    await dbUpdate("/akce/" + inst.id, {
      name:             params.name,
      date:             `${y}-${m}-${d}`,
      start:            params.start            || "",
      end:              params.end              || "",
      place:            params.place            || "",
      call_url:         params.call_url         || "",
      note:             params.note             || "",
      status:           params.status           || "Plánovaná",
      requires_program: params.requires_program !== false
    })

    await addToCalendarQueue("update", inst.id, {
      name:  params.name,
      date:  `${y}-${m}-${d}`,
      start: params.start || "",
      end:   params.end   || "",
      place: params.place || ""
    })
  }

  return { status: "series_updated", count: toUpdate.length }
}

// ===============================
// MEMBERS
// ===============================

async function addMember(params){
  const id = "m" + Date.now()
  await dbSet("/members/" + id, {
    id,
    name:  params.name  || "",
    email: params.email || "",
    discord_id: params.discord_id || "",
    voice: params.voice || "",
    role:  params.role  || "MEMBER",
    phone: params.phone || "",
    since: params.since || ""
  })
  return {status: "created", id}
}

async function updateMember(params){
  const data = {
    name:  params.name  || "",
    email: params.email || "",
    discord_id: params.discord_id || "",
    voice: params.voice || "",
    role:  params.role  || "MEMBER",
    phone: params.phone || ""
  }
  if(params.since !== undefined) data.since = params.since || ""   // starší klient pole neposílá, ať ho nepřepíše
  await dbUpdate("/members/" + params.id, data)
  return {status: "updated"}
}

async function deleteMember(id){
  await dbRemove("/members/" + id)
  return {status: "deleted"}
}

// ===============================
// NOTIFIKACE ONESIGNAL (přes server)
// ===============================

// odeslání jde přes server (functions/notify.js): REST klíč OneSignalu a webhook Discordu klienti číst nesmějí
const NOTIFY_URL = "https://us-central1-base-39f52.cloudfunctions.net/sendNotify"

async function notifyServer(body){
  try{
    const token = await auth.currentUser.getIdToken()
    const res = await fetch(NOTIFY_URL, {
      method: "POST",
      headers: {"Content-Type": "application/json", "Authorization": "Bearer " + token},
      body: JSON.stringify(body)
    })
    return await res.json().catch(() => ({error: "Chyba serveru"}))
  }catch(err){
    console.error("notify error:", err)
    return {error: err.message}
  }
}

// Report aktivity členů (Správa členů > Aktivita skupiny): výpočet i PDF/CSV dělá server (functions/reportAktivity.js), jen pro správce a Owner.
// body: { obdobi: "3m"|"6m"|"12m" | od, do, typ: "vse"|"zkousky"|"vystoupeni", format: "json"|"pdf"|"csv" }
const REPORT_URL = "https://us-central1-base-39f52.cloudfunctions.net/reportAktivity"
async function reportAktivityFetch(body){
  const token = await auth.currentUser.getIdToken()
  const res = await fetch(REPORT_URL, {
    method: "POST",
    headers: {"Content-Type": "application/json", "Authorization": "Bearer " + token},
    body: JSON.stringify(body)
  })
  if(!res.ok){
    const e = await res.json().catch(() => ({}))
    throw new Error(e.error || "Report se nepodařilo načíst")
  }
  if(body.format === "pdf" || body.format === "csv"){
    const name = (res.headers.get("Content-Disposition") || "").match(/filename="([^"]+)"/)?.[1] || "aktivita." + body.format
    return {blob: await res.blob(), name}
  }
  return (await res.json()).report
}
window.reportAktivityFetch = reportAktivityFetch

// Shrnutí od Marka (karta na Přehledu): hotový text skládá server (functions/marekSummary.js), klient ho jen čte; refresh = ruční obnovení
const SUMMARY_URL = "https://us-central1-base-39f52.cloudfunctions.net/marekSummary"
async function marekSummaryFetch(refresh){
  try{
    const token = await auth.currentUser.getIdToken()
    const res = await fetch(SUMMARY_URL, {
      method: refresh ? "POST" : "GET",
      headers: {"Content-Type": "application/json", "Authorization": "Bearer " + token},
      body: refresh ? JSON.stringify({refresh: true}) : undefined
    })
    const data = await res.json().catch(() => ({}))
    return {...data, status: res.status}
  }catch(err){
    return {status: 0, error: err.message}
  }
}
window.marekSummaryFetch = marekSummaryFetch

// /config obsahuje i tajemství (webhook, API klíče), která pravidla DB klientům nedají; čtou se jen tyto klíče
const PUBLIC_CONFIG_KEYS = ["payment_account", "payment_iban", "payment_instructions", "payment_qr_url", "discord_role_id", "todo_sablony"]
async function getPublicConfig(){
  const vals = await Promise.all(PUBLIC_CONFIG_KEYS.map(k => dbGet("/config/" + k)))
  const out = {}
  PUBLIC_CONFIG_KEYS.forEach((k, i) => { if(vals[i] != null) out[k] = vals[i] })
  return out
}

async function sendPush(title, message){
  return await notifyServer({type: "push", title, message})
}

// ===============================
// DISCORD
// ===============================

async function sendDiscordMessage(params){
  return await notifyServer({type: "discord", message: params.message})
}

// ===============================
// TO-DO LIST RIDER K AKCI
// ===============================

async function toggleRiderTodo(params){
  const akce = await dbGet("/akce/" + params.id)
  if(!akce) throw new Error("Akce nenalezena")

  let rider = {}
  try{ rider = akce.rider ? JSON.parse(akce.rider) : {} }catch(e){ rider = {} }

  if(!rider[params.faze]) rider[params.faze] = []
  const item = rider[params.faze][params.idx]
  if(item){
    item.done = params.done
    if(!item.id) item.id = params.faze + "_" + params.idx   // starší položka bez id: stejné id jako v rider-ukoly.js
  }

  await dbUpdate("/akce/" + params.id, { rider: JSON.stringify(rider) })
  if(item) await dbSet("/akce/" + params.id + "/rider_done/" + item.id, {done: params.done === true, by: String(params.by || "").slice(0, 100), at: Date.now()})
  return {status: "updated"}
}

// ===============================
// DOPRAVA: členové si sami berou auta a vybírají, s kým pojedou (karta Doprava v detailu akce)
// ===============================

// Čistá funkce: z posádek a požadované změny vyrobí nové posádky, nebo vyhodí chybu s českým textem.
// ctx = { me: id člena, admin: je administrátor, auta: auta řidiče z profilu { id: {nazev, mist} } }; posádku určuje řidič (každý jezdí jen v jednom autě).
// Člen mění jen sebe; administrátor může totéž za kohokoli (op.za = řidič nového auta, op.ridic = auto, op.clen = spolucestující).
// DOPRAVA_ZACATEK
function dopravaApply(posadky, op, ctx){
  const list = (Array.isArray(posadky) ? posadky : []).map(p => ({...p, posadka: Array.isArray(p.posadka) ? [...p.posadka] : []}))
  const me = ctx.me, admin = !!ctx.admin
  if(!me) throw new Error("Nepodařilo se zjistit, kdo jsi.")
  const vPosadce = id => list.find(p => p.ridic === id || p.posadka.includes(id))
  const volnoV = p => { const o = posadkaObsazenost(p); return o ? o.volno : Infinity }
  // za koho se změna dělá: sám za sebe, cizího smí zastoupit jen administrátor
  const cil = id => {
    if(!id || id === me) return me
    if(!admin) throw new Error("Cizí dopravu může měnit jen administrátor.")
    return id
  }
  const mistaOk = v => { const n = Math.floor(Number(v)); if(!(n >= 2 && n <= 9)) throw new Error("Počet míst v autě musí být 2 až 9."); return n }
  const volnaOk = v => { const n = Math.floor(Number(v)); if(!(n >= 1 && n <= 8)) throw new Error("Počet volných míst musí být 1 až 8."); return n }
  // auta z profilu řidiče: u jedné změny je ctx.auta, u dávky ctx.autaDe(id řidiče)
  const autaDe = ridic => ctx.autaDe ? (ctx.autaDe(ridic) || {}) : (ctx.auta || {})
  if(op.op === "davka"){   // více změn najednou (tlačítko Uložit v režimu úprav), vše se provede, nebo nic; každá změna se kontroluje s oprávněními toho, kdo ukládá
    if(!Array.isArray(op.ops) || op.ops.length > 80) throw new Error("Neplatná dávka změn.")
    return op.ops.reduce((cur, o) => { if(!o || o.op === "davka") throw new Error("Neplatná dávka změn."); return dopravaApply(cur, o, ctx) }, list)
  }
  const autoRidice = ridic => { const p = list.find(x => x.ridic === ridic); if(!p) throw new Error(ridic === me ? "Nejezdíš s žádným autem." : "Tento člen nejezdí s žádným autem."); return p }

  if(op.op === "vezmu"){
    const ridic = cil(op.za)
    if(vPosadce(ridic)) throw new Error(ridic === me ? "V dopravě už máš místo. Nejdřív ho zruš." : "Tento člen už má v dopravě místo.")
    let nove
    if(op.auto === "carsharing"){
      const volna = volnaOk(op.volna)
      nove = {auto_id: "carsharing", auto_nazev: "Carsharing", auto_mist: volna + 1, carsharing: true}
    }else{
      const a = autaDe(ridic)[op.auto]
      if(!a) throw new Error(ridic === me ? "Auto nenalezeno v profilu (Nastavení → Moje auta)." : "Auto nenalezeno v profilu řidiče.")
      nove = {auto_id: op.auto, auto_nazev: a.nazev, auto_mist: Number(a.mist) || 0}
      if(op.mist != null && op.mist !== ""){ if(!admin) throw new Error("Počet míst přepíše jen administrátor."); nove.auto_mist = mistaOk(op.mist) }
    }
    list.push({nazev: "", ridic, posadka: [], auto_rezervovano: 0, ...nove})
    return list
  }
  if(op.op === "pridat"){
    const clen = cil(op.clen)
    if(vPosadce(clen)) throw new Error(clen === me ? "V dopravě už máš místo." : "Tento člen už má v dopravě místo.")
    const p = list.find(x => x.ridic && x.ridic === op.ridic)
    if(!p) throw new Error("Toto auto už neexistuje.")
    if(volnoV(p) <= 0) throw new Error("Auto je mezitím plné.")
    p.posadka.push(clen)
    return list
  }
  if(op.op === "odejit"){
    const p = list.find(x => x.posadka.includes(me))
    if(!p) throw new Error("Nejsi v žádném autě.")
    p.posadka = p.posadka.filter(id => id !== me)
    return list
  }
  if(op.op === "zrusit"){
    const ridic = cil(op.ridic)
    autoRidice(ridic)
    return list.filter(x => x.ridic !== ridic)
  }
  if(op.op === "odebrat"){
    const p = autoRidice(cil(op.ridic))
    p.posadka = p.posadka.filter(id => id !== op.clen)
    return list
  }
  if(op.op === "mista"){   // carsharing: změna počtu volných míst
    const p = autoRidice(cil(op.ridic))
    if(!p.carsharing) throw new Error("Počet míst jde takto měnit jen u carsharingu.")
    const volna = volnaOk(op.volna)
    const obsazeno = p.posadka.length + (Number(p.auto_rezervovano) || 0)
    if(volna < obsazeno) throw new Error(`V autě už je ${obsazeno} spolucestujících, míst nemůže být méně.`)
    p.auto_mist = volna + 1
    return list
  }
  if(op.op === "rezervace"){   // místa obsazená jinými než členy (rodina, hosté)
    const p = autoRidice(cil(op.ridic))
    const n = Math.floor(Number(op.pocet))
    if(!(n >= 0)) throw new Error("Zadej počet míst.")
    const mist = Number(p.auto_mist) || 0
    if(!mist) throw new Error("U tohoto auta není známý počet míst.")
    if(n > mist - 1 - p.posadka.length) throw new Error("Tolik míst v autě není.")
    p.auto_rezervovano = n
    return list
  }
  if(op.op === "auto"){   // administrátor: jiné auto nebo jiný počet míst za řidiče
    if(!admin) throw new Error("Auto za řidiče může změnit jen administrátor.")
    const p = autoRidice(op.ridic)
    const mist = mistaOk(op.mist)
    let nove
    if(op.auto === "carsharing") nove = {auto_id: "carsharing", auto_nazev: "Carsharing", carsharing: true}
    else if((op.auto || "") === (p.auto_id || "")) nove = {auto_id: p.auto_id || "", auto_nazev: p.auto_nazev || "Auto"}   // beze změny auta, jen počet míst
    else{
      const a = autaDe(op.ridic)[op.auto]
      if(!a) throw new Error("Auto nenalezeno v profilu řidiče.")
      nove = {auto_id: op.auto, auto_nazev: a.nazev}
    }
    const obsazeno = 1 + p.posadka.length + (Number(p.auto_rezervovano) || 0)
    if(mist < obsazeno) throw new Error(`V autě je už ${obsazeno} lidí, míst nemůže být méně.`)
    delete p.carsharing
    Object.assign(p, nove, {auto_mist: mist})
    return list
  }
  throw new Error("Neznámá změna dopravy.")
}
// DOPRAVA_KONEC

function volnaMistaText(n){
  return n <= 0 ? "auto je plné" : `${n} ${n === 1 ? "volné místo" : (n <= 4 ? "volná místa" : "volných míst")}`
}

function dopravaDiscordText(akce, posadky, ja, op, members){
  const kdy = `**${akce.name || "akce"}**${akce.date ? " (" + formatDateSimple(akce.date) + ")" : ""}`
  const volno = p => { const o = posadkaObsazenost(p); return o ? ", " + volnaMistaText(o.volno) : "" }
  const jmeno = id => members.find(x => x.id === id)?.name || "člen"
  const subjekt = op.op === "vezmu" ? (op.za || ja.id) : (op.clen || ja.id)
  const admin = subjekt !== ja.id ? ` _(zapsáno adminem ${ja.name})_` : ""
  if(op.op === "vezmu"){
    const p = (posadky || []).find(x => x.ridic === subjekt) || {}
    return `🚗 **${jmeno(subjekt)}** bere na akci ${kdy} ${p.carsharing ? "carsharing" : "auto" + (p.auto_nazev ? " (" + p.auto_nazev + ")" : "")}${volno(p)}.${admin}`
  }
  const p = (posadky || []).find(x => x.ridic === op.ridic) || {}
  const ridic = members.find(x => x.id === op.ridic)
  return `🙋 **${jmeno(subjekt)}** pojede na akci ${kdy} s ${ridic ? "**" + ridic.name + "**" : "jiným členem"}${volno(p)}.${admin}`
}

async function dopravaZmena(params){
  const email = auth.currentUser?.email
  const m = objToArray(await dbGet("/members")).find(x => String(x.email || "").toLowerCase() === String(email || "").toLowerCase())
  if(!m) throw new Error("Nejsi veden mezi členy.")
  if(String(m.role || "").toUpperCase() === "GUEST") throw new Error("Hosté si dopravu měnit nemohou.")
  const akce = await dbGet("/akce/" + params.id)
  if(!akce) throw new Error("Akce nenalezena")
  if(akce.doprava !== "Auta") throw new Error("Doprava u této akce není nastavená na auta.")
  const admin = ["ADMIN", "OWNER"].includes(String(m.role || "").toUpperCase())
  // auta se berou z profilu řidiče, o kterého jde (u zastoupení administrátorem jeho)
  const vlastnik = admin ? (params.za || params.ridic || m.id) : m.id
  const clenove = objToArray(await dbGet("/members"))
  const majitel = clenove.find(x => x.id === vlastnik)
  const key = String(majitel?.email || "").toLowerCase().replace(/\./g, "_").replace(/@/g, "_")
  const auta = key ? ((await dbGet("/memberAuta/" + key)) || {}) : {}
  const keyClena = id => String(clenove.find(x => x.id === id)?.email || "").toLowerCase().replace(/\./g, "_").replace(/@/g, "_")
  const vsechnaAuta = params.op === "davka" ? ((await dbGet("/memberAuta")) || {}) : null
  const autaDe = vsechnaAuta ? (id => vsechnaAuta[keyClena(id)] || {}) : null
  let chyba = null, nove = null
  // transakce: dva členové, kteří si berou místo současně, se nepřepíší
  const tx = await runTransaction(ref(DB, "/akce/" + params.id + "/doprava_posadky"), cur => {
    chyba = null
    let posadky = []
    try{ posadky = cur ? JSON.parse(cur) : [] }catch(e){ posadky = [] }
    try{ nove = dopravaApply(posadky, params, {me: m.id, admin, auta, autaDe}); return JSON.stringify(nove) }
    catch(e){ chyba = e; return cur == null ? cur : undefined }   // undefined = zrušení beze změny; při prázdné předpovědi (null) se vrátí null, aby se transakce ještě zopakovala se skutečnými daty
  })
  if(chyba) throw chyba
  if(!tx.committed) throw new Error("Změnu se nepodařilo uložit, zkus to znovu.")
  // Discord: když si někdo bere auto nebo se přidá k někomu do auta (nepodaří-li se zpráva, změna zůstává uložená)
  if(params.op === "vezmu" || params.op === "pridat"){
    try{ await sendDiscordMessage({message: dopravaDiscordText(akce, nove, m, params, clenove)}) }
    catch(e){ console.warn("Discord (doprava):", e.message) }
  }
  if(params.op === "davka"){
    try{
      const kdy = `**${akce.name || "akce"}**${akce.date ? " (" + formatDateSimple(akce.date) + ")" : ""}`
      await sendDiscordMessage({message: `🚗 ${admin ? "Administrátor " : ""}**${m.name}** upravil ${admin ? "dopravu" : "své auto"} na akci ${kdy}.` + formatPosadkyForDiscord("Auta", JSON.stringify(nove), await dbGet("/members"))})
    }catch(e){ console.warn("Discord (doprava):", e.message) }
  }
  return {status: "updated"}
}

// ===============================
// HLAVNÍ API FUNKCE
// ===============================

// Rozhodnutí o žádosti o členství (jen ADMIN / Owner): schválí nebo zamítne server (functions/memberRequests.js)
async function decideMemberRequest(body){
  const token = await auth.currentUser.getIdToken()
  const res = await fetch("https://decidememberrequest-etp6s2ynnq-uc.a.run.app", {
    method: "POST",
    headers: {"Content-Type": "application/json", "Authorization": "Bearer " + token},
    body: JSON.stringify(body)
  })
  const json = await res.json().catch(() => ({}))
  if(!res.ok) throw new Error(json.error || "Chyba serveru")
  return json
}

// Aktuální role přihlášeného z databáze (/rolesByUid drží server podle /members); aplikace si ji porovná s rolí uloženou při přihlášení
async function myRole(){
  const user = auth.currentUser || await new Promise(resolve => { const off = onAuthStateChanged(auth, u => { off(); resolve(u) }) })
  if(!user) return null
  return await dbGet("/rolesByUid/" + user.uid)
}

async function api(action, params = {}){
  switch(action){
    case "members":          return await getMembers()
    case "membersort":       return await getMemberSort()
    case "savemembersort":   return await saveMemberSort(params)
    case "memberphotos":     return await getMemberPhotos()
    case "savememberphoto":  return await saveMyPhoto(params)
    case "memberrequests":   return await dbGet("/memberRequests") || {}
    case "memberrequestdecide": return await decideMemberRequest(params)
    case "auta":             return await dbGet("/memberAuta") || {}
    case "dopravazmena":     return await dopravaZmena(params)
    case "events":           return await getEvents()
    case "eventdetail":      return await getEventDetail(params.id)
    case "programsummary":   return await getProgramSummary()
    case "setattendance":    return await setAttendance(params)
    case "finalizeattendance": return await finalizeAttendance(params)
    case "reopenattendance":   return await reopenAttendance(params)
    case "myattendance":     return await getMyAttendance(params.email)
    case "heatmap":          return await getHeatmap()
    case "addevent":         return await addEvent(params)
    case "updateevent":      return await updateEvent(params)
    case "deleteevent":      return await deleteEvent(params.id)
    case "cancelevent":      return await cancelEvent(params)
    case "setdocurl":        return await setDocUrl(params)
    case "setprogram":       return await setProgram(params)
    case "updatenote":       return await updateNote(params)
    case "repertoar":        return await getRepertoar()
    case "addsong":          return await addSong(params)
    case "updatesong":       return await updateSong(params)
    case "deletesong":       return await deleteSong(params.id)
    case "favorites":        return await getFavorites(params.email)
    case "togglefavorite":   return await toggleFavorite(params)
    case "getgrilovacka":    return await getGrilovacka(params.id)
    case "addgrilovacka":    return await addGrilovackaItem(params)
    case "deletegrilovacka": return await deleteGrilovackaItem(params.id, params.akce_id)
    case "energy":           return await getEnergy()
    case "setenergy":        return await setEnergy(params)
    case "updateenergie":    return await updateEnergie(params)
    case "deleteenergie":    return await deleteEnergie(params.id)
    case "payments":         return await getPayments(params.email)
    case "setpayment":       return await setPayment(params)
    case "addcollection":    return await addCollection(params)
    case "deletecollection": return await deleteCollection(params.id)
    case "myrole":           return await myRole()
    case "lastmodified":     return await getLastModified()
    case "aktuality":        return await getAktuality()
    case "updateaktualita":  return await updateAktualita(params)
    case "deleteaktualita":  return await deleteAktualita(params.id)
    case "addaktualita":     return await addAktualita(params)
    case "todos":            return await getTodos()
    case "addtodo":          return await addTodo(params)
    case "mymarketingaccess": return await myMarketingAccess()
    case "setmarketingdone": return await setMarketingDone(params)
    case "savemarketingtask": return await saveMarketingTask(params)
    case "setmarketingassignee": return await setMarketingAssignee(params)
    case "mytasks":          return await getMyTasks(params?.email)
    case "marketingtasks":   return await getMarketingTasks()
    case "ridertasks":       return await getRiderTasks()
    case "setriderdone":     return await setRiderDone(params)
    case "deletemarketingtask": return await deleteMarketingTask(params)
    case "gettodosablony":   return await getTodoSablony()
    case "savetodosablona":  return await saveTodoSablona(params)
    case "deletetodosablona": return await deleteTodoSablona(params.id)
    case "updatetodo":       return await updateTodo(params)
    case "deletetodo":       return await deleteTodo(params.id)
    case "addrecurring":     return await addRecurring(params)
    case "deleterecurring":  return await deleteRecurring(params)
    case "getrawakce":       return await dbGet("/akce/" + params.id)
    case "updateseriesfrom": return await updateSeriesFrom(params)
    case "updateentireseriesfrom": return await updateEntireSeries(params)
    case "addmember":        return await addMember(params)
    case "updatemember":     return await updateMember(params)
    case "deletemember":     return await deleteMember(params.id)
    case "sendpush":         return await sendPush(params.title, params.message)
    case "discord":          return await sendDiscordMessage(params)
    case "getconfig":        return await getPublicConfig()
    case "toggleridertodoo": return await toggleRiderTodo(params)

    default: throw new Error("Unknown action: " + action)
  }
}

window.api = api
window.dopravaApply = dopravaApply   // místní náhled změn v režimu úprav karty Doprava (app.js)
window.watchChanges = watchChanges
