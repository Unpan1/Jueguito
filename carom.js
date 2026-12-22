export const WIDTH=1000, HEIGHT=500, RADIUS=13;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function startCarom() {
  return {kind:'carom',balls:[{x:250,y:250},{x:750,y:250},{x:500,y:250}],
    scores:[0,0],turn:0,status:'playing',log:'Apunta y golpea la bola blanca.',replay:null,shot:0};
}

// Fixed time steps keep the server simulation independent of display frame rate.
export function simulate(balls, cue, angle, power) {
  const b=balls.map(p=>({...p,vx:0,vy:0})), frames=[];
  const speed=180+clamp(power,0,1)*820;
  b[cue].vx=Math.cos(angle)*speed; b[cue].vy=Math.sin(angle)*speed;
  const hits=new Set(); let cushions=0;
  const dt=1/120, diameter=RADIUS*2;
  const capture=()=>frames.push(b.map(({x,y})=>[Math.round(x*10)/10,Math.round(y*10)/10]));
  capture();
  for(let step=0;step<960;step++) {
    for(let i=0;i<3;i++) {
      const p=b[i]; p.x+=p.vx*dt; p.y+=p.vy*dt;
      let rail=false;
      if(p.x<RADIUS||p.x>WIDTH-RADIUS) {p.x=clamp(p.x,RADIUS,WIDTH-RADIUS);p.vx*=-.88;rail=true;}
      if(p.y<RADIUS||p.y>HEIGHT-RADIUS) {p.y=clamp(p.y,RADIUS,HEIGHT-RADIUS);p.vy*=-.88;rail=true;}
      if(rail&&i===cue) cushions++;
      const v=Math.hypot(p.vx,p.vy), nv=Math.max(0,v-190*dt);
      if(v) {p.vx*=nv/v;p.vy*=nv/v;}
    }
    for(let i=0;i<3;i++) for(let j=i+1;j<3;j++) {
      const p=b[i], q=b[j], dx=q.x-p.x, dy=q.y-p.y, d=Math.hypot(dx,dy);
      if(d>=diameter||d===0) continue;
      const nx=dx/d, ny=dy/d, overlap=(diameter-d)/2;
      p.x-=nx*overlap;p.y-=ny*overlap;q.x+=nx*overlap;q.y+=ny*overlap;
      const relative=(p.vx-q.vx)*nx+(p.vy-q.vy)*ny;
      if(relative<=0) continue;
      const impulse=relative*.98;
      p.vx-=impulse*nx;p.vy-=impulse*ny;q.vx+=impulse*nx;q.vy+=impulse*ny;
      if(i===cue) hits.add(j);
      if(j===cue) hits.add(i);
    }
    if(step%4===3) capture();
    if(b.every(p=>Math.hypot(p.vx,p.vy)<1)) break;
  }
  return {balls:b.map(({x,y})=>({x,y})),frames,hits:hits.size,cushions};
}
export function caromAction(g,player,action,now=Date.now()) {
  if(g.status!=='playing'||g.turn!==player) throw Error('No es tu turno.');
  if(g.replay&&now<g.replay.endsAt) throw Error('Espera a que terminen de moverse las bolas.');
  if(action.type!=='shoot'||!Number.isFinite(action.angle)||!Number.isFinite(action.power)||action.power<.1||action.power>1)
    throw Error('Tiro inválido.');
  const result=simulate(g.balls,player,action.angle,action.power);
  g.balls=result.balls; g.shot++;
  const duration=Math.max(350,(result.frames.length-1)*1000/30);
  g.replay={id:g.shot,startedAt:now,endsAt:now+duration,frames:result.frames};
  if(result.hits===2) {
    g.scores[player]++;g.log='¡Carambola! Un punto.';
    if(g.scores[player]>=5) {g.status='finished';g.winners=[player];}
  } else {g.turn=1-player;g.log='Sin carambola. Cambia el turno.';}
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
