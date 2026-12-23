'use strict';
/* Spirit's training log. No server: everything is a list of events, kept in this browser and,
   once connected, in spirit.json inside a private GitHub repo. Devices merge by event id. */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const day = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); };
const today = () => iso(new Date());
const gap = (a, b) => Math.round((day(b) - day(a)) / 864e5);
const addDays = (s, n) => { const d = day(s); d.setDate(d.getDate()+n); return iso(d); };
const addMonths = (s, n) => { const d = day(s), k = d.getDate(); d.setDate(1); d.setMonth(d.getMonth()+n);
  d.setDate(Math.min(k, new Date(d.getFullYear(), d.getMonth()+1, 0).getDate())); return iso(d); };
const nice = s => day(s).toLocaleDateString('en-US', {month:'short', day:'numeric', ...(s.slice(0,4) !== today().slice(0,4) && {year:'numeric'})});
const isDate = s => /^\d{4}-\d\d-\d\d$/.test(s || '');

/* ---------- storage ---------- */
const store = {
  get(k, f) { try { return JSON.parse(localStorage.getItem('spirit.'+k)) ?? f; } catch { return f; } },
  set(k, v) { try { localStorage.setItem('spirit.'+k, JSON.stringify(v)); return true; } catch { return false; } },
};
let events = clean(store.get('events', []));
let conf = store.get('conf', null);
let sync = conf ? 'Not synced yet' : '';
let tab = 'today', kind = null;

function clean(a) { return Array.isArray(a) ? a.filter(e => e && typeof e.id === 'string' && typeof e.t === 'string' && Number.isFinite(e.at)) : []; }
function merge(a, b) { const m = new Map(); for (const e of [...a, ...b]) if (!m.has(e.id)) m.set(e.id, e); return [...m.values()].sort((x, y) => x.at - y.at || (x.id < y.id ? -1 : 1)); }
function add(e) {
  events = merge(events, [{id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), at: Date.now(), d: today(), ...e}]);
  if (!store.set('events', events)) toast('This browser is blocking storage, so this will be lost when you close the page.');
  render(); push();
}

/* ---------- state ---------- */
const byId = Object.fromEntries(SKILLS.map(s => [s.id, s]));
function live() { const gone = new Set(events.filter(e => e.t === 'del').map(e => e.ref)); return events.filter(e => e.t !== 'del' && !gone.has(e.id)); }
const rankXp = (s, r) => 25 * r * s.d;
const sesXp = e => (+e.m || 0) * 2 + ({yard:5, public:10}[e.p] || 0);
function derive() {
  const ev = live(), rank = {}, last = {}, care = CARE.map(c => ({...c}));
  SKILLS.forEach(s => rank[s.id] = s.start);
  let xp = 0, vet = false;
  for (const e of ev) {
    if (e.t === 'session' && byId[e.s]) { xp += sesXp(e); if (!last[e.s] || e.d > last[e.s]) last[e.s] = e.d; }
    if (e.t === 'rank' && byId[e.s] && e.r > rank[e.s]) { rank[e.s] = Math.min(5, e.r); xp += rankXp(byId[e.s], e.r); }
    if (e.t === 'vet') vet = !!e.v;
    if (e.t === 'item' && e.c) care.push({id: e.id, ...e.c, own: 1});
  }
  for (const e of ev) if (e.t === 'care') { const c = care.find(c => c.id === e.c); if (c && isDate(e.on) && (!c.last || e.on >= c.last)) { c.last = e.on; c.due = +c.m ? addMonths(e.on, +c.m) : ''; c.over = !+c.m; } }
  let lv = 1, left = xp; while (left >= 100 + 50*(lv-1)) { left -= 100 + 50*(lv-1); lv++; }
  return {ev, rank, last, xp, lv, left, next: 100 + 50*(lv-1), vet, care};
}
const title = lv => [[30,'Legend'],[24,'Headliner'],[18,'Showstopper'],[12,'Trusted partner'],[7,'Working dog'],[3,'Apprentice'],[1,'Rookie']].find(x => lv >= x[0])[1];
function locked(s, S) {
  const why = Object.entries(s.need || {}).filter(([k, r]) => S.rank[k] < r).map(([k, r]) => `${byId[k].name} at rank ${r}`);
  if (s.vet && !S.vet) why.push('vet clearance');
  return why.length ? 'Needs ' + why.join(' and ') : '';
}
function plan(S, k, d) {
  const past = S.ev.filter(e => e.t === 'session' && e.d < d), seen = {};
  past.forEach(e => { if (!seen[e.s] || e.d > seen[e.s]) seen[e.s] = e.d; });
  const jit = s => [...(d + s)].reduce((h, c) => (h*31 + c.charCodeAt(0)) >>> 0, 7) % 100 / 60;
  const pool = SKILLS.filter(s => S.rank[s.id] < 5 && s.id !== 'run' && !locked(s, S));
  const score = s => s.pri * 3 + Math.min(14, seen[s.id] ? gap(seen[s.id], d) : 5) * 1.5 + jit(s.id);
  const out = [];
  for (const b of k === 'office' ? ['base','manners','play','show'] : ['base','manners','play','base','show','manners']) {
    const c = pool.filter(s => s.b === b && !out.includes(s)).sort((x, y) => score(y) - score(x))[0]
           || pool.filter(s => !out.includes(s)).sort((x, y) => score(y) - score(x))[0];
    if (c) out.push(c);
  }
  return out;
}

