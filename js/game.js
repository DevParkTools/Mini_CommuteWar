'use strict';
function seedRun(v){
 if(v===null){rnd=Math.random;return}
 let a=v>>>0;
 rnd=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
}
function setTrack(n){
 if(curTrack===n)return;
 curTrack=n;mstep=0;
 if(ac)nextT=ac.currentTime+0.1;
}
function can(n,g){
 const t=performance.now();
 if(t-(lastS[n]||0)<g)return false;
 lastS[n]=t;return true;
}
function noise(d,v,fq,ft,f2,dest,when){
 const t=when||ac.currentTime;
 const s=ac.createBufferSource();s.buffer=nb;s.loop=true;
 const fl=ac.createBiquadFilter();fl.type=ft||'lowpass';fl.frequency.setValueAtTime(fq,t);
 if(f2)fl.frequency.exponentialRampToValueAtTime(Math.max(30,f2),t+d);
 const g=ac.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
 s.connect(fl);fl.connect(g);g.connect(dest||sg);s.start(t,Math.random()*0.5);s.stop(t+d+0.03);
}
function mf(m){return 440*Math.pow(2,(m-69)/12)}
function sched(){
 if(!ac||ac.state!=='running')return;
 const tr=TR[curTrack],sd=60/tr.bpm/4;
 if(nextT<ac.currentTime-0.2)nextT=ac.currentTime+0.05;
 while(nextT<ac.currentTime+0.18){playStep(mstep,nextT,tr);nextT+=sd;mstep++}
}
function shot(n){
 if(!ac||ac.state!=='running')return;
 if(!can('s'+n,n===2||n===8||n===4?28:12))return;
 switch(n){
  case 0:tone(700,.08,'square',.22,180);noise(.05,.15,3000,'highpass');break;
  case 1:tone(380,.15,'sawtooth',.28,70);noise(.13,.3,2500,'lowpass',500);break;
  case 2:tone(520,.05,'square',.13,200);noise(.03,.1,4000,'highpass');break;
  case 3:noise(.24,.55,1800,'lowpass',250);tone(140,.2,'sawtooth',.3,50);break;
  case 4:tone(480,.06,'sawtooth',.15,160);noise(.04,.14,2500,'bandpass');break;
  case 5:tone(620,.05,'square',.17,240);break;
  case 6:noise(.38,.55,3500,'lowpass',200);tone(1200,.2,'sine',.14,300);tone(90,.3,'sawtooth',.3,40);break;
  case 7:tone(900,.12,'sine',.24,300);tone(1800,.08,'triangle',.1,600);break;
  case 8:noise(.09,.13,900,'bandpass',500);break;
  case 9:noise(.32,.4,1200,'lowpass',200);tone(200,.25,'sawtooth',.2,80);break;
  case 10:tone(400,.08,'triangle',.24,800);break;
  case 12:noise(.12,.3,6000,'highpass',2000);tone(1400,.1,'sawtooth',.18,300);break;
  case 13:tone(500,.1,'triangle',.22,250);break;
  case 14:tone(120,.5,'sine',.4,60);tone(60,.6,'sawtooth',.25,30);break;
  default:tone(300,.15,'sine',.2,700);break;
 }
}
function scale3(c,dstc){
 const w=c.width,h=c.height,sd=new Uint32Array(c.getContext('2d').getImageData(0,0,w,h).data.buffer);
 const o=dstc||mk(w*3,h*3),og=o.getContext('2d');
 if(!o.idc)o.idc=og.createImageData(w*3,h*3);
 const dst=o.idc,dd=new Uint32Array(dst.data.buffer),W3=w*3;
 const at=(x,y)=>x<0||y<0||x>=w||y>=h?0:sd[y*w+x];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const A=at(x-1,y-1),B=at(x,y-1),C=at(x+1,y-1),D=at(x-1,y),E=sd[y*w+x],F=at(x+1,y),G=at(x-1,y+1),H=at(x,y+1),I=at(x+1,y+1);
  let e0=E,e1=E,e2=E,e3=E,e5=E,e6=E,e7=E,e8=E;
  if(B!==H&&D!==F){
   const db=D===B,bf=B===F,dh=D===H,hf=H===F;
   e0=db?D:E;
   e1=(db&&E!==C)||(bf&&E!==A)?B:E;
   e2=bf?F:E;
   e3=(db&&E!==G)||(dh&&E!==A)?D:E;
   e5=(bf&&E!==I)||(hf&&E!==C)?F:E;
   e6=dh?D:E;
   e7=(dh&&E!==I)||(hf&&E!==G)?H:E;
   e8=hf?F:E;
  }
  const i=y*3*W3+x*3;
  dd[i]=e0;dd[i+1]=e1;dd[i+2]=e2;
  dd[i+W3]=e3;dd[i+W3+1]=E;dd[i+W3+2]=e5;
  dd[i+2*W3]=e6;dd[i+2*W3+1]=e7;dd[i+2*W3+2]=e8;
 }
 og.putImageData(dst,0,0);
 o.lw=w;o.lh=h;
 return o;
}
function h2a(col,a){
 const n=parseInt(col.slice(1,7),16);
 return 'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+a+')';
}
function disc(g,x,y,r,col){
 g.fillStyle=col;
 if(g===bx0){g.beginPath();g.arc(x,y,r+0.5,0,Math.PI*2);g.fill();return}
 for(let dy=-r;dy<=r;dy++){const w=Math.floor(Math.sqrt(r*r-dy*dy+0.25));g.fillRect(x-w,y+dy,w*2+1,1)}
}
function hatY(h,img){return h.t===0?img.pt.top[1]+1.2-h.bot:h.t===1?img.pt.eye[1]:img.pt.mouth[1]}
function spin(c,x,y,a,s){bx.save();bx.translate(x,y);bx.rotate(a);bx.drawImage(c,-c.lw*s/2,-c.lh*s/2,c.lw*s,c.lh*s);bx.restore()}
function initPools(){
 for(let i=0;i<PBN;i++)pbs.push({a:0,x:0,y:0,vx:0,vy:0,r:2,d:1,life:0,pierce:0,bounce:0,homing:0,rocket:0,flame:0,boom:0,bh:0,l0:0,cd:0,id:0,crit:0,h0:null,h1:null,h2:null,tr:0});
 for(let i=0;i<EBN;i++)ebs.push({a:0,x:0,y:0,vx:0,vy:0,r:2,ci:0,sz:0,k:0,t:0,p1:0});
 for(let i=0;i<PTN;i++)parts.push({a:0,x:0,y:0,vx:0,vy:0,life:0,max:1,col:'#fff',s:1,k:0,dr:3,z:0,vz:0});
 for(let i=0;i<TXN;i++)texts.push({a:0,x:0,y:0,life:0,txt:'',col:'#fff',sz:10});
 for(let i=0;i<12;i++)bolts.push({a:0,life:0,px:[0,0,0,0,0,0,0],py:[0,0,0,0,0,0,0]});
 for(let i=0;i<8;i++)rings.push({a:0,x:0,y:0,r:0,max:1,col:'#fff',sp:100});
}
function ring(x,y,max,col,sp){
 for(let i=0;i<rings.length;i++){const r=rings[i];if(!r.a){r.a=1;r.x=x;r.y=y;r.r=2;r.max=max;r.col=col;r.sp=sp;return}}
}
function eb(x,y,ang,spd,ci,sz,k,p1){
 for(let n=0;n<EBN;n++){
  ebi=(ebi+1)%EBN;
  const b=ebs[ebi];
  if(!b.a){b.a=1;b.x=x;b.y=y;b.vx=Math.cos(ang)*spd;b.vy=Math.sin(ang)*spd;b.ci=ci;b.sz=sz;b.r=SZ[sz]*0.6;b.k=k||0;b.t=0;b.p1=p1||0;return b}
 }
 return null;
}
function clearEB(x,y,rad,toCoin){
 const r2=rad*rad;
 for(let i=0;i<EBN;i++){
  const b=ebs[i];
  if(!b.a)continue;
  const dx=b.x-x,dy=b.y-y;
  if(dx*dx+dy*dy<=r2){b.a=0;part(b.x,b.y,0,0,0.25,BC[b.ci][0],2,2,0)}
 }
}
function moveBox(e,dx,dy,hw,hh){
 let bl=0;
 if(dx!==0){
  const n=Math.ceil(Math.abs(dx)),s=dx/n;
  for(let i=0;i<n;i++){if(boxHit(e.x+s,e.y,hw,hh)){bl|=1;break}e.x+=s}
 }
 if(dy!==0){
  const n=Math.ceil(Math.abs(dy)),s=dy/n;
  for(let i=0;i<n;i++){if(boxHit(e.x,e.y+s,hw,hh)){bl|=2;break}e.y+=s}
 }
 return bl;
}
function addObj(r,k,x,y,fd){
 const o={ty:'o',k,x,y,w:k===0?28:k===1?13:11,h:k===0?10:k===1?12:12,hp:k===0?45:k===1?12:10,mhp:0,fl:0,fd:fd||0,dead:0};
 o.mhp=o.hp;r.objs.push(o);
}
function spotOK(r,x,y,hw,hh){
 const g=r.grid;
 const x0=Math.floor((x-hw)/T),x1=Math.floor((x+hw)/T),y0=Math.floor((y-hh)/T),y1=Math.floor((y+hh)/T);
 for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){
  if(tx<1||ty<1||tx>RW-2||ty>RH-2)return false;
  if(g[ty*RW+tx])return false;
 }
 for(let i=0;i<r.objs.length;i++){
  const o=r.objs[i];
  if(Math.abs(x-o.x)<hw+o.w/2+8&&Math.abs(y-o.y)<hh+o.h/2+8)return false;
 }
 if(r.doors.n&&Math.hypot(x-W/2,y-8)<56)return false;
 if(r.doors.s&&Math.hypot(x-W/2,y-H+8)<56)return false;
 if(r.doors.w&&Math.hypot(x-8,y-H/2)<56)return false;
 if(r.doors.e&&Math.hypot(x-W+8,y-H/2)<56)return false;
 if(Math.hypot(x-W/2,y-H/2)<24)return false;
 if(Math.hypot(x-W/2,y-H/2-30)<38)return false;
 return true;
}
function scatter(r,k,n){
 for(let i=0;i<n;i++){
  for(let a=0;a<30;a++){
   const hw=k===0?15:8,hh=k===0?7:8,x=Math.round(rr(T*2,W-T*2)),y=Math.round(rr(T*2,H-T*2));
   if(spotOK(r,x,y,hw,hh)){addObj(r,k,x,y);break}
  }
 }
}
function scatterSpikes(r,n){
 for(let i=0;i<n;i++){
  for(let a=0;a<30;a++){
   const x=Math.round(rr(T*2,W-T*2)),y=Math.round(rr(T*2,H-T*2));
   if(spotOK(r,x,y,9,9)){r.hz.push({x,y,t:rnd()*2.6,dn:0});break}
  }
 }
}
function dropCoins(x,y,n){
 for(let i=0;i<n;i++){const a=rnd()*PI2,v=rr(30,90);room.pk.push({k:'coin',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:rnd()*6,z:0})}
}
function capOf(w){return Math.max(1,Math.round(WD[w.id].m*P.st.cap))}
function newPlayer(ci){
 const c=CH[ci];
 P={ty:'p',x:W/2,y:H/2,vx:0,vy:0,hp:c.hp,maxhp:c.hp,blanks:c.blanks||1,coins:20,ws:[],wi:0,aim:0,face:1,roll:0,rmax:0.36,rdx:0,rdy:0,rcd:0,ivt:0,fl:0,ci,dead:0,near:null,muz:0,gk:0,bx:0,by:0,moving:0,st:{dmg:1,rate:1,rl:1,speed:1,roll:1,pierce:0,crit:0.05,mag:36,cap:1,el:{burn:0,frz:0,psn:0,shk:0},res:1,luck:0,vamp:0,shield:0},keys:0,act:-1,actC:0,drones:0,dA:0,dcd:0,combo:0,comboT:0,cmax:0,sh:0,nh:1,zone:0,zt:0,jcd:0,jn:0,vk:0,items:[]};
 if(c.st.dmg)P.st.dmg=c.st.dmg;
 if(c.st.roll)P.st.roll=c.st.roll;
 if(c.st.rl)P.st.rl=c.st.rl;
 giveWeapon(c.w);
 applyMeta();
 P.ws[0].inf=1;
}
function assistAim(){
 let best=null,bd=28900;
 const cy=P.y-4;
 for(let i=0;i<=enemies.length;i++){
  const e=i<enemies.length?enemies[i]:boss;
  if(!e||e.dead||e.gh)continue;
  const dx=e.x-P.x,dy=e.y-cy,d2=dx*dx+dy*dy;
  if(d2>bd)continue;
  let da=Math.atan2(dy,dx)-inp.aim;da=Math.atan2(Math.sin(da),Math.cos(da));
  if(Math.abs(da)<0.32){bd=d2;best=da}
 }
 if(best!==null)inp.aim+=best*0.7;
}
function useBlank(){
 if(P.dead)return;
 if(P.blanks<=0){sfx('err');return}
 P.blanks--;sfx('blank');blankFx(P.x,P.y,9999,true);P.ivt=Math.max(P.ivt,0.7);
}
function blankFx(x,y,rad,pl){
 clearEB(x,y,rad);
 ring(x,y,pl?220:70,pl?'#9ab8ff':'#ffffff',pl?440:260);
 flashW=pl?0.5:0.18;shk=Math.max(shk,pl?8:4);
 if(pl){
  for(let i=0;i<enemies.length;i++){const e=enemies[i];if(!e.dead&&e.sp<=0)damageEnemy(e,10,Math.atan2(e.y-y,e.x-x),false)}
  if(boss&&!boss.dead)damageBoss(boss,14,0,false);
 }
}
function dropY(x,y,alt){return wallAt(x,y)?alt:y}
function updateTrans(dt){
 const tr=trans;
 tr.t+=dt;
 if(tr.ph===0){
  fade=Math.min(1,tr.t/0.2);
  if(tr.t>=0.2){
   if(tr.fn)tr.fn();else loadRoom(tr.next,tr.dir);
   tr.ph=1;tr.t=0;
  }
 }else{
  fade=Math.max(0,1-tr.t/0.2);
  if(tr.t>=0.2){fade=0;trans=null}
 }
}
function updatePlayer(dt){
 const p=P;
 readInput();
 let mx=inp.mx,my=inp.my;
 const m=Math.hypot(mx,my);
 if(m>1){mx/=m;my/=m}
 p.fl=Math.max(0,p.fl-dt);p.ivt=Math.max(0,p.ivt-dt);p.rcd=Math.max(0,p.rcd-dt);p.muz=Math.max(0,p.muz-dt);p.gk=Math.max(0,p.gk-dt*30);
 if(p.dead){return}
 p.aim=inp.aim;
 p.face=Math.cos(p.aim)>=0?1:-1;
 if(p.roll>0){
  p.roll-=dt;
  const sp=215*p.st.speed;
  moveBox(p,p.rdx*sp*dt,p.rdy*sp*dt,4,4);
  const ob=room.objs;
  for(let i=0;i<ob.length;i++){
   const o=ob[i];
   if(o.k===0&&!o.dead&&!o.fd&&Math.abs(p.x+p.rdx*5-o.x)<o.w/2+5&&Math.abs(p.y+p.rdy*5-o.y)<o.h/2+5){flipTable(o);p.roll=Math.min(p.roll,0.05)}
  }
  if(rnd()<0.5)part(p.x,p.y+4,rr(-10,10),rr(-10,10),0.3,'#8a90a0',1,0,4);
  if(p.roll<=0){p.rcd=0.22*p.st.roll;p.ivt=Math.max(p.ivt,0.16)}
 }else{
  const sp=104*p.st.speed,k=Math.min(1,dt*((mx!==0||my!==0)?24:38));
  p.vx+=(mx*sp-p.vx)*k;p.vy+=(my*sp-p.vy)*k;
  p.moving=Math.abs(p.vx)+Math.abs(p.vy)>14?1:0;
  moveBox(p,p.vx*dt,p.vy*dt,4,4);
  if(Math.abs(p.bx)+Math.abs(p.by)>1){moveBox(p,p.bx*dt,p.by*dt,4,4);const f=Math.pow(0.0008,dt);p.bx*=f;p.by*=f}
 }
 if(p.rbuf>0){p.rbuf-=dt;if(p.roll<=0&&p.rcd<=0){p.rbuf=0;startRoll()}}
 const w=p.ws[p.wi],d=WD[w.id];
 w.cd=Math.max(0,w.cd-dt);
 if(w.rt>0){w.rt-=dt;if(w.rt<=0){w.rt=0;const need=capOf(w)-w.ammo,tk=w.inf?need:Math.min(need,w.res);w.ammo+=tk;if(!w.inf)w.res-=tk;sfx('reloadEnd')}}
 if(w.bq>0){
  w.bt-=dt;
  if(w.bt<=0){
   if(w.ammo>0){w.ammo--;fireOne(w);w.bq--;w.bt=0.065}else w.bq=0;
   if(w.ammo<=0)w.bq=0;
  }
 }
 if(w.ammo<=0&&w.rt<=0&&w.bq<=0){startReload();if(!w.inf&&w.res<=0)autoSwap()}
 if(inp.fire&&p.roll<=0&&w.rt<=0&&w.cd<=0&&w.bq<=0&&w.ammo>0)fire(w);
 if(!room.locked){
  if(p.y<9&&room.doors.n)goRoom('n');
  else if(p.y>H-9&&room.doors.s)goRoom('s');
  else if(p.x<9&&room.doors.w)goRoom('w');
  else if(p.x>W-9&&room.doors.e)goRoom('e');
 }
}
function splat(x,y,col,n){
 const g=room.bg.getContext('2d');
 g.globalAlpha=0.5;g.fillStyle=col;
 for(let i=0;i<n;i++){const a=rnd()*PI2,d=rr(0,11);g.beginPath();g.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,rr(0.5,1.7),0,PI2);g.fill()}
 g.globalAlpha=1;
}
function scorch(x,y,r){
 const g=room.bg.getContext('2d'),rr2=r+2,gr=g.createRadialGradient(x,y,0,x,y,rr2);
 gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(0.7,'rgba(0,0,0,.35)');gr.addColorStop(1,'rgba(0,0,0,0)');
 g.fillStyle=gr;g.beginPath();g.arc(x,y,rr2,0,PI2);g.fill();
}
function updatePB(dt){
 for(let i=0;i<PBN;i++){
  const b=pbs[i];
  if(!b.a)continue;
  b.life-=dt;
  if(b.life<=0){b.a=0;if(b.rocket)explode(b.x,b.y,38,b.d,false);else if(b.bh)explode(b.x,b.y,30,12,false);continue}
  if(b.bh){updateBH(b,dt);continue}
  if(b.boom){
   if(b.tr===0&&b.l0-b.life>0.55){b.tr=1;b.h0=null;b.h1=null;b.h2=null}
   if(b.tr===1){const dx=P.x-b.x,dy=P.y-4-b.y,dd=Math.hypot(dx,dy)||1;if(dd<9){b.a=0;continue}b.vx=dx/dd*300;b.vy=dy/dd*300}
  }
  if(b.homing){
   let best=null,bd=140*140;
   for(let j=0;j<enemies.length;j++){const e=enemies[j];if(e.dead||e.sp>0)continue;const dx=e.x-b.x,dy=e.y-b.y,d2=dx*dx+dy*dy;if(d2<bd){bd=d2;best=e}}
   if(boss&&!boss.dead&&boss.sp<=0){const dx=boss.x-b.x,dy=boss.y-b.y,d2=dx*dx+dy*dy;if(d2<bd){bd=d2;best=boss}}
   if(best){
    const s=Math.hypot(b.vx,b.vy),df=wrapA(Math.atan2(best.y-b.y,best.x-b.x)-Math.atan2(b.vy,b.vx));
    const ca=Math.atan2(b.vy,b.vx)+clamp(df,-6*dt,6*dt);
    b.vx=Math.cos(ca)*s;b.vy=Math.sin(ca)*s;
   }
  }
  if(b.flame){b.r+=dt*7;b.vx*=1-dt*1.2;b.vy*=1-dt*1.2}
  if(b.rocket&&rnd()<0.7)part(b.x,b.y,rr(-15,15),rr(-15,15),0.4,rnd()<0.5?'#ffa030':'#888',1,0,4);
  if(b.id===6)part(b.x,b.y,0,0,0.18,'#ffffff',1,0,0);
  const spd=Math.hypot(b.vx,b.vy),n=Math.max(1,Math.ceil(spd*dt/4));
  for(let s=0;s<n&&b.a;s++){
   b.x+=b.vx*dt/n;
   if(wallAt(b.x,b.y)){
    if(b.bounce>0){b.x-=b.vx*dt/n;b.vx=-b.vx;b.bounce--;sfx('tick')}
    else{killPB(b);break}
   }
   b.y+=b.vy*dt/n;
   if(wallAt(b.x,b.y)){
    if(b.bounce>0){b.y-=b.vy*dt/n;b.vy=-b.vy;b.bounce--;sfx('tick')}
    else{killPB(b);break}
   }
   const ob=room.objs;
   for(let j=0;j<ob.length;j++){
    const o=ob[j];
    if(o.dead||o.k===0)continue;
    if(Math.abs(b.x-o.x)<o.w/2+b.r&&Math.abs(b.y-o.y)<o.h/2+b.r){hurtObj(o,b.rocket?0:b.d);killPB(b);break}
   }
   if(!b.a)break;
   for(let j=0;j<enemies.length;j++){
    const e=enemies[j];
    if(e.dead||e.sp>0||e.gh||b.h0===e||b.h1===e||b.h2===e)continue;
    const dx=b.x-e.x,dy=b.y-(e.y-1),rd=e.hw+b.r+1;
    if(dx*dx+dy*dy<rd*rd){
     if(e.k==='shielder'&&shieldBlock(e,b)){if(b.boom)b.tr=1;else killPB(b);break}
     b.h2=b.h1;b.h1=b.h0;b.h0=e;
     if(b.rocket){killPB(b);break}
     damageEnemy(e,b.d,Math.atan2(b.vy,b.vx),b.crit===1);applyEl(e,b.d);
     if(b.pierce<=0){killPB(b);break}
     b.pierce--;
    }
   }
   if(!b.a)break;
   if(boss&&!boss.dead&&boss.sp<=0&&b.h0!==boss&&b.h1!==boss&&b.h2!==boss){
    const dx=b.x-boss.x,dy=b.y-boss.y,rd=boss.r+b.r;
    if(dx*dx+dy*dy<rd*rd){
     b.h2=b.h1;b.h1=b.h0;b.h0=boss;
     if(b.rocket){killPB(b);break}
     damageBoss(boss,b.d,0,b.crit===1);applyEl(boss,b.d);
     if(b.pierce<=0){killPB(b);break}
     b.pierce--;
    }
   }
  }
 }
}
function updateEB(dt){
 const px=P.x,py=P.y-1;
 if(freeze>0)return;
 for(let i=0;i<EBN;i++){
  const b=ebs[i];
  if(!b.a)continue;
  b.t+=dt;
  if(b.k===3){
   if(b.t>=b.p1){
    b.a=0;
    const o=rnd()*PI2;
    for(let j=0;j<10;j++)eb(b.x,b.y,o+j*PI2/10,70,5,1);
    ring(b.x,b.y,22,'#ff8a4a',150);burst(b.x,b.y,8,'#ffa030',90,0.4,2);shk=Math.max(shk,2.5);sfx('eshot2');
    if(!P.dead&&P.roll<=0&&P.ivt<=0&&Math.hypot(P.x-b.x,P.y-b.y)<13)hurt(1);
    continue;
   }
   b.x=clamp(b.x+b.vx*dt,8,W-8);b.y=clamp(b.y+b.vy*dt,8,H-8);
   continue;
  }
  if(b.k===1&&b.t>=b.p1){
   b.a=0;
   const rot=rnd()*PI2;
   for(let j=0;j<8;j++)eb(b.x,b.y,rot+j*PI2/8,72,4,1);
   sfx('eshot');continue;
  }
  if(b.k===2){
   if(b.t>7){b.a=0;continue}
   if(b.t<3.4){
    const ca=Math.atan2(b.vy,b.vx),df=wrapA(Math.atan2(py-b.y,px-b.x)-ca),s=Math.hypot(b.vx,b.vy),na=ca+clamp(df,-b.p1*dt,b.p1*dt);
    b.vx=Math.cos(na)*s;b.vy=Math.sin(na)*s;
   }
  }
  const spd=Math.hypot(b.vx,b.vy),n=Math.max(1,Math.ceil(spd*dt/5)),sx=b.vx*dt/n,sy=b.vy*dt/n;
  let dead=false;
  for(let s=0;s<n&&!dead;s++){
   b.x+=sx;b.y+=sy;
   if(wallAt(b.x,b.y)){dead=true;break}
   const ob=room.objs;
   for(let j=0;j<ob.length;j++){
    const o=ob[j];
    if(o.dead||(o.k===0&&!o.fd))continue;
    const hh=o.k===0?o.h/2+2:o.h/2;
    if(Math.abs(b.x-o.x)<o.w/2+b.r&&Math.abs(b.y-o.y)<hh+b.r){hurtObj(o,o.k===0?1.2:1);dead=true;break}
   }
   if(dead)break;
   if(!P.dead&&P.roll<=0&&P.ivt<=0){
    const dx=b.x-px,dy=b.y-py,rd=b.r+2.6;
    if(dx*dx+dy*dy<rd*rd){hurt(1);dead=true;break}
   }else if(P.roll>0&&P.jcd<=0&&!P.dead){
    const dx=b.x-px,dy=b.y-py,rd=b.r+9;
    if(dx*dx+dy*dy<rd*rd)justDodge();
   }
  }
  if(dead){b.a=0;part(b.x,b.y,0,0,0.2,BC[b.ci][0],2,2,0)}
 }
}
function endPat(b,idle){b.pat=-1;b.pt=0;b.idle=idle;b.sub=0;b.sub2=0;b.n=0}
function updatePK(dt){
 const pk=room.pk;
 for(let i=pk.length-1;i>=0;i--){
  const o=pk[i];
  o.t+=dt;
  if(o.k==='coin'){
   if(o.vx!==0||o.vy!==0){
    const nx=o.x+o.vx*dt,ny=o.y+o.vy*dt;
    if(wallAt(nx,ny)){o.vx*=-0.5;o.vy*=-0.5}else{o.x=nx;o.y=ny}
    const f=Math.pow(0.03,dt);o.vx*=f;o.vy*=f;
    if(Math.abs(o.vx)+Math.abs(o.vy)<2){o.vx=0;o.vy=0}
   }
   if(!P.dead){
    const dx=P.x-o.x,dy=P.y-o.y,d=Math.hypot(dx,dy)||1;
    if(o.t>0.35&&d<P.st.mag){const s=240*dt;o.x+=dx/d*s;o.y+=dy/d*s}
    if(o.t>0.25&&d<8){pk.splice(i,1);P.coins++;stats.coins++;sfx('coin')}
   }
  }else if(o.k==='heart'||o.k==='blank'){
   if(!P.dead&&Math.hypot(P.x-o.x,P.y-o.y)<11){
    if(o.k==='heart'&&P.hp<P.maxhp){P.hp++;pk.splice(i,1);sfx('heart');ftext(P.x,P.y-14,'+1','#ff6a8a',12)}
    else if(o.k==='blank'&&P.blanks<9){P.blanks++;pk.splice(i,1);sfx('pick');ftext(P.x,P.y-14,'깃털 폭풍','#9ab8ff',11)}
   }
  }else if(o.k==='ammo'||o.k==='key'){
   if(!P.dead&&Math.hypot(P.x-o.x,P.y-o.y)<11){
    pk.splice(i,1);
    if(o.k==='ammo'){refillAll(0.35);sfx('ammo');ftext(P.x,P.y-14,'탄약','#ffe27a',11)}
    else{P.keys++;sfx('key');ftext(P.x,P.y-14,'열쇠','#ffd24a',11)}
   }
  }
 }
}
function updateObjs(dt){
 const o=room.objs;
 for(let i=0;i<o.length;i++)if(o[i].fl>0)o[i].fl-=dt;
}
function findNear(){
 let best=null,bd=1e9;
 const pk=room.pk;
 for(let i=0;i<pk.length;i++){
  const o=pk[i];
  if(o.k==='coin'||o.k==='heart'||o.k==='blank'||o.k==='ammo'||o.k==='key'||(o.k==='shop'&&o.sold))continue;
  const d=Math.hypot(P.x-o.x,P.y-o.y);
  if(d<22&&d<bd){bd=d;best=o}
 }
 if(!best){
  const ob=room.objs;
  for(let i=0;i<ob.length;i++){
   const o=ob[i];
   if(o.k!==0||o.dead||o.fd)continue;
   const d=Math.hypot(P.x-o.x,P.y-o.y);
   if(d<26&&d<bd){bd=d;best=o}
  }
 }
 P.near=best;
}
function removePK(o){const i=room.pk.indexOf(o);if(i>=0)room.pk.splice(i,1)}
function takeItem(id){
 ITM[id].f();P.items.push(ITM[id].n);
 msg(ITM[id].n+' — '+ITM[id].d,2.6);
 sfx('pick');
}
function interact(){
 const o=P.near;
 if(!o||P.dead||state!=='play'||trans)return;
 if(o.ty==='o'){flipTable(o);return}
 switch(o.k){
  case 'weapon':giveWeapon(o.id);removePK(o);sfx('pick');msg(WD[o.id].n,1.8);break;
  case 'item':takeItem(o.id);removePK(o);break;
  case 'chest':{
   if(o.locked){if(P.keys<=0){sfx('err');msg('열쇠가 필요합니다',1.4);break}P.keys--;sfx('key')}
   removePK(o);sfx('open');
   const wp=rnd()<0.5;
   const ac=rnd()<0.18,t=ac?{k:'active',id:ri(0,ACTS.length-1),x:o.x,y:o.y+12,vx:0,vy:0,t:0}:wp?{k:'weapon',id:rollWeapon(o.id===1?2:1,2),x:o.x,y:o.y+12,vx:0,vy:0,t:0}:{k:'item',id:ri(0,ITM.length-1),x:o.x,y:o.y+12,vx:0,vy:0,t:0};
   room.pk.push(t);
   dropCoins(o.x,o.y,ri(3,6));
   burst(o.x,o.y,14,'#ffd24a',100,0.6,2);
   break;
  }
  case 'active':{
   const old=P.act;
   P.act=o.id;P.actC=0;removePK(o);
   if(old>=0)room.pk.push({k:'active',id:old,x:P.x,y:dropY(P.x,P.y+16,P.y-16),vx:0,vy:0,t:0});
   sfx('pick');msg(ACTS[o.id].n+' — '+ACTS[o.id].d,2.6);
   break;
  }
  case 'portal':nextFloor();break;
  case 'shop':{
   if(P.coins<o.price){sfx('err');msg('코인이 부족합니다',1.2);break}
   if(o.sub==='heart'&&P.hp>=P.maxhp){sfx('err');msg('체력이 가득 차 있습니다',1.2);break}
   P.coins-=o.price;o.sold=1;sfx('buy');
   if(o.sub==='heart'){P.hp++}
   else if(o.sub==='blank')P.blanks++;
   else if(o.sub==='ammo'){refillAll(1);sfx('ammo')}
   else if(o.sub==='key')P.keys++;
   else if(o.sub==='active'){P.act=o.id;P.actC=0;msg(ACTS[o.id].n+' — '+ACTS[o.id].d,2.6)}
   else if(o.sub==='weapon'){giveWeapon(o.id);msg(WD[o.id].n,1.8)}
   else takeItem(o.id);
   break;
  }
  default:break;
 }
}
function updateFx(dt){
 for(let i=0;i<PTN;i++){
  const p=parts[i];
  if(!p.a)continue;
  p.life-=dt;
  if(p.life<=0){p.a=0;continue}
  if(p.k===1){
   p.vz-=320*dt;p.z+=p.vz*dt;
   if(p.z<=0){p.z=0;p.vz*=-0.4;p.vx*=0.6;p.vy*=0.6;if(Math.abs(p.vz)<20)p.vz=0}
  }
  p.x+=p.vx*dt;p.y+=p.vy*dt;
  const f=1-Math.min(1,p.dr*dt);
  p.vx*=f;p.vy*=f;
 }
 for(let i=0;i<rings.length;i++){
  const r=rings[i];
  if(!r.a)continue;
  r.r+=r.sp*dt;
  if(r.r>=r.max)r.a=0;
 }
 for(let i=0;i<TXN;i++){
  const t=texts[i];
  if(!t.a)continue;
  t.life-=dt;t.y-=22*dt;
  if(t.life<=0)t.a=0;
 }
 if(msgT>0)msgT-=dt;
 if(banT>0)banT-=dt;
}
function update(dt){
 time+=dt;
 if(freeze>0)freeze-=dt;
 if(trans){updateTrans(dt);updateFx(dt);return}
 updatePlayer(dt);
 updateEnemies(dt);
 updateBoss(dt);
 updatePB(dt);
 updateEB(dt);
 updatePK(dt);
 updateObjs(dt);
 updateExtras(dt);
 roomLogic(dt);
 updateFx(dt);
 findNear();
}
function dseed(){const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function freshMeta(){return {soul:0,up:{},best:0,runs:0,wins:0,kills:0,ch:0,df:0,db:0,dd:0,tut:0}}
function metaLv(k){return meta.up[k]||0}
function applyMeta(){
 P.maxhp+=metaLv('hp');P.hp=P.maxhp;
 P.st.dmg*=1+0.05*metaLv('dmg');
 P.coins+=10*metaLv('coin');
 P.st.res*=1+0.12*metaLv('ammo');
 P.st.roll*=Math.pow(0.92,metaLv('roll'));
 P.blanks+=metaLv('blank');
 if(MUT===1){P.maxhp=Math.max(2,Math.ceil(P.maxhp/2));P.hp=P.maxhp;P.st.dmg*=1.7}
}
function buildMeta(){
 $('soulTxt').textContent='보유 퇴직금: '+meta.soul;
 const box=$('metaList');
 box.innerHTML='';
 for(let i=0;i<META.length;i++){
  const m=META[i],lv=metaLv(m.k),cost=m.c*(lv+1),div=document.createElement('div');
  div.className='card'+(lv>=m.max?' sel':'');
  const b=document.createElement('b');b.textContent=m.n;
  const d=document.createElement('span');d.textContent=m.d;
  const l=document.createElement('span');l.textContent='Lv '+lv+' / '+m.max;
  const c=document.createElement('span');
  c.style.color=lv>=m.max?'#7aff9a':(meta.soul>=cost?'#ffe27a':'#ff7a8a');
  c.textContent=lv>=m.max?'최대':cost+' 영혼';
  div.append(b,d,l,c);
  div.addEventListener('click',()=>{
   if(lv>=m.max||meta.soul<cost){sfx('err');return}
   meta.soul-=cost;meta.up[m.k]=lv+1;saveMeta();sfx('buy');buildMeta();
  });
  box.appendChild(div);
 }
}
function cycleDiff(){DIFF=(DIFF+1)%3;refreshSetup()}
function cycleMut(){MUT=(MUT+1)%3;refreshSetup()}
function toggleDaily(){DAILY=DAILY?0:1;refreshSetup()}
function refreshSetup(){
 $('bDiff').innerHTML=ic('diff')+DN[DIFF];
 $('bMut').innerHTML=ic('mut')+MN[MUT];
 $('bDaily').innerHTML=ic('calendar')+'일일 '+(DAILY?'ON':'OFF');
 $('bMeta').innerHTML=ic('soul')+meta.soul+' 강화';
 $('setupTitle').textContent='슬롯 '+(curSlot+1);
 let h='';
 if(MUT)h+='<span class="chip p">'+ic('mut')+MD[MUT]+'</span>';
 if(DAILY)h+='<span class="chip b">'+ic('calendar')+'오늘의 던전'+(meta.dd===dseed()?' · '+meta.db+'점':'')+'</span>';
 h+='<span class="chip g">'+ic('trophy')+meta.best+'</span><span class="chip">'+ic('flag')+meta.wins+'/'+meta.runs+'</span><span class="chip r">'+ic('skull')+meta.kills+'</span>';
 $('setupHint').innerHTML='<div class="chips">'+h+'</div>';
 const cs=$('cards').children;
 for(let i=0;i<cs.length;i++)cs[i].classList.toggle('sel',i===selChar);
}
function resultLines(win){
 const sc=stats.score,rk=sc>=3500?'S':sc>=2200?'A':sc>=1200?'B':'C',rc={S:'#ffd24a',A:'#7aff9a',B:'#8ad0ff',C:'#ebc1c7'}[rk];
 const sl=Math.round((Math.floor(sc/80)+(win?40:0)+floorN*8)*(MUT?1.4:1));
 meta.soul+=sl;meta.runs++;if(win)meta.wins++;meta.kills+=stats.kills;if(sc>meta.best)meta.best=sc;
 if(DAILY){if(meta.dd!==dseed()){meta.dd=dseed();meta.db=0}if(sc>meta.db)meta.db=sc}
 saveMeta();
 const qp=pickQ(win?Q.wq:Q.dq);
 lastRes={rk,title:RT[rk],quip:qp,sc,kills:stats.kills,floor:floorN+1,win};
 const c=(cl,i,l,v)=>'<span class="chip '+cl+'">'+ic(i)+l+' <b>'+v+'</b></span>';
 return '<div class="rank" style="color:'+rc+'">'+rk+'</div><div class="res" style="font-weight:800">'+RT[rk]+'</div><div class="res" style="color:#ffe27a">“'+qp+'”</div><div class="stats">'+c('g','trophy','점수',sc)+c('r','skull','처치',stats.kills)+c('','flag','방',stats.rooms)+c('k','coin','코인',stats.coins)+c('b','bolt','저스트',stats.just)+c('','star','콤보',P.cmax)+'</div><div class="chips">'+c('p','soul','퇴직금 +'+sl,'('+meta.soul+')')+(sc>=meta.best&&sc>0?'<span class="chip g">'+ic('star')+'최고 기록!</span>':'')+'</div>';
}
function chargeAct(n){
 if(!P||P.act<0)return;
 const c=ACTS[P.act].c;
 if(P.actC>=c)return;
 P.actC=Math.min(c,P.actC+n);
 if(P.actC>=c){sfx('key');msg(ACTS[P.act].n+' 준비 완료',1.6)}
}
function useAct(){
 if(P.dead||state!=='play'||trans)return;
 if(P.act<0){sfx('err');msg('사용할 액티브가 없습니다',1.2);return}
 const a=ACTS[P.act];
 if(P.actC<a.c){sfx('err');msg(a.n+' 충전 중 '+P.actC+'/'+a.c,1.2);return}
 P.actC=0;
 sfx('act');
 switch(P.act){
  case 0:
   freeze=2.6;ring(P.x,P.y,260,'#80c8ff',300);flashW=0.25;
   break;
  case 1:
   P.zone=4;ring(P.x,P.y,50,'#9ab8ff',160);
   break;
  case 2:{
   readInput();
   let dx=inp.mx,dy=inp.my;
   const m=Math.hypot(dx,dy);
   if(m<0.2){dx=Math.cos(P.aim);dy=Math.sin(P.aim)}else{dx/=m;dy/=m}
   burst(P.x,P.y,12,'#f28d9a',90,0.4,2);
   let nx=P.x,ny=P.y;
   for(let s=0;s<20;s++){
    const tx=nx+dx*4,ty=ny+dy*4;
    if(boxHit(tx,ty,4,4))break;
    nx=tx;ny=ty;
   }
   P.x=nx;P.y=ny;P.ivt=Math.max(P.ivt,0.6);
   burst(P.x,P.y,12,'#f28d9a',90,0.4,2);ring(P.x,P.y,30,'#f28d9a',200);
   break;
  }
  default:{
   let ex=P.x,ey=P.y-4;
   const cs=Math.cos(P.aim),sn=Math.sin(P.aim);
   for(let s=0;s<16;s++){
    const tx=ex+cs*4,ty=ey+sn*4;
    if(wallAt(tx,ty))break;
    ex=tx;ey=ty;
   }
   explode(ex,ey,54,45,false);
   for(let i=0;i<4;i++){const an=i*1.57+0.8;explode(ex+Math.cos(an)*30,ey+Math.sin(an)*30,26,18,false)}
   break;
  }
 }
}
function justDodge(){
 P.jcd=0.6;P.jn++;stats.just++;stats.score+=25;
 P.combo++;P.comboT=3.2;P.cmax=Math.max(P.cmax,P.combo);
 sfx('just');
 if(!P.dead)tscale=0.45;
 ftext(P.x,P.y-16,'JUST!','#9ad8ff',13);
 ring(P.x,P.y,24,'#9ad8ff',180);
 if(P.jn%3===0)chargeAct(1);
}
function dronePos(i){
 const a=P.dA+i*PI2/P.drones;
 dpos.x=P.x+Math.cos(a)*18;
 dpos.y=P.y-4+Math.sin(a)*12;
}
function applyEl(e,dmg){
 if(e.dead)return;
 const el=P.st.el;
 if(el.burn>0&&rnd()<Math.min(0.9,el.burn*1.6))e.burn=3;
 if(el.psn>0&&rnd()<Math.min(0.9,el.psn*1.6))e.psn=4;
 if(e.ty==='e'){
  if(el.frz>0&&rnd()<Math.min(0.9,el.frz*1.6))e.frz=2.2;
  if(el.shk>0&&rnd()<Math.min(0.9,el.shk*1.6))chainLightning(e,Math.max(1,dmg*0.5),2);
 }
}
function tickStatus(e,dt){
 if(e.frz>0)e.frz-=dt;
 if(e.burn<=0&&e.psn<=0)return;
 e.dtk+=dt;
 if(e.burn>0)e.burn-=dt;
 if(e.psn>0)e.psn-=dt;
 if(e.dtk>=0.5){
  e.dtk-=0.5;
  if(e.burn>0){dotHit(e,2.2*P.st.dmg,'#ff9a3a');part(e.x+rr(-3,3),e.y-4,rr(-8,8),-30,0.4,'#ff8a2a',1,0,2)}
  if(e.psn>0&&!e.dead){dotHit(e,1.6*P.st.dmg,'#7aff5a');part(e.x+rr(-3,3),e.y-4,rr(-6,6),-18,0.4,'#7aff5a',1,0,2)}
 }
}
function updateBH(b,dt){
 const f=Math.pow(0.3,dt);
 b.vx*=f;b.vy*=f;
 const nx=b.x+b.vx*dt,ny=b.y+b.vy*dt;
 if(wallAt(nx,b.y))b.vx=0;else b.x=nx;
 if(wallAt(b.x,ny))b.vy=0;else b.y=ny;
 b.cd-=dt;
 const tick=b.cd<=0;
 if(tick)b.cd=0.25;
 for(let i=0;i<enemies.length;i++){
  const e=enemies[i];
  if(e.dead||e.sp>0||e.gh)continue;
  const dx=b.x-e.x,dy=b.y-e.y,d=Math.hypot(dx,dy)||1;
  if(d<80&&d>6)moveBox(e,dx/d*60*dt,dy/d*60*dt,e.hw,e.hw);
  if(tick&&d<18)dotHit(e,b.d,'#f49ba7');
 }
 if(tick&&boss&&!boss.dead&&boss.sp<=0&&Math.hypot(boss.x-b.x,boss.y-b.y)<boss.r+14)dotHit(boss,b.d*0.8,'#f49ba7');
 for(let i=0;i<EBN;i++){
  const e=ebs[i];
  if(!e.a)continue;
  const dx=b.x-e.x,dy=b.y-e.y,d2=dx*dx+dy*dy;
  if(d2>3600)continue;
  const d=Math.sqrt(d2)||1;
  if(d<7){e.a=0;part(e.x,e.y,0,0,0.2,'#f49ba7',2,2,0);continue}
  e.x+=dx/d*130*dt;e.y+=dy/d*130*dt;
 }
 if(rnd()<0.6){
  const an=rnd()*PI2;
  part(b.x+Math.cos(an)*30,b.y+Math.sin(an)*30,-Math.cos(an)*70,-Math.sin(an)*70,0.4,'#ef7081',1,0,0);
 }
}
function updateFly(dt){
 for(let i=0;i<FLY.length;i++){
  const f=FLY[i];
  if(!f.a)continue;
  f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;
  const dm=Math.pow(0.35,dt);f.vx*=dm;f.vy*=dm;f.r+=f.vr*dt;
  if(f.t>0.12&&((f.t*28)|0)!==(((f.t-dt)*28)|0))burst(f.x,f.y,1,'#ffe27a',30,0.3,1);
  if(f.t>=0.8){f.a=0;burst(f.x,f.y,10,'#ffe27a',90,0.5,2);ring(f.x,f.y,16,'#ffffff',120);sfx('pop')}
 }
}
function updateExtras(dt){
 updateFly(dt);
 if(P.moving&&!P.dead&&P.roll<=0){dustT-=dt;if(dustT<=0){dustT=0.14;burst(P.x-(P.vx>0?2:-2),P.y+4,1,'#8a8a9a',14,0.35,1)}}
 P.jcd=Math.max(0,P.jcd-dt);
 if(P.zone>0){
  P.zone-=dt;
  clearEB(P.x,P.y-1,44);
  P.zt-=dt;
  if(P.zt<=0){P.zt=0.4;ring(P.x,P.y,44,'#9ab8ff',200)}
 }
 if(P.comboT>0){P.comboT-=dt;if(P.comboT<=0)P.combo=0}
 const hz=room.hz;
 for(let i=0;i<hz.length;i++){
  const h=hz[i];
  h.t+=dt;
  if(h.t>=2.6){h.t-=2.6;h.dn=0}
  if(h.t>=2.0){
   if(!P.dead&&P.roll<=0&&P.ivt<=0&&Math.abs(P.x-h.x)<7&&Math.abs(P.y-h.y)<7)hurt(1);
   if(!h.dn){
    h.dn=1;sfx('tick');
    for(let j=0;j<enemies.length;j++){
     const e=enemies[j];
     if(!e.dead&&e.sp<=0&&!e.gh&&Math.abs(e.x-h.x)<8&&Math.abs(e.y-h.y)<8)dotHit(e,8,'#ffffff');
    }
   }
  }
 }
 if(P.drones>0&&!P.dead){
  P.dA+=dt*2.4;
  P.dcd-=dt;
  if(P.dcd<=0){
   let best=null,bd=170*170;
   for(let i=0;i<enemies.length;i++){
    const e=enemies[i];
    if(e.dead||e.sp>0||e.gh)continue;
    const dx=e.x-P.x,dy=e.y-P.y,d2=dx*dx+dy*dy;
    if(d2<bd){bd=d2;best=e}
   }
   if(!best&&boss&&!boss.dead&&boss.sp<=0)best=boss;
   if(best){
    for(let i=0;i<P.drones;i++){
     dronePos(i);
     spawnPB(dpos.x,dpos.y,Math.atan2(best.y-dpos.y,best.x-dpos.x),260,DRN,0);
    }
    P.dcd=0.65;
   }else P.dcd=0.2;
  }
 }
 for(let i=0;i<bolts.length;i++){
  const b=bolts[i];
  if(b.a){b.life-=dt;if(b.life<=0)b.a=0}
 }
}
function shadow(x,y,w){
 bx.fillStyle=SHADOW;
 bx.beginPath();bx.ellipse(x,y+1,w/2,1.9,0,0,PI2);bx.fill();
}
function dsp(c,x,y,flip){
 const px=rp(x-c.lw/2),py=rp(y-c.lh/2);
 if(flip){bx.save();bx.translate(px+c.lw,py);bx.scale(-1,1);bx.drawImage(c,0,0,c.lw,c.lh);bx.restore()}
 else bx.drawImage(c,px,py,c.lw,c.lh);
}
function pline(x0,y0,x1,y1,col,th){
 bx.strokeStyle=col;bx.lineWidth=th;bx.lineCap='round';
 bx.beginPath();bx.moveTo(x0+th/2,y0+th/2);bx.lineTo(x1+th/2,y1+th/2);bx.stroke();
 bx.lineCap='butt';
}
function w2s(x,y){return [(x-cam.x+shx)*sc,(y-cam.y+shy)*sc]}
function px(c,x,y,s){cx.drawImage(c,Math.round(x),Math.round(y),c.lw*s,c.lh*s)}
function plateTxt(s,x,y,sz,col,pa){
 cx.font='bold '+Math.round(sz)+'px '+FONT;
 const w=cx.measureText(s).width+sz*1.4,h=sz*1.9;
 cx.globalAlpha=(cx.globalAlpha||1)*0.55;cx.fillStyle='#0e0607';rrect(cx,x-w/2,y-h/2,w,h,h/2);cx.fill();
 cx.globalAlpha=Math.min(1,(cx.globalAlpha||1)/0.55);
 txt(s,x,y,sz,col,'center');
}
function step(rdt){
 let dt=rdt;
 if(hitstop>0){hitstop-=rdt;dt=0}
 else{
  if(P&&P.dead)tscale=0.3;
  dt=rdt*tscale;
  if(!(P&&P.dead))tscale+=(1-tscale)*Math.min(1,rdt*2.5);
 }
 shk=Math.max(0,shk-rdt*38);
 flashR=Math.max(0,flashR-rdt);flashW=Math.max(0,flashW-rdt);
 update(dt);
 if(state==='play')tutTick(rdt);
 updateCam(rdt);
 if(P.dead){
  deadT+=rdt;
  if(deadT>1.8&&state==='play')endGame(false);
 }
}
function applyCfg(){
 if(mg)mg.gain.value=muted?0:cfg.mas;
 if(sg)sg.gain.value=0.5*cfg.sfx;
 if(mu)mu.gain.value=0.28*cfg.bgm;
 refreshTouch();
}
function tutShow(){
 const el=$('tut');
 if(tutS<0||state!=='play'||curPanel!==null||boss){el.style.display='none';return}
 el.style.display='flex';
 el.querySelector('.ti').innerHTML=ic(TUT[tutS][0]);
 $('tutTx').textContent=TUT[tutS][1]();
}
function tutNext(){
 tutS++;tutT=0;
 if(tutS>=TUT.length){tutS=-1;meta.tut=1;saveMeta();sfx('buy')}else sfx('tick');
 tutShow();
}
function tutTick(dt){
 if(tutS<0)return;
 if(!!boss!==tutB){tutB=!!boss;tutShow()}
 if(tutS===0){if(Math.hypot(P.x-tutX,P.y-tutY)>40)tutNext()}
 else if(tutS===1){if(inp.fire)tutT+=dt;if(tutT>0.5)tutNext()}
 else if(tutS===2){if(P.roll>0)tutNext()}
 else{tutT+=dt;if(tutT>4)tutNext()}
}
function goGame(cb){
 const w=$('wipe');
 initAudio();sfx('door');
 w.classList.add('on');
 setTimeout(()=>{cb();setTimeout(()=>w.classList.remove('on'),60)},240);
}
function isFs(){return !!(document.fullscreenElement||document.webkitFullscreenElement)}
function enterFs(){
 const e=document.documentElement,f=e.requestFullscreen||e.webkitRequestFullscreen;
 if(!f)return;
 try{const p=f.call(e,{navigationUI:'hide'});if(p&&p.catch)p.catch(()=>{})}catch(err){}
}
function toggleFs(){
 initAudio();
 if(isFs()){const d=document,x=d.exitFullscreen||d.webkitExitFullscreen;if(x)try{x.call(d)}catch(err){}}
 else enterFs();
}
function updateQuick(){
 let i=-1,m=null;
 try{i=+localStorage.getItem('bcrypt_last');if(localStorage.getItem('bcrypt_last')!==null)m=readSlot(i)}catch(err){}
 const b=$('bQuick');
 b.style.display=m?'':'none';
 if(m)$('quickTx').textContent='슬롯 '+(i+1)+' 이어하기';
}
function toSetup(){
 state='title';setTrack(0);tscale=1;
 refreshSetup();setPanel('pSetup');
}
function endGame(win){
 if(win){
  state='win';setPanel('pWin');
  $('winTxt').innerHTML=resultLines(true);
  sfx('win');
 }else{
  state='over';setPanel('pOver');
  $('overTxt').innerHTML='<div class="chips"><span class="chip">'+ic('flag')+(floorN+1)+'층에서 쓰러짐</span></div>'+resultLines(false);
 }
 tscale=1;
}
function winGame(){
 fade=0;trans=null;
 endGame(true);
}
function pauseGame(){
 if(state!=='play'||!P||P.dead)return;
 state='pause';setPanel('pPause');
 $('pauseInfo').innerHTML=pauseText();
}
function resumeGame(){
 if(state!=='pause')return;
 state='play';setPanel(null);
}
function doAct(a){
 if(state!=='play')return;
 switch(a){
  case 'roll':startRoll();break;
  case 'reload':startReload();break;
  case 'swap':swapWeapon(1);break;
  case 'blank':useBlank();break;
  case 'use':interact();break;
  case 'act':useAct();break;
  default:break;
 }
}
function frame(t){
 requestAnimationFrame(frame);
 const rdt=Math.min(0.033,Math.max(0,(t-last)/1000));
 last=t;
 fpsN++;fpsT+=rdt;if(fpsT>=0.5){fpsV=Math.round(fpsN/fpsT);fpsN=0;fpsT=0}
 if(state==='play'&&P){
  try{step(rdt)}catch(err){console.error(err);state='pause';setPanel('pPause')}
 }
 render();
 hud();
}
function init(){
 resize();
 initPools();
 buildSprites();
 buildCards();
 migrateOld();meta=freshMeta();
 buildHelp();applyCfg();
 bindInput();
 cv.classList.add('nc');
 setPanel('pTitle');
 requestAnimationFrame(frame);
}
