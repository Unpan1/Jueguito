import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {choices,defaultAvatar,cleanAvatar,character} from './public/characters.js';
import {startCarom} from './carom.js';

test('table templates render waiting, dealing and carom states',async()=>{
  const source=(await readFile('public/app.js','utf8'))
    .replace(/^import .*?;\s*/gm,'').replace(/\ninit\(\);\s*$/,'');
  const elements=new Map();
  const document={querySelector(s) {if(!elements.has(s)) elements.set(s,{innerHTML:''});return elements.get(s);},
    addEventListener(){},querySelectorAll(){return [];}};
  const ctx=vm.createContext({choices,defaultAvatar,cleanAvatar,character,document,
    localStorage:{getItem(){return null;},setItem(){}},cancelAnimationFrame(){},requestAnimationFrame(){return 0;},Date,console,
    unlockAudio(){},playSound(){},playCaromEvent(){}});
  vm.runInContext(source,ctx);
  const players=[{name:'Ana',avatar:defaultAvatar},{name:'Luis',avatar:defaultAvatar}];
  ctx.fixture={user:{name:'Ana',avatar:defaultAvatar,points:1000},rooms:[],
    room:{kind:'poker',code:'123456',me:0,host:true,players,game:null}};
  vm.runInContext("state=fixture; page='mesa';",ctx);
  assert.match(vm.runInContext('tablePage()',ctx),/game-frame/);
  assert.match(vm.runInContext('tablePage()',ctx),/coin-bar/);
  assert.match(vm.runInContext('tablePage()',ctx),/100/);
  assert.match(vm.runInContext('tablePage()',ctx),/Pedir reparto/);
  ctx.fixture.room.game={turn:0,status:'playing',board:[],hand:[],chips:[195,190],bets:[5,10],pot:15,
    folded:[false,false],dealing:true,dealAt:Date.now()};
  const dealing=vm.runInContext('tablePage()',ctx);
  assert.match(dealing,/flying-card/);
  assert.match(dealing,/dealer-hands/);
  ctx.fixture.room.kind='carom';
  ctx.fixture.room.game=startCarom();
  const carom=vm.runInContext('tablePage()',ctx);
  assert.match(carom,/game-frame/);
  assert.match(carom,/carom-svg/);
  assert.match(carom,/carom-side/);
  assert.match(carom,/cue-stick/);
  assert.doesNotMatch(carom,/Sin carambola|Cambia el turno|Mantén el clic|suelta para golpear/);
  assert.match(carom,/aim-line/);
  assert.match(carom,/Nivel 0/);
  assert.match(carom,/xp-meter/);
  assert.match(carom,/0\/100 XP/);
  assert.match(carom,/spin-ball/);
  assert.match(carom,/score-disc/);
  assert.match(carom,/Marcador/);
  assert.doesNotMatch(carom,/Golpear bola/);
  assert.match(carom,/coin-bar/);
  assert.match(carom,/monedas/);
  assert.match(carom,/carom-level-panel/);
  assert.match(carom,/eres nivel 0/);
  assert.match(carom,/Faltan 100 XP para el nivel 1/);
  assert.match(carom,/level-panel-avatar/);
});
test('global coins persist and change after a finished match',async()=>{
  const source=(await readFile('public/app.js','utf8'))
    .replace(/^import .*?;\s*/gm,'').replace(/\ninit\(\);\s*$/,'');
  const store=new Map();
  const document={querySelector(){return {innerHTML:''};},addEventListener(){},querySelectorAll(){return [];}};
  const ctx=vm.createContext({choices,defaultAvatar,cleanAvatar,character,document,
    localStorage:{getItem(k){return store.has(k)?store.get(k):null;},setItem(k,v){store.set(k,String(v));}},
    cancelAnimationFrame(){},requestAnimationFrame(){return 0;},Date,console,
    unlockAudio(){},playSound(){},playCaromEvent(){}});
  vm.runInContext(source,ctx);
  assert.equal(vm.runInContext('coins',ctx),100);
  ctx.fixture={user:{name:'Ana',avatar:defaultAvatar,points:1000},rooms:[],
    room:{kind:'carom',code:'654321',me:0,host:true,players:[{name:'Ana'},{name:'Luis'}],
      game:{status:'finished',winners:[0],scores:[5,2],board:[]}}};
  vm.runInContext('state=fixture; awardFinishedGame(); awardFinishedGame();',ctx);
  assert.equal(vm.runInContext('coins',ctx),130);
  assert.equal(store.get('mesa-coins'),'130');
  ctx.fixture.room.game={status:'finished',winners:[1],scores:[3,5],board:[]};
  ctx.fixture.room.code='654322';
  vm.runInContext('state=fixture; awardFinishedGame();',ctx);
  assert.equal(vm.runInContext('coins',ctx),138);
});
test('per-game levels use the stepped XP curve and opponent bonus',async()=>{
  const source=(await readFile('public/app.js','utf8'))
    .replace(/^import .*?;\s*/gm,'').replace(/\ninit\(\);\s*$/,'');
  const store=new Map();
  const document={querySelector(){return {innerHTML:''};},addEventListener(){},querySelectorAll(){return [];}};
  const ctx=vm.createContext({choices,defaultAvatar,cleanAvatar,character,document,
    localStorage:{getItem(k){return store.has(k)?store.get(k):null;},setItem(k,v){store.set(k,String(v));}},
    cancelAnimationFrame(){},requestAnimationFrame(){return 0;},Date,console,
    unlockAudio(){},playSound(){},playCaromEvent(){}});
  vm.runInContext(source,ctx);
  assert.equal(vm.runInContext('xpNeeded(0)',ctx),100);
  assert.equal(vm.runInContext('xpNeeded(9)',ctx),100);
  assert.equal(vm.runInContext('xpAccumulated(1)',ctx),100);
  assert.equal(vm.runInContext('xpAccumulated(10)',ctx),1000);
  assert.equal(vm.runInContext('xpNeeded(10)',ctx),200);
  assert.equal(vm.runInContext('xpAccumulated(11)',ctx),1200);
  assert.equal(vm.runInContext('xpNeeded(19)',ctx),200);
  assert.equal(vm.runInContext('xpNeeded(20)',ctx),300);
  assert.equal(vm.runInContext('xpAccumulated(20)',ctx),3000);
  assert.equal(vm.runInContext('matchXp(1,1)',ctx),50);
  assert.equal(vm.runInContext('matchXp(1,0)',ctx),50);
  assert.equal(vm.runInContext('matchXp(1,50)',ctx),70);
  vm.runInContext("addGameXp('carom',100); addGameXp('domino',50);",ctx);
  assert.equal(vm.runInContext("levelOf('carom')",ctx),1);
  assert.equal(vm.runInContext("xpOf('carom')",ctx),0);
  assert.equal(vm.runInContext("levelOf('domino')",ctx),0);
  assert.equal(vm.runInContext("xpOf('domino')",ctx),50);
  assert.equal(vm.runInContext("levelOf('poker')",ctx),0);
  const saved=JSON.parse(store.get('mesa-levels'));
  assert.equal(saved.carom.level,1);
  assert.equal(saved.domino.xp,50);
  ctx.fixture={user:{name:'Ana',avatar:defaultAvatar,points:1000},rooms:[],
    room:{kind:'poker',code:'777777',me:0,host:true,
      players:[{name:'Ana',level:1},{name:'Luis',level:50}],
      game:{status:'finished',winners:[1],board:[]}}};
  vm.runInContext("levels.poker={level:1,xp:0}; state=fixture; awardFinishedGame();",ctx);
  assert.equal(vm.runInContext("xpOf('poker')",ctx),70);
  assert.equal(vm.runInContext("levelOf('carom')",ctx),1);
});
test('clicking carom opens the general hall with bots',async()=>{
  const source=(await readFile('public/app.js','utf8'))
    .replace(/^import .*?;\s*/gm,'').replace(/\ninit\(\);\s*$/,'');
  const elements=new Map();
  const listeners={};
  const app={innerHTML:''};
  const modalRoot={innerHTML:'',querySelector(){return null;}};
  const toastEl={textContent:'',classList:{add(){},remove(){}}};
  const document={
    querySelector(s){
      if(s==='#app') return app;
      if(s==='#modal-root') return modalRoot;
      if(s==='#toast') return toastEl;
      if(!elements.has(s)) elements.set(s,{innerHTML:''});
      return elements.get(s);
    },
    addEventListener(type,fn){listeners[type]=fn;},
    querySelectorAll(){return [];}
  };
  const ctx=vm.createContext({choices,defaultAvatar,cleanAvatar,character,document,
    localStorage:{getItem(){return null;},setItem(){}},cancelAnimationFrame(){},requestAnimationFrame(){return 0;},
    Date,console,window:{scrollTo(){}},setTimeout(){return 0;},clearTimeout(){},
    unlockAudio(){},playSound(){},playCaromEvent(){}});
  vm.runInContext(source,ctx);
  ctx.fixture={user:{name:'Ana',avatar:defaultAvatar,points:1000,played:0,wins:0},rooms:[],room:null};
  vm.runInContext("state=fixture; page='juegos'; render();",ctx);
  assert.match(app.innerHTML,/data-game="carom"/);
  const caromBtn={dataset:{game:'carom'},hasAttribute(){return false;},closest(sel){return sel==='button'?this:null;}};
  listeners.click({target:caromBtn});
  assert.match(app.innerHTML,/carom-hall/);
  assert.match(app.innerHTML,/Sala de carambola/);
  assert.match(app.innerHTML,/data-source="bot"/);
  assert.match(app.innerHTML,/Lucía/);
  assert.match(app.innerHTML,/Mateo/);
  assert.match(app.innerHTML,/Sofía/);
  assert.match(app.innerHTML,/character-art/);
  assert.match(app.innerHTML,/Ana · tú/);
  assert.match(app.innerHTML,/años/);
  assert.match(app.innerHTML,/data-carom-play/);
  assert.match(app.innerHTML,/>Jugar</);
  assert.match(app.innerHTML,/data-carom-create/);
  assert.match(app.innerHTML,/Crear partida/);
  assert.match(app.innerHTML,/data-carom-help/);
  assert.match(app.innerHTML,/Instrucciones/);
  assert.match(app.innerHTML,/Partidas activas/);
  assert.match(app.innerHTML,/Usuarios/);
  assert.doesNotMatch(app.innerHTML,/Practicar/);
  assert.doesNotMatch(app.innerHTML,/Crear sala/);
  assert.doesNotMatch(modalRoot.innerHTML,/Practicar|Crear sala/);
  const hall=vm.runInContext('caromHall',ctx);
  assert.equal(hall.kind,'carom');
  assert.equal(hall.source,'bots');
  assert.equal(hall.occupants.length,7);
  assert.ok(hall.occupants.every(p=>p.bot&&p.name&&p.avatar&&Number.isFinite(p.level)&&Number.isFinite(p.age)));
});
test('carom hall timer and random timeout shot',async()=>{
  const source=(await readFile('public/app.js','utf8'))
    .replace(/^import .*?;\s*/gm,'').replace(/\ninit\(\);\s*$/,'');
  const elements=new Map();
  const listeners={};
  const app={innerHTML:''};
  const modalRoot={innerHTML:'',querySelector(){return null;}};
  const toastEl={textContent:'',classList:{add(){},remove(){}}};
  const document={
    querySelector(s){
      if(s==='#app') return app;
      if(s==='#modal-root') return modalRoot;
      if(s==='#toast') return toastEl;
      if(!elements.has(s)) elements.set(s,{innerHTML:'',textContent:''});
      return elements.get(s);
    },
    addEventListener(type,fn){listeners[type]=fn;},
    querySelectorAll(){return [];}
  };
  const store=new Map();
  const ctx=vm.createContext({choices,defaultAvatar,cleanAvatar,character,document,
    localStorage:{getItem(k){return store.has(k)?store.get(k):null;},setItem(k,v){store.set(k,String(v));}},
    cancelAnimationFrame(){},requestAnimationFrame(){return 0;},
    Date,console,window:{scrollTo(){}},setTimeout(){return 0;},clearTimeout(){},
    unlockAudio(){},playSound(){},playCaromEvent(){}});
  vm.runInContext(source,ctx);
  ctx.fixture={user:{name:'Ana',avatar:defaultAvatar,points:1000,played:0,wins:0},rooms:[],room:null};
  vm.runInContext("state=fixture; page='juegos'; render();",ctx);
  listeners.click({target:{dataset:{game:'carom'},hasAttribute(){return false;},closest(sel){return sel==='button'?this:null;}}});
  listeners.click({target:{dataset:{},hasAttribute(name){return name==='data-carom-create';},closest(sel){return sel==='button'?this:null;}}});
  assert.match(modalRoot.innerHTML,/Cantidad de carambolas/);
  assert.match(modalRoot.innerHTML,/Tiempo de cada turno/);
  assert.match(modalRoot.innerHTML,/Clave/);
  vm.runInContext('setCaromTurnSeconds(10)',ctx);
  assert.equal(vm.runInContext('caromTurnSeconds',ctx),10);
  assert.equal(store.get('mesa-carom-timer'),'10');
  vm.runInContext('armHallTurn(); hallTurn.endsAt=Date.now()-1',ctx);
  const hallShot=vm.runInContext('expireHallTurn()',ctx);
  assert.ok(hallShot&&Number.isFinite(hallShot.angle)&&hallShot.power>=.1);
  assert.equal(vm.runInContext('hallTurn.index',ctx),1);
  const game={turn:0,status:'playing',shot:0};
  ctx.game=game;
  const shot=vm.runInContext('expireCaromTurn(game)',ctx);
  assert.equal(game.shot,1);
  assert.equal(game.turn,1);
  assert.equal(game.timedOut,true);
  assert.ok(shot.power>=.1&&shot.power<=1);
});