/* ---------- views ---------- */
const pips = r => `<span class="pips" role="img" aria-label="Rank ${r} of 5">${[1,2,3,4,5].map(i => `<i class="${i <= r ? 'on' : ''}"></i>`).join('')}</span>`;
const TABS = {today:'Today', skills:'Skills', care:'Pet care', log:'Log'};
function render() {
  const S = derive();
  $('#lvl').textContent = `Level ${S.lv}, ${title(S.lv)}`;
  $('#xp').innerHTML = `<div class="bar"><i style="width:${100*S.left/S.next}%"></i></div><p>${S.next - S.left} XP to level ${S.lv+1}</p>`;
  $('#nav').innerHTML = Object.entries(TABS).map(([k, v]) => `<button data-tab="${k}" ${k === tab ? 'aria-current="page"' : ''}>${v}</button>`).join('');
  $('#main').innerHTML = {today: vToday, skills: vSkills, care: vCare, log: vLog}[tab](S);
}
function vToday(S) {
  const d = today(), wd = new Date().getDay(), k = kind || (wd >= 2 && wd <= 4 ? 'office' : 'home');
  const list = plan(S, k, d), mins = k === 'office' ? 10 : 12;
  const did = S.ev.filter(e => e.t === 'session' && e.d === d), total = did.reduce((a, e) => a + (+e.m || 0), 0);
  const week = new Set(S.ev.filter(e => e.t === 'session' && gap(e.d, d) < 7).map(e => e.d)).size;
  const due = S.care.filter(c => c.due && gap(d, c.due) <= 7).sort((a, b) => a.due < b.due ? -1 : 1);
  return `${conf ? '' : `<section class="panel"><p><b>Saved on this device only.</b> Connect GitHub to share it between your phone and laptop.</p><p style="margin-top:.7rem"><button class="btn alt" data-act="setup">Connect GitHub</button></p></section>`}
  ${due.length ? `<section><h2>Due soon</h2><ul class="list" style="margin-top:.7rem">${due.map(c => careRow(c, d)).join('')}</ul></section>` : ''}
  <section><div class="head"><div><h2>Today's training</h2><p class="mute">${list.length} blocks of ${mins} minutes${total ? `. ${total} done so far` : ''}</p></div>
  <div class="seg" role="group" aria-label="Type of day"><button data-kind="office" aria-pressed="${k === 'office'}">Office day</button><button data-kind="home" aria-pressed="${k === 'home'}">Home day</button></div></div>
  <ul class="list">${list.map(s => { const x = did.some(e => e.s === s.id); return `<li class="${x ? 'done' : ''}"><div class="grow"><h3>${esc(s.name)}</h3><p class="small mute">${esc(s.steps[S.rank[s.id]])}</p></div><button class="btn ${x ? 'quiet' : ''}" data-log="${s.id}" aria-label="${x ? 'Logged. Log again: ' : 'Log '}${esc(s.name)}">${x ? 'Logged' : 'Log it'}</button></li>`; }).join('')}</ul>
  <p class="mute small" style="margin-top:.7rem">${k === 'office' ? 'After a long day, let him out, water him, and play first. Then train.' : 'Spread these through the day. Stop each one while he still wants more.'} Trained ${week} of the last 7 days.</p></section>
  <section><h2>Fading these out</h2><p class="mute small" style="margin:.3rem 0 .8rem">Tap when it happens. The count is for the last 7 days, with the 7 before that.</p>
  <div class="grid">${Object.entries(HABITS).map(([h, n]) => { const c = (a, b) => S.ev.filter(e => e.t === 'habit' && e.k === h && gap(e.d, d) >= a && gap(e.d, d) < b).length; return `<button class="count" data-habit="${h}"><span>${esc(n)}</span><span class="mute small">${c(0,7)} this week, ${c(7,14)} before</span></button>`; }).join('')}</div></section>`;
}
function vSkills(S) {
  const T = SKILLS.filter(s => s.tesla), got = T.filter(s => S.rank[s.id] === 5).length;
  return `<section class="panel"><h3>Tesla's bar</h3><div class="bar"><i style="width:${100*got/T.length}%"></i></div><p>${got} of the ${T.length} skills she had mastered. Everything past that is his alone.</p></section>` +
  Object.entries(BRANCHES).map(([b, [n, sub]]) => `<section><div class="head"><div><h2>${n}</h2><p class="mute">${sub}</p></div></div><ul class="list">${SKILLS.filter(s => s.b === b).map(s => { const l = locked(s, S); return `<li><button class="skill" data-skill="${s.id}"><span class="grow"><b class="sn ${l ? 'lock' : ''}">${esc(s.name)}</b><span class="small mute">${esc(l || RANKS[S.rank[s.id]])}</span></span>${pips(S.rank[s.id])}</button></li>`; }).join('')}</ul></section>`).join('');
}
function careRow(c, d) {
  const n = c.due ? gap(d, c.due) : null;
  const w = c.over ? `Done ${nice(c.last)}` : n === null ? 'No date yet' : n < 0 ? `<span class="late">Was due ${nice(c.due)}</span>` : n === 0 ? '<span class="late">Due today</span>' : `Due ${nice(c.due)}, in ${n} day${n === 1 ? '' : 's'}`;
  return `<li><div class="grow"><b>${esc(c.pet)}: ${esc(c.name)}</b><p class="small">${w}</p>${c.note ? `<p class="small mute">${esc(c.note)}</p>` : ''}</div>${c.over ? '' : `<button class="btn quiet" data-care="${esc(c.id)}" aria-label="Mark done: ${esc(c.pet)} ${esc(c.name)}">Done</button>`}</li>`;
}
function vCare(S) {
  const d = today(), pets = [...new Set(S.care.map(c => c.pet))];
  return `${pets.map(p => `<section><h2>${esc(p)}</h2><ul class="list" style="margin-top:.7rem">${S.care.filter(c => c.pet === p).sort((a, b) => (a.due || '9') < (b.due || '9') ? -1 : 1).map(c => careRow(c, d)).join('')}</ul></section>`).join('')}
  <section class="row"><button class="btn alt" data-act="newcare">Add a date</button></section>
  <section class="panel"><h3>High-impact tricks</h3><p style="margin:.4rem 0 .8rem">${S.vet ? 'Unlocked. A vet has cleared Spirit for jumping and vaulting.' : 'Mid-air catches, bounces, vaults, and flips stay locked until a vet says his growth plates (the soft ends of growing bones) have closed.'}</p><button class="btn alt" data-act="vet">${S.vet ? 'Lock them again' : 'The vet cleared him'}</button></section>`;
}
function vLog(S) {
  const say = e => e.t === 'session' ? [byId[e.s]?.name || e.s, `${e.m} min, ${e.r} of 10 on the first cue, ${({home:'at home', yard:'in the yard', public:'in public'})[e.p] || ''}. +${sesXp(e)} XP${e.n ? '. ' + e.n : ''}`]
    : e.t === 'rank' ? [`${byId[e.s]?.name || e.s} reached rank ${e.r}`, `${RANKS[e.r] || ''}${byId[e.s] ? `. +${rankXp(byId[e.s], e.r)} XP` : ''}`]
    : e.t === 'habit' ? [HABITS[e.k] || e.k, ''] : e.t === 'care' ? [`${(S.care.find(c => c.id === e.c) || {}).pet || ''} ${(S.care.find(c => c.id === e.c) || {name:'care'}).name}`, `Done ${isDate(e.on) ? nice(e.on) : ''}`]
    : e.t === 'item' ? [`Added: ${e.c?.pet || ''} ${e.c?.name || ''}`, ''] : e.t === 'vet' ? [e.v ? 'High-impact tricks unlocked' : 'High-impact tricks locked', ''] : ['Entry', ''];
  const list = S.ev.slice().reverse().slice(0, 150);
  return `<section><div class="head"><div><h2>Log</h2><p class="mute">${S.xp} XP in all</p></div></div>
  ${list.length ? `<ul class="list">${list.map(e => { const [a, b] = say(e); return `<li><div class="grow"><b>${esc(a)}</b><p class="small mute">${isDate(e.d) ? nice(e.d) : ''}${b ? '. ' + esc(b) : ''}</p></div><button class="btn quiet" data-del="${esc(e.id)}" aria-label="Remove ${esc(a)}">Remove</button></li>`; }).join('')}</ul>` : '<p>Nothing yet. Log a block from Today and it shows up here.</p>'}</section>
  <section><h2>Saving</h2><p style="margin:.4rem 0 .9rem" id="sync">${esc(conf ? sync : 'Saved on this device only.')}</p><div class="row">${conf ? '<button class="btn" data-act="sync">Sync now</button>' : ''}<button class="btn alt" data-act="setup">${conf ? 'GitHub settings' : 'Connect GitHub'}</button><button class="btn quiet" data-act="export">Download a backup</button></div></section>`;
}

