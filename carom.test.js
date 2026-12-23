import test from 'node:test';
import assert from 'node:assert/strict';
import {startCarom,simulate,caromAction,caromBot,chargePower,shownCarom,timeoutCaromTurn,MASS,CHARGE_MS,RADIUS,WIDTH,HEIGHT} from './carom.js';

test('shots move balls inside the table and produce a replay',()=>{
  const g=startCarom();
  const result=simulate(g.balls,0,0,1);
  assert.ok(result.frames.length>2);
  for(const p of result.balls) {
    assert.ok(p.x>=RADIUS-.1&&p.x<=WIDTH-RADIUS+.1);
    assert.ok(p.y>=RADIUS-.1&&p.y<=HEIGHT-RADIUS+.1);
  }
  caromAction(g,0,{type:'shoot',angle:0,power:1},1000);
  assert.ok(g.replay.endsAt>1000);
  assert.equal(g.replay.events[0].type,'cue');
  assert.ok(g.replay.events.some(e=>e.type==='ball'));
  assert.ok(g.replay.events.some(e=>e.type==='rail'));
  assert.ok(g.replay.events.every(e=>e.force>=0&&e.force<=1&&e.frame>=0));
  assert.throws(()=>caromAction(g,g.turn,{type:'shoot',angle:0,power:.5},1001));
});
test('carom validates shots and bot can take a turn',()=>{
  const g=startCarom();
  assert.throws(()=>caromAction(g,1,{type:'shoot',angle:0,power:1}));
  assert.throws(()=>caromAction(g,0,{type:'shoot',angle:NaN,power:1}));
  assert.throws(()=>caromAction(g,0,{type:'shoot',angle:0,power:1,spinX:1.4}));
  g.turn=1;
  caromBot(g,1000);
  assert.ok(g.replay);
});
test('heavier balls leave the cue slower and charge caps at full power',()=>{
  assert.ok(MASS>1);
  assert.equal(chargePower(0),0);
  assert.equal(chargePower(CHARGE_MS/2),.5);
  assert.equal(chargePower(CHARGE_MS),1);
  assert.equal(chargePower(CHARGE_MS*3),1);
  const slow=simulate(startCarom().balls,0,0,1);
  const first=slow.frames[1][0];
  assert.ok(first[0]>250);
  assert.ok(first[0]<250+12);
});
test('a carom score stays hidden until the cue ball reaches the second ball',()=>{
  const g=startCarom();
  const shot={angle:0.05235987755982988,power:1};
  const result=simulate(g.balls,0,shot.angle,shot.power);
  assert.equal(result.hits,2);
  assert.ok(result.scoreFrame>1);
  caromAction(g,0,{type:'shoot',...shot},1000);
  assert.equal(g.scores[0],1);
  const early=shownCarom(g,1000);
  assert.deepEqual(early.scores,[0,0]);
  assert.equal(early.pending,true);
  const contact=1000+g.replay.scoreFrame*1000/60;
  assert.deepEqual(shownCarom(g,contact).scores,[1,0]);
  assert.equal(shownCarom(g,contact).pending,false);
});
test('side spin and follow change the cue ball path',()=>{
  const rails=[{x:220,y:250},{x:820,y:70},{x:820,y:430}];
  const plain=simulate(rails,0,-Math.PI/2,.85,0,0);
  const right=simulate(rails,0,-Math.PI/2,.85,.9,0);
  const left=simulate(rails,0,-Math.PI/2,.85,-.9,0);
  assert.ok(Math.abs(right.balls[0].x-plain.balls[0].x)>8);
  assert.ok(Math.abs(left.balls[0].x-plain.balls[0].x)>8);
  assert.notEqual(Math.round(right.balls[0].x),Math.round(left.balls[0].x));
  const pack=[{x:250,y:250},{x:780,y:80},{x:430,y:250}];
  const stun=simulate(pack,0,0,.7,0,0);
  const follow=simulate(pack,0,0,.7,0,.9);
  const draw=simulate(pack,0,0,.7,0,-.9);
  assert.ok(follow.balls[0].x>stun.balls[0].x+6);
  assert.ok(draw.balls[0].x<stun.balls[0].x-6);
});
test('a timed out turn takes a random shot and passes play',()=>{
  const g=startCarom();
  const shot=timeoutCaromTurn(g,2000,()=>0.4);
  assert.ok(shot&&shot.power>=.1);
  assert.equal(g.shot,1);
  assert.equal(g.turn,1);
  assert.equal(g.timedOut,true);
  assert.ok(g.replay);
});
