import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { randomBytes, randomInt } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { startDomino, startPoker, dominoAction, pokerAction, legalDomino, botAction } from './games.js';
import { cleanAvatar, defaultAvatar, validAvatar } from './public/characters.js';
import {startCarom,caromAction,caromBot,shownCarom,timeoutCaromTurn,cleanCaromTarget} from './carom.js';

const root=path.dirname(fileURLToPath(import.meta.url));
const sessions=new Map(), rooms=new Map();
const token=()=>randomBytes(24).toString('hex');
const games=['domino','poker','carom'];
const DEAL_MS=3000;
function session(req) { return sessions.get((req.headers.authorization||'').replace(/^Bearer /,'')); }
function roomOf(s) {return s.room && rooms.get(s.room);}
function publicRoom(r) {
  return {code:r.code,kind:r.kind,players:r.players.map(p=>p.name),capacity:r.capacity,private:r.private,status:r.game?.status==='playing'?'playing':r.game?.status==='finished'?'finished':'waiting',
    turnSeconds:r.turnSeconds||20,caromTarget:r.caromTarget||5,locked:!!r.password,scores:r.game?.scores||null};
}
function advance(r) {
  let guard=0;
  while(r.kind!=='carom' && r.game?.status==='playing' && r.players[r.game.turn]?.bot && guard++<500) botAction(r.game);
  if(r.game?.status==='finished'&&!r.credited) {
    r.credited=true;
    r.players.forEach((p,i)=>{
      if(p.bot) return;
      const s=sessions.get(p.id);
      if(s) {s.played++; const win=r.game.winners.includes(i); if(win)s.wins++; s.points+=win?50:10;}
    });
  }
}
function begin(r) {
  r.game=r.kind==='domino'?startDomino(r.players.length):r.kind==='carom'?startCarom(r.caromTarget):startPoker(r.players.map(()=>200));
  if(r.kind==='poker') {
    r.dealAt=Date.now(); r.dealUntil=r.dealAt+DEAL_MS;
    r.dealPreview={chips:[...r.game.chips],bets:[...r.game.bets],pot:r.game.pot,turn:r.game.turn};
  }
  r.credited=false;
  if(r.kind==='carom') {r.turnSeconds=cleanTurnSeconds(r.turnSeconds); r.turnEndsAt=null;}
  advance(r);
}
function cleanTurnSeconds(value) {
  const n=Math.floor(Number(value));
  return [10,20,30].includes(n)?n:20;
}
function cleanAge(value) {
  const n=Math.floor(Number(value));
  return Number.isFinite(n)?Math.max(8,Math.min(99,n)):28;
}
function syncCaromClock(r,now=Date.now()) {
  if(r.kind!=='carom'||!r.game||r.game.status!=='playing') return;
  if(r.game.replay&&now<r.game.replay.endsAt) {r.turnEndsAt=null; return;}
  if(!r.turnEndsAt) r.turnEndsAt=now+(r.turnSeconds||20)*1000;
  if(now>=r.turnEndsAt) {
    timeoutCaromTurn(r.game,now);
    r.turnEndsAt=null;
    advance(r);
  }
}
function view(s) {
  const r=roomOf(s);
  let room=null;
  if(r) {
    if(r.kind==='carom') syncCaromClock(r);
    if(r.kind==='carom' && r.game?.status==='playing' && r.players[r.game.turn]?.bot &&
      (!r.game.replay||Date.now()>=r.game.replay.endsAt)) {caromBot(r.game);advance(r); r.turnEndsAt=null;}
    const me=r.players.findIndex(p=>p.id===s.id), g=r.game;
    room={...publicRoom(r),practice:r.practice,me,host:r.players[0].id===s.id,turnSeconds:r.turnSeconds||20,turnEndsAt:r.turnEndsAt||null,caromTarget:r.caromTarget||5,players:r.players.map((p,i)=>({
      name:p.name,bot:!!p.bot,age:p.age|| (p.bot?26:null),level:playerLevel(r,p),avatar:p.bot?(p.avatar||botAvatar(i)):cleanAvatar(sessions.get(p.id)?.avatar)
    })),game:null};
    if(g) {
      const common={turn:g.turn,status:g.status,board:g.board,log:g.log,winners:g.winners||[]};
      if(g.kind==='domino') room.game={...common,hand:g.hands[me],counts:g.hands.map(h=>h.length),stock:g.stock.length,legal:g.turn===me&&g.status==='playing'?legalDomino(g,me):[]};
      else if(g.kind==='carom') {
        const shown=shownCarom(g);
        room.game={...common,balls:g.balls,scores:shown.scores,scoreTarget:g.scores,replay:shown.replay,pendingScore:shown.pending};
      }
      else {
        const dealing=Date.now()<r.dealUntil;
        room.game=dealing?{...common,...r.dealPreview,status:'playing',winners:[],board:[],hand:[],bet:10,stage:0,
          folded:r.players.map(()=>false),allIn:r.players.map(()=>false),revealed:null,dealing:true,dealAt:r.dealAt}:
          {...common,hand:g.hands[me],chips:g.chips,bets:g.bets,pot:g.pot,bet:g.bet,stage:g.stage,folded:g.folded,allIn:g.allIn,
          revealed:g.status==='finished'?g.hands.map((h,i)=>g.folded[i]?null:h):null,dealing:false};
      }
    }
  }
  return {user:{name:s.name,avatar:s.avatar,points:s.points,played:s.played,wins:s.wins},room,
    rooms:[...rooms.values()].filter(r=>!r.private&&!r.practice&&!r.game&&r.players.length<r.capacity).map(publicRoom),
    caromRooms:[...rooms.values()].filter(r=>r.kind==='carom'&&!r.practice).map(publicRoom)};
}
function cleanPassword(value) {
  const n=String(value||'').trim();
  if(!n) return '';
  if(n.length<2||n.length>12||!/^[-\p{L}\p{N}]+$/u.test(n)) throw Error('La clave debe tener de 2 a 12 letras o números.');
  return n;
}
function cleanLevels(input) {
  const out={domino:0,poker:0,carom:0};
  if(input&&typeof input==='object') for(const kind of games) {
    const n=Math.floor(Number(input[kind]?.level??input[kind]));
    if(Number.isFinite(n)&&n>=0) out[kind]=Math.min(999,n);
  }
  return out;
}
function playerLevel(r,p) {
  if(p.bot) return Number.isFinite(p.level)?p.level:2;
  return sessions.get(p.id)?.levels?.[r.kind]??0;
}
function botAvatar(i) {
  return {...defaultAvatar,skin:['arena','cobre','porcelana','ébano'][i%4],
    hair:['ondulado','corto','largo','rapado'][i%4],
    hairColor:['ébano','castaño','dorado','plata'][i%4],
    outfit:['violeta','verde','azul','coral'][i%4],accessory:i===2?'redondas':'ninguno'};
}
function practiceRival(input,i) {
  const fallback={name:'Rival '+i,avatar:botAvatar(i),level:2,age:26};
  if(!input||typeof input!=='object') return fallback;
  try {
    const level=Math.floor(Number(input.level));
    const age=Math.floor(Number(input.age));
    return {name:requireName(input.name),avatar:cleanAvatar(input.avatar),level:Number.isFinite(level)?Math.max(0,Math.min(999,level)):2,
      age:Number.isFinite(age)?Math.max(8,Math.min(99,age)):26};
  } catch {return fallback;}
}
async function body(req) {
  let str='';
  for await(const chunk of req) {str+=chunk; if(str.length>8192) throw Error('Solicitud demasiado grande.');}
  return str?JSON.parse(str):{};
}
function send(res,status,data) {res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));}
function requireName(name) {
  const n=String(name||'').trim();
  if(n.length<2||n.length>20||!/^[-\p{L}\p{N} _]+$/u.test(n)) throw Error('Usa un nombre de 2 a 20 letras o números.');
  return n;
}
async function api(req,res,url) {
  if(req.method==='POST'&&url==='/api/session') {
    const b=await body(req), existing=session(req);
    if(existing) return send(res,200,{token:existing.id,...view(existing)});
    const id=token(), name=requireName(b.name);
    const s={id,name,avatar:cleanAvatar(b.avatar),points:1000,played:0,wins:0,room:null,levels:cleanLevels(b.levels)}; sessions.set(id,s);
    return send(res,200,{token:id,...view(s)});
  }
  const s=session(req);
  if(!s) return send(res,401,{error:'Sesión caducada.'});
  if(req.method==='GET'&&url==='/api/state') return send(res,200,view(s));
  if(req.method!=='POST') return send(res,404,{error:'Ruta desconocida.'});
  const b=await body(req), r=roomOf(s);
  if(url==='/api/levels') s.levels=cleanLevels(b.levels);
  else if(url==='/api/name') {s.name=requireName(b.name); if(r) r.players.find(p=>p.id===s.id).name=s.name;}
  else if(url==='/api/avatar') {
    if(!validAvatar(b.avatar)) throw Error('Personaje inválido.');
    s.avatar=cleanAvatar(b.avatar);
  }
  else if(url==='/api/create') {
    if(r) throw Error('Sal de tu sala actual primero.');
    if(!games.includes(b.kind)) throw Error('Juego desconocido.');
    const capacity=Number(b.capacity||2);
    if(capacity<2||capacity>4||!Number.isInteger(capacity)||(b.kind==='carom'&&capacity!==2)) throw Error('Capacidad inválida.');
    let code; do {code=String(randomInt(100000,1000000));} while(rooms.has(code));
    const password=b.kind==='carom'?cleanPassword(b.password):'';
    const room={code,kind:b.kind,capacity,private:!!b.private||!!password,practice:!!b.practice,password,turnSeconds:cleanTurnSeconds(b.turnSeconds),caromTarget:cleanCaromTarget(b.caromTarget),players:[{id:s.id,name:s.name,age:cleanAge(b.age)}],game:null};
    if(room.practice) {
      for(let i=1;i<capacity;i++) {
        const rival=practiceRival(i===1?b.rival:null,i);
        room.players.push({id:'bot'+i,name:rival.name,bot:true,avatar:rival.avatar,level:rival.level,age:rival.age});
      }
    }
    rooms.set(code,room); s.room=code;
    if(room.practice&&room.kind!=='poker') begin(room);
  } else if(url==='/api/join') {
    if(r) throw Error('Sal de tu sala actual primero.');
    const target=rooms.get(String(b.code).trim());
    if(!target||target.practice||target.game||target.players.length>=target.capacity) throw Error('Sala no disponible.');
    if(target.password&&String(b.password||'')!==target.password) throw Error('Clave incorrecta.');
    target.players.push({id:s.id,name:s.name,age:cleanAge(b.age)}); s.room=target.code;
    if(target.kind==='carom'&&target.players.length>=2) begin(target);
  } else if(url==='/api/leave') {
    if(r) {rooms.delete(r.code); r.players.filter(p=>!p.bot).forEach(p=>{const u=sessions.get(p.id); if(u)u.room=null;});}
    s.room=null;
  } else if(url==='/api/start') {
    if(!r||(r.kind!=='poker'&&r.players[0].id!==s.id)) throw Error('Solo el anfitrión puede iniciar.');
    if(r.kind==='poker'&&Date.now()<r.dealUntil) throw Error('Espera a que termine el reparto.');
    if(r.game?.status==='playing') throw Error('La partida ya está en curso.');
    if(r.players.length<2) throw Error('Se necesitan dos jugadores.');
    begin(r);
  } else if(url==='/api/action') {
    if(!r?.game) throw Error('No hay partida.');
    const i=r.players.findIndex(p=>p.id===s.id);
    if(r.kind==='poker'&&Date.now()<r.dealUntil) throw Error('Espera a que termine el reparto.');
    if(r.kind==='carom') {
      if(b.type==='timeout') {
        syncCaromClock(r);
        if(r.game.status==='playing'&&(!r.turnEndsAt||Date.now()<r.turnEndsAt)&&!(r.game.replay&&Date.now()<r.game.replay.endsAt))
          throw Error('El turno todavía no se ha agotado.');
      } else {
        caromAction(r.game,i,b);
        r.turnEndsAt=null;
      }
    }
    else if(r.kind==='domino') dominoAction(r.game,i,b);
    else pokerAction(r.game,i,b);
    advance(r);
  } else return send(res,404,{error:'Ruta desconocida.'});
  send(res,200,view(s));
}
const files={'/':'index.html','/app.js':'app.js','/audio.js':'audio.js','/characters.js':'characters.js','/style.css':'style.css'};
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
const server=http.createServer(async(req,res)=>{
  try {
    const url=new URL(req.url,'http://localhost').pathname;
    if(url.startsWith('/api/')) return await api(req,res,url);
    if(req.method!=='GET'||!files[url]) {res.writeHead(404);return res.end('No encontrado');}
    const file=files[url], data=await readFile(path.join(root,'public',file));
    res.writeHead(200,{'Content-Type':mime[path.extname(file)],'X-Content-Type-Options':'nosniff'});res.end(data);
  } catch(e) {if(!res.headersSent)send(res,400,{error:e.message||'Error inesperado.'});}
});
const port=Number(process.env.PORT||3000);
server.listen(port,process.env.HOST||'0.0.0.0',()=>console.log('Mesa Club disponible en http://localhost:'+server.address().port));
