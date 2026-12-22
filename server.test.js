import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';

test('two players can join a room without seeing private hands',async()=>{
  const child=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:'0',HOST:'127.0.0.1'},stdio:['ignore','pipe','pipe']});
  try {
    const [output]=await once(child.stdout,'data');
    const port=String(output).match(/localhost:(\d+)/)?.[1];
    assert.ok(port);
    const base='http://127.0.0.1:'+port;
    async function call(route,data,token) {
      const res=await fetch(base+'/api/'+route,{method:data===undefined?'GET':'POST',
        headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
        ...(data===undefined?{}:{body:JSON.stringify(data)})});
      const body=await res.json();
      assert.equal(res.status,200,JSON.stringify(body)); return body;
    }
    const a=await call('session',{name:'Ana'}), b=await call('session',{name:'Luis'});
    const avatar={skin:'ébano',hair:'largo',hairColor:'plata',outfit:'verde',accessory:'gafas'};
    const saved=await call('avatar',{avatar},a.token);
    assert.deepEqual(saved.user.avatar,avatar);
    let v=await call('create',{kind:'poker',capacity:2,private:true},a.token);
    await call('join',{code:v.room.code},b.token);
    v=await call('start',{},a.token);
    assert.equal(v.room.game.dealing,true);
    assert.deepEqual(v.room.game.hand,[]);
    await new Promise(resolve=>setTimeout(resolve,3100));
    v=await call('state',undefined,a.token);
    const w=await call('state',undefined,b.token);
    assert.deepEqual(w.room.players[0].avatar,avatar);
    const invalid=await fetch(base+'/api/avatar',{method:'POST',headers:{Authorization:'Bearer '+a.token,'Content-Type':'application/json'},body:JSON.stringify({avatar:{...avatar,skin:'invalid'}})});
    assert.equal(invalid.status,400);
    assert.equal(v.room.game.hand.length,2);
    assert.equal(w.room.game.hand.length,2);
    assert.equal(v.room.game.revealed,null);
    assert.equal(w.room.game.revealed,null);
    assert.ok(!('deck' in v.room.game));
    assert.notDeepEqual(v.room.game.hand,w.room.game.hand);
    const html=await fetch(base+'/');
    assert.equal(html.status,200);
    assert.match(await html.text(),/Mesa Club/);
    const turn=v.room.game.turn===v.room.me?a:b;
    await call('action',{type:'call'},turn.token);
    const closed=await call('leave',{},b.token);
    assert.equal(closed.room,null);
    assert.equal((await call('state',undefined,a.token)).room,null);
  } finally {child.kill();}
});