/* ---------- dialogs ---------- */
const dlg = $('#dlg');
function open(h) { dlg.innerHTML = h; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
const segs = (n, v, o) => `<div class="seg" role="group" data-seg="${n}">${o.map(([a, b]) => `<button type="button" data-v="${a}" aria-pressed="${a == v}">${b}</button>`).join('')}</div>`;
const segv = n => dlg.querySelector(`[data-seg="${n}"] [aria-pressed=true]`)?.dataset.v;
function dLog(id) {
  const s = byId[id], S = derive();
  open(`<h2 id="dlg-h">${esc(s.name)}</h2><div class="stack"><p>${esc(s.steps[Math.min(4, S.rank[id])])}</p>
  <div class="fld">Minutes${segs('m', 10, [[5,5],[10,10],[15,15],[20,20],[30,30]])}</div>
  <label><span>First-cue successes out of 10: <output id="rv">7</output></span><input type="range" id="r" min="0" max="10" value="7"></label>
  <div class="fld">Where${segs('p', 'home', [['home','Home'],['yard','Yard'],['public','Public']])}</div>
  <label>Note, if any<textarea id="n" rows="2" maxlength="400"></textarea></label>
  <div class="row end"><button class="btn quiet" data-act="close">Cancel</button><button class="btn" data-save="${id}">Save</button></div></div>`);
}
function dSkill(id) {
  const s = byId[id], S = derive(), r = S.rank[id], l = locked(s, S);
  const rec = S.ev.filter(e => e.t === 'session' && e.s === id).slice(-3), ready = rec.length === 3 && rec.every(e => e.r >= 8);
  open(`<h2 id="dlg-h">${esc(s.name)}</h2><div class="stack"><p class="mute">Cue: ${esc(s.cue)}. ${s.tesla ? 'Tesla had this one.' : ''}</p>
  ${l ? `<p class="warn">${esc(l)}.</p>` : ''}
  ${id === 'run' ? '<p class="warn">Keep runs short and on soft ground, and ask the vet about distance while he is still growing.</p>' : ''}
  <ol class="steps">${s.steps.map((t, i) => `<li class="${i < r ? 'on' : i === r ? 'now' : ''}">${esc(t)}</li>`).join('')}</ol>
  ${r < 5 && !l ? `<div class="panel"><h3>Test for rank ${r+1}</h3><p style="margin:.35rem 0 .8rem">${esc(TESTS[r])}${ready ? ' His last three sessions say he is ready.' : ''}</p><button class="btn" data-rank="${id}">He passed</button></div>` : r === 5 ? '<p class="panel"><b>Mastered.</b> Run it once a week so it stays sharp.</p>' : ''}
  <div class="row end"><button class="btn quiet" data-act="close">Close</button>${l ? '' : `<button class="btn alt" data-log="${id}">Log a session</button>`}</div></div>`);
}
function dCare(id) {
  const c = derive().care.find(c => c.id === id);
  open(`<h2 id="dlg-h">${esc(c.pet)}: ${esc(c.name)}</h2><div class="stack"><label>Date given<input type="date" id="on" value="${today()}" max="${today()}"></label><p class="mute">${+c.m ? `The next one is set for ${+c.m === 1 ? 'one month' : c.m + ' months'} later.` : 'This one does not repeat.'}</p><div class="row end"><button class="btn quiet" data-act="close">Cancel</button><button class="btn" data-savecare="${esc(id)}">Save</button></div></div>`);
}
function dNew() {
  open(`<h2 id="dlg-h">Add a date</h2><div class="stack"><label>Pet<select id="pet"><option>Spirit</option><option>Willow</option><option>Tilly</option></select></label><label>What<input id="what" maxlength="80"></label><label>Due<input type="date" id="due"></label><label>Repeats<select id="mo"><option value="0">Never</option><option value="1">Every month</option><option value="3">Every 3 months</option><option value="6">Every 6 months</option><option value="8">Every 8 months (Seresto collar)</option><option value="12">Every year</option></select></label><div class="row end"><button class="btn quiet" data-act="close">Cancel</button><button class="btn" data-act="savenew">Save</button></div></div>`);
}
function dSetup() {
  open(`<h2 id="dlg-h">Connect GitHub</h2><div class="stack"><p>Do steps 1 and 2 once. Then do step 3 on each device.</p>
  <ol class="setup"><li><a href="https://github.com/new?name=spirit-log&visibility=private" target="_blank" rel="noopener">Create a private repo</a> named <b>spirit-log</b>. Turn on "Add README".</li>
  <li><a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">Create a fine-grained token</a>, a key that only opens what you choose. Pick <b>Only select repositories</b>, then <b>spirit-log</b>. Under permissions, set <b>Contents</b> to <b>Read and write</b>. Save it in your password manager.</li>
  <li>Paste it here.</li></ol>
  <label>Repo<input id="repo" value="${esc(conf?.repo || 'cameronfarvin/spirit-log')}" autocapitalize="off" autocomplete="off" spellcheck="false"></label>
  <label>Token<input id="token" type="password" autocomplete="off" placeholder="${conf ? 'Saved. Paste a new one to replace it' : 'github_pat_...'}"></label>
  <p class="mute small">The token stays in this browser and is sent only to GitHub.</p><p id="msg" class="late" role="alert"></p>
  <div class="row end">${conf ? '<button class="btn quiet" data-act="forget">Disconnect</button>' : ''}<button class="btn quiet" data-act="close">Cancel</button><button class="btn" data-act="connect">Connect</button></div></div>`);
}

/* ---------- GitHub ---------- */
const FILE = 'spirit.json';
async function gh(path, opt = {}, c = conf) {
  return fetch(`https://api.github.com/repos/${c.repo}${path}`, {cache: 'no-store', ...opt, headers: {Accept: 'application/vnd.github+json', Authorization: `Bearer ${c.token}`, 'X-GitHub-Api-Version': '2022-11-28', ...(opt.headers || {})}});
}
const enc = s => { let b = ''; for (const x of new TextEncoder().encode(s)) b += String.fromCharCode(x); return btoa(b); };
const dec = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
function why(st) { return st === 401 ? 'GitHub did not accept the token. It may have expired. Create a new one.' : st === 403 ? 'The token cannot write here. Set Contents to "Read and write".' : st === 404 ? 'GitHub cannot find that repo with this token. Check the name and that the token includes it.' : `GitHub answered with an error (${st}). Your entries are safe on this device.`; }
async function round() {
  for (let i = 0; i < 4; i++) {
    const g = await gh(`/contents/${FILE}`); let sha, remote = [];
    if (g.ok) {
      const j = await g.json(); sha = j.sha;
      let text;
      if (j.encoding === 'base64' && j.content) text = dec(j.content);
      else { const raw = await gh(`/contents/${FILE}`, {headers: {Accept: 'application/vnd.github.raw+json'}}); if (!raw.ok) throw Error(why(raw.status)); text = await raw.text(); }
      // Never overwrite a file that cannot be read.
      let data; try { data = JSON.parse(text); } catch { throw Error('spirit.json in the repo is damaged, so nothing was overwritten. Restore an earlier version on GitHub.'); }
      if (!Array.isArray(data?.events)) throw Error('spirit.json in the repo is not in the expected form, so nothing was overwritten.');
      remote = clean(data.events);
    } else if (g.status !== 404) throw Error(why(g.status));
    const before = events.length;
    events = merge(remote, events); store.set('events', events);
    if (events.length !== before && !dlg.open) render();
    if (sha && events.length === remote.length) return;
    const p = await gh(`/contents/${FILE}`, {method: 'PUT', body: JSON.stringify({message: `Spirit log, ${today()}`, content: enc(JSON.stringify({v: 1, events}, null, 1)), ...(sha && {sha})})});
    if (p.ok) return;
    if (p.status !== 409 && p.status !== 422) throw Error(why(p.status));
    await new Promise(r => setTimeout(r, 400 * (i + 1)));
  }
  throw Error('Another device was saving at the same time. Try Sync now again.');
}
let busy = false, again = false, timer;
function status(t) { sync = t; const el = $('#sync'); if (el) el.textContent = t; }
async function doSync() {
  if (!conf) return; if (busy) { again = true; return; }
  busy = true; status('Saving to GitHub...');
  try { await round(); status(`Saved to GitHub at ${new Date().toLocaleTimeString('en-US', {hour:'numeric', minute:'2-digit'})}.`); }
  catch (e) { const m = e instanceof TypeError ? 'No connection. Saved on this device, and it will sync later.' : e.message; status(m); if (!(e instanceof TypeError)) toast(m); }
  busy = false; if (again) { again = false; doSync(); }
}
function push() { if (conf) { clearTimeout(timer); timer = setTimeout(doSync, 1200); } }
async function connect() {
  const c = {repo: $('#repo').value.trim().replace(/^https:\/\/github\.com\//, '').replace(/(\.git)?\/?$/, ''), token: $('#token').value.trim() || conf?.token || ''}, msg = $('#msg');
  if (!/^[\w.-]+\/[\w.-]+$/.test(c.repo)) return msg.textContent = 'Write the repo as name/repo.';
  if (!c.token) return msg.textContent = 'Paste the token first.';
  msg.textContent = 'Checking...';
  try {
    const r = await gh('', {}, c); if (!r.ok) return msg.textContent = why(r.status);
    if ((await r.json()).private === false) return msg.textContent = 'That repo is public, so anyone could read the log. Make it private, then connect.';
  } catch { return msg.textContent = 'Could not reach GitHub. Check your connection.'; }
  conf = c; store.set('conf', c); dlg.close(); render(); await doSync(); render();
}

/* ---------- actions ---------- */
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3200); }
function gain(e, m) { const a = derive().lv; add(e); const b = derive().lv; toast(b > a ? `Level ${b}! ${title(b)}.` : m); }
const acts = {
  close: () => dlg.close(), setup: dSetup, newcare: dNew, connect, sync: doSync,
  vet: () => { const v = !derive().vet; if (!v || confirm('Has a vet confirmed his growth plates have closed?')) add({t: 'vet', v}); },
  forget: () => { conf = null; try { localStorage.removeItem('spirit.conf'); } catch {} dlg.close(); render(); toast('Disconnected. The log is still on this device.'); },
  savenew: () => { const name = $('#what').value.trim(), due = $('#due').value; if (!name) return $('#what').focus(); add({t: 'item', c: {pet: $('#pet').value, name, due, m: +$('#mo').value, note: ''}}); dlg.close(); },
  export: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({v: 1, events}, null, 1)], {type: 'application/json'})); a.download = `spirit-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3); },
};
document.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) { if (ev.target === dlg) { const r = dlg.getBoundingClientRect(); if (ev.clientY < r.top || ev.clientY > r.bottom || ev.clientX < r.left || ev.clientX > r.right) dlg.close(); } return; }
  const x = b.dataset, sg = b.closest('[data-seg]');
  if (sg) return sg.querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', o === b));
  if (x.tab) { tab = x.tab; render(); const y = $('.hero').offsetHeight; scrollTo(0, Math.min(scrollY, y - (innerWidth < 736 ? 90 : 0))); }
  else if (x.kind) { kind = x.kind; render(); }
  else if (x.log) dLog(x.log);
  else if (x.skill) dSkill(x.skill);
  else if (x.care) dCare(x.care);
  else if (x.habit) { add({t: 'habit', k: x.habit}); toast('Counted. You can remove it in Log.'); }
  else if (x.save) { const e = {t: 'session', s: x.save, m: +segv('m'), r: +$('#r').value, p: segv('p'), n: $('#n').value.trim()}; dlg.close(); gain(e, `+${sesXp(e)} XP`); }
  else if (x.rank) { const s = byId[x.rank], r = derive().rank[x.rank] + 1; dlg.close(); gain({t: 'rank', s: s.id, r}, `${s.name}: ${RANKS[r]}. +${rankXp(s, r)} XP`); }
  else if (x.savecare) { const on = $('#on').value; if (!isDate(on)) return; dlg.close(); add({t: 'care', c: x.savecare, on}); }
  else if (x.del) { if (confirm('Remove this entry?')) add({t: 'del', ref: x.del}); }
  else if (x.act) acts[x.act]();
});
document.addEventListener('input', e => { if (e.target.id === 'r') $('#rv').textContent = e.target.value; });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { if (!dlg.open) render(); doSync(); } else if (timer && conf) { clearTimeout(timer); doSync(); } });
addEventListener('online', doSync);
addEventListener('storage', e => { if (e.key === 'spirit.events') { events = merge(events, clean(store.get('events', []))); if (!dlg.open) render(); } });
render(); doSync().then(() => { if (conf && !dlg.open) render(); });
