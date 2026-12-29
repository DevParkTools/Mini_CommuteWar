'use strict';
function mkEnemy(k,x,y){
 const d=ED[k],hp=Math.round(d.hp*(1+floorN*0.5)*(1+DIFF*0.3)*(MUT===2?1.35:1));
 return {ty:'e',k,x,y,hp,mhp:hp,hw:d.hw,sp0:d.sp*(1+floorN*0.06),sp:0.7,fl:0,t:rnd()*2,at:rr(0.8,1.8),st:0,sd:rnd()<0.5?1:-1,rot:rnd()*PI2,tx:0,ty2:0,kx:0,ky:0,dead:0,aa:0,dx:0,dy:0,tt:0,face:0,burn:0,frz:0,psn:0,dtk:0,el:0,cm:0,gh:0,br:0,hat:(k!=='spinner'&&Math.random()<0.5)?(Math.random()*SP.hat.length)|0:-1};
}
function planWaves(r){
 const f=floorN,pool=[['grunt',f===0?5:f===1?3:2],['shotty',3],['charger',f===0?3:2],['spinner',f===0?1:2]];
 if(f>=1)pool.push(['ringer',3],['sniper',2],['shielder',2],['bomber',2],['blinker',1]);
 if(f>=2)pool.push(['splitter',3],['blinker',1]);
 let tot=0;
 for(let i=0;i<pool.length;i++)tot+=pool[i][1];
 let bud=4+f*2+ri(0,2)+Math.floor(r.dist/2),gd=0;
 if(r.type==='challenge')bud=Math.round(bud*1.6);
 const lst=[];
 while(bud>0&&gd++<60&&lst.length<(r.type==='challenge'?16:12)){
  let v=rnd()*tot,k=pool[0][0];
  for(let i=0;i<pool.length;i++){v-=pool[i][1];if(v<=0){k=pool[i][0];break}}
  lst.push(k);bud-=ED[k].cost;
 }
 if(r.type==='challenge'&&lst.length>=6){const a=Math.ceil(lst.length/3);return [lst.slice(0,a),lst.slice(a,a*2),lst.slice(a*2)]}
 if(lst.length>=6){const h=Math.ceil(lst.length*0.55);return [lst.slice(0,h),lst.slice(h)]}
 return [lst];
}
function spawnWave(list){
 for(let i=0;i<list.length;i++){
  let x=W/2,y=H/2-20;
  for(let n=0;n<50;n++){
   const tx=rr(T*2.5,W-T*2.5),ty=rr(T*2.5,H-T*2.5);
   if(Math.hypot(tx-P.x,ty-P.y)<110)continue;
   if(boxHit(tx,ty,8,8))continue;
   x=tx;y=ty;break;
  }
  const en=mkEnemy(list[i],x,y);
  if(list[i]!=='spinner'&&rnd()<0.07+floorN*0.05+DIFF*0.05){en.el=1;en.hp=Math.round(en.hp*1.9);en.mhp=en.hp;en.sp0*=1.15}
  enemies.push(en);
  burst(x,y,6,'#ffffff',50,0.5,1);
 }
 sfx('spawn');
}
function spawnPB(x,y,a,spd,d,id){
 for(let n=0;n<PBN;n++){
  pbi=(pbi+1)%PBN;
  const b=pbs[pbi];
  if(!b.a){
   const crit=rnd()<P.st.crit;
   b.a=1;b.x=x;b.y=y;b.vx=Math.cos(a)*spd;b.vy=Math.sin(a)*spd;
   b.d=d.d*P.st.dmg*(crit?2:1)*comboMul();b.crit=crit?1:0;
   b.r=d.flame?3:d.rocket?3:d.big?3:d.bh?4:1.8;
   b.life=d.life||1.1;
   b.pierce=(d.flame?99:(d.pierce||0))+P.st.pierce;
   b.bounce=d.boom?99:(d.bounce||0);b.homing=d.homing||0;b.rocket=d.rocket||0;b.flame=d.flame||0;b.boom=d.boom||0;b.bh=d.bh||0;b.l0=b.life;b.cd=0;b.id=id;
   b.h0=null;b.h1=null;b.h2=null;b.tr=0;
   return b;
  }
 }
 return null;
}
function damageEnemy(e,dmg,ang,crit){
 if(e.dead||e.sp>0||e.gh)return;
 e.hp-=dmg;e.fl=0.07;
 const kb=(crit?95:55)/(1+e.hw*0.04);
 e.kx+=Math.cos(ang)*kb;e.ky+=Math.sin(ang)*kb;
 if(dmg>=2)ftext(e.x,e.y-12,''+Math.round(dmg),crit?'#ffd24a':'#ffffff',crit?15:10);
 if(crit&&rnd()<0.7)ftext(e.x,e.y-24,pickQ(Q.crit),'#ffd24a',13);
 sfx(crit?'crit':'hit');
 burst(e.x,e.y,3,'#ffffff',70,0.25,1);
 if(e.hp<=0)killEnemy(e);
}
function killEnemy(e){
 e.dead=1;stats.kills++;
 P.combo++;P.comboT=3.2;P.cmax=Math.max(P.cmax,P.combo);
 stats.score+=Math.round(10*(1+DIFF*0.5)*(1+Math.min(P.combo,20)*0.05)*(e.el?3:1));
 if(stats.kills%12===0)chargeAct(1);
 if(P.st.vamp){P.vk++;if(P.vk>=15){P.vk=0;if(P.hp<P.maxhp){P.hp++;ftext(P.x,P.y-14,'+1','#ff6a8a',12);sfx('heart')}}}
 sfx('kill');hitstop=Math.max(hitstop,0.05);shk=Math.max(shk,3.5);
 spawnFly(e);
 if(e.k==='grunt'){burst(e.x,e.y,12,'#fff6dc',110,0.8,2);burst(e.x,e.y,5,'#ffa030',70,0.6,1);if(rnd()<0.5)sfx('cluck')}
 if(rnd()<0.15)ftext(e.x,e.y-16,pickQ(e.k==='grunt'?Q.chk:Q.kill),'#ffe27a',11);
 if(Q.combo[P.combo]){ftext(P.x,P.y-24,Q.combo[P.combo],'#ffd24a',13);msgTxt=Q.combo[P.combo];msgT=1.6}
 burst(e.x,e.y,14,EC[e.k],115,0.65,2);burst(e.x,e.y,6,'#ffffff',80,0.4,1);
 splat(e.x,e.y,EC[e.k],12);
 ring(e.x,e.y,22,'#ffffff',140);
 if(floorN===0){
  const kn=stats.kills;
  if(kn<=6)dropCoins(e.x,e.y,3);
  if(kn===1){dropCoins(e.x,e.y,8);ftext(e.x,e.y-22,pickQ(Q.first),'#ffd24a',12);msgTxt=pickQ(Q.first);msgT=1.8;sfx('buy')}
  else if(kn===4){room.pk.push({k:'weapon',id:rollWeapon(0,2),x:wallAt(e.x,e.y)?P.x:e.x,y:wallAt(e.x,e.y)?P.y:e.y,vx:0,vy:0,t:0});msgTxt='바닥에 무기가 있습니다. 주우세요';msgT=2.2;sfx('buy')}
  else if(kn===8){room.pk.push({k:'blank',x:wallAt(e.x,e.y)?P.x:e.x,y:wallAt(e.x,e.y)?P.y:e.y,vx:0,vy:0,t:0});dropCoins(e.x,e.y,6);msgTxt='폭탄을 받았습니다';msgT=2;sfx('buy')}
  else if(kn===14){room.pk.push({k:'heart',x:wallAt(e.x,e.y)?P.x:e.x,y:wallAt(e.x,e.y)?P.y:e.y,vx:0,vy:0,t:0});msgTxt='하트를 받았습니다';msgT=2;sfx('buy')}
 }
 dropCoins(e.x,e.y,ri(0,2)+(rnd()<0.3?1:0)+(rnd()<0.15*P.st.luck?1:0)+(P.combo>=8?1:0)+(e.el?3:0)+(MUT===2?1:0));
 if(rnd()<0.035+0.01*P.st.luck+(e.el?0.25:0))room.pk.push({k:'heart',x:e.x,y:e.y,vx:0,vy:0,t:0});
 if(e.k==='bomber')explode(e.x,e.y,26,8,true);
 if(e.el){
  const o=rnd()*PI2;
  for(let i=0;i<10;i++)eb(e.x,e.y,o+i*PI2/10,66,0,1);
  if(rnd()<0.35)room.pk.push({k:'ammo',x:wallAt(e.x+8,e.y)?e.x:e.x+8,y:e.y,vx:0,vy:0,t:0});
  if(rnd()<0.2)room.pk.push({k:'key',x:wallAt(e.x-8,e.y)?e.x:e.x-8,y:e.y,vx:0,vy:0,t:0});
 }
}
function damageBoss(b,dmg,ang,crit){
 if(b.sp>0||b.dead||b.al<0.7)return;
 b.hp-=dmg;b.fl=0.06;
 if(dmg>=2)ftext(b.x+rr(-8,8),b.y-b.r-4,''+Math.round(dmg),crit?'#ffd24a':'#ffffff',crit?15:10);
 sfx(crit?'crit':'hit');
 if(b.hp<=0){
  b.hp=0;b.dead=1;b.dt=0;
  clearEB(0,0,9999);
  for(let i=0;i<enemies.length;i++)enemies[i].dead=1;
  tscale=0.3;flashW=0.6;sfx('boom');
 }
}
function updateBossDeath(b,dt){
 b.dt+=dt;
 b.fl=0.05;
 if(rnd()<dt*16){
  const x=b.x+rr(-b.r,b.r),y=b.y+rr(-b.r,b.r);
  burst(x,y,10,pick(['#ffd060','#ff7a2a','#ffffff']),110,0.6,2);ring(x,y,26,'#ffc060',140);
  sfx('kill');shk=Math.max(shk,6);
 }
 if(b.dt>2.6&&b.dead===1){
  b.dead=2;stats.score+=300*(floorN+1);chargeAct(2);
  burst(b.x,b.y,60,'#ffd060',200,1.2,2);burst(b.x,b.y,30,'#ffffff',160,0.8,1);
  ring(b.x,b.y,200,'#ffffff',320);
  flashW=0.8;shk=16;sfx('boom');tscale=1;
  splat(b.x,b.y,'#ffd060',30);scorch(b.x,b.y,14);
 }
}
function updateEnemy(e,dt){
 if(e.sp>0){e.sp-=dt;return}
 e.fl=Math.max(0,e.fl-dt);tickStatus(e,dt);if(e.dead)return;if(e.frz>0)dt*=0.45;e.t+=dt;
 const ax=P.x-e.x,ay=P.y-e.y,d=Math.hypot(ax,ay)||1,ang=Math.atan2(ay,ax),f=floorN;
 let mx=0,my=0,spd=e.sp0;
 switch(e.k){
  case 'grunt':{
   if(d>95){mx=ax/d;my=ay/d}else if(d<60){mx=-ax/d;my=-ay/d}else{mx=-ay/d*e.sd;my=ax/d*e.sd}
   if(e.t>2){e.t=0;e.sd=-e.sd}
   e.at-=dt;
   if(e.at<=0){e.at=rr(1.5,2.3);const n=f>=1?2:1;for(let i=0;i<n;i++)eb(e.x,e.y,ang+(i-(n-1)/2)*0.2+rr(-0.05,0.05),88+f*8,1,1);sfx('eshot')}
   break;
  }
  case 'shotty':{
   if(d>85){mx=ax/d;my=ay/d}else if(d<55){mx=-ax/d;my=-ay/d}
   e.at-=dt;
   if(e.at<=0){e.at=rr(2.1,2.8);const n=5+f;for(let i=0;i<n;i++)eb(e.x,e.y,ang+(i-(n-1)/2)*0.2,80+f*6,0,1);sfx('eshot2')}
   break;
  }
  case 'ringer':{
   if(e.tx===0||Math.hypot(e.tx-e.x,e.ty2-e.y)<8||e.t>3){e.tx=rr(T*2,W-T*2);e.ty2=rr(T*2,H-T*2);e.t=0}
   const dx=e.tx-e.x,dy=e.ty2-e.y,dd=Math.hypot(dx,dy)||1;
   mx=dx/dd;my=dy/dd;
   e.at-=dt;
   if(e.at<=0){e.at=rr(2.3,3);e.rot+=0.35;const n=10+f*2;for(let i=0;i<n;i++)eb(e.x,e.y,e.rot+i*PI2/n,60,3,1);sfx('eshot2')}
   break;
  }
  case 'spinner':{
   spd=0;
   if(e.st===0){
    e.at-=dt;
    if(e.at<=0){
     e.at=0.085;e.rot+=0.5;
     eb(e.x,e.y,e.rot,76,2,0);eb(e.x,e.y,e.rot+Math.PI,76,2,0);
     if(f>=1){eb(e.x,e.y,e.rot+Math.PI/2,76,2,0);eb(e.x,e.y,e.rot-Math.PI/2,76,2,0)}
     sfx('eshot');
    }
    if(e.t>2){e.st=1;e.t=0}
   }else if(e.t>1.8){e.st=0;e.t=0;e.at=0}
   break;
  }
  case 'sniper':{
   if(d<110){mx=-ax/d;my=-ay/d}else if(d>200){mx=ax/d;my=ay/d}else{mx=-ay/d*e.sd;my=ax/d*e.sd;spd*=0.5}
   if(e.st===0){e.at-=dt;if(e.at<=0){e.st=1;e.tt=0.9;e.aa=ang}}
   else{
    spd=0;e.tt-=dt;
    if(e.tt>0.3)e.aa=ang;
    if(e.tt<=0){const n=f>=2?3:1;for(let i=0;i<n;i++)eb(e.x,e.y,e.aa+(i-(n-1)/2)*0.09,215,5,1);sfx('eshot2');e.st=0;e.at=rr(2.2,3.2)}
   }
   break;
  }
  case 'charger':{
   if(e.st===0){mx=ax/d;my=ay/d;if(e.t>1.1&&d<170){e.st=1;e.t=0}}
   else if(e.st===1){spd=0;e.dx=ax/d;e.dy=ay/d;if(e.t>0.55){e.st=2;e.t=0;sfx('roll')}}
   else if(e.st===2){mx=e.dx;my=e.dy;spd=235;if(d<10)hurt(1);if(e.t>0.6){e.st=3;e.t=0}}
   else{spd=0;if(e.t>0.8){e.st=0;e.t=0}}
   break;
  }
  case 'shielder':{
   e.aa+=clamp(wrapA(ang-e.aa),-0.9*dt,0.9*dt);
   e.ty2=Math.max(0,e.ty2-dt);
   if(d>70){mx=ax/d;my=ay/d}else if(d<45){mx=-ax/d;my=-ay/d}
   e.br=Math.max(0,e.br-dt);
   e.at-=dt;
   if(e.at<=0){e.at=rr(2,2.8);const n=f>=2?5:3;for(let i=0;i<n;i++)eb(e.x,e.y,ang+(i-(n-1)/2)*0.16,84+f*6,0,1);sfx('eshot')}
   break;
  }
  case 'bomber':{
   if(d>85){mx=ax/d;my=ay/d}else if(d<50){mx=-ax/d;my=-ay/d}
   e.at-=dt;
   if(e.at<=0){
    e.at=rr(2.2,3);
    const fu=rr(0.9,1.2),tx=P.x+P.vx*0.4,ty=P.y+P.vy*0.4,dd=Math.hypot(tx-e.x,ty-e.y)||1;
    eb(e.x,e.y,Math.atan2(ty-e.y,tx-e.x),dd/fu,5,3,3,fu);sfx('eshot2');
   }
   break;
  }
  case 'blinker':{
   spd=0;
   if(e.st===0){e.at-=dt;if(e.at<=0){e.st=1;e.tt=0.45;e.gh=1}}
   else if(e.st===1){
    e.tt-=dt;
    if(e.tt<=0){
     for(let n=0;n<24;n++){
      const tx=rr(T*2,W-T*2),ty=rr(T*2,H-T*2);
      if(Math.hypot(tx-P.x,ty-P.y)>70&&!boxHit(tx,ty,e.hw,e.hw)){e.x=tx;e.y=ty;break}
     }
     burst(e.x,e.y,8,'#4ac8c0',70,0.4,1);
     e.st=2;e.tt=0.4;e.gh=0;
    }
   }else{
    e.tt-=dt;
    if(e.tt<=0){
     const n=f>=2?9:7;
     for(let i=0;i<n;i++)eb(e.x,e.y,ang+(i-(n-1)/2)*0.17,100+f*8,2,1);
     const o=rnd()*PI2;
     for(let i=0;i<8;i++)eb(e.x,e.y,o+i*PI2/8,56,2,0);
     sfx('eshot2');e.st=0;e.at=rr(1.6,2.4);
    }
   }
   break;
  }
  default:{
   if(d>80){mx=ax/d;my=ay/d}
   e.at-=dt;
   if(e.at<=0){e.at=rr(2.8,3.6);eb(e.x,e.y,ang,52,4,3,1,0.95);sfx('eshot2')}
   break;
  }
 }
 const bl=moveBox(e,mx*spd*dt,my*spd*dt,e.hw,e.hw);
 if(e.k==='charger'&&e.st===2&&bl){e.st=3;e.t=0;shk=Math.max(shk,3)}
 if(Math.abs(e.kx)+Math.abs(e.ky)>1){moveBox(e,e.kx*dt,e.ky*dt,e.hw,e.hw);const k=Math.pow(0.003,dt);e.kx*=k;e.ky*=k}
}
function updateEnemies(dt){
 if(freeze<=0){for(let i=0;i<enemies.length;i++)if(!enemies[i].dead)updateEnemy(enemies[i],dt)}
 else for(let i=0;i<enemies.length;i++)enemies[i].fl=Math.max(0,enemies[i].fl-dt);
 for(let i=0;i<enemies.length;i++){
  const a=enemies[i];
  if(a.dead)continue;
  for(let j=i+1;j<enemies.length;j++){
   const b=enemies[j];
   if(b.dead)continue;
   const dx=b.x-a.x,dy=b.y-a.y,dd=a.hw+b.hw;
   if(Math.abs(dx)<dd&&Math.abs(dy)<dd){
    const d=Math.hypot(dx,dy)||0.1,push=(dd-d)*0.5;
    moveBox(a,-dx/d*push,-dy/d*push,a.hw,a.hw);moveBox(b,dx/d*push,dy/d*push,b.hw,b.hw);
   }
  }
 }
 let w=0;
 for(let i=0;i<enemies.length;i++)if(!enemies[i].dead)enemies[w++]=enemies[i];
 enemies.length=w;
}
function bossGo(b,tx,ty,spd,dt){
 const dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy);
 if(d>1){const s=Math.min(spd*dt,d);b.x+=dx/d*s;b.y+=dy/d*s}
 b.x=clamp(b.x,T+b.r,W-T-b.r);b.y=clamp(b.y,T+b.r,H-T-b.r);
}
function boss0(b,dt){
 const ph=b.ph,p=b.pat;
 if(p===0){
  bossGo(b,W/2+Math.sin(b.t)*60,H/2-60,35,dt);
  if(b.pt>=b.sub){b.sub+=ph?0.55:0.85;b.sub2+=0.21;const n=ph?20:14;for(let i=0;i<n;i++)eb(b.x,b.y+4,b.sub2+i*PI2/n,70+ph*10,0,1);sfx('eshot2')}
  if(b.pt>3.6)endPat(b,0.8);
 }else if(p===1){
  bossGo(b,P.x,H/2-70,45,dt);
  if(b.pt>=b.sub){b.sub+=0.5;const a=Math.atan2(P.y-b.y,P.x-b.x),n=ph?7:5;for(let i=0;i<n;i++)eb(b.x,b.y+4,a+(i-(n-1)/2)*0.22,95,1,1);sfx('eshot2')}
  if(b.pt>2.4)endPat(b,0.8);
 }else if(p===2){
  bossGo(b,W/2,H/2-60,30,dt);
  if(b.pt>=b.sub){b.sub+=0.065;b.sub2+=0.3;const arms=ph?3:2;for(let i=0;i<arms;i++)eb(b.x,b.y+4,b.sub2+i*PI2/arms,86,2,0);sfx('eshot')}
  if(b.pt>3.2)endPat(b,0.8);
 }else if(p===3){
  if(b.n===0){b.n=1;for(let i=0;i<2;i++)enemies.push(mkEnemy('grunt',clamp(b.x+(i?60:-60),30,W-30),clamp(b.y+34,30,H-30)));sfx('spawn')}
  if(b.pt>=0.8&&b.n===1){b.n=2;for(let i=0;i<12;i++)eb(b.x,b.y+4,i*PI2/12,64,3,1);sfx('eshot2')}
  if(b.pt>1.8)endPat(b,1);
 }else{
  if(b.pt<0.65){b.tx=P.x;b.ty2=P.y;b.x+=Math.sin(b.pt*90)*0.6}
  else if(b.pt<1.1)bossGo(b,b.tx,b.ty2,340,dt);
  if(b.pt>=1.1&&b.n===0){b.n=1;const n=ph?28:20;for(let i=0;i<n;i++)eb(b.x,b.y+4,i*PI2/n,85,5,1);shk=Math.max(shk,9);sfx('door')}
  if(b.pt>1.6)endPat(b,0.9);
 }
}
function boss1(b,dt){
 const ph=b.ph,p=b.pat;
 if(p===0){
  if(b.pt<0.7){
   const dx=P.x-b.x,dy=P.y-b.y,m=Math.hypot(dx,dy)||1;
   b.dx=dx/m;b.dy=dy/m;b.x+=Math.sin(b.pt*90)*0.6;
  }else{
   const sp=ph?330:290;
   b.x+=b.dx*sp*dt;b.y+=b.dy*sp*dt;
   if(b.pt>=b.sub){b.sub=b.pt+0.06;eb(b.x,b.y,rnd()*PI2,22,2,1)}
   const lo=T+b.r+1,hit=b.x<lo||b.x>W-lo||b.y<lo||b.y>H-lo;
   b.x=clamp(b.x,lo-1,W-lo+1);b.y=clamp(b.y,lo-1,H-lo+1);
   if(hit||b.pt>=1.5){
    const n=ph?18:12,o=rnd()*PI2;
    for(let i=0;i<n;i++)eb(b.x,b.y,o+i*PI2/n,70,1,1);
    shk=Math.max(shk,6);sfx('door');endPat(b,0.9);
   }
  }
 }else if(p===1){
  bossGo(b,W/2,T+36,70,dt);
  const mx=ph?5:4;
  if(b.pt>=b.sub&&b.n<mx){
   b.sub=b.pt+0.95;b.n++;
   const gx=clamp(P.x+rr(-40,40),T+24,W-T-24);
   for(let x=T+8;x<W-T;x+=13){if(Math.abs(x-gx)<24)continue;eb(x,T+8,Math.PI/2,64,2,1)}
   if(ph)for(let x=T+14;x<W-T;x+=39){if(Math.abs(x-gx)<30)continue;eb(x,T+8,Math.PI/2+(x<W/2?0.35:-0.35),80,1,2)}
   sfx('eshot2');
  }
  if(b.n>=mx&&b.pt>b.sub+0.5)endPat(b,0.8);
 }else if(p===2){
  bossGo(b,W/2,H/2-50,40,dt);
  if(b.pt>=b.sub){
   b.sub+=0.075;b.sub2+=0.23;
   for(let k=0;k<2;k++){eb(b.x,b.y,b.sub2+k*Math.PI,92,k?1:2,1);eb(b.x,b.y,-b.sub2+k*Math.PI,92,k?2:1,1)}
   if(ph&&((b.pt*13)|0)%2===0)eb(b.x,b.y,Math.atan2(P.y-b.y,P.x-b.x),120,5,1);
   sfx('eshot');
  }
  if(b.pt>3.2)endPat(b,0.9);
 }else{
  bossGo(b,P.x,b.y,40,dt);
  if(b.n<3&&b.pt>=0.5+b.n*0.85){
   b.n++;
   const a=Math.atan2(P.y-b.y,P.x-b.x),o=rnd()*PI2;
   for(let i=0;i<3;i++)eb(b.x,b.y,a+(i-1)*0.14,175,5,1);
   for(let i=0;i<10;i++)eb(b.x,b.y,o+i*PI2/10,60,0,1);
   sfx('eshot2');
  }
  if(b.pt>3.2)endPat(b,1);
 }
}
function boss2(b,dt){
 const ph=b.ph,p=b.pat;
 if(p===0){
  bossGo(b,W/2,H/2-40,20,dt);
  const mx=ph?8:6;
  if(b.n<mx&&b.pt>=b.sub){
   b.sub=b.pt+0.45;b.n++;
   const n=26,off=b.n*0.19,ga=Math.atan2(P.y-b.y,P.x-b.x);
   for(let i=0;i<n;i++){const a=off+i*PI2/n;if(Math.abs(wrapA(a-ga))<0.3)continue;eb(b.x,b.y,a,76,b.n&1?3:0,1)}
   sfx('eshot2');
  }
  if(b.n>=mx&&b.pt>b.sub+0.8)endPat(b,0.9);
 }else if(p===1){
  bossGo(b,W/2,H/2-50,25,dt);
  if(b.pt>=b.sub){
   b.sub+=0.04;b.sub2+=b.pt<1.7?0.05:-0.05;
   const arms=ph?4:3;
   for(let i=0;i<arms;i++)eb(b.x,b.y,b.sub2+i*PI2/arms,112,3,0);
   sfx('eshot');
  }
  if(b.pt>3.4)endPat(b,0.9);
 }else if(p===2){
  if(b.n===0){
   b.n=1;
   const n=ph?6:4,a=Math.atan2(P.y-b.y,P.x-b.x);
   for(let i=0;i<n;i++)eb(b.x,b.y,a+(i-(n-1)/2)*0.5,48,4,3,2,1.6);
   sfx('eshot2');
  }
  if(b.pt>2)endPat(b,1);
 }else if(p===3){
  if(b.pt<0.5)b.al=1-b.pt/0.5;
  else{
   if(b.n===0){
    b.n=1;
    for(let k=0;k<30;k++){const x=rr(60,W-60),y=rr(50,H/2);if(Math.hypot(x-P.x,y-P.y)>100){b.x=x;b.y=y;break}}
    burst(b.x,b.y,12,'#f07787',90,0.5,2);
   }
   if(b.pt<0.9)b.al=(b.pt-0.5)/0.4;else b.al=1;
  }
  if(b.pt>=0.9&&b.n===1){b.n=2;const a=Math.atan2(P.y-b.y,P.x-b.x);for(let i=0;i<9;i++)eb(b.x,b.y,a+(i-4)*0.12,125,5,1);sfx('eshot2')}
  if(b.pt>=1.35&&b.n===2){b.n=3;const o=rnd()*PI2;for(let i=0;i<18;i++)eb(b.x,b.y,o+i*PI2/18,80,3,1)}
  if(b.pt>1.9){b.al=1;endPat(b,0.9)}
 }else{
  bossGo(b,W/2,H/2-40,25,dt);
  if(b.pt>=b.sub){b.sub+=0.1;b.sub2+=0.14;for(let i=0;i<8;i++)eb(b.x,b.y,b.sub2+i*Math.PI/4,68,4,1);sfx('eshot')}
  if(b.pt>3)endPat(b,1);
 }
}
function updateBoss(dt){
 const b=boss;
 if(!b)return;
 if(b.dead){if(b.dead===1)updateBossDeath(b,dt);return}
 if(b.sp>0){b.sp-=dt;b.y=H/2-50-Math.max(0,b.sp)*18;return}
 if(freeze>0){b.fl=Math.max(0,b.fl-dt);return}
 b.fl=Math.max(0,b.fl-dt);tickStatus(b,dt);if(b.dead)return;b.t+=dt;b.pt+=dt;
 b.ph=b.hp<b.mhp*0.5?1:0;
 if(b.pat<0){
  bossGo(b,W/2+Math.sin(b.t*0.8)*70,H/2-50+Math.cos(b.t*0.6)*20,30,dt);
  b.al=1;
  if(b.pt>=b.idle){
   let list;
   if(b.id===0)list=enemies.length<2?[0,1,2,3,4]:[0,1,2,4];
   else if(b.id===1)list=[0,1,2,3];
   else list=b.ph?[0,1,2,3,4,0,1]:[0,1,2,3];
   let p=pick(list);
   if(p===b.last)p=pick(list);
   startPat(b,p);
  }
 }else if(b.id===0)boss0(b,dt);
 else if(b.id===1)boss1(b,dt);
 else boss2(b,dt);
 if(!P.dead&&P.roll<=0&&b.al>0.7&&Math.hypot(P.x-b.x,P.y-b.y)<b.r+3)hurt(1);
}
function spawnBolt(x0,y0,x1,y1){
 for(let i=0;i<bolts.length;i++){
  const b=bolts[i];
  if(b.a)continue;
  b.a=1;b.life=0.14;
  const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;
  for(let j=0;j<7;j++){
   const k=j/6,o=(j===0||j===6)?0:rr(-4,4);
   b.px[j]=x0+dx*k+nx*o;b.py[j]=y0+dy*k+ny*o;
  }
  return;
 }
}
function spawnFly(e){
 let f=null;
 for(let i=0;i<FLY.length;i++)if(!FLY[i].a){f=FLY[i];break}
 if(!f)return;
 const a=Math.atan2(e.y-P.y,e.x-P.x)+rr(-0.35,0.35),v=rr(150,230);
 f.a=1;f.img=SP.en[e.k];f.x=e.x;f.y=e.y;f.vx=Math.cos(a)*v;f.vy=Math.sin(a)*v-30;f.r=0;f.vr=rr(10,18)*(rnd()<0.5?-1:1);f.t=0;
}
