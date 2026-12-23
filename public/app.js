import {choices,defaultAvatar,cleanAvatar,character} from './characters.js';
import {unlockAudio,playSound,playCaromEvent} from './audio.js';

const icons={
  home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  grid:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  coin:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 3v3m9 6h-3m-6 9v-3m-9-6h3"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4m.1 3h.01"/>',
  arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  play:'<path d="m8 5 12 7-12 7z"/>',
  spark:'<path d="m12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  chevron:'<path d="m9 18 6-6-6-6"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  back:'<path d="M19 12H5m6-6-6 6 6 6"/>',
  trophy:'<path d="M8 3h8v7a4 4 0 0 1-8 0zM8 5H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4m-4 2v5m-5 2h10"/>',
  character:'<path d="M8 3c-3 2-4 6-3 11l4 6h6l4-6c1-5 0-9-3-11z"/><path d="M8 10h2m4 0h2m-7 6q3 3 6 0"/>'
};
const icon=(name,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||''}</svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const spots={0:[],1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
function pips(n,x,y,space,r,color) {
  return spots[n].map(([a,b])=>`<circle cx="${x+a*space}" cy="${y+b*space}" r="${r}" fill="${color}"/>`).join('');
}
function tile(x,y,a,b,rot=0,scale=1,id='ivory') {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">
    <rect x="-35" y="-69" width="76" height="148" rx="12" fill="#b9a5ab"/>
    <rect x="-38" y="-75" width="76" height="146" rx="12" fill="url(#${id})" stroke="#fff5e5" stroke-width="1.5"/>
    <path d="M-31 -2 H31" stroke="#bcaeaa" stroke-width="2"/>
    ${pips(a,0,-39,17,5.4,'#29233e')}${pips(b,0,34,17,5.4,'#29233e')}
  </g>`;
}
function card(x,y,rank,suit,rot=0,scale=1,id='ivory') {
  const color=['♥','♦'].includes(suit)?'#d83f65':'#282140';
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">
    <rect x="-47" y="-66" width="96" height="136" rx="10" fill="#ae9da9"/>
    <rect x="-49" y="-71" width="96" height="136" rx="10" fill="url(#${id})" stroke="#fff6eb" stroke-width="1.4"/>
    <g fill="${color}" font-family="Georgia,serif" font-weight="bold">
      <text x="-39" y="-45" font-size="23">${rank}</text><text x="-38" y="-27" font-size="19">${suit}</text>
      <text text-anchor="middle" y="22" font-size="60">${suit}</text>
      <g transform="rotate(180)"><text x="-39" y="-45" font-size="23">${rank}</text><text x="-38" y="-27" font-size="19">${suit}</text></g>
    </g></g>`;
}
function chip(x,y,scale=1,color='#eab35f') {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <ellipse cy="7" rx="31" ry="13" fill="#6c3e30"/>
    <ellipse rx="31" ry="13" fill="${color}" stroke="#ffe5b0" stroke-width="1.5"/>
    <ellipse rx="24" ry="9" fill="none" stroke="#fff2d1" stroke-width="3" stroke-dasharray="8 5"/>
    <ellipse rx="17" ry="6" fill="none" stroke="#fff2d1" stroke-width="1.4"/>
  </g>`;
}
function art(kind) {
  const hero=kind==='hero', w=hero?520:520, h=hero?300:205, id='art-'+kind;
  const colors=hero?['#5133aa','#8854e8','#ad7bfa']:kind==='domino'?['#e3a445','#ffd98b','#ffebba']:kind==='carom'?['#304f93','#487fcb','#8abcf0']:['#0e665e','#219582','#64bd9d'];
  let shapes='';
  if(hero) shapes=`<g opacity=".45" fill="none" stroke="#dfc5ff" stroke-width="1.1">
      <ellipse cx="285" cy="154" rx="219" ry="111" transform="rotate(-15 285 154)"/>
      <ellipse cx="285" cy="154" rx="250" ry="130" transform="rotate(-15 285 154)"/>
      <ellipse cx="285" cy="154" rx="180" ry="90" transform="rotate(-15 285 154)"/>
    </g>
    <g fill="#f5e4ff"><path d="m75 72 3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/><path d="m430 38 2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><circle cx="104" cy="226" r="3"/><circle cx="457" cy="200" r="2.5"/></g>
    <ellipse cx="294" cy="253" rx="153" ry="24" fill="#2d1a6c" opacity=".35"/>
    <g filter="url(#${id}-shadow)">
      ${card(310,130,'A','♠',15,1.05,id+'-ivory')}
      ${card(275,129,'A','♥',-5,1.05,id+'-ivory')}
      ${tile(204,153,5,4,-27,1.12,id+'-ivory')}
    </g>
    ${chip(373,238,1.05)}${chip(378,229,1.05)}${chip(374,220,1.05)}`;
  else if(kind==='domino') shapes=`<g stroke="#a76422" opacity=".18" fill="none">
      <circle cx="257" cy="102" r="120"/><circle cx="257" cy="102" r="148"/><circle cx="257" cy="102" r="176"/>
      <path d="M0 170 520 30M0 197 520 57"/>
    </g><ellipse cx="261" cy="179" rx="131" ry="15" fill="#a46b26" opacity=".22"/>
    <g filter="url(#${id}-shadow)">${tile(308,102,3,6,27,.93,id+'-ivory')}${tile(235,105,5,4,-27,1,id+'-ivory')}</g>
    <g fill="#fff1c3"><path d="m111 54 3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/><circle cx="402" cy="143" r="3"/></g>`;
  else if(kind==='carom') shapes=`<g fill="none" stroke="#d0eaff" opacity=".25"><ellipse cx="260" cy="102" rx="195" ry="80"/><ellipse cx="260" cy="102" rx="215" ry="94"/></g>
    <g transform="rotate(-8 260 104)" filter="url(#${id}-shadow)">
      <rect x="105" y="35" width="310" height="140" rx="20" fill="#ad7541" stroke="#e7c27b" stroke-width="3"/>
      <rect x="117" y="47" width="286" height="116" rx="10" fill="#226eae" stroke="#73bbec" stroke-width="3"/>
      <g><circle cx="193" cy="106" r="13" fill="#fff1d1"/><circle cx="267" cy="84" r="13" fill="#efc342"/><circle cx="324" cy="123" r="13" fill="#df4e55"/></g>
      <path d="M105 146 L181 112" stroke="#e8b96b" stroke-width="6" stroke-linecap="round"/>
    </g>`;
  else shapes=`<g stroke="#b5f3cf" opacity=".2" fill="none">
    <ellipse cx="262" cy="110" rx="170" ry="74"/><ellipse cx="262" cy="110" rx="198" ry="91"/><ellipse cx="262" cy="110" rx="225" ry="108"/></g>
    <ellipse cx="263" cy="183" rx="130" ry="14" fill="#063e39" opacity=".35"/>
    <g filter="url(#${id}-shadow)">${card(289,95,'A','♠',20,.88,id+'-ivory')}${card(236,95,'A','♥',-13,.88,id+'-ivory')}</g>
    ${chip(344,167,.85,'#e9a95a')}${chip(346,160,.85,'#e9a95a')}`;
  return `<svg class="art-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="${id}-bg" x1="0" x2="1" y1="0" y2="1"><stop stop-color="${colors[0]}"/><stop offset=".58" stop-color="${colors[1]}"/><stop offset="1" stop-color="${colors[2]}"/></linearGradient>
      <linearGradient id="${id}-ivory" x1="0" x2=".8" y1="0" y2="1"><stop stop-color="#fffdf4"/><stop offset=".6" stop-color="#f7ecda"/><stop offset="1" stop-color="#e9d7bd"/></linearGradient>
      <filter id="${id}-shadow" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="5" dy="10" stdDeviation="7" flood-color="#282038" flood-opacity=".32"/></filter>
    </defs><rect width="${w}" height="${h}" fill="url(#${id}-bg)"/>${shapes}</svg>`;
}
const games={
  domino:{name:'Dominó',desc:'Conecta las fichas y sé el primero en quedarte sin ellas.',tag:'Estrategia',rules:'Une una ficha a cualquiera de los extremos de la mesa. Si no puedes jugar, roba del montón o pasa cuando esté vacío. Gana quien se queda sin fichas o suma menos puntos si la partida se bloquea.'},
  poker:{name:'Póker',desc:'Lee la mesa y forma la mejor mano de Texas Hold’em.',tag:'Cartas',rules:'Pide al crupier que reparta dos cartas privadas. Se revelan hasta cinco cartas comunes. Puedes pasar, igualar, subir 10 fichas o retirarte.'},
  carom:{name:'Billar de carambola',desc:'Mantén el clic en la mesa, apunta, elige el efecto y suelta para golpear las dos bolas.',tag:'Precisión',rules:'Cada jugador usa su bola blanca o amarilla. Mantén oprimido el clic en cualquier parte de la mesa: el taco se carga hacia atrás hasta la potencia máxima. Mientras sostienes el clic puedes seguir apuntando. Al soltar, el taco golpea con la potencia acumulada. En Efecto pulsa la bola para pegarle arriba, abajo o a los lados. El marcador de arriba muestra las carambolas de cada jugador. Golpea ambas bolas restantes con tu bola para sumar un punto. Si marcas, repites turno. Gana quien llegue a cinco puntos.'}
};
let state=null, token=localStorage.getItem('mesa-token'), page='inicio', modal=null, selectedGame='domino', selectedTile=null, busy=false, lastJSON='', avatarDraft=null;
let caromHall=null, hallTurn=null, lastHallShot=null, clockTimer=0, timeoutSent=0;
const HALL_NAMES=['Lucía','Mateo','Sofía','Diego','Valeria','Andrés','Camila','Bruno','Elena'];
const HALL_AGES=[24,31,27,35,22,29,33];
const TURN_OPTIONS=[10,20,30], TIMER_KEY='mesa-carom-timer', AGE_KEY='mesa-age';
function readTurnSeconds() {
  const n=Math.floor(Number(localStorage.getItem(TIMER_KEY)));
  return TURN_OPTIONS.includes(n)?n:20;
}
let caromTurnSeconds=readTurnSeconds();
function setCaromTurnSeconds(value) {
  const n=Math.floor(Number(value));
  if(!TURN_OPTIONS.includes(n)) return caromTurnSeconds;
  caromTurnSeconds=n; localStorage.setItem(TIMER_KEY,String(n));
  if(hallTurn) hallTurn.endsAt=Date.now()+n*1000;
  return caromTurnSeconds;
}
function userAge() {
  const n=Math.floor(Number(localStorage.getItem(AGE_KEY)));
  return Number.isFinite(n)&&n>=8&&n<=99?n:28;
}
function playerAge(p) {
  const n=Math.floor(Number(p?.age));
  if(Number.isFinite(n)&&n>=8) return n;
  return p?.bot?26:userAge();
}
function randomCaromShot(rng=Math.random) {
  const unit=()=>Math.max(0,Math.min(1,Number(rng())||0));
  return {type:'shoot',angle:unit()*Math.PI*2,power:Math.max(.1,Math.min(1,.28+unit()*.72)),
    spinX:(unit()*2-1)*.35,spinY:(unit()*2-1)*.35};
}
function expireCaromTurn(g,rng=Math.random) {
  if(!g||g.status&&g.status!=='playing') return null;
  const player=g.turn||0, shot=randomCaromShot(rng);
  g.lastShot=shot; g.shot=(g.shot||0)+1; g.timedOut=true;
  g.turn=1-player;
  return shot;
}
function formatTurnClock(ms) {
  const total=Math.max(0,Math.ceil(ms/1000));
  return `${String(Math.floor(total/60)).padStart(2,'0')}:${String(total%60).padStart(2,'0')}`;
}
const LEVEL_KEY='mesa-levels';
const blankLevels=()=>({domino:{level:0,xp:0},poker:{level:0,xp:0},carom:{level:0,xp:0}});
function readLevels() {
  const base=blankLevels();
  try {
    const saved=JSON.parse(localStorage.getItem(LEVEL_KEY)||'null');
    if(saved&&typeof saved==='object') for(const kind of Object.keys(base)) {
      const row=saved[kind]||{};
      const level=Math.floor(Number(row.level));
      base[kind]={level:Number.isFinite(level)?Math.max(0,level):0,xp:Math.max(0,Math.floor(Number(row.xp)||0))};
    }
  } catch {}
  return base;
}
let levels=readLevels();
normalizeLevels();
let awardedGame='';
let seenScores=[0,0];
let scoreRevealFrame=0;
const COIN_KEY='mesa-coins', AWARD_KEY='mesa-coin-award', START_COINS=100;
function readCoins() {
  const raw=localStorage.getItem(COIN_KEY);
  const saved=Number(raw);
  if(raw!=null&&raw!==''&&Number.isFinite(saved)&&saved>=0) return Math.floor(saved);
  localStorage.setItem(COIN_KEY,String(START_COINS));
  return START_COINS;
}
let coins=readCoins();
function saveCoins() {localStorage.setItem(COIN_KEY,String(coins));}
function coinBar() {
  return `<div class="coin-bar" aria-label="Monedas globales"><span class="coin-bar-icon">${icon('coin',18)}</span><strong>${coins.toLocaleString('es')}</strong><small>monedas</small></div>`;
}
function playerFace() {
  const avatar=state?.user?.avatar;
  if(!avatar||typeof avatar!=='object') return '<span class="level-panel-placeholder" aria-hidden="true"></span>';
  return `<span class="level-panel-avatar">${character(avatar)}</span>`;
}
function caromLevelPanel() {
  const level=levelOf('carom'), need=xpNeeded(level), missing=Math.max(0,need-xpOf('carom'));
  return `<aside class="carom-level-panel" aria-label="Progreso de carambola">${playerFace()}<div><strong>eres nivel ${level}</strong><small>Faltan ${missing} XP para el nivel ${level+1}</small></div></aside>`;
}
function xpNeeded(level) {return 100*Math.max(1,Math.ceil((Math.max(0,level)+1)/10));}
function xpAccumulated(level) {let total=0; for(let i=0;i<level;i++) total+=xpNeeded(i); return total;}
function levelOf(kind) {return levels[kind]?.level||0;}
function xpOf(kind) {return levels[kind]?.xp||0;}
function saveLevels() {localStorage.setItem(LEVEL_KEY,JSON.stringify(levels));}
function levelMap() {return Object.fromEntries(Object.keys(games).map(kind=>[kind,levelOf(kind)]));}
function normalizeLevels() {
  for(const kind of Object.keys(levels)) {
    const row=levels[kind];
    while(row.xp>=xpNeeded(row.level)) {row.xp-=xpNeeded(row.level); row.level++;}
  }
  saveLevels();
}
function syncLevels() {
  if(!token||typeof fetch!=='function') return;
  request('levels',{levels:levelMap()}).catch(()=>{});
}
function addGameXp(kind,amount) {
  const row=levels[kind]||{level:0,xp:0};
  row.xp+=amount;
  while(row.xp>=xpNeeded(row.level)) {row.xp-=xpNeeded(row.level); row.level++;}
  levels[kind]=row; saveLevels();
}
function opponentLevel(r) {
  const others=(r?.players||[]).filter((_,i)=>i!==r.me);
  if(!others.length) return 0;
  return Math.max(...others.map(p=>Math.max(0,Math.floor(Number(p.level)||0))));
}
function matchXp(myLevel,rivalLevel) {
  const gap=rivalLevel-myLevel;
  if(gap<=2) return 50;
  return 50+Math.min(40,Math.round(gap*0.4));
}
function levelBadge(kind) {
  const level=levelOf(kind), xp=xpOf(kind), need=xpNeeded(level), pct=Math.max(0,Math.min(100,Math.round(xp/need*100)));
  return `<span class="game-progress" aria-label="Nivel ${level}, ${xp} de ${need} XP"><span class="game-level">Nivel ${level}</span><span class="xp-meter"><i style="width:${pct}%"></i></span><small>${xp}/${need} XP</small></span>`;
}
function awardFinishedGame() {
  const r=state?.room, g=r?.game;
  if(!g||g.status!=='finished'||!levels[r.kind]) return;
  const key=`${r.code}:${r.kind}:${(g.winners||[]).join(',')}:${g.scores?g.scores.join('-'):g.board?.length||0}`;
  if(awardedGame===key||localStorage.getItem(AWARD_KEY)===key) return;
  awardedGame=key;
  localStorage.setItem(AWARD_KEY,key);
  const win=!!g.winners?.includes(r.me);
  addGameXp(r.kind,matchXp(levelOf(r.kind),opponentLevel(r)));
  coins=Math.max(0,coins+(win?30:8));
  saveCoins();
  syncLevels();
}
const CUE_RADIUS=13, CUE_GAP=1.5, CUE_LENGTH=318, MAX_PULL=150, MIN_POWER=.1, CHARGE_MS=1300, CUE_HIT=28;
const TABLE_W=1000, TABLE_H=500;
const TABLE_VIEW={x:-52,y:-52,w:1104,h:604};
let aim=0, pull=0, charging=false, chargeStart=0, chargeFrame=0, spinX=0, spinY=0, spinning=false, animationFrame=0, dealTimer=0;
const app=document.querySelector('#app'), modalRoot=document.querySelector('#modal-root');
const navItems=[['inicio','home','Inicio'],['juegos','grid','Juegos'],['salas','users','Salas'],['personaje','character','Mi personaje'],['perfil','user','Mi perfil']];
function logo() {
  return `<div class="brand-mark"><svg viewBox="0 0 40 40" aria-hidden="true"><g transform="rotate(-30 20 20)"><rect x="12" y="5" width="16" height="30" rx="4" fill="#fff3d3"/><path d="M14 20h12" stroke="#7660ba" stroke-width="1.5"/><g fill="#47357c"><circle cx="17" cy="11" r="1.7"/><circle cx="23" cy="16" r="1.7"/><circle cx="17" cy="25" r="1.7"/><circle cx="23" cy="30" r="1.7"/><circle cx="20" cy="27.5" r="1.5"/></g></g></svg></div>`;
}
function sidebar() {
  const u=state.user;
  return `<aside class="sidebar">
    <button class="brand" data-nav="inicio">${logo()}<span>Mesa<span class="brand-accent">Club</span><small>JUEGOS ONLINE</small></span></button>
    <div class="nav-label">MENÚ PRINCIPAL</div>
    <nav>${navItems.map(([id,ic,label])=>`<button class="nav-item ${page===id?'active':''}" data-nav="${id}">${icon(ic)}<span>${label}</span>${page===id?'<i></i>':''}</button>`).join('')}</nav>
    <div class="sidebar-bottom">
      <div class="balance-card"><div class="balance-icon">${icon('coin',23)}</div><div><small>Puntos del club</small><strong>${u.points.toLocaleString('es')} <span>pts</span></strong></div></div>
      <button class="help-link" data-modal="help">${icon('help',19)} Ayuda y reglas</button>
    </div>
  </aside>`;
}
function topbar() {
  const label=page==='mesa'?'Mesa de juego':page==='sala-carom'?'Sala de carambola':navItems.find(n=>n[0]===page)?.[2]||'Inicio';
  return `<header class="topbar"><div class="crumb"><span>Club</span>${icon('chevron',14)}<strong>${label}</strong></div>
    <button class="user-button" data-nav="personaje"><span class="avatar portrait-mini">${character(state.user.avatar)}</span><span class="user-name">${esc(state.user.name)}<small>Mi personaje</small></span>${icon('chevron',15)}</button></header>`;
}
function hero() {
  return `<section class="hero">
    <div class="hero-copy"><div class="eyebrow">${icon('spark',15)} CLUB DE JUEGOS</div>
      <h1>Tu próxima partida<br>empieza aquí.</h1>
      <p>Juega a tus clásicos favoritos, comparte mesa y disfruta cada partida.</p>
      <div class="hero-actions"><button class="btn light" data-nav="juegos">Ver juegos ${icon('arrow',18)}</button>
      <button class="btn outline-light" data-modal="create">${icon('plus',18)} Crear sala</button></div>
    </div><div class="hero-art">${art('hero')}</div>
  </section>`;
}
function gameCard(kind) {
  const g=games[kind];
  return `<article class="game-card"><button class="game-image" data-game="${kind}" aria-label="Ver ${g.name}">${art(kind)}<span class="image-tag">${icon('users',14)} Multijugador</span></button>
    <div class="game-info"><div><div class="game-title"><h3>${g.name}</h3><span class="category">${g.tag}</span>${levelBadge(kind)}</div><p>${g.desc}</p></div>
      <button class="round-play" data-game="${kind}" aria-label="Jugar a ${g.name}">${icon('arrow',20)}</button></div></article>`;
}
function catalog(home=false) {
  return `${home?hero():''}<section class="catalog"><div class="section-heading"><div><div class="kicker">${home?'EL CATÁLOGO':'JUEGOS DEL CLUB'}</div><h2>${home?'Explora los juegos':'Todos los juegos'}</h2></div>
    ${home?`<button class="text-link" data-nav="juegos">Ver catálogo ${icon('arrow',17)}</button>`:''}</div>
    <div class="game-grid">${Object.keys(games).map(gameCard).join('')}</div>
  </section>${home?lobby(true):''}`;
}
function hallFace(avatar) {
  if(!avatar||typeof avatar!=='object') return '<span class="hall-placeholder" aria-hidden="true"></span>';
  return character(avatar);
}
function avatar3d(avatar,side='left') {
  const ready=avatar&&typeof avatar==='object';
  const v=ready?cleanAvatar(avatar):null;
  return `<div class="avatar-3d ${ready?'':'is-placeholder'}" data-avatar-3d data-model="${ready?'placeholder':'missing'}" ${v?`data-skin="${esc(v.skin)}" data-outfit="${esc(v.outfit)}"`:''}>
    <div class="avatar-3d-stage">
      <i class="a3d-shadow"></i>
      <i class="a3d-leg left"></i><i class="a3d-leg right"></i>
      <i class="a3d-body"></i>
      <span class="a3d-head">${ready?character(v):'<span class="hall-placeholder" aria-hidden="true"></span>'}</span>
    </div>
    <i class="player-cue ${side}" aria-hidden="true"></i>
  </div>`;
}
function makeHallBot(i) {
  return {
    id:'bot-carom-'+i,
    name:HALL_NAMES[i%HALL_NAMES.length],
    avatar:{
      skin:choices.skin[i%choices.skin.length],
      hair:choices.hair[(i+1)%choices.hair.length],
      hairColor:choices.hairColor[(i+2)%choices.hairColor.length],
      outfit:choices.outfit[(i+3)%choices.outfit.length],
      accessory:choices.accessory[i%choices.accessory.length]
    },
    level:(i*3+1)%12,
    age:HALL_AGES[i%HALL_AGES.length],
    score:0,
    bot:true,
    kind:'bot'
  };
}
function createCaromHall() {
  return {kind:'carom',capacity:8,source:'bots',occupants:Array.from({length:7},(_,i)=>makeHallBot(i))};
}
function hallOccupants() {
  if(!caromHall) caromHall=createCaromHall();
  const you={id:token||'you',name:state.user.name,avatar:state.user.avatar,level:levelOf('carom'),age:userAge(),score:0,bot:false,you:true,kind:'player'};
  return [you,...caromHall.occupants.map(p=>({...p,you:false,kind:p.bot?'bot':'player',score:p.score||0,age:playerAge(p)}))];
}
function armHallTurn() {
  const people=hallOccupants();
  if(!hallTurn) hallTurn={index:0,endsAt:Date.now()+caromTurnSeconds*1000};
  hallTurn.index=((hallTurn.index%people.length)+people.length)%people.length;
  return hallTurn;
}
function expireHallTurn(now=Date.now()) {
  const people=hallOccupants(), turn=armHallTurn();
  if(now<turn.endsAt) return null;
  lastHallShot=randomCaromShot();
  turn.index=(turn.index+1)%people.length;
  turn.endsAt=now+caromTurnSeconds*1000;
  return lastHallShot;
}
function caromScoreboard(players,opts={}) {
  const left=players[0]||{}, right=players[1]||players[0]||{};
  const timer=opts.timer??formatTurnClock((opts.endsAt||0)-Date.now());
  return `<div class="carom-scoreboard" aria-label="Marcador por uno">
    <div class="scoreboard-player left ${opts.turn===0?'current':''}">
      <span class="scoreboard-face">${hallFace(left.avatar)}</span>
      <div><strong>${esc(left.name||'')}</strong><small>${playerAge(left)} años</small></div>
      <b class="scoreboard-points" data-score-player="0">${left.score??0}</b>
    </div>
    <div class="scoreboard-center">
      <span class="scoreboard-kicker">Por uno</span>
      <strong class="turn-timer" data-turn-timer>${timer}</strong>
      <small>${opts.seconds||caromTurnSeconds} s por turno</small>
    </div>
    <div class="scoreboard-player right ${opts.turn===1?'current':''}">
      <b class="scoreboard-points" data-score-player="1">${right.score??0}</b>
      <div><strong>${esc(right.name||'')}</strong><small>${playerAge(right)} años</small></div>
      <span class="scoreboard-face">${hallFace(right.avatar)}</span>
    </div>
    ${players.length>2?`<div class="scoreboard-roster">${players.map((p,i)=>`<span class="scoreboard-chip ${opts.turn===i?'current':''}"><em>${esc(p.name)}</em><b class="scoreboard-points">${p.score??0}</b></span>`).join('')}</div>`:''}
  </div>`;
}
function hallUserCard(p) {
  return `<article class="lobby-user ${p.you?'you':''}" data-hall-player="${esc(p.id)}" data-source="${p.kind}">
    <span class="lobby-user-face">${hallFace(p.avatar)}</span>
    <div><strong>${esc(p.name)}${p.you?' · tú':''}</strong><small>${playerAge(p)} años · Nivel ${p.level}</small></div>
    <b>${p.score??0}</b>
  </article>`;
}
function caromMatchRow(r) {
  const status=r.status==='playing'?'Jugando':r.status==='finished'?'Terminada':'Esperando';
  const action=r.status==='waiting'&&r.players.length<r.capacity
    ?`<button class="btn small primary" data-carom-join="${r.code}" data-locked="${r.locked?'1':'0'}">Unirse</button>`
    :`<span class="muted">${status}</span>`;
  return `<article class="active-match">
    <div><strong>${esc(r.players.join(' vs ')||'Mesa libre')}</strong>
      <small>${status} · ${r.players.length}/${r.capacity} · ${r.caromTarget||5} carambolas · ${r.turnSeconds||20}s${r.locked?' · con clave':''}</small></div>
    ${action}
  </article>`;
}
function caromHallPage() {
  const people=hallOccupants();
  const matches=state?.caromRooms||[];
  return `<section class="carom-hall carom-lobby" aria-label="Sala general de carambola">
    <div class="lobby-head">
      <div><div class="kicker">SALA GENERAL</div><h1>Sala de carambola</h1><p class="muted">${people.length} usuarios · ${matches.length} partidas activas</p></div>
      <button class="btn" data-nav="juegos">${icon('back',17)} Volver a juegos</button>
    </div>
    <div class="lobby-grid">
      <aside class="lobby-users" aria-label="Usuarios en la sala">
        <div class="lobby-panel-head">Usuarios · ${people.length}</div>
        <div class="lobby-user-list">${people.map(hallUserCard).join('')}</div>
      </aside>
      <div class="lobby-actions">
        <div class="lobby-brand">${art('carom')}<strong>Carambola</strong></div>
        <button class="btn lobby-play" data-carom-play>Jugar</button>
        <button class="btn" data-carom-create>Crear partida</button>
        <button class="btn" data-carom-solo>Jugar solo</button>
        <button class="btn" data-carom-help>Instrucciones</button>
      </div>
      <aside class="lobby-matches" aria-label="Partidas activas">
        <div class="lobby-panel-head">Partidas activas · ${matches.length}</div>
        ${matches.length?matches.map(caromMatchRow).join(''):'<p class="muted empty-matches">No hay partidas activas. Crea una o pulsa Jugar.</p>'}
      </aside>
    </div>
  </section>`;
}
function findRandomCaromMatch() {
  const open=(state?.caromRooms||[]).filter(r=>r.status==='waiting'&&!r.locked&&r.players.length<r.capacity);
  if(open.length) {
    const pick=open[Math.floor(Math.random()*open.length)];
    return mutate('join',{code:pick.code,age:userAge()},true);
  }
  return mutate('create',{kind:'carom',capacity:2,private:false,turnSeconds:caromTurnSeconds,caromTarget:5,age:userAge()},true);
}
function playSoloCarom() {
  const bots=caromHall?.occupants||[];
  const rival=bots[Math.floor(Math.random()*Math.max(1,bots.length))]||makeHallBot(0);
  selectedGame='carom';
  return mutate('create',{kind:'carom',practice:true,capacity:2,turnSeconds:caromTurnSeconds,caromTarget:5,age:userAge(),rival:{name:rival.name,avatar:rival.avatar,level:rival.level,age:playerAge(rival)}},true);
}
function enterCaromHall() {
  if(state?.room) {toast('Sal de tu sala actual primero.'); return;}
  if(!caromHall) caromHall=createCaromHall();
  armHallTurn();
  page='sala-carom'; selectedTile=null; closeModal(); render(); window.scrollTo(0,0);
}
function tickCaromClock() {
  if(page==='sala-carom') {
    const shot=expireHallTurn();
    const timer=document.querySelector('[data-turn-timer]');
    if(timer&&hallTurn) timer.textContent=formatTurnClock(hallTurn.endsAt-Date.now());
    if(shot) render();
    return;
  }
  const ends=state?.room?.turnEndsAt, g=state?.room?.game;
  if(page!=='mesa'||state?.room?.kind!=='carom'||!g||g.status!=='playing') return;
  const timer=document.querySelector('[data-turn-timer]');
  if(g.replay&&Date.now()<g.replay.endsAt) {if(timer) timer.textContent='--:--'; return;}
  if(!ends) return;
  const left=ends-Date.now();
  if(timer) timer.textContent=formatTurnClock(left);
  if(left<=0&&timeoutSent!==ends) {timeoutSent=ends; mutate('action',{type:'timeout'});}
}
function lobby(compact=false) {
  const rooms=state.rooms;
  return `<section class="lobby"><div class="section-heading"><div><div class="kicker">MULTIJUGADOR</div><h2>Salas públicas</h2></div>
    <button class="btn small" data-modal="join">${icon('lock',16)} Unirse con código</button></div>
    ${rooms.length?`<div class="room-list">${rooms.map(r=>`<div class="room-row"><span class="room-icon">${icon('users')}</span><div><strong>${games[r.kind].name}</strong><small>${esc(r.players.join(', '))} · ${r.players.length}/${r.capacity} jugadores</small></div><button class="btn small" data-join="${r.code}">Entrar</button></div>`).join('')}</div>`:
    `<div class="empty-room"><span class="room-icon">${icon('users',24)}</span><div><strong>No hay salas abiertas</strong><small>Crea una sala y comparte el código para jugar con alguien.</small></div><button class="btn small" data-modal="create">Crear sala ${icon('plus',16)}</button></div>`}
  </section>`;
}
function profile() {
  const u=state.user;
  return `<section class="page-panel"><div class="kicker">TU CUENTA</div><h1>Mi perfil</h1>
    <div class="profile-head"><span class="avatar large portrait-mini">${character(u.avatar)}</span><div><h2>${esc(u.name)}</h2><p>Miembro del club</p></div></div>
    <button class="text-link" data-nav="personaje">${icon('character',17)} Personalizar personaje</button>
    <form id="name-form" class="inline-form"><label for="new-name">Nombre de jugador</label><div><input id="new-name" name="name" value="${esc(u.name)}" minlength="2" maxlength="20" required><button class="btn primary">Guardar</button></div></form>
    <div class="stats"><div><strong>${u.points.toLocaleString('es')}</strong><small>Puntos</small></div><div><strong>${u.played}</strong><small>Partidas</small></div><div><strong>${u.wins}</strong><small>Victorias</small></div></div>
    <p class="muted">Tu perfil de invitado se guarda en este navegador mientras el servidor esté activo.</p>
    <button class="text-link" data-modal="help">${icon('help',17)} Ayuda y reglas</button></section>`;
}
const avatarLabels={skin:'Tono de piel',hair:'Peinado',hairColor:'Color de cabello',outfit:'Vestuario',accessory:'Accesorio'};
const swatches={
  porcelana:'#f5d5be',arena:'#e8b48d',canela:'#c98b62',cobre:'#a86a48',ébano:'#764b38',
  castaño:'#68402d',dorado:'#d29a45',plata:'#a6a6ba',violeta:'#7950ba',
  verde:'#278774',azul:'#426fbd',coral:'#cc626b',grafito:'#47495f'
};
function swatchColor(key,value) {
  if(key==='hairColor'&&value==='ébano') return '#292239';
  if(key==='outfit'&&value==='violeta') return '#6741b0';
  return swatches[value];
}
function studio() {
  if(!avatarDraft) avatarDraft=cleanAvatar(state.user.avatar);
  const dirty=JSON.stringify(avatarDraft)!==JSON.stringify(cleanAvatar(state.user.avatar));
  return `<section class="studio">
    <div class="section-heading"><div><div class="kicker">PERSONALIZACIÓN</div><h1>Mi personaje</h1></div></div>
    <p class="studio-intro">Crea tu aspecto para llevarlo a las mesas del club.</p>
    <div class="studio-grid"><div class="studio-preview">
      <div class="preview-scene"><div class="preview-rings"></div><span class="preview-star one">✦</span><span class="preview-star two">✧</span>${character(avatarDraft)}</div>
      <div class="preview-caption"><strong>${esc(state.user.name)}</strong><small>Tu personaje</small></div>
      <button class="btn" data-avatar-random>Aspecto aleatorio</button>
    </div>
    <div class="studio-controls">
      ${Object.entries(choices).map(([key,values])=>`<fieldset><legend>${avatarLabels[key]}</legend><div class="options">
        ${values.map(value=>{
          const color=swatchColor(key,value), useColor=['skin','hairColor','outfit'].includes(key);
          return `<button class="option ${useColor?'color-option':''} ${avatarDraft[key]===value?'chosen':''}" data-avatar-key="${key}" data-avatar-value="${value}" aria-pressed="${avatarDraft[key]===value}" title="${value}">
            ${useColor?`<i style="background:${color}"></i><span>${value}</span>`:`<span>${value}</span>`}</button>`;
        }).join('')}</div></fieldset>`).join('')}
      <div class="studio-actions"><button class="btn primary" data-avatar-save ${dirty?'':'disabled'}>Guardar personaje</button>
      <button class="btn" data-avatar-reset ${dirty?'':'disabled'}>Restablecer</button></div>
    </div></div>
  </section>`;
}
function refreshStudio() {
  const el=document.querySelector('.studio');
  if(el) el.outerHTML=studio();
}
function pokerStage(r,g,finished) {
  const dealer={skin:'cobre',hair:'corto',hairColor:'plata',outfit:'grafito',accessory:'ninguno'};
  const cards=Array.from({length:5},(_,i)=>g.board[i]?playingCard(g.board[i]):'<span class="card-slot"></span>').join('');
  const elapsed=g.dealing?Math.max(0,Date.now()-g.dealAt):0;
  const flying=g.dealing?Array.from({length:r.players.length*2},(_,k)=>{
    const seat=k%r.players.length, x=50+(seat-(r.players.length-1)/2)*Math.min(22,70/r.players.length);
    return `<span class="flying-card" style="--target:${x}%;--delay:${k*230-elapsed}ms">✦</span>`;
  }).join(''):'';
  return `<div class="poker-stage ${g.dealing?'is-dealing':''}">
    <div class="dealer-zone"><div class="dealer-portrait">${character(dealer,{dealer:true})}</div>
      ${g.dealing?`<svg class="dealer-hands" viewBox="0 0 160 35" aria-hidden="true">
        <g class="hand-left"><path d="M5 25 L39 9 L49 20 L15 35Z" fill="#38334e"/><path d="M38 10 Q49 2 62 7 L72 13 Q75 18 69 19 L54 16 L48 22Z" fill="#ae7554"/><path d="M36 11 L42 8 L52 21 L46 24Z" fill="#e7d7c8"/></g>
        <g class="hand-right" transform="translate(160 0) scale(-1 1)"><path d="M5 25 L39 9 L49 20 L15 35Z" fill="#38334e"/><path d="M38 10 Q49 2 62 7 L72 13 Q75 18 69 19 L54 16 L48 22Z" fill="#ae7554"/><path d="M36 11 L42 8 L52 21 L46 24Z" fill="#e7d7c8"/></g>
      </svg>`:''}<span class="dealer-label">✦ Crupier</span></div>
    <div class="poker-felt"><div class="felt-label">BOTE · ${g.pot} FICHAS</div><div class="board">${cards}</div></div>
    <div class="seat-row">${r.players.map((p,i)=>`<div class="seat ${!finished&&i===g.turn?'current':''} ${g.folded[i]?'folded':''}">
      <div class="seat-portrait">${character(p.avatar)}</div><strong>${esc(p.name)}${i===r.me?' · tú':''}</strong>
      <small>${g.chips[i]} fichas${g.folded[i]?' · retirado':''}</small></div>`).join('')}</div>
    ${flying}
    ${g.dealing?[0,1].map((_,i)=>`<span class="flying-chip" style="--delay:${2100+i*220-elapsed}ms;--chip-x:${i?54:46}%">✦</span>`).join(''):''}
  </div>`;
}
function cueLayout(ball,angle,pullAmt=0) {
  const c=Math.cos(angle), s=Math.sin(angle), tipDist=CUE_RADIUS+CUE_GAP+pullAmt;
  const ox=-s*spinX*7.2, oy=c*spinX*7.2;
  return {c,s,tipX:ball.x-c*tipDist+ox,tipY:ball.y-s*tipDist+oy,buttX:ball.x-c*(tipDist+CUE_LENGTH)+ox,buttY:ball.y-s*(tipDist+CUE_LENGTH)+oy,
    wrapX:ball.x-c*(tipDist+CUE_LENGTH*.62)+ox,wrapY:ball.y-s*(tipDist+CUE_LENGTH*.62)+oy,
    tipEndX:ball.x-c*(tipDist+16)+ox,tipEndY:ball.y-s*(tipDist+16)+oy};
}
function aimGuide(cue,angle,balls,me) {
  const c=Math.cos(angle), s=Math.sin(angle);
  let reach=Infinity;
  if(c>1e-8) reach=Math.min(reach,(TABLE_W-cue.x)/c);
  if(c<-1e-8) reach=Math.min(reach,(0-cue.x)/c);
  if(s>1e-8) reach=Math.min(reach,(TABLE_H-cue.y)/s);
  if(s<-1e-8) reach=Math.min(reach,(0-cue.y)/s);
  balls.forEach((ball,i)=>{
    if(i===me) return;
    const ox=cue.x-ball.x, oy=cue.y-ball.y, b=ox*c+oy*s, disc=b*b-(ox*ox+oy*oy-CUE_RADIUS*CUE_RADIUS);
    if(disc<0) return;
    const t=-b-Math.sqrt(disc);
    if(t>CUE_RADIUS&&t<reach) reach=t;
  });
  const start=CUE_RADIUS, end=Math.max(start+8,reach);
  const x1=cue.x+c*start, y1=cue.y+s*start, x2=cue.x+c*end, y2=cue.y+s*end;
  const bend=spinX*26, mx=(x1+x2)/2+s*bend, my=(y1+y2)/2-c*bend;
  let d=Math.abs(spinX)<.04?`M${x1} ${y1} L${x2} ${y2}`:`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`;
  if(spinY<-.04) {
    const back=16+Math.abs(spinY)*34;
    d+=` L${x2-c*back} ${y2-s*back}`;
  } else if(spinY>.04) {
    const fwd=10+spinY*22;
    d+=` L${x2+c*fwd} ${y2+s*fwd}`;
  }
  return {d,x2,y2};
}
function cueMarkup(stick,angle) {
  const deg=angle*180/Math.PI;
  return `<g id="cue-stick" class="cue-stick" transform="translate(${stick.tipX} ${stick.tipY}) rotate(${deg})">
    <ellipse cx="-6" cy="3.2" rx="150" ry="3.4" fill="#06281c" opacity=".22"/>
    <polygon points="-14,-2.15 -168,-4.05 -168,4.05 -14,2.15" fill="url(#cue-maple)"/>
    <polygon points="-14,-2.15 -168,-4.05 -168,-2.7 -14,-1.15" fill="#fff6de" opacity=".28"/>
    <rect x="-176" y="-4.3" width="8" height="8.6" rx="1" fill="#efe2c4" stroke="#b89a68" stroke-width=".4"/>
    <polygon points="-176,-4.2 -268,-5.3 -268,5.3 -176,4.2" fill="url(#cue-wrap)"/>
    <polygon points="-268,-5.4 -312,-6.1 -312,6.1 -268,5.4" fill="url(#cue-butt)"/>
    <rect x="-318" y="-5.6" width="7" height="11.2" rx="1.4" fill="#1b1410"/>
    <rect x="-12.5" y="-2.05" width="9.2" height="4.1" rx=".6" fill="#f7f1e2"/>
    <ellipse cx="-1.4" cy="0" rx="2.3" ry="2.5" fill="#3d6ea5"/>
  </g>`;
}
function tableDiamonds() {
  const marks=[];
  for(let i=1;i<8;i++) {marks.push([i*125,-28],[i*125,528]);}
  for(let i=1;i<4;i++) {marks.push([-28,i*125],[1028,i*125]);}
  return marks.map(([x,y])=>`<rect x="${x-3.2}" y="${y-3.2}" width="6.4" height="6.4" rx=".6" transform="rotate(45 ${x} ${y})" fill="#f3e2b8" stroke="#c9a56a" stroke-width=".6"/>`).join('');
}
function discLeft(score,i,target=5) {
  const span=Math.max(1,target-1);
  return i<score?68+i*(24/span):5+(i-score)*(40/Math.max(1,target));
}
function scoreDiscs(score,color,player,target=5) {
  return Array.from({length:target},(_,i)=>{
    const scored=i<score;
    return `<i class="score-disc ${color} ${scored?'scored':''}" data-player="${player}" data-disc="${i}" style="left:${discLeft(score,i,target)}%"></i>`;
  }).join('');
}
function slideCaromScore(scores) {
  scores.forEach((score,player)=>{
    document.querySelectorAll(`.score-disc[data-player="${player}"]`).forEach(el=>{
      const i=Number(el.dataset.disc), scored=i<score;
      el.style.left=`${discLeft(score,i,state?.room?.caromTarget||state?.room?.game?.target||5)}%`;
      el.classList.toggle('scored',scored);
      el.classList.toggle('just-scored',scored&&i===score-1&&score>seenScores[player]);
    });
    const count=document.querySelectorAll('.disc-rail b')[player];
    if(count) count.textContent=score;
    const board=document.querySelector(`.scoreboard-points[data-score-player="${player}"]`);
    if(board) board.textContent=score;
    const rail=document.querySelectorAll('.disc-rail')[player];
    if(rail) rail.title=`${score} de ${state?.room?.caromTarget||state?.room?.game?.target||5}`;
  });
  document.querySelector('.carom-board')?.classList.add('score-flash');
  seenScores=[...scores];
}
function visibleCaromScores(g) {
  const replay=g.replay;
    if(replay&&replay.scoreFrame!=null&&replay.scoresBefore) {
    const pos=Math.max(0,(Date.now()-replay.startedAt)*.06);
    if(pos<replay.scoreFrame) return replay.scoresBefore;
  }
  return g.scoreTarget||g.scores;
}
function spinPad() {
  return `<div class="spin-pad">
    <svg id="spin-ball" class="spin-ball" viewBox="-20 -20 40 40" role="slider" aria-label="Punto de efecto en la bola" aria-valuemin="-1" aria-valuemax="1">
      <defs><radialGradient id="spin-ivory" cx=".32" cy=".28"><stop stop-color="#fff"/><stop offset=".62" stop-color="#fff6df"/><stop offset="1" stop-color="#cfc6b0"/></radialGradient></defs>
      <circle r="18.5" fill="#0f4a36"/><circle r="17" fill="url(#spin-ivory)"/>
      <path d="M-12 0 H12 M0 -12 V12" stroke="#c5b79a" stroke-width=".8"/>
      <circle id="spin-dot" cx="${spinX*11}" cy="${-spinY*11}" r="3.1" fill="#c4453c" stroke="#fff6ea" stroke-width="1"/>
    </svg>
  </div>`;
}
function caromStage(r,g,finished) {
  const cue=g.balls[r.me], canAim=!finished&&!g.replay&&g.turn===r.me, stick=cueLayout(cue,aim,charging?pull:0);
  const guide=canAim?aimGuide(cue,aim,g.balls,r.me):null;
  const colors=['white','yellow','red'];
  const scores=visibleCaromScores(g);
  const shown=scores.map((n,i)=>n>seenScores[i]?seenScores[i]:n);
  const target=g.target||r.caromTarget||5;
  const stage=`<div class="carom-stage">
    <div class="carom-top">
    <div class="carom-board" aria-label="Marcador de carambolas">
      <div class="carom-board-head"><span>Marcador</span><small>Carambolas</small></div>
      ${r.players.map((p,i)=>`<div class="carom-board-row ${g.turn===i?'current':''}">
        <span class="ball-key ${colors[i]}"></span>
        <strong>${esc(p.name)}</strong>
        <div class="disc-rail" title="${shown[i]} de ${target}">${scoreDiscs(shown[i],colors[i],i,target)}<b>${shown[i]}</b></div>
      </div>`).join('')}
    </div>
    ${finished?'':`<aside class="carom-side">${spinPad()}</aside>`}
    </div>
    <div class="carom-play">
    <div class="carom-rail"><svg class="carom-svg ${canAim?'aimable':''} ${charging?'charging':''}" viewBox="${TABLE_VIEW.x} ${TABLE_VIEW.y} ${TABLE_VIEW.w} ${TABLE_VIEW.h}" role="img" aria-label="Mesa de billar de carambola">
      <defs>
        <radialGradient id="ball-white" cx=".3" cy=".25"><stop stop-color="#fff"/><stop offset=".6" stop-color="#fff9df"/><stop offset="1" stop-color="#bdb8a8"/></radialGradient>
        <radialGradient id="ball-yellow" cx=".3" cy=".25"><stop stop-color="#fff4a1"/><stop offset=".6" stop-color="#f5c338"/><stop offset="1" stop-color="#bc7e13"/></radialGradient>
        <radialGradient id="ball-red" cx=".3" cy=".25"><stop stop-color="#ffafa0"/><stop offset=".6" stop-color="#e44c46"/><stop offset="1" stop-color="#a82229"/></radialGradient>
        <radialGradient id="spin-ivory" cx=".32" cy=".28"><stop stop-color="#fff"/><stop offset=".62" stop-color="#fff6df"/><stop offset="1" stop-color="#cfc6b0"/></radialGradient>
        <linearGradient id="felt-cloth" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1d7a58"/><stop offset=".45" stop-color="#146445"/><stop offset="1" stop-color="#0e4a34"/></linearGradient>
        <linearGradient id="rail-wood" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c49255"/><stop offset=".5" stop-color="#8a5428"/><stop offset="1" stop-color="#5c3418"/></linearGradient>
        <linearGradient id="cushion-rubber" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1f8a62"/><stop offset="1" stop-color="#0d4d38"/></linearGradient>
        <pattern id="cloth-weave" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 8 L8 0" stroke="#ffffff12" stroke-width=".6"/></pattern>
        <filter id="ball-shade" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="1.4" dy="2.4" stdDeviation="1.6" flood-color="#06281c" flood-opacity=".55"/></filter>
        <linearGradient id="cue-maple" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f0d7a4"/><stop offset=".45" stop-color="#d7a45c"/><stop offset="1" stop-color="#b07838"/></linearGradient>
        <linearGradient id="cue-wrap" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3a2418"/><stop offset=".5" stop-color="#1d120c"/><stop offset="1" stop-color="#3a2418"/></linearGradient>
        <linearGradient id="cue-butt" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#6a3b22"/><stop offset=".5" stop-color="#3d2114"/><stop offset="1" stop-color="#24140c"/></linearGradient>
      </defs>
      <rect x="${TABLE_VIEW.x}" y="${TABLE_VIEW.y}" width="${TABLE_VIEW.w}" height="${TABLE_VIEW.h}" rx="18" fill="url(#rail-wood)"/>
      <rect x="-30" y="-30" width="1060" height="560" rx="10" fill="url(#cushion-rubber)"/>
      <rect x="-18" y="-18" width="1036" height="536" rx="4" fill="#0b3d2c"/>
      <rect width="1000" height="500" fill="url(#felt-cloth)"/>
      <rect width="1000" height="500" fill="url(#cloth-weave)"/>
      <rect x="8" y="8" width="984" height="484" fill="none" stroke="#ffffff14" stroke-width="2"/>
      ${tableDiamonds()}
      ${g.balls.map((b,i)=>`<g class="table-ball" data-ball="${i}" transform="translate(${b.x} ${b.y})" filter="url(#ball-shade)"><ellipse cx="2.5" cy="5.5" rx="13.5" ry="10" fill="#06281c" opacity=".38"/><circle r="13" fill="url(#ball-${colors[i]})"/><ellipse cx="-3.4" cy="-4.2" rx="4.2" ry="2.6" fill="#fff" opacity=".38"/></g>`).join('')}
      ${canAim?`<g class="aim-guide"><path id="aim-line" d="${guide.d}" fill="none" stroke="#f4ffe8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>
        <circle id="aim-end" cx="${guide.x2}" cy="${guide.y2}" r="2.4" fill="#f4ffe8" opacity=".9"/>
        <circle id="hit-mark" cx="${cue.x-Math.sin(aim)*spinX*7.2}" cy="${cue.y+Math.cos(aim)*spinX*7.2}" r="2.3" fill="#d24b42" stroke="#fff" stroke-width=".7"/>
        <line id="cue-hit" class="cue-hit" x1="${stick.tipX}" y1="${stick.tipY}" x2="${stick.buttX}" y2="${stick.buttY}" stroke="transparent" stroke-width="${CUE_HIT*2}" stroke-linecap="round"/>
        ${cueMarkup(stick,aim)}</g>`:''}
    </svg></div>
    </div>
  </div>`;
  if(!scores.some((n,i)=>n>seenScores[i])) seenScores=[...scores];
  return stage;
}
let heardReplay=0, heardEvent=0, localCueAt=0;
function animateCarom() {
  cancelAnimationFrame(animationFrame);
  cancelAnimationFrame(scoreRevealFrame);
  const replay=state?.room?.game?.replay;
  if(page!=='mesa'||!replay) return;
  const balls=[...document.querySelectorAll('.table-ball')];
  let revealed=replay.scoreFrame==null;
  if(heardReplay!==replay.id) {heardReplay=replay.id; heardEvent=0;}
  const events=replay.events||[];
  function frame() {
    const pos=Math.max(0,Math.min(replay.frames.length-1,(Date.now()-replay.startedAt)*.06));
    const a=replay.frames[Math.floor(pos)], b=replay.frames[Math.min(Math.floor(pos)+1,replay.frames.length-1)], t=pos%1;
    balls.forEach((el,i)=>el.setAttribute('transform',`translate(${a[i][0]+(b[i][0]-a[i][0])*t} ${a[i][1]+(b[i][1]-a[i][1])*t})`));
    while(heardEvent<events.length&&events[heardEvent].frame<=pos) {
      const event=events[heardEvent++];
      if(event.type==='cue'&&Date.now()-localCueAt<500) continue;
      playCaromEvent(event);
    }
    if(!revealed&&pos>=replay.scoreFrame) {
      revealed=true;
      slideCaromScore(state.room.game.scoreTarget||state.room.game.scores);
    }
    if(pos<replay.frames.length-1) animationFrame=requestAnimationFrame(frame);
  }
  animationFrame=requestAnimationFrame(frame);
}
function updateAim() {
  const cue=state?.room?.game?.balls?.[state.room.me];
  if(!cue) return;
  const stick=cueLayout(cue,aim,charging?pull:0), guide=aimGuide(cue,aim,state.room.game.balls,state.room.me);
  const set=(id,values)=>{const el=document.getElementById(id); if(el) Object.entries(values).forEach(([k,v])=>el.setAttribute(k,v));};
  set('aim-line',{d:guide.d});
  set('aim-end',{cx:guide.x2,cy:guide.y2});
  set('cue-hit',{x1:stick.tipX,y1:stick.tipY,x2:stick.buttX,y2:stick.buttY});
  document.getElementById('cue-stick')?.setAttribute('transform',`translate(${stick.tipX} ${stick.tipY}) rotate(${aim*180/Math.PI})`);
  set('hit-mark',{cx:cue.x-Math.sin(aim)*spinX*7.2,cy:cue.y+Math.cos(aim)*spinX*7.2});
  document.querySelector('.carom-svg')?.classList.toggle('charging',charging);
}
function updateSpin() {
  const dot=document.querySelector('#spin-dot');
  if(dot) {dot.setAttribute('cx',spinX*11); dot.setAttribute('cy',-spinY*11);}
  updateAim();
}
function setSpinFromPointer(e) {
  const pad=document.querySelector('#spin-ball');
  if(!pad) return;
  const rect=pad.getBoundingClientRect();
  let x=((e.clientX-rect.left)/rect.width)*2-1, y=-(((e.clientY-rect.top)/rect.height)*2-1);
  const mag=Math.hypot(x,y); if(mag>1) {x/=mag; y/=mag;}
  spinX=x; spinY=y; updateSpin();
}
function dominoTile(a,b,cls='') {
  const half=n=>`<span class="pip-half">${spots[n].map(([x,y])=>`<i style="grid-area:${y+2}/${x+2}"></i>`).join('')}</span>`;
  return `<span class="domino-tile ${cls}" aria-label="Ficha ${a} y ${b}">${half(a)}${half(b)}</span>`;
}
function playingCard(c) {
  if(!c) return '<span class="playing-card back-card">✦</span>';
  const r=c[0]==='T'?'10':c[0], s=c[1], red=['♥','♦'].includes(s);
  return `<span class="playing-card ${red?'red':''}"><b>${r}<small>${s}</small></b><em>${s}</em></span>`;
}
function tablePage() {
  const r=state.room;
  if(!r) return lobby();
  const g=r.game, name=games[r.kind].name;
  const top=`<div class="table-heading"><div><div class="kicker">SALA ${r.code}</div><h1>${name}</h1>${levelBadge(r.kind)}</div><button class="btn" data-modal="leave">${icon('back',17)} Salir de sala</button></div>`;
  const frame=body=>`<div class="play-shell">${coinBar()}<section class="game-frame">${top}${body}</section>${r.kind==='carom'?caromLevelPanel():''}</div>`;
  if(!g&&r.kind==='poker') {
    const preview={board:[],pot:0,chips:r.players.map(()=>200),folded:r.players.map(()=>false),turn:-1,dealing:false};
    return frame(`<section class="game-table">${pokerStage(r,preview,false)}
      <div class="waiting poker-wait"><h2>Espera el reparto</h2>
        <p>${r.players.length>=2?'Cuando estés listo, pide al crupier que reparta.':'Esperando a otro jugador.'}</p>
        ${r.practice?'':`<button class="room-code" data-copy="${r.code}" title="Copiar código">${r.code}</button>`}
        <button class="btn primary" data-action="start" ${r.players.length<2?'disabled':''}>Pedir reparto ${icon('play',17)}</button>
      </div></section>`);
  }
  if(!g) return frame(`<section class="waiting"><div class="room-icon">${icon('users',28)}</div><h2>${r.kind==='poker'&&r.players.length>=2?'Mesa preparada':'Esperando jugadores'}</h2>
    ${r.kind==='poker'&&r.practice?'':`<p>Comparte este código para invitar a tus amigos.</p><button class="room-code" data-copy="${r.code}" title="Copiar código">${r.code}</button>`}
    <div class="waiting-players">${r.players.map(p=>`<span>${esc(p.name)}</span>`).join('')}</div>
    ${r.host||r.kind==='poker'?`<button class="btn primary" data-action="start" ${r.players.length<2?'disabled':''}>${r.kind==='poker'?'Pedir reparto':'Iniciar partida'} ${icon('play',17)}</button>`:'<p>El anfitrión iniciará la partida.</p>'}
    <small>${r.players.length} de ${r.capacity} jugadores</small></section>`);
  const turn=g.turn===r.me, finished=g.status==='finished';
  if(r.kind==='carom') {
    const scores=visibleCaromScores(g);
    const boardPlayers=r.players.map((p,i)=>({...p,score:scores[i]||0,age:playerAge(p)}));
    const rival=r.players[1-r.me]||r.players[0];
    const timer=g.replay&&Date.now()<g.replay.endsAt?'--:--':formatTurnClock((r.turnEndsAt||Date.now()+(r.turnSeconds||caromTurnSeconds)*1000)-Date.now());
    return frame(`${caromScoreboard(boardPlayers,{timer,endsAt:r.turnEndsAt,turn:g.turn,seconds:r.turnSeconds||caromTurnSeconds})}
      <div class="match-arena">
        <aside class="match-figure left">${avatar3d(r.players[r.me]?.avatar,'left')}<strong>${esc(r.players[r.me].name)}</strong><small>${playerAge(r.players[r.me])} años</small><em>Por uno · ${scores[r.me]||0}</em></aside>
        <section class="game-table">${caromStage(r,g,finished)}
        <div class="table-actions">${finished&&!g.replay?`<span class="turn-badge">Ganador: ${g.winners.map(i=>esc(r.players[i].name)).join(', ')}</span><button class="btn primary" data-action="start" ${r.host?'':'disabled'}>Otra partida</button>`:''}</div></section>
        <aside class="match-figure right">${avatar3d(rival?.avatar,'right')}<strong>${esc(rival?.name||'')}</strong><small>${playerAge(rival)} años</small><em>Por uno · ${scores[1-r.me]||0}</em></aside>
      </div>`);
  }
  let board='', hand='', actions='';
  if(r.kind==='domino') {
    board=g.board.length?g.board.map(([a,b])=>dominoTile(a,b,'on-board')).join(''):'<span class="table-hint">La mesa está lista</span>';
    hand=g.hand.map(([a,b],i)=>`<button class="tile-button ${g.legal.includes(i)?'legal':''} ${selectedTile===i?'selected':''}" data-tile="${i}" ${!turn||finished||!g.legal.includes(i)?'disabled':''}>${dominoTile(a,b)}</button>`).join('');
    if(turn&&!finished) {
      if(selectedTile!==null && g.legal.includes(selectedTile)) {
        const [a,b]=g.hand[selectedTile], l=!g.board.length||[a,b].includes(g.board[0][0]), rr=!g.board.length||[a,b].includes(g.board.at(-1)[1]);
        actions=`${l?`<button class="btn primary" data-play-side="left">Jugar a la izquierda</button>`:''} ${rr?`<button class="btn primary" data-play-side="right">Jugar a la derecha</button>`:''}`;
      } else if(!g.legal.length) actions=`<button class="btn primary" data-action="${g.stock?'draw':'pass'}">${g.stock?'Robar ficha':'Pasar turno'}</button>`;
      else actions='<span class="muted">Selecciona una ficha para jugar.</span>';
    }
  } else if(g.dealing) {
    hand=playingCard(null)+playingCard(null);
    actions='<span class="muted">El crupier está repartiendo…</span>';
  } else {
    board=Array.from({length:5},(_,i)=>g.board[i]?playingCard(g.board[i]):'<span class="card-slot"></span>').join('');
    hand=g.hand.map(playingCard).join('');
    if(turn&&!finished) actions=`<button class="btn primary" data-action="call">${g.bet>g.bets[r.me]?'Igualar '+(g.bet-g.bets[r.me]):'Pasar'}</button>
      <button class="btn" data-action="raise" ${g.chips[r.me]+g.bets[r.me]<=g.bet?'disabled':''}>Subir 10</button>
      <button class="btn" data-action="fold">Retirarse</button>`;
  }
  const status=g.dealing?'Repartiendo':finished?`Ganador: ${g.winners.map(i=>esc(r.players[i].name)).join(', ')}`:turn?'Tu turno':`Turno de ${esc(r.players[g.turn].name)}`;
  return frame(`<section class="game-table">
    ${r.kind==='poker'?pokerStage(r,g,finished):`
      <div class="table-players">${r.players.map((p,i)=>`<div class="player-pill ${!finished&&i===g.turn?'current':''}"><span class="mini-avatar portrait-mini">${character(p.avatar)}</span><div>${esc(p.name)}${i===r.me?' (tú)':''}<small>${g.counts[i]} fichas</small></div></div>`).join('')}</div>
      <div class="felt"><div class="felt-label">MESA DE DOMINÓ</div><div class="board">${board}</div></div>`}
    <div class="hand-area"><div class="hand-heading"><strong>Tu mano</strong><span class="turn-badge">${status}</span></div>
      <div class="hand">${hand||'<span class="muted">Sin fichas</span>'}</div>
      <div class="table-actions">${finished?`<button class="btn primary" data-action="start" ${r.host||r.kind==='poker'?'':'disabled'}>${r.kind==='poker'?'Pedir otro reparto':'Otra partida'}</button>`:actions}</div>
      ${finished&&r.kind==='poker'&&g.revealed?`<div class="reveals">${g.revealed.map((h,i)=>i!==r.me&&h?`<div><strong>${esc(r.players[i].name)}</strong><div class="hand">${h.map(playingCard).join('')}</div></div>`:'').join('')}</div>`:''}
      ${finished&&!r.host&&r.kind!=='poker'?'<p class="muted">El anfitrión puede iniciar otra partida.</p>':''}
    </div></section>`);
}
function render() {
  if(!state) return;
  let content=page==='inicio'?catalog(true):page==='juegos'?catalog():page==='sala-carom'?caromHallPage():page==='salas'?
    (state.room?`<div class="current-room"><strong>Tu sala ${state.room.code}</strong><button class="btn primary" data-nav="mesa">Volver a la mesa</button></div>`:'')+lobby():
    page==='perfil'?profile():page==='personaje'?studio():tablePage();
  app.innerHTML=`<div class="shell">${sidebar()}<main>${topbar()}<div class="content ${page==='mesa'?'play-mode':''}">${state.room&&page!=='mesa'?`<div class="resume-bar"><span>Tienes una sala activa</span><button class="text-link" data-nav="mesa">Volver a la mesa ${icon('arrow',16)}</button></div>`:''}${content}</div></main></div>`;
  animateCarom();
  const g=state.room?.game;
  if(page==='mesa'&&state.room?.kind==='carom'&&g) {
    const scores=visibleCaromScores(g);
    if(scores.some((n,i)=>n>seenScores[i])) scoreRevealFrame=requestAnimationFrame(()=>slideCaromScore(scores));
  }
  tickCaromClock();
}
let pendingJoinCode='';
function showModal(type,kind) {
  modal=type;
  if(type==='carom-join') pendingJoinCode=kind||'';
  else if(kind) selectedGame=kind;
  let title='', body='';
  if(type==='game') {
    if(selectedGame==='carom') return enterCaromHall();
    const g=games[selectedGame];
    title=g.name;
    body=`<div class="modal-art">${art(selectedGame)}</div><p>${g.desc}</p><p class="rules">${g.rules}</p>
      <div class="modal-actions"><button class="btn primary" data-practice="${selectedGame}">${icon('play',17)} Practicar</button>
      <button class="btn" data-modal="create" data-kind="${selectedGame}">${icon('users',17)} Crear sala</button></div>`;
  } else if(type==='create') {
    title='Crear sala';
    body=`<form id="create-form" class="stack-form"><label for="kind">Juego</label><select id="kind" name="kind">${Object.entries(games).filter(([k])=>k!=='carom').map(([k,g])=>`<option value="${k}" ${selectedGame===k?'selected':''}>${g.name}</option>`).join('')}</select>
      <label for="capacity">Jugadores</label><select id="capacity" name="capacity"><option value="2">2 jugadores</option><option value="3" ${selectedGame==='carom'?'disabled':''}>3 jugadores</option><option value="4" ${selectedGame==='carom'?'disabled':''}>4 jugadores</option></select>
      <label class="check"><input name="private" type="checkbox" checked> Sala privada con código</label>
      <button class="btn primary">Crear sala</button></form>`;
  } else if(type==='carom-create') {
    title='Crear partida';
    body=`<form id="carom-create-form" class="stack-form">
      <label for="caromTarget">Cantidad de carambolas</label>
      <select id="caromTarget" name="caromTarget"><option value="3">3 carambolas</option><option value="5" selected>5 carambolas</option><option value="7">7 carambolas</option><option value="10">10 carambolas</option><option value="15">15 carambolas</option></select>
      <label for="turnSeconds">Tiempo de cada turno</label>
      <select id="turnSeconds" name="turnSeconds">${TURN_OPTIONS.map(n=>`<option value="${n}" ${caromTurnSeconds===n?'selected':''}>${n} segundos</option>`).join('')}</select>
      <label for="password">Clave (opcional)</label>
      <input id="password" name="password" maxlength="12" placeholder="Sin clave">
      <button class="btn primary">Crear partida</button></form>`;
  } else if(type==='carom-join') {
    title='Unirse a la partida';
    body=`<form id="carom-join-form" class="stack-form"><input type="hidden" name="code" value="${esc(pendingJoinCode)}"><label for="join-password">Clave de la partida</label><input id="join-password" name="password" maxlength="12" required><button class="btn primary">Entrar</button></form>`;
  } else if(type==='carom-help') {
    title='Instrucciones';
    body=`<div class="help-rule"><h3>${games.carom.name}</h3><p>${games.carom.rules}</p></div>`;
  } else if(type==='join') {
    title='Unirse a una sala';
    body=`<form id="join-form" class="stack-form"><label for="code">Código de sala</label><input id="code" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="Código de 6 dígitos" required><button class="btn primary">Entrar</button></form>`;
  } else if(type==='help') {
    title='Ayuda y reglas';
    body=Object.entries(games).map(([k,g])=>`<div class="help-rule"><h3>${g.name}</h3><p>${g.rules}</p></div>`).join('')+'<p>Los puntos y las fichas son virtuales y carecen de valor monetario.</p>';
  } else if(type==='leave') {
    title='Salir de la sala';
    body='<p>Al salir se cerrará esta sala para todos sus jugadores.</p><div class="modal-actions"><button class="btn primary" data-action="leave">Salir de sala</button><button class="btn" data-close>Cancelar</button></div>';
  }
  modalRoot.innerHTML=`<div class="overlay"><section class="dialog" role="dialog" aria-modal="true" aria-label="${title}"><div class="dialog-head"><h2>${title}</h2><button class="icon-btn" data-close aria-label="Cerrar">${icon('close')}</button></div>${body}</section></div>`;
  modalRoot.querySelector('input:not([type=checkbox]), select, button')?.focus();
}
function closeModal() {modal=null; modalRoot.innerHTML='';}
let toastTimer;
function toast(message) {
  const el=document.querySelector('#toast'); el.textContent=message; el.classList.add('visible');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('visible'),3500);
}
async function request(path,data) {
  const res=await fetch('/api/'+path,{method:data===undefined?'GET':'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(data===undefined?{}:{body:JSON.stringify(data)})});
  const out=await res.json();
  if(!res.ok) throw Error(out.error||'No se pudo completar la acción.');
  return out;
}
function update(next) {
  const key=JSON.stringify(next);
  if(key===lastJSON) return;
  const oldRoom=state?.room?.code;
  state=next; lastJSON=key;
  clearTimeout(dealTimer);
  if(state.room?.game?.dealing) {
    const delay=Math.max(100,state.room.game.dealAt+3050-Date.now());
    dealTimer=setTimeout(async()=>{try {update(await request('state'));} catch {}},delay);
  }
  if(oldRoom && !state.room && page==='mesa') {page='salas';toast('La sala se ha cerrado.');}
  awardFinishedGame();
  if(charging||spinning) return;
  render();
}
async function mutate(path,data,goTable=false) {
  if(busy) return;
  busy=true;
  try {
    const next=await request(path,data);
    if(path==='avatar') {
      localStorage.setItem('mesa-avatar',JSON.stringify(next.user.avatar));
      avatarDraft=cleanAvatar(next.user.avatar);
      toast('Personaje guardado.');
    }
    if(path==='name') localStorage.setItem('mesa-name',next.user.name);
    if(goTable) page='mesa';
    if(path==='leave') page=state?.room?.kind==='carom'?'sala-carom':'salas';
    selectedTile=null; closeModal(); update(next); render();
  } catch(e) {toast(e.message);}
  finally {busy=false;}
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b) {if(e.target.classList.contains('overlay'))closeModal();return;}
  if(b.hasAttribute('data-close')) return closeModal();
  if(b.dataset.avatarKey) {
    const key=b.dataset.avatarKey, value=b.dataset.avatarValue;
    if(choices[key]?.includes(value)) {avatarDraft={...avatarDraft,[key]:value};refreshStudio();}
    return;
  }
  if(b.hasAttribute('data-avatar-random')) {
    avatarDraft=Object.fromEntries(Object.entries(choices).map(([k,v])=>[k,v[Math.floor(Math.random()*v.length)]]));
    refreshStudio();return;
  }
  if(b.hasAttribute('data-avatar-reset')) {avatarDraft=cleanAvatar(state.user.avatar);refreshStudio();return;}
  if(b.hasAttribute('data-avatar-save')) return mutate('avatar',{avatar:avatarDraft});
  if(b.dataset.copy) {
    if(navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(()=>toast('Código copiado.')).catch(()=>toast('Código de sala: '+b.dataset.copy));
    else toast('Código de sala: '+b.dataset.copy);
    return;
  }
  if(b.dataset.nav) {
    if(b.dataset.nav==='personaje' && page!=='personaje') avatarDraft=cleanAvatar(state.user.avatar);
    page=b.dataset.nav; selectedTile=null; closeModal(); render(); window.scrollTo(0,0);return;
  }
  if(b.dataset.game) {
    if(b.dataset.game==='carom') return enterCaromHall();
    return showModal('game',b.dataset.game);
  }
  if(b.dataset.modal) {
    if(b.dataset.modal==='create'&&(b.dataset.kind==='carom'||selectedGame==='carom'&&page==='sala-carom')) return enterCaromHall();
    return showModal(b.dataset.modal,b.dataset.kind);
  }
  if(b.dataset.practice) {
    if(b.dataset.practice==='carom') return enterCaromHall();
    return mutate('create',{kind:b.dataset.practice,practice:true,capacity:2},true);
  }
  if(b.hasAttribute('data-carom-play')) return findRandomCaromMatch();
  if(b.hasAttribute('data-carom-create')) return showModal('carom-create');
  if(b.hasAttribute('data-carom-solo')) return playSoloCarom();
  if(b.hasAttribute('data-carom-help')) return showModal('carom-help');
  if(b.dataset.caromJoin) {
    if(b.dataset.locked==='1') return showModal('carom-join',b.dataset.caromJoin);
    return mutate('join',{code:b.dataset.caromJoin,age:userAge()},true);
  }
  if(b.dataset.challenge) {
    const rival=caromHall?.occupants.find(p=>p.id===b.dataset.challenge);
    if(!rival) return;
    selectedGame='carom';
    return mutate('create',{kind:'carom',practice:true,capacity:2,turnSeconds:caromTurnSeconds,age:userAge(),rival:{name:rival.name,avatar:rival.avatar,level:rival.level,age:playerAge(rival)}},true);
  }
  if(b.dataset.turnSeconds) {
    setCaromTurnSeconds(b.dataset.turnSeconds);
    render();
    return;
  }
  if(b.hasAttribute('data-spin-reset')) {spinX=0; spinY=0; updateSpin(); return;}
  if(b.dataset.join) return mutate('join',{code:b.dataset.join},true);
  if(b.dataset.tile!==undefined) {selectedTile=Number(b.dataset.tile);render();return;}
  if(b.dataset.playSide) return mutate('action',{type:'play',index:selectedTile,side:b.dataset.playSide});
  if(b.dataset.action) {
    const a=b.dataset.action;
    if(a==='start'||a==='leave') return mutate(a,{});
    return mutate('action',{type:a});
  }
});
document.addEventListener('submit',e=>{
  const f=e.target; e.preventDefault(); const data=Object.fromEntries(new FormData(f));
  if(f.id==='create-form') return mutate('create',{...data,private:!!data.private},true);
  if(f.id==='carom-create-form') {
    setCaromTurnSeconds(data.turnSeconds);
    return mutate('create',{kind:'carom',capacity:2,private:!!data.password,password:data.password,turnSeconds:data.turnSeconds,caromTarget:data.caromTarget,age:userAge()},true);
  }
  if(f.id==='carom-join-form') return mutate('join',{...data,age:userAge()},true);
  if(f.id==='join-form') return mutate('join',data,true);
  if(f.id==='name-form') return mutate('name',data);
});
document.addEventListener('change',e=>{
  if(e.target.id==='kind') {
    const cap=document.querySelector('#capacity');
    [...cap.options].forEach(o=>{o.disabled=e.target.value==='carom'&&o.value!=='2';});
    if(e.target.value==='carom') cap.value='2';
  }
});
function tablePoint(e,svg) {
  const rect=svg.getBoundingClientRect(), vb=svg.viewBox?.baseVal;
  const x0=vb?vb.x:TABLE_VIEW.x, y0=vb?vb.y:TABLE_VIEW.y, w=vb?vb.width:TABLE_VIEW.w, h=vb?vb.height:TABLE_VIEW.h;
  return {x:x0+(e.clientX-rect.left)*w/rect.width,y:y0+(e.clientY-rect.top)*h/rect.height};
}
function cueBall() {return state?.room?.game?.balls?.[state.room.me];}
function canCharge() {
  const g=state?.room?.game;
  return page==='mesa'&&state?.room?.kind==='carom'&&g?.status==='playing'&&!g.replay&&g.turn===state.room.me;
}
function aimFromPointer(p,ball) {
  const d=Math.hypot(p.x-ball.x,p.y-ball.y);
  if(d>CUE_RADIUS+4) aim=Math.atan2(p.y-ball.y,p.x-ball.x);
  updateAim();
}
function tickCharge() {
  if(!charging) return;
  pull=Math.min(MAX_PULL,(Date.now()-chargeStart)/CHARGE_MS*MAX_PULL);
  updateAim();
  if(pull<MAX_PULL) chargeFrame=requestAnimationFrame(tickCharge);
}
function stopCharge(shoot) {
  const power=pull/MAX_PULL, angle=aim;
  charging=false; pull=0; chargeStart=0;
  cancelAnimationFrame(chargeFrame);
  updateAim();
  if(shoot&&power>=MIN_POWER) {unlockAudio(); playSound('cue',{force:power}); localCueAt=Date.now(); mutate('action',{type:'shoot',angle,power,spinX,spinY});}
  else render();
}
function playArea(target) {
  return target?.closest?.('.carom-svg.aimable, .carom-rail');
}
document.addEventListener('pointerdown',()=>unlockAudio());
document.addEventListener('pointerdown',e=>{
  if(e.target.closest?.('#spin-ball')&&canCharge()&&e.button<=0) {
    e.preventDefault(); spinning=true; setSpinFromPointer(e); return;
  }
  const svg=document.querySelector('.carom-svg.aimable'), ball=cueBall();
  if(!svg||!ball||!canCharge()||e.button>0||!playArea(e.target)) return;
  e.preventDefault();
  charging=true; pull=0; chargeStart=Date.now();
  try {svg.setPointerCapture?.(e.pointerId);} catch {}
  aimFromPointer(tablePoint(e,svg),ball);
  tickCharge();
});
document.addEventListener('pointermove',e=>{
  if(spinning) {setSpinFromPointer(e); return;}
  const svg=document.querySelector('.carom-svg.aimable'), ball=cueBall();
  if(!svg||!ball||!canCharge()) return;
  if(!charging&&!playArea(e.target)) return;
  aimFromPointer(tablePoint(e,svg),ball);
});
document.addEventListener('pointerup',()=>{spinning=false; if(charging) stopCharge(true);});
document.addEventListener('pointercancel',()=>{spinning=false; if(charging) stopCharge(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
async function init() {
  try {
    let out;
    if(token) {try {out=await request('state');}catch {token=null;localStorage.removeItem('mesa-token');}}
    if(!out) {
      let saved=defaultAvatar;
      try {saved=cleanAvatar(JSON.parse(localStorage.getItem('mesa-avatar')));} catch {}
      const created=await request('session',{name:localStorage.getItem('mesa-name')||'Invitado '+Math.floor(1000+Math.random()*9000),avatar:saved,levels:levelMap()});
      token=created.token; localStorage.setItem('mesa-token',token);
      const {token:_,...rest}=created; out=rest;
    }
    update(out);
    syncLevels();
    if(state.room) {page='mesa';render();}
    setInterval(async()=>{
      if(busy||document.hidden) return;
      try {update(await request('state'));} catch {}
    },1200);
    clockTimer=setInterval(()=>{if(!document.hidden) tickCaromClock();},250);
  } catch {app.innerHTML='<div class="load-error">No se pudo conectar al servidor. Recarga la página para reintentar.</div>';}
}
init();
