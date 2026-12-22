import test from 'node:test';
import assert from 'node:assert/strict';
import {startCarom,simulate,caromAction,caromBot,RADIUS,WIDTH,HEIGHT} from './carom.js';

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
  assert.throws(()=>caromAction(g,g.turn,{type:'shoot',angle:0,power:.5},1001));
});
test('carom validates shots and bot can take a turn',()=>{
  const g=startCarom();
  assert.throws(()=>caromAction(g,1,{type:'shoot',angle:0,power:1}));
  assert.throws(()=>caromAction(g,0,{type:'shoot',angle:NaN,power:1}));
  g.turn=1;
  caromBot(g,1000);
  assert.ok(g.replay);
});
