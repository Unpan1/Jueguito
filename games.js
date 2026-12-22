import { randomInt } from 'node:crypto';

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const next = (i, n) => (i + 1) % n;
const pip = hand => hand.reduce((s, t) => s + t[0] + t[1], 0);

export function startDomino(n) {
  const tiles = [];
  for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) tiles.push([a,b]);
  shuffle(tiles);
  const hands = Array.from({length:n}, () => tiles.splice(0, n === 2 ? 7 : 5));
  let turn = 0, best = -1;
  hands.forEach((h,i) => h.forEach(([a,b]) => {
    const score = a === b ? 20 + a : a + b;
    if (score > best) { best = score; turn = i; }
  }));
  return {kind:'domino', hands, stock:tiles, board:[], turn, passes:0, status:'playing', log:'Empieza quien tiene la ficha más alta.'};
}
export function legalDomino(g, i) {
  if (!g.board.length) return g.hands[i].map((_,j) => j);
  const l = g.board[0][0], r = g.board.at(-1)[1];
  return g.hands[i].flatMap(([a,b],j) => [a,b].includes(l) || [a,b].includes(r) ? [j] : []);
}
export function dominoAction(g, i, action) {
  if (g.status !== 'playing' || g.turn !== i) throw Error('No es tu turno.');
  if (action.type === 'draw') {
    if (legalDomino(g,i).length || !g.stock.length) throw Error('No puedes robar ahora.');
    g.hands[i].push(g.stock.pop()); g.log = 'Se ha robado una ficha.'; return;
  }
  if (action.type === 'pass') {
    if (legalDomino(g,i).length || g.stock.length) throw Error('No puedes pasar ahora.');
    g.passes++; g.log = 'Un jugador pasó.';
    if (g.passes >= g.hands.length) {
      const scores = g.hands.map(pip), min = Math.min(...scores);
      g.winners = scores.flatMap((s,j) => s === min ? [j] : []); g.status = 'finished'; return;
    }
  } else if (action.type === 'play') {
    if (!Number.isInteger(action.index) || !legalDomino(g,i).includes(action.index)) throw Error('Ficha inválida.');
    const tile = g.hands[i][action.index], [a,b] = tile;
    if (!g.board.length) g.board.push(tile);
    else {
      const l = g.board[0][0], r = g.board.at(-1)[1];
      const left = action.side === 'left' || (action.side !== 'right' && [a,b].includes(l));
      if (left && [a,b].includes(l)) g.board.unshift(a === l ? [b,a] : [a,b]);
      else if (!left && [a,b].includes(r)) g.board.push(a === r ? [a,b] : [b,a]);
      else throw Error('La ficha no encaja en ese extremo.');
    }
    g.hands[i].splice(action.index,1); g.passes = 0; g.log = 'Ficha colocada.';
    if (!g.hands[i].length) { g.winners = [i]; g.status = 'finished'; return; }
  } else throw Error('Acción desconocida.');
  g.turn = next(i,g.hands.length);
}

