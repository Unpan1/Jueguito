export const WIDTH=1000, HEIGHT=500, RADIUS=13;
export const MASS=1.72;
export const CHARGE_MS=1300;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function chargePower(heldMs) {
  return clamp(heldMs/CHARGE_MS,0,1);
}
export function cleanCaromTarget(value) {
  const n=Math.floor(Number(value));
  return [3,5,7,10,15].includes(n)?n:5;
}
export function startCarom(target=5) {
  return {kind:'carom',balls:[{x:250,y:250},{x:750,y:250},{x:500,y:250}],
    scores:[0,0],turn:0,status:'playing',log:'',replay:null,shot:0,target:cleanCaromTarget(target)};
}

function bounceRail(p, nx, ny) {
  const vn=p.vx*nx+p.vy*ny;
  if(vn>=0) return false;
  p.vx-=1.88*vn*nx; p.vy-=1.88*vn*ny;
  const tx=-ny, ty=nx, speed=Math.hypot(p.vx,p.vy);
  p.vx+=tx*p.spinSide*speed*.34; p.vy+=ty*p.spinSide*speed*.34;
  p.spinSide*=.58; p.spinVert*=.72;
  return true;
}

// Fixed time steps keep the server simulation independent of display frame rate.
export function simulate(balls, cue, angle, power, spinX=0, spinY=0) {
  const b=balls.map(p=>({...p,vx:0,vy:0,spinSide:0,spinVert:0})), frames=[];
  const speed=(180+clamp(power,0,1)*820)/MASS;
  const side=clamp(spinX,-1,1), vert=clamp(spinY,-1,1);
  b[cue].vx=Math.cos(angle)*speed; b[cue].vy=Math.sin(angle)*speed;
  b[cue].spinSide=side; b[cue].spinVert=vert;
  const hits=new Set(); let cushions=0, scoreStep=null;
  const dt=1/120, diameter=RADIUS*2, friction=78, soundEvents=[], lastSound=new Map();
  const maxSpeed=(180+820)/MASS;
  const noteSound=(step,type,force,key)=>{
    if(step-(lastSound.get(key)??-99)<4) return;
    lastSound.set(key,step);
    soundEvents.push({step,type,force:Math.round(clamp(force,0,1)*100)/100});
  };
  noteSound(0,'cue',clamp(power,0,1),'cue');
  const capture=()=>frames.push(b.map(({x,y})=>[Math.round(x*10)/10,Math.round(y*10)/10]));
  capture();
  for(let step=0;step<3600;step++) {
    for(let i=0;i<3;i++) {
      const p=b[i];
      if(p.spinSide) {
        const v=Math.hypot(p.vx,p.vy);
        if(v>8) {p.vx+=-p.vy/v*p.spinSide*(38/MASS)*dt; p.vy+=p.vx/v*p.spinSide*(38/MASS)*dt;}
      }
      p.x+=p.vx*dt; p.y+=p.vy*dt;
      let rail=false;
      const impact=Math.hypot(p.vx,p.vy);
      if(p.x<RADIUS) {p.x=RADIUS; rail=bounceRail(p,1,0)||rail;}
      if(p.x>WIDTH-RADIUS) {p.x=WIDTH-RADIUS; rail=bounceRail(p,-1,0)||rail;}
      if(p.y<RADIUS) {p.y=RADIUS; rail=bounceRail(p,0,1)||rail;}
      if(p.y>HEIGHT-RADIUS) {p.y=HEIGHT-RADIUS; rail=bounceRail(p,0,-1)||rail;}
      if(rail) {
        if(i===cue) cushions++;
        if(impact>18) noteSound(step,'rail',impact/maxSpeed,'rail'+i);
      }
      const v=Math.hypot(p.vx,p.vy);
      if(v) {
        const nv=Math.max(0,v-(friction/MASS+v*.035)*dt);
        p.vx*=nv/v; p.vy*=nv/v;
        if(nv<1.2) {p.vx=0; p.vy=0;}
      }
      p.spinSide*=1-.85*dt; p.spinVert*=1-1.05*dt;
    }
    for(let i=0;i<3;i++) for(let j=i+1;j<3;j++) {
      const p=b[i], q=b[j], dx=q.x-p.x, dy=q.y-p.y, d=Math.hypot(dx,dy);
      if(d>=diameter||d===0) continue;
      const nx=dx/d, ny=dy/d, overlap=(diameter-d)/2;
      p.x-=nx*overlap; p.y-=ny*overlap; q.x+=nx*overlap; q.y+=ny*overlap;
      const relative=(p.vx-q.vx)*nx+(p.vy-q.vy)*ny;
      if(relative<=0) continue;
      if(relative>12) noteSound(step,'ball',Math.pow(clamp(relative/(maxSpeed*.9),0,1),.62),'ball'+i+'-'+j);
      const impulse=relative*.98;
      const cueBall=i===cue?p:j===cue?q:null;
      const before=cueBall?{vx:cueBall.vx,vy:cueBall.vy}:null;
      p.vx-=impulse*nx; p.vy-=impulse*ny; q.vx+=impulse*nx; q.vy+=impulse*ny;
      if(cueBall&&before) {
        const cs=Math.hypot(before.vx,before.vy)||1;
        cueBall.vx+=before.vx/cs*cueBall.spinVert*cs*.55;
        cueBall.vy+=before.vy/cs*cueBall.spinVert*cs*.55;
        const tx=-ny, ty=nx;
        const other=cueBall===p?q:p;
        other.vx+=tx*cueBall.spinSide*cs*.08;
        other.vy+=ty*cueBall.spinSide*cs*.08;
        cueBall.spinVert*=.28; cueBall.spinSide*=.7;
      }
      if(i===cue) hits.add(j);
      if(j===cue) hits.add(i);
      if(scoreStep===null&&hits.size===2) scoreStep=step;
    }
    if(step%2===1) capture();
    if(b.every(p=>Math.hypot(p.vx,p.vy)<1.2)) {capture(); break;}
  }
  if(frames.length<2) capture();
  const scoreFrame=scoreStep===null?null:Math.min(frames.length-1,scoreStep%2===1?(scoreStep+1)/2:scoreStep/2+1);
  const events=soundEvents.map(({step,type,force})=>({
    frame:Math.min(frames.length-1,step<=0?0:step%2===1?(step+1)/2:step/2+1),type,force
  }));
  return {balls:b.map(({x,y})=>({x,y})),frames,hits:hits.size,cushions,scoreFrame,events};
}
export function caromAction(g,player,action,now=Date.now()) {
  if(g.status!=='playing'||g.turn!==player) throw Error('No es tu turno.');
  if(g.replay&&now<g.replay.endsAt) throw Error('Espera a que terminen de moverse las bolas.');
  const spinX=action.spinX??0, spinY=action.spinY??0;
  if(action.type!=='shoot'||!Number.isFinite(action.angle)||!Number.isFinite(action.power)||action.power<.1||action.power>1
    ||!Number.isFinite(spinX)||!Number.isFinite(spinY)||Math.abs(spinX)>1||Math.abs(spinY)>1)
    throw Error('Tiro inválido.');
  const result=simulate(g.balls,player,action.angle,action.power,spinX,spinY);
  const scoresBefore=[...g.scores];
  g.balls=result.balls; g.shot++;
  const duration=Math.max(350,(result.frames.length-1)*1000/60);
  g.replay={id:g.shot,startedAt:now,endsAt:now+duration,frames:result.frames,scoreFrame:result.hits===2?result.scoreFrame:null,scoresBefore,events:result.events,power:action.power};
  if(result.hits===2) {
    g.scores[player]++;g.log='';
    if(g.scores[player]>=(g.target||5)) {g.status='finished';g.winners=[player];}
  } else {g.turn=1-player;g.log='';}
}
export function shownCarom(g,now=Date.now()) {
  const replay=g.replay&&now<g.replay.endsAt?g.replay:null;
  if(replay&&replay.scoreFrame!=null&&(now-replay.startedAt)*0.06<replay.scoreFrame)
    return {scores:replay.scoresBefore,replay,pending:true};
  return {scores:g.scores,replay,pending:false};
}
export function randomCaromShot(rng=Math.random) {
  const unit=()=>Math.max(0,Math.min(1,Number(rng())||0));
  return {type:'shoot',angle:unit()*Math.PI*2,power:Math.max(.1,Math.min(1,.28+unit()*.72)),
    spinX:(unit()*2-1)*.35,spinY:(unit()*2-1)*.35};
}
export function timeoutCaromTurn(g,now=Date.now(),rng=Math.random) {
  if(g.status!=='playing') return null;
  if(g.replay&&now<g.replay.endsAt) return null;
  const player=g.turn, shot=randomCaromShot(rng);
  caromAction(g,player,shot,now);
  if(g.status==='playing') g.turn=1-player;
  g.timedOut=true;
  return shot;
}
export function caromBot(g,now=Date.now()) {
  let best={angle:0,power:.6}, bestScore=-Infinity;
  const cue=g.turn;
  for(let i=0;i<32;i++) for(const power of [.4,.75,1]) {
    const angle=i*Math.PI*2/32, result=simulate(g.balls,cue,angle,power);
    const score=result.hits*10-Math.hypot(result.balls[cue].x-result.balls[2].x,result.balls[cue].y-result.balls[2].y)/1000;
    if(score>bestScore) {bestScore=score;best={angle,power};}
  }
  caromAction(g,cue,{type:'shoot',...best},now);
}
