'use strict';
function whiteOf(c){
 const o=mk(c.width,c.height),g=o.getContext('2d');o.lw=c.lw;o.lh=c.lh;
 g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,o.width,o.height);
 return o;
}
function burst(x,y,n,col,spd,life,s){
 for(let i=0;i<n;i++){const a=rnd()*PI2,v=rr(0.25,1)*spd;part(x,y,Math.cos(a)*v,Math.sin(a)*v,rr(life*0.5,life),col,s||1,0,4)}
}
function boxHit(x,y,hw,hh){
 hitObj=null;
 const x0=Math.floor((x-hw)/T),x1=Math.floor((x+hw-0.01)/T),y0=Math.floor((y-hh)/T),y1=Math.floor((y+hh-0.01)/T);
 for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++)if(solidT(tx,ty))return true;
 const o=room.objs;
 for(let i=0;i<o.length;i++){
  const b=o[i];
  if(!b.dead&&Math.abs(x-b.x)<hw+b.w/2&&Math.abs(y-b.y)<hh+b.h/2){hitObj=b;return true}
 }
 return false;
}
function rollWeapon(a,b){
 const c=[];
 for(let i=0;i<WD.length;i++)if(WD[i].tier>=a&&WD[i].tier<=b)c.push(i);
 return pick(c);
}
function giveWeapon(id){
 for(let i=0;i<P.ws.length;i++)if(P.ws[i].id===id){
  const w=P.ws[i];
  w.ammo=capOf(w);
  if(!w.inf){const mx=Math.round(WD[id].res*P.st.res);w.res=Math.min(mx,w.res+Math.ceil(mx*0.5))}
  P.wi=i;return;
 }
 const w=mkW(id);
 if(P.ws.length<3){P.ws.push(w);P.wi=P.ws.length-1}
 else{
  const old=P.ws[P.wi];
  room.pk.push({k:'weapon',id:old.id,x:P.x,y:dropY(P.x,P.y+16,P.y-16),vx:0,vy:0,t:0});
  P.ws[P.wi]=w;
 }
}
function swapWeapon(dir){
 if(P.ws.length<2||P.dead)return;
 P.ws[P.wi].rt=0;P.ws[P.wi].bq=0;
 P.wi=(P.wi+dir+P.ws.length)%P.ws.length;
 sfx('tick');msg(WD[P.ws[P.wi].id].n,1.2);
}
function fireOne(w){
 const d=WD[w.id],a=P.aim;
 const ox=P.x+Math.cos(a)*(d.ln+3),oy=P.y-4+Math.sin(a)*(d.ln+3);
 shot(d.sn);
 if(d.lt)fireLightning(d,ox,oy,a);
 else for(let i=0;i<d.pel;i++)spawnPB(ox,oy,a+(rnd()*2-1)*d.sp,d.bs*(d.pel>1?rr(0.85,1.1):1),d,w.id);
 P.muz=0.06;P.gk=3;
 kickx-=Math.cos(a)*d.kick*0.7;kicky-=Math.sin(a)*d.kick*0.7;
 P.bx-=Math.cos(a)*d.kick*7;P.by-=Math.sin(a)*d.kick*7;
 shk=Math.max(shk,d.shk);
 if(!d.flame&&!d.rocket){
  const c=part(P.x,P.y-6,Math.cos(a+1.57)*rr(18,45),Math.sin(a+1.57)*rr(10,30),1.4,d.pel>1?'#e05a3a':'#ffd060',1.5,1,2);
  if(c){c.z=6;c.vz=rr(50,90)}
 }
}
function fire(w){
 const d=WD[w.id];
 w.ammo--;w.cd=1/(d.r*P.st.rate);
 fireOne(w);
 if(d.burst&&w.ammo>0){w.bq=d.burst-1;w.bt=0.065}
}
function hurt(n){
 if(P.ivt>0||P.roll>0||P.dead||state!=='play')return;
 if(P.sh){P.sh=0;P.ivt=0.9;sfx('blank');blankFx(P.x,P.y,70,false);ring(P.x,P.y,30,'#9ad8ff',160);ftext(P.x,P.y-14,'방어!','#9ad8ff',12);return}
 if(cfg.vib&&tc.on&&navigator.vibrate)navigator.vibrate(45);
 P.hp-=n;P.ivt=1.2;P.fl=0.12;hitstop=0.12;shk=12;flashR=0.45;P.combo=0;P.comboT=0;P.nh=0;
 sfx('hurt');ftext(P.x,P.y-16,pickQ(Q.hurt),'#ff8a9a',12);
 blankFx(P.x,P.y,70,false);
 burst(P.x,P.y,12,'#ff4a6a',110,0.5,2);
 if(P.hp<=0){P.hp=0;P.dead=1;deadT=0;tscale=0.3;sfx('boom');burst(P.x,P.y,30,'#ff4a6a',140,0.9,2)}
}
function hurtObj(o,dmg){
 if(o.dead)return;
 o.hp-=dmg;o.fl=0.08;
 if(o.hp<=0){
  o.dead=1;sfx('brk');
  if(o.k===2){explode(o.x,o.y,42,24,true)}
  else if(o.k===1){burst(o.x,o.y,10,'#c09a5a',80,0.5,1);if(rnd()<0.5)dropCoins(o.x,o.y,ri(1,2))}
  else burst(o.x,o.y,14,'#a06c3c',90,0.5,2);
 }
}
function explode(x,y,rad,dmg,hurtP){
 sfx('boom');shk=Math.max(shk,10);hitstop=Math.max(hitstop,0.06);flashW=Math.max(flashW,0.12);
 ring(x,y,rad,'#ffc060',rad*6);
 burst(x,y,18,'#ffa030',140,0.55,2);burst(x,y,10,'#ffe090',100,0.4,2);burst(x,y,8,'#555a66',50,0.9,2);
 scorch(x,y,Math.round(rad*0.5));
 for(let i=0;i<enemies.length;i++){
  const e=enemies[i];
  if(!e.dead&&e.sp<=0&&Math.hypot(e.x-x,e.y-y)<rad+e.hw)damageEnemy(e,dmg,Math.atan2(e.y-y,e.x-x),false);
 }
 if(boss&&!boss.dead&&Math.hypot(boss.x-x,boss.y-y)<rad+boss.r)damageBoss(boss,dmg*0.8,0,false);
 const ob=room.objs;
 for(let i=0;i<ob.length;i++){const o=ob[i];if(!o.dead&&Math.hypot(o.x-x,o.y-y)<rad+o.w/2)hurtObj(o,dmg)}
 if(hurtP&&!P.dead&&Math.hypot(P.x-x,P.y-y)<rad+3)hurt(1);
 clearEB(x,y,rad*0.8);
}
function killPB(b){
 b.a=0;
 burst(b.x,b.y,4,WD[b.id].col,70,0.25,1);
 if(b.rocket)explode(b.x,b.y,38,b.d,false);
}
function comboMul(){return 1+Math.min(0.3,P.combo*0.02)}
function dotHit(e,n,col){
 if(e.dead)return;
 if(e.ty==='b'){damageBoss(e,n,0,false);return}
 if(e.sp>0||e.gh)return;
 e.hp-=n;e.fl=0.05;
 ftext(e.x,e.y-12,''+Math.round(n),col,8);
 if(e.hp<=0)killEnemy(e);
}
