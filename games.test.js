import test from 'node:test';
import assert from 'node:assert/strict';
import {startDomino,legalDomino,dominoAction,startPoker,pokerAction,pokerScore,botAction} from './games.js';

test('domino deals the complete set without duplicates',()=>{
  for(const n of [2,3,4]) {
    const g=startDomino(n);
    const all=[...g.hands.flat(),...g.stock].map(t=>t.join(','));
    assert.equal(all.length,28);
    assert.equal(new Set(all).size,28);
  }
});
test('domino rejects illegal moves and bots finish',()=>{
  for(const n of [2,3,4]) for(let round=0;round<30;round++) {
    const g=startDomino(n);
    assert.throws(()=>dominoAction(g,g.turn,{type:'play',index:99}));
    let steps=0;
    while(g.status==='playing'&&steps++<250) botAction(g);
    assert.equal(g.status,'finished');
    assert.ok(g.winners.length);
  }
});
test('poker hand ordering and ace-low straight',()=>{
  const royal=['A♠','K♠','Q♠','J♠','T♠'];
  const quads=['A♠','A♥','A♦','A♣','K♠'];
  const full=['K♠','K♥','K♦','Q♣','Q♠'];
  const wheel=['A♠','2♥','3♦','4♣','5♠'];
  const six=['2♠','3♥','4♦','5♣','6♠'];
  assert.ok(pokerScore(royal)>pokerScore(quads));
  assert.ok(pokerScore(quads)>pokerScore(full));
  assert.ok(pokerScore(six)>pokerScore(wheel));
});
test('poker hands finish and conserve virtual chips',()=>{
  for(const n of [2,3,4]) for(let round=0;round<50;round++) {
    const g=startPoker(Array(n).fill(200));
    assert.throws(()=>pokerAction(g,(g.turn+1)%n,{type:'call'}));
    let steps=0;
    while(g.status==='playing'&&steps++<250) botAction(g);
    assert.equal(g.status,'finished');
    assert.equal(g.chips.reduce((a,b)=>a+b,0),200*n);
  }
});
