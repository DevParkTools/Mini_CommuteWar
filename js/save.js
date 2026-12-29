'use strict';
function loadRoom(r,dir){
 const first=!r.visited;
 if(!r.built){if(DAILY)seedRun(r.seed);buildRoom(r);if(DAILY)seedRun(null);r.built=1}
 if(!r.bg){room=r;r.bg=renderBg(r)}
 room=r;r.visited=1;r.seen=1;
 for(const k in r.nb)r.nb[k].seen=1;
 for(let i=0;i<PBN;i++)pbs[i].a=0;
 for(let i=0;i<EBN;i++)ebs[i].a=0;
 enemies.length=0;boss=null;
 if(dir==='n'){P.x=W/2;P.y=H-T-11}
 else if(dir==='s'){P.x=W/2;P.y=T+11}
 else if(dir==='e'){P.x=T+11;P.y=H/2}
 else if(dir==='w'){P.x=W-T-11;P.y=H/2}
 else{P.x=W/2;P.y=H/2+30}
 P.roll=0;P.rbuf=0;P.vx=0;P.vy=0;P.sh=P.st.shield?1:0;freeze=0;P.nh=1;P.zone=0;
 r.locked=0;
 if(first&&r.type==='start'&&floorN===0){
  dropCoins(W/2,H/2+30,10);
  room.pk.push({k:'weapon',id:rollWeapon(0,2),x:W/2-26,y:H/2+30,vx:0,vy:0,t:0});
  msgTxt='퇴사 지원 물품을 받았다';msgT=3;
 }
 if(first&&r.type==='treasure'){msgTxt=pickQ(Q.treasure);msgT=2.6}
 if(!r.cleared){
  r.locked=1;
  if(r.type==='boss'){boss=mkBoss(floorN);banT=2.6;banTxt=boss.nm;banSub=BQ[floorN];setTrack(4);sfx('boss')}
  else{r.wv=planWaves(r);r.spT=1;setTrack(1+floorN);if(r.type==='challenge'){banT=2.2;banTxt='닭 전사 회의 구간';banSub='3웨이브를 버티면 상자를 줍니다'}else if(r.type==='combat'&&first){msgTxt=pickQ(Q.room);msgT=2.4}}
 }else{
  setTrack(r.type==='shop'||r.type==='treasure'?0:1+floorN);
 }
}
function startReload(){
 const w=P.ws[P.wi];
 if(w.rt>0||w.ammo>=capOf(w)||P.dead)return;
 if(!w.inf&&w.res<=0)return;
 w.rmax=WD[w.id].rl*P.st.rl;w.rt=w.rmax;w.bq=0;sfx('reload');
}
function readSlot(i){
 try{
  const s=localStorage.getItem('bcrypt_s'+i);
  if(s){const o=JSON.parse(s);if(o&&typeof o.soul==='number'&&o.up)return Object.assign(freshMeta(),o)}
 }catch(err){}
 return null;
}
function migrateOld(){
 try{
  const s=localStorage.getItem('bcrypt_meta');
  if(s&&!readSlot(0)){const o=JSON.parse(s);if(o&&typeof o.soul==='number'&&o.up){localStorage.setItem('bcrypt_s0',JSON.stringify(Object.assign(freshMeta(),o)))}}
  if(s)localStorage.removeItem('bcrypt_meta');
 }catch(err){}
}
function loadSlot(i){
 curSlot=i;meta=readSlot(i)||freshMeta();
 try{localStorage.setItem('bcrypt_last',String(i))}catch(err){}
 selChar=meta.ch||0;DIFF=meta.df||0;
}
function saveMeta(){
 if(curSlot<0)return;
 try{localStorage.setItem('bcrypt_s'+curSlot,JSON.stringify(meta))}catch(err){}
}
function saveCfg(){try{localStorage.setItem('bcrypt_cfg',JSON.stringify(cfg))}catch(err){}}
function buildSlots(){
 const box=$('slotList');box.innerHTML='';
 for(let i=0;i<3;i++){
  const m=readSlot(i),row=document.createElement('div');
  row.className='slot';
  const n=document.createElement('div');n.className='n';n.textContent=i+1;
  const t=document.createElement('div');t.className='t';
  const b=document.createElement('b');
  if(m){
   b.textContent='슬롯 '+(i+1);
   const st=document.createElement('div');st.className='st';
   st.innerHTML='<span class="chip p">'+ic('soul')+m.soul+'</span><span class="chip g">'+ic('trophy')+m.best+'</span><span class="chip">'+ic('flag')+m.wins+'/'+m.runs+'</span><span class="chip r">'+ic('skull')+m.kills+'</span>';
   t.append(b,st);
  }else{
   b.textContent='슬롯 '+(i+1)+' · 비어 있음';
   const st=document.createElement('div');st.className='st';st.innerHTML='<span class="chip">'+ic('play')+'새로 시작</span>';
   t.append(b,st);
  }
  row.append(n,t);
  if(m){
   const x=document.createElement('button');x.className='x';x.textContent='삭제';
   let armed=0;
   x.addEventListener('click',e=>{
    e.stopPropagation();
    if(!armed){armed=1;x.textContent='정말?';setTimeout(()=>{armed=0;x.textContent='삭제'},2200);return}
    try{localStorage.removeItem('bcrypt_s'+i)}catch(err){}
    sfx('err');buildSlots();
   });
   row.appendChild(x);
  }
  row.addEventListener('click',()=>{initAudio();sfx('buy');loadSlot(i);toSetup()});
  box.appendChild(row);
 }
}
