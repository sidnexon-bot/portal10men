const https = require('https');
const crypto = require('crypto');

const FIREBASE_URL = 'https://base-39f52-default-rtdb.europe-west1.firebasedatabase.app';

// Každá zpráva pro Discord se zapíše i do 10chat (/chat/notices, záložka Oznámení). Zápis nikdy neblokuje Discord.
// Zpětné doplnění (jednorázově, mimo GitHub): AS_OF=<ISO čas> NOTICE_ONLY=1 NOTICE_SRC=backfill (zapíše jen do 10chat, nic neposílá do Discordu).
const NOTICE_ONLY = process.env.NOTICE_ONLY === '1';
const NOTICE_SRC  = process.env.NOTICE_SRC || '10base';
const AS_OF       = process.env.AS_OF ? new Date(process.env.AS_OF) : null;
let MEMBERS = [];

function fbUrl(path){
  return FIREBASE_URL + path + '.json?auth=' + process.env.FIREBASE_SECRET;
}

function fbGet(path){
  return new Promise((resolve, reject) => {
    const url = fbUrl(path);
    https.get(url, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });
}

function fbPost(path, obj){
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(obj);
    const u = new URL(fbUrl(path));
    const req = https.request({hostname: u.hostname, path: u.pathname + u.search, method: 'POST', headers: {'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body)}}, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({status: res.statusCode, data}));
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

// druh a nadpis oznámení v 10chat podle textu zprávy
const NOTICE_KINDS = [
  ['reminder_today',       'Dnes je akce',          /Dnes je \*\*/],
  ['reminder_program',     'Akce bez programu',     /je za 5 dní a nemá program/],
  ['reminder_attendance',  'Docházka na akci',      /je za 5 dní\. Kluci/],
  ['reminder_missing',     'Chybí docházka',        /Zítra je \*\*/],
  ['reminder_tomorrow',    'Zítra je akce',         /Zítra: \*\*/],
  ['weekly',               'Přehled týdne',         /Přehled akcí na příští týden|Příští týden nemáme/]
];

function noticeOf(message){
  const hit = NOTICE_KINDS.find(k => k[2].test(message)) || ['info', 'Oznámení z 10base'];
  let text = String(message)
    .replace(/<@&\d+>/g, '')
    .replace(/<@!?(\d+)>/g, (m, id) => {
      const mem = MEMBERS.find(x => x && String(x.discord_id || '').replace(/"/g, '').trim() === id);
      return '@' + (mem && mem.name ? mem.name : 'člen');
    })
    .replace(/@(everyone|here)/g, '')
    .replace(/^[\s\p{Extended_Pictographic}\uFE0F\u200D]+/u, '')
    .trim();
  if(hit[0] === 'weekly') text = text.replace(/^[^\n]*Přehled akcí na příští týden[^\n]*\n+/, '');
  return {ts: (AS_OF || new Date()).getTime(), kind: hit[0], title: hit[1], text: text.slice(0, 2000), src: NOTICE_SRC};
}

async function saveNotice(message){
  try{
    const r = await fbPost('/chat/notices', noticeOf(message));
    console.log('10chat notice:', r.status);
  }catch(e){ console.error('10chat notice failed:', e.message); }
}

// GitHub občas zpozdí naplánovaný běh a dva běhy spadnou do jednoho dne, takže by se stejná zpráva poslala dvakrát.
// Odeslaná zpráva se proto zapíše do /notify_sent/<den>/<otisk textu> a stejný text se ten den už neposílá.
// Zpětné doplnění (NOTICE_ONLY) nic neposílá, tak ani nic nezapisuje.
function fbWrite(method, path, obj){
  return new Promise((resolve, reject) => {
    const body = obj === undefined ? '' : JSON.stringify(obj);
    const u = new URL(fbUrl(path));
    const req = https.request({hostname: u.hostname, path: u.pathname + u.search, method, headers: {'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body)}}, res => {
      res.on('data', () => {});
      res.on('end', () => resolve(res.statusCode));
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function pragueDay(d){
  return new Intl.DateTimeFormat('en-CA', {timeZone: 'Europe/Prague', year: 'numeric', month: '2-digit', day: '2-digit'}).format(d || new Date());
}

function sentKey(message){
  return '/notify_sent/' + pragueDay() + '/' + crypto.createHash('sha1').update(String(message)).digest('hex');
}

async function alreadySent(key){
  try{ return (await fbGet(key)) !== null; }
  catch(e){ console.error('notify_sent read failed:', e.message); return false; }   // při chybě raději pošli, než zprávu ztratit
}

async function sendDiscord(message, config){
  if(NOTICE_ONLY){ await saveNotice(message); return; }
  const key = sentKey(message);
  if(await alreadySent(key)){ console.log('Skipped duplicate:', message.slice(0, 60).replace(/\n/g, ' ')); return; }
  await postDiscord(message, config);
  try{ await fbWrite('PUT', key, Date.now()); }catch(e){ console.error('notify_sent write failed:', e.message); }
  await saveNotice(message);
}

// záznamy starší než týden se mažou, ať se nehromadí
async function pruneSent(){
  try{
    const all = await fbGet('/notify_sent');
    if(!all) return;
    const limit = pragueDay(new Date(Date.now() - 7 * 86400000));
    for(const day of Object.keys(all)) if(day < limit) await fbWrite('DELETE', '/notify_sent/' + day);
  }catch(e){ console.error('notify_sent prune failed:', e.message); }
}

function postDiscord(message, config){
  return new Promise((resolve, reject) => {
    const webhookUrl = process.env.DISCORD_WEBHOOK;
    if(!webhookUrl){ resolve(); return; }

    const threadId = config && config.discord_thread_id
      ? String(config.discord_thread_id).replace(/"/g, '').trim()
      : null;

    const path = '/api/webhooks/' + webhookUrl.split('/api/webhooks/')[1] + (threadId ? '?thread_id=' + threadId : '');
    const body = JSON.stringify({username: '10base', content: message});

    const options = {
      hostname: 'discord.com',
      path: path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body)
      }
    };

    const req = https.request(options, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => { console.log('Discord sent:', res.statusCode, data); resolve(data); });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function main(){
  const akce      = await fbGet('/akce');
  const program   = await fbGet('/program');
  const dochazka  = await fbGet('/dochazka');
  const members   = await fbGet('/members');
  const repertoar = await fbGet('/repertoar');
  const config    = await fbGet('/config');

  if(!akce || !members) return;
  MEMBERS = Object.values(members);

  const roleId = config && config.discord_role_id
    ? String(config.discord_role_id).replace(/"/g, '').trim()
    : null;
  const rolePing = roleId ? ('<@&' + roleId + '>') : '';

  const now = AS_OF || new Date();
  const events = Object.values(akce);
  const progEntries     = program   ? Object.values(program)   : [];
  const dochazkaEntries = dochazka  ? Object.values(dochazka)  : [];
  const memberList      = Object.values(members);
  const repertoarList   = repertoar ? Object.values(repertoar) : [];

  const todayDate = new Date(now);
  todayDate.setHours(0,0,0,0);

  const isNedele = now.getDay() === 0;

  const kaja = memberList.find(m => m.name && m.name.includes('Karel'));
  const kajaPing = kaja && kaja.discord_id
    ? ('<@' + String(kaja.discord_id).replace(/"/g, '').trim() + '>')
    : 'Kája';

  for(const event of events){
    if(!event.date) continue;
    if(event.status && event.status.indexOf('Zru') === 0) continue;

    const eventDate = new Date(event.date);
    eventDate.setHours(0,0,0,0);
    const daysUntil = Math.ceil((eventDate - todayDate) / (1000 * 60 * 60 * 24));

    // V den akce dopoledne - výzva ke stažení not
    if(daysUntil === 0){
      const maProgram = progEntries.some(p => p.id_akce === event.id);
      if(maProgram){
        await sendDiscord(
          rolePing + ' 🎼 Dnes je **' + event.name + '**! Stáhni si noty – stačí otevřít 10space.',
          config
        );
      }
    }

    // 5 dní před akcí
    if(daysUntil === 5){
      if(event.requires_program !== false){
        const hasProgram = progEntries.some(p => p.id_akce === event.id);
        if(!hasProgram){
          await sendDiscord(
            '📋 Akce **' + event.name + '** je za 5 dní a nemá program. ' + kajaPing + ', doplň ho prosím v 10base!',
            config
          );
        }
      }
      await sendDiscord(
        rolePing + ' ✋ Akce **' + event.name + '** je za 5 dní. Kluci, zkontrolujte si docházku v 10base a doplňte ji, pokud ještě není vyplněná.',
        config
      );
    }

    // 1 den před akcí
    if(daysUntil === 1){
      const nevyplneni = memberList.filter(m => {
        if((m.role || '').toUpperCase() === 'GUEST') return false;
        const zaznam = dochazkaEntries.find(d => d.id_akce === event.id && d.email === m.email);
        return !zaznam || !zaznam.status;
      });

      // seznam těch, kdo ještě nevyplnili docházku, se zpětně složit nedá (členové ji mezitím doplnili)
      if(nevyplneni.length > 0 && NOTICE_SRC !== 'backfill'){
        const mentions = nevyplneni.map(m => {
          const discordId = m.discord_id
            ? String(m.discord_id).replace(/"/g, '').trim()
            : null;
          return discordId ? ('<@' + discordId + '>') : m.name;
        }).join(' ');

        await sendDiscord(
          '⚠️ Zítra je **' + event.name + '**!\n\n' + mentions + ' ještě jste nevyplnili docházku. Přijdete, nebo ne? Doplňte si ji v 10base.',
          config
        );
      }

      const eventProg = progEntries
        .filter(p => p.id_akce === event.id)
        .sort((a,b) => Number(a.order) - Number(b.order));

      let programText = '';
      if(eventProg.length){
        const mainProg = eventProg.filter(p => Number(p.order) < 900);
        const encore   = eventProg.filter(p => Number(p.order) >= 900);
        programText = mainProg.map((p,i) => {
          const song = repertoarList.find(r => r.id === p.song_id);
          return (i+1) + '. ' + (song ? song.name : p.song_id);
        }).join('\n');
        if(encore.length){
          programText += '\n\nPřídavky:\n';
          programText += encore.map((p,i) => {
            const song = repertoarList.find(r => r.id === p.song_id);
            return (i+1) + '. ' + (song ? song.name : p.song_id);
          }).join('\n');
        }
      }else{
        programText = event.requires_program !== false ? kajaPing + ' program zatím není vyplněn 🎵' : '—';
      }

      const datum = new Date(event.date).toLocaleDateString('cs-CZ', {day: 'numeric', month: 'long'});
      const cas   = event.start ? event.start + (event.end ? ' - ' + event.end : '') : '';
      const misto = event.place || '-';

      let zprava = rolePing + ' 📅 Zítra: **' + event.name + '**\n\n';
      zprava += '- **Kdy:** ' + datum + (cas ? ' · ' + cas : '') + '\n';
      zprava += '- **Kde:** ' + misto + '\n';
      if(event.sraz)        zprava += '- **Sraz:** ' + event.sraz + '\n';
      if(event.obleceni)    zprava += '- **Dresscode:** ' + event.obleceni + '\n';
      zprava += '\n**Program:**\n' + programText;
      if(event.harmonogram) zprava += '\n\nHarmonogram:\n' + event.harmonogram;

      await sendDiscord(zprava, config);
    }
  }

  // Nedělní přehled celého týdne
  if(isNedele){
    const pondeli = new Date(todayDate);
    pondeli.setDate(pondeli.getDate() + 1);
    const nedeleKonec = new Date(pondeli);
    nedeleKonec.setDate(nedeleKonec.getDate() + 6);

    const akceTydne = events.filter(e => {
      if(!e.date) return false;
      if(e.status && e.status.indexOf('Zru') === 0) return false;
      const d = new Date(e.date);
      d.setHours(0,0,0,0);
      return d >= pondeli && d <= nedeleKonec;
    }).sort((a,b) => new Date(a.date) - new Date(b.date));

    if(akceTydne.length === 0){
      await sendDiscord('ℹ️ Příští týden nemáme žádné akce. Odpočívejte! 😄', config);
    }else{
      let zprava = rolePing + ' ℹ️ **Přehled akcí na příští týden:**\n\n';

      for(const ev of akceTydne){
        const evProg = progEntries
          .filter(p => p.id_akce === ev.id)
          .sort((a,b) => Number(a.order) - Number(b.order));

        let progText = '';
        if(evProg.length){
          const mainProg = evProg.filter(p => Number(p.order) < 900);
          const encore   = evProg.filter(p => Number(p.order) >= 900);
          progText = mainProg.map((p,i) => {
            const song = repertoarList.find(r => r.id === p.song_id);
            return (i+1) + '. ' + (song ? song.name : p.song_id);
          }).join('\n');
          if(encore.length){
            progText += '\n\nPřídavky:\n';
            progText += encore.map((p,i) => {
              const song = repertoarList.find(r => r.id === p.song_id);
              return (i+1) + '. ' + (song ? song.name : p.song_id);
            }).join('\n');
          }
        }else{
          progText = ev.requires_program !== false ? kajaPing + ' program zatím není vyplněn 🎵' : '—';
        }

        const datum = new Date(ev.date).toLocaleDateString('cs-CZ', {weekday: 'long', day: 'numeric', month: 'long'});
        const datumCap = datum.charAt(0).toUpperCase() + datum.slice(1);
        const cas   = ev.start ? ev.start + (ev.end ? ' - ' + ev.end : '') : '';
        const misto = ev.place || (ev.call_url ? ev.call_url : '-');

        zprava += '**' + ev.name + '**\n';
        zprava += '📅 ' + datumCap + '\n';
        zprava += '🕓 ' + (cas || '-') + '\n';
        zprava += '📍 ' + misto + '\n';
        if(ev.sraz)     zprava += '🕐 Sraz: ' + ev.sraz + '\n';
        if(ev.obleceni) zprava += '👔 ' + ev.obleceni + '\n';
        zprava += '\n**Program:**\n' + progText + '\n\n';
      }

      await sendDiscord(zprava, config);
    }
  }

  if(!NOTICE_ONLY) await pruneSent();
  console.log('Done');
}

main().catch(console.error);