const ranks = '23456789TJQKA', suits = ['♠','♥','♦','♣'];
const value = c => ranks.indexOf(c[0]) + 2;
function score5(cards) {
  const vs = cards.map(value).sort((a,b)=>b-a);
  const counts = new Map();
  vs.forEach(v=>counts.set(v,(counts.get(v)||0)+1));
  const groups = [...counts].sort((a,b)=>b[1]-a[1] || b[0]-a[0]);
  const flush = cards.every(c=>c[1]===cards[0][1]);
  const unique = [...new Set(vs)];
  let straight = unique.length===5 && unique[0]-unique[4]===4 ? unique[0] : 0;
  if (unique.join(',')==='14,5,4,3,2') straight=5;
  let category, tie;
  if (flush && straight) { category=8; tie=[straight]; }
  else if (groups[0][1]===4) { category=7; tie=groups.map(x=>x[0]); }
  else if (groups[0][1]===3 && groups[1][1]===2) { category=6; tie=groups.map(x=>x[0]); }
  else if (flush) { category=5; tie=vs; }
  else if (straight) { category=4; tie=[straight]; }
  else if (groups[0][1]===3) { category=3; tie=groups.map(x=>x[0]); }
  else if (groups[0][1]===2 && groups[1][1]===2) { category=2; tie=groups.map(x=>x[0]); }
  else if (groups[0][1]===2) { category=1; tie=groups.map(x=>x[0]); }
  else { category=0; tie=vs; }
  return [category,...tie,0,0,0,0,0].slice(0,6).reduce((s,v)=>s*15+v,0);
}
export function pokerScore(cards) {
  let best=0;
  for(let a=0;a<cards.length-4;a++) for(let b=a+1;b<cards.length-3;b++)
    for(let c=b+1;c<cards.length-2;c++) for(let d=c+1;d<cards.length-1;d++)
      for(let e=d+1;e<cards.length;e++) best=Math.max(best,score5([cards[a],cards[b],cards[c],cards[d],cards[e]]));
  return best;
}
export function startPoker(stacks) {
  const deck=shuffle([...ranks].flatMap(r=>suits.map(s=>r+s)));
  const hands=stacks.map(()=>[deck.pop(),deck.pop()]);
  const chips=[...stacks], bets=stacks.map(()=>0), n=stacks.length;
  const small=n===2?0:1, big=next(small,n);
  const g={kind:'poker',deck,hands,chips,bets,board:[],pot:0,folded:stacks.map(()=>false),
    allIn:stacks.map(()=>false), acted:stacks.map(()=>false),turn:next(big,n),dealer:0,stage:0,bet:0,status:'playing',log:'Ciegas 5 / 10.'};
  pay(g,small,5); pay(g,big,10); g.bet=10;
  return g;
}
function pay(g,i,amount) {
  const paid=Math.min(g.chips[i],amount);
  g.chips[i]-=paid; g.bets[i]+=paid; g.pot+=paid;
  if (!g.chips[i]) g.allIn[i]=true;
}
function settle(g) {
  const live=g.folded.flatMap((f,i)=>!f?[i]:[]);
  if(live.length===1) { finish(g,live); return; }
  const active=live.filter(i=>!g.allIn[i]);
  if(active.length && active.some(i=>!g.acted[i] || g.bets[i]!==g.bet)) {
    let i=g.turn;
    for(let k=0;k<g.hands.length;k++,i=next(i,g.hands.length))
      if(!g.folded[i]&&!g.allIn[i]&&(!g.acted[i]||g.bets[i]!==g.bet)) {g.turn=i; return;}
  }
  if(g.stage===3) { showdown(g); return; }
  g.stage++; g.board.push(...g.deck.splice(0,g.stage===1?3:1));
  g.bets.fill(0); g.acted.fill(false); g.bet=0;
  g.turn=next(g.dealer,g.hands.length);
  if(active.length<=1) { while(g.board.length<5) g.board.push(g.deck.pop()); showdown(g); return; }
  settle(g);
}
function showdown(g) {
  const live=g.folded.flatMap((f,i)=>!f?[i]:[]);
  const scores=live.map(i=>[i,pokerScore([...g.hands[i],...g.board])]);
  const max=Math.max(...scores.map(x=>x[1]));
  finish(g,scores.filter(x=>x[1]===max).map(x=>x[0]));
}
function finish(g,winners) {
  g.status='finished'; g.winners=winners;
  const share=Math.floor(g.pot/winners.length);
  winners.forEach((i,k)=>g.chips[i]+=share+(k===0?g.pot%winners.length:0));
}
export function pokerAction(g,i,a) {
  if(g.status!=='playing'||g.turn!==i) throw Error('No es tu turno.');
  if(a.type==='fold') {g.folded[i]=true; g.log='Un jugador se retiró.';}
  else if(a.type==='call') {pay(g,i,Math.max(0,g.bet-g.bets[i])); g.log='Un jugador igualó o pasó.';}
  else if(a.type==='raise') {
    const target=Math.min(g.bet+10,g.bets[i]+g.chips[i]);
    if(target<=g.bet) throw Error('No tienes fichas suficientes para subir.');
    pay(g,i,target-g.bets[i]); g.bet=target; g.acted.fill(false); g.log='Un jugador subió 10.';
  } else throw Error('Acción desconocida.');
  g.acted[i]=true; g.turn=next(i,g.hands.length); settle(g);
}
export function botAction(g) {
  const i=g.turn;
  if(g.kind==='domino') {
    const legal=legalDomino(g,i);
    if(legal.length) dominoAction(g,i,{type:'play',index:legal[0]});
    else dominoAction(g,i,{type:g.stock.length?'draw':'pass'});
  } else {
    const toCall=g.bet-g.bets[i];
    const strong=value(g.hands[i][0])>=12 || g.hands[i][0][0]===g.hands[i][1][0];
    pokerAction(g,i,{type:strong&&g.chips[i]>toCall+10&&randomInt(4)===0?'raise':toCall>20&&!strong&&randomInt(3)===0?'fold':'call'});
  }
}
