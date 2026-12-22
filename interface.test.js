import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {choices,defaultAvatar,cleanAvatar,character} from './public/characters.js';
import {startCarom} from './carom.js';

test('table templates render waiting, dealing and carom states',async()=>{
  const source=(await readFile('public/app.js','utf8'))
    .replace(/^import .*?;\s*/,'').replace(/\ninit\(\);\s*$/,'');
  const elements=new Map();
  const document={querySelector(s) {if(!elements.has(s)) elements.set(s,{innerHTML:''});return elements.get(s);},
    addEventListener(){},querySelectorAll(){return [];}};
  const ctx=vm.createContext({choices,defaultAvatar,cleanAvatar,character,document,
    localStorage:{getItem(){return null;}},cancelAnimationFrame(){},Date,console});
  vm.runInContext(source,ctx);
  const players=[{name:'Ana',avatar:defaultAvatar},{name:'Luis',avatar:defaultAvatar}];
  ctx.fixture={user:{name:'Ana',avatar:defaultAvatar,points:1000},rooms:[],
    room:{kind:'poker',code:'123456',me:0,host:true,players,game:null}};
  vm.runInContext("state=fixture; page='mesa';",ctx);
  assert.match(vm.runInContext('tablePage()',ctx),/Pedir reparto/);
  ctx.fixture.room.game={turn:0,status:'playing',board:[],hand:[],chips:[195,190],bets:[5,10],pot:15,
    folded:[false,false],dealing:true,dealAt:Date.now()};
  const dealing=vm.runInContext('tablePage()',ctx);
  assert.match(dealing,/flying-card/);
  assert.match(dealing,/dealer-hands/);
  ctx.fixture.room.kind='carom';
  ctx.fixture.room.game=startCarom();
  const carom=vm.runInContext('tablePage()',ctx);
  assert.match(carom,/carom-svg/);
  assert.match(carom,/Golpear bola/);
});
