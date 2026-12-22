import {choices,defaultAvatar,cleanAvatar,character} from './characters.js';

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
  carom:{name:'Billar de carambola',desc:'Apunta, calcula la fuerza y golpea las dos bolas para marcar.',tag:'Precisión',rules:'Cada jugador usa su bola blanca o amarilla. Golpea ambas bolas restantes con tu bola para sumar un punto. Si marcas, repites turno. Gana quien llegue a cinco puntos.'}
};
let state=null, token=localStorage.getItem('mesa-token'), page='inicio', modal=null, selectedGame='domino', selectedTile=null, busy=false, lastJSON='', avatarDraft=null;
let aim=0, power=60, animationFrame=0, dealTimer=0;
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
  const label=page==='mesa'?'Mesa de juego':navItems.find(n=>n[0]===page)?.[2]||'Inicio';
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
    <div class="game-info"><div><div class="game-title"><h3>${g.name}</h3><span class="category">${g.tag}</span></div><p>${g.desc}</p></div>
      <button class="round-play" data-game="${kind}" aria-label="Jugar a ${g.name}">${icon('arrow',20)}</button></div></article>`;
}
function catalog(home=false) {
  return `${home?hero():''}<section class="catalog"><div class="section-heading"><div><div class="kicker">${home?'EL CATÁLOGO':'JUEGOS DEL CLUB'}</div><h2>${home?'Explora los juegos':'Todos los juegos'}</h2></div>
    ${home?`<button class="text-link" data-nav="juegos">Ver catálogo ${icon('arrow',17)}</button>`:''}</div>
    <div class="game-grid">${Object.keys(games).map(gameCard).join('')}</div>
  </section>${home?lobby(true):''}`;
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
function caromStage(r,g,finished) {
  const cue=g.balls[r.me], angle=aim*Math.PI/180;
  const canAim=!finished&&!g.replay&&g.turn===r.me;
  const colors=['white','yellow','red'];
  return `<div class="carom-stage">
    <div class="carom-score">${r.players.map((p,i)=>`<div class="${g.turn===i?'current':''}"><span class="ball-key ${colors[i]}"></span><strong>${esc(p.name)}</strong><b>${g.scores[i]} / 5</b></div>`).join('')}</div>
    <div class="carom-rail"><svg class="carom-svg ${canAim?'aimable':''}" viewBox="0 0 1000 500" role="img" aria-label="Mesa de billar de carambola">
      <defs>
        <radialGradient id="ball-white" cx=".3" cy=".25"><stop stop-color="#fff"/><stop offset=".6" stop-color="#fff9df"/><stop offset="1" stop-color="#bdb8a8"/></radialGradient>
        <radialGradient id="ball-yellow" cx=".3" cy=".25"><stop stop-color="#fff4a1"/><stop offset=".6" stop-color="#f5c338"/><stop offset="1" stop-color="#bc7e13"/></radialGradient>
        <radialGradient id="ball-red" cx=".3" cy=".25"><stop stop-color="#ffafa0"/><stop offset=".6" stop-color="#e44c46"/><stop offset="1" stop-color="#a82229"/></radialGradient>
      </defs>
      <rect width="1000" height="500" fill="#196ba4"/>
      <rect x="2" y="2" width="996" height="496" fill="none" stroke="#3385b7" stroke-width="4"/>
      ${canAim?`<g class="aim-guide"><line id="aim-line" x1="${cue.x}" y1="${cue.y}" x2="${cue.x+Math.cos(angle)*180}" y2="${cue.y+Math.sin(angle)*180}" stroke="#fff" stroke-width="2" stroke-dasharray="7 7" opacity=".8"/>
        <line id="cue-stick" x1="${cue.x-Math.cos(angle)*25}" y1="${cue.y-Math.sin(angle)*25}" x2="${cue.x-Math.cos(angle)*180}" y2="${cue.y-Math.sin(angle)*180}" stroke="#e6b77a" stroke-width="7" stroke-linecap="round"/></g>`:''}
      ${g.balls.map((b,i)=>`<g class="table-ball" data-ball="${i}" transform="translate(${b.x} ${b.y})"><ellipse cx="3" cy="6" rx="14" ry="11" fill="#123b55" opacity=".5"/><circle r="13" fill="url(#ball-${colors[i]})"/></g>`).join('')}
    </svg></div>
    <p class="carom-log">${esc(g.log)}</p>
    ${canAim?`<div class="carom-controls"><label>Dirección <input id="aim-range" type="range" min="-180" max="180" value="${aim}"></label>
      <label>Fuerza <input id="power-range" type="range" min="10" max="100" value="${power}"><span id="power-label">${power}%</span></label>
      <button class="btn primary" data-shoot>Golpear bola</button></div><small class="muted">También puedes tocar la mesa para apuntar.</small>`:
      `<p class="muted">${g.replay?'Bolas en movimiento.':finished?'Partida terminada.':'Esperando al otro jugador.'}</p>`}
  </div>`;
}
function animateCarom() {
  cancelAnimationFrame(animationFrame);
  const replay=state?.room?.game?.replay;
  if(page!=='mesa'||!replay) return;
  const balls=[...document.querySelectorAll('.table-ball')];
  function frame() {
    const pos=Math.max(0,Math.min(replay.frames.length-1,(Date.now()-replay.startedAt)*.03));
    const a=replay.frames[Math.floor(pos)], b=replay.frames[Math.min(Math.floor(pos)+1,replay.frames.length-1)], t=pos%1;
    balls.forEach((el,i)=>el.setAttribute('transform',`translate(${a[i][0]+(b[i][0]-a[i][0])*t} ${a[i][1]+(b[i][1]-a[i][1])*t})`));
    if(pos<replay.frames.length-1) animationFrame=requestAnimationFrame(frame);
  }
  animationFrame=requestAnimationFrame(frame);
}
function updateAim() {
  const cue=state?.room?.game?.balls?.[state.room.me];
  if(!cue) return;
  const a=aim*Math.PI/180, c=Math.cos(a), s=Math.sin(a);
  const set=(id,values)=>{const el=document.getElementById(id); if(el) Object.entries(values).forEach(([k,v])=>el.setAttribute(k,v));};
  set('aim-line',{x2:cue.x+c*180,y2:cue.y+s*180});
  set('cue-stick',{x1:cue.x-c*25,y1:cue.y-s*25,x2:cue.x-c*180,y2:cue.y-s*180});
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
  const top=`<div class="table-heading"><div><div class="kicker">SALA ${r.code}</div><h1>${name}</h1></div><button class="btn" data-modal="leave">${icon('back',17)} Salir de sala</button></div>`;
  if(!g&&r.kind==='poker') {
    const preview={board:[],pot:0,chips:r.players.map(()=>200),folded:r.players.map(()=>false),turn:-1,dealing:false};
    return `${top}<section class="game-table">${pokerStage(r,preview,false)}
      <div class="waiting poker-wait"><h2>Espera el reparto</h2>
        <p>${r.players.length>=2?'Cuando estés listo, pide al crupier que reparta.':'Esperando a otro jugador.'}</p>
        ${r.practice?'':`<button class="room-code" data-copy="${r.code}" title="Copiar código">${r.code}</button>`}
        <button class="btn primary" data-action="start" ${r.players.length<2?'disabled':''}>Pedir reparto ${icon('play',17)}</button>
      </div></section>`;
  }
  if(!g) return `${top}<section class="waiting"><div class="room-icon">${icon('users',28)}</div><h2>${r.kind==='poker'&&r.players.length>=2?'Mesa preparada':'Esperando jugadores'}</h2>
    ${r.kind==='poker'&&r.practice?'':`<p>Comparte este código para invitar a tus amigos.</p><button class="room-code" data-copy="${r.code}" title="Copiar código">${r.code}</button>`}
    <div class="waiting-players">${r.players.map(p=>`<span>${esc(p.name)}</span>`).join('')}</div>
    ${r.host||r.kind==='poker'?`<button class="btn primary" data-action="start" ${r.players.length<2?'disabled':''}>${r.kind==='poker'?'Pedir reparto':'Iniciar partida'} ${icon('play',17)}</button>`:'<p>El anfitrión iniciará la partida.</p>'}
    <small>${r.players.length} de ${r.capacity} jugadores</small></section>`;
  const turn=g.turn===r.me, finished=g.status==='finished';
  if(r.kind==='carom') return `${top}<section class="game-table">${caromStage(r,g,finished)}
    <div class="table-actions">${finished&&!g.replay?`<span class="turn-badge">Ganador: ${g.winners.map(i=>esc(r.players[i].name)).join(', ')}</span><button class="btn primary" data-action="start" ${r.host?'':'disabled'}>Otra partida</button>`:''}</div></section>`;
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
  return `${top}<section class="game-table">
    ${r.kind==='poker'?pokerStage(r,g,finished):`
      <div class="table-players">${r.players.map((p,i)=>`<div class="player-pill ${!finished&&i===g.turn?'current':''}"><span class="mini-avatar portrait-mini">${character(p.avatar)}</span><div>${esc(p.name)}${i===r.me?' (tú)':''}<small>${g.counts[i]} fichas</small></div></div>`).join('')}</div>
      <div class="felt"><div class="felt-label">MESA DE DOMINÓ</div><div class="board">${board}</div></div>`}
    <div class="hand-area"><div class="hand-heading"><strong>Tu mano</strong><span class="turn-badge">${status}</span></div>
      <div class="hand">${hand||'<span class="muted">Sin fichas</span>'}</div>
      <div class="table-actions">${finished?`<button class="btn primary" data-action="start" ${r.host||r.kind==='poker'?'':'disabled'}>${r.kind==='poker'?'Pedir otro reparto':'Otra partida'}</button>`:actions}</div>
      ${finished&&r.kind==='poker'&&g.revealed?`<div class="reveals">${g.revealed.map((h,i)=>i!==r.me&&h?`<div><strong>${esc(r.players[i].name)}</strong><div class="hand">${h.map(playingCard).join('')}</div></div>`:'').join('')}</div>`:''}
      ${finished&&!r.host&&r.kind!=='poker'?'<p class="muted">El anfitrión puede iniciar otra partida.</p>':''}
    </div></section>`;
}
function render() {
  if(!state) return;
  let content=page==='inicio'?catalog(true):page==='juegos'?catalog():page==='salas'?
    (state.room?`<div class="current-room"><strong>Tu sala ${state.room.code}</strong><button class="btn primary" data-nav="mesa">Volver a la mesa</button></div>`:'')+lobby():
    page==='perfil'?profile():page==='personaje'?studio():tablePage();
  app.innerHTML=`<div class="shell">${sidebar()}<main>${topbar()}<div class="content">${state.room&&page!=='mesa'?`<div class="resume-bar"><span>Tienes una sala activa</span><button class="text-link" data-nav="mesa">Volver a la mesa ${icon('arrow',16)}</button></div>`:''}${content}</div></main></div>`;
  animateCarom();
}
function showModal(type,kind) {
  modal=type;
  if(kind) selectedGame=kind;
  let title='', body='';
  if(type==='game') {
    const g=games[selectedGame];
    title=g.name;
    body=`<div class="modal-art">${art(selectedGame)}</div><p>${g.desc}</p><p class="rules">${g.rules}</p>
      <div class="modal-actions"><button class="btn primary" data-practice="${selectedGame}">${icon('play',17)} Practicar</button>
      <button class="btn" data-modal="create" data-kind="${selectedGame}">${icon('users',17)} Crear sala</button></div>`;
  } else if(type==='create') {
    title='Crear sala';
    body=`<form id="create-form" class="stack-form"><label for="kind">Juego</label><select id="kind" name="kind">${Object.entries(games).map(([k,g])=>`<option value="${k}" ${selectedGame===k?'selected':''}>${g.name}</option>`).join('')}</select>
      <label for="capacity">Jugadores</label><select id="capacity" name="capacity"><option value="2">2 jugadores</option><option value="3" ${selectedGame==='carom'?'disabled':''}>3 jugadores</option><option value="4" ${selectedGame==='carom'?'disabled':''}>4 jugadores</option></select>
      <label class="check"><input name="private" type="checkbox" checked> Sala privada con código</label>
      <button class="btn primary">Crear sala</button></form>`;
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
    if(path==='leave') page='salas';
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
  if(b.dataset.game) return showModal('game',b.dataset.game);
  if(b.dataset.modal) return showModal(b.dataset.modal,b.dataset.kind);
  if(b.dataset.practice) return mutate('create',{kind:b.dataset.practice,practice:true,capacity:2},true);
  if(b.hasAttribute('data-shoot')) return mutate('action',{type:'shoot',angle:aim*Math.PI/180,power:power/100});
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
  if(f.id==='join-form') return mutate('join',data,true);
  if(f.id==='name-form') return mutate('name',data);
});
document.addEventListener('input',e=>{
  if(e.target.id==='aim-range') {aim=Number(e.target.value);updateAim();}
  if(e.target.id==='power-range') {power=Number(e.target.value);document.querySelector('#power-label').textContent=power+'%';}
});
document.addEventListener('change',e=>{
  if(e.target.id==='kind') {
    const cap=document.querySelector('#capacity');
    [...cap.options].forEach(o=>{o.disabled=e.target.value==='carom'&&o.value!=='2';});
    if(e.target.value==='carom') cap.value='2';
  }
});
let aiming=false;
function aimAt(e) {
  const svg=document.querySelector('.carom-svg.aimable'), cue=state?.room?.game?.balls?.[state.room.me];
  if(!svg||!cue) return;
  const rect=svg.getBoundingClientRect(), x=(e.clientX-rect.left)*1000/rect.width, y=(e.clientY-rect.top)*500/rect.height;
  aim=Math.round(Math.atan2(y-cue.y,x-cue.x)*180/Math.PI);
  const range=document.querySelector('#aim-range'); if(range) range.value=aim;
  updateAim();
}
document.addEventListener('pointerdown',e=>{
  if(e.target.closest('.carom-svg.aimable')) {aiming=true;aimAt(e);}
});
document.addEventListener('pointermove',e=>{if(aiming) aimAt(e);});
document.addEventListener('pointerup',()=>{aiming=false;});
document.addEventListener('pointercancel',()=>{aiming=false;});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
async function init() {
  try {
    let out;
    if(token) {try {out=await request('state');}catch {token=null;localStorage.removeItem('mesa-token');}}
    if(!out) {
      let saved=defaultAvatar;
      try {saved=cleanAvatar(JSON.parse(localStorage.getItem('mesa-avatar')));} catch {}
      const created=await request('session',{name:localStorage.getItem('mesa-name')||'Invitado '+Math.floor(1000+Math.random()*9000),avatar:saved});
      token=created.token; localStorage.setItem('mesa-token',token);
      const {token:_,...rest}=created; out=rest;
    }
    update(out);
    if(state.room) {page='mesa';render();}
    setInterval(async()=>{
      if(busy||document.hidden) return;
      try {update(await request('state'));} catch {}
    },1200);
  } catch {app.innerHTML='<div class="load-error">No se pudo conectar al servidor. Recarga la página para reintentar.</div>';}
}
init();
