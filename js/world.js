'use strict';
function solidT(tx,ty){
 if(tx<0||ty<0||tx>=RW||ty>=RH)return true;
 const v=room.grid[ty*RW+tx];
 return v===1||(v===2&&room.locked===1);
}
function buildRoom(r){
 const g=new Uint8Array(RW*RH);
 r.grid=g;
 for(let x=0;x<RW;x++){g[x]=1;g[(RH-1)*RW+x]=1}
 for(let y=0;y<RH;y++){g[y*RW]=1;g[y*RW+RW-1]=1}
 const d=r.doors;
 if(d.n){g[11]=2;g[12]=2}
 if(d.s){g[(RH-1)*RW+11]=2;g[(RH-1)*RW+12]=2}
 if(d.w){g[7*RW]=2;g[8*RW]=2}
 if(d.e){g[7*RW+RW-1]=2;g[8*RW+RW-1]=2}
 const blk=(x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)g[j*RW+i]=1};
 const ty=r.type;
 if(ty==='combat'||ty==='start'||ty==='challenge'){
  const L=ty==='start'?4:ri(0,5);
  switch(L){
   case 0:blk(5,4,2,2);blk(17,4,2,2);blk(5,10,2,2);blk(17,10,2,2);break;
   case 1:blk(11,7,2,2);blk(5,3,1,1);blk(18,3,1,1);blk(5,12,1,1);blk(18,12,1,1);break;
   case 2:blk(4,4,5,1);blk(15,4,5,1);blk(4,11,5,1);blk(15,11,5,1);break;
   case 3:blk(3,3,3,1);blk(3,3,1,3);blk(18,3,3,1);blk(20,3,1,3);blk(3,12,3,1);blk(3,10,1,3);blk(18,12,3,1);blk(20,10,1,3);break;
   case 5:blk(8,3,1,4);blk(15,3,1,4);blk(8,9,1,4);blk(15,9,1,4);break;
   default:break;
  }
  if(ty==='combat'||ty==='challenge'){scatter(r,0,ri(2,4));scatter(r,1,ri(0,3));scatter(r,2,ri(0,2));scatterSpikes(r,floorN>=1||rnd()<0.5?ri(1,3):0);if(ty==='combat'&&rnd()<0.4)r.kc=1}
  else{scatter(r,0,2);scatter(r,1,1)}
 }else if(ty==='boss'){
  blk(4,4,2,2);blk(18,4,2,2);blk(4,10,2,2);blk(18,10,2,2);
  addObj(r,0,96,128);addObj(r,0,288,128);
 }else if(ty==='shop'){
  const xs=[72,120,168,216,264,312],w2=rollWeapon(1,2),ex=rnd()<0.5?'key':'active';
  r.pk.push(mkShop('heart',0,15,xs[0],136),mkShop('blank',0,12,xs[1],136),mkShop('ammo',0,20,xs[2],136),mkShop('weapon',w2,WD[w2].tier===2?80:60,xs[3],136),mkShop('item',ri(0,ITM.length-1),50,xs[4],136),ex==='key'?mkShop('key',0,25,xs[5],136):mkShop('active',ri(0,ACTS.length-1),70,xs[5],136));
 }else if(ty==='treasure'){
  r.pk.push({k:'chest',x:W/2,y:H/2,vx:0,vy:0,t:0,id:0});
  blk(6,5,1,1);blk(17,5,1,1);blk(6,10,1,1);blk(17,10,1,1);
 }
}
function genFloor(fl){
 const N=7+fl+ri(0,1),occ=new Array(25).fill(null),rooms=[];
 const add=(x,y)=>{
  const r={gx:x,gy:y,type:'combat',doors:{n:0,s:0,e:0,w:0},nb:{},visited:0,seen:0,cleared:0,built:0,locked:0,grid:null,objs:[],pk:[],hz:[],kc:0,bg:null,wv:null,spT:0,dist:0,seed:ri(1,99999)};
  occ[y*5+x]=r;rooms.push(r);return r;
 };
 const st=add(2,2);
 let gd=0;
 while(rooms.length<N&&gd++<800){
  const b=pick(rooms),d=pick(DIRS),nx=b.gx+d[0],ny=b.gy+d[1];
  if(nx<0||ny<0||nx>4||ny>4||occ[ny*5+nx])continue;
  let c=0;
  for(let i=0;i<4;i++){const ax=nx+DIRS[i][0],ay=ny+DIRS[i][1];if(ax>=0&&ay>=0&&ax<5&&ay<5&&occ[ay*5+ax])c++}
  if(c>1&&rnd()<0.8)continue;
  add(nx,ny);
 }
 for(let k=0;k<rooms.length;k++){
  const r=rooms[k];
  for(let i=0;i<4;i++){
   const d=DIRS[i],ax=r.gx+d[0],ay=r.gy+d[1];
   if(ax>=0&&ay>=0&&ax<5&&ay<5&&occ[ay*5+ax]){r.doors[d[2]]=1;r.nb[d[2]]=occ[ay*5+ax]}
  }
 }
 const q=[st],seen=new Set([st]);
 while(q.length){
  const r=q.shift();
  for(const k in r.nb){const n=r.nb[k];if(!seen.has(n)){seen.add(n);n.dist=r.dist+1;q.push(n)}}
 }
 const deg=r=>r.doors.n+r.doors.s+r.doors.e+r.doors.w;
 st.type='start';st.cleared=1;
 const leaves=rooms.filter(r=>r!==st&&deg(r)===1).sort((a,b)=>b.dist-a.dist);
 const rest=()=>rooms.filter(r=>r.type==='combat');
 const bo=leaves.shift()||rest().sort((a,b)=>b.dist-a.dist)[0];
 bo.type='boss';
 const sh=leaves.shift()||pick(rest());
 sh.type='shop';sh.cleared=1;
 const tr=leaves.pop()||pick(rest());
 tr.type='treasure';tr.cleared=1;
 if(N>=8){const rs=rest();if(rs.length>=3)pick(rs).type='challenge'}
 return {rooms,start:st,boss:bo};
}
function newFloor(){
 if(DAILY)seedRun(dseed()+floorN*131);
 FL=genFloor(floorN);
 if(DAILY)seedRun(null);
 loadRoom(FL.start,null);
 banT=2.4;banTxt=(floorN+1)+'층';banSub=THEMES[floorN].n;
}
function clearRoom(){
 room.cleared=1;room.locked=0;stats.rooms++;stats.score+=50;chargeAct(1);if(P.nh){stats.score+=30;ftext(P.x,P.y-20,'NO HIT +30','#9aff9a',12)}
 sfx('door');msgTxt=pickQ(Q.clear);msgT=1.8;
 if(room.type==='boss'){
  room.pk.push({k:'chest',x:W/2-34,y:H/2+6,vx:0,vy:0,t:0,id:1});
  room.pk.push({k:'portal',x:W/2+34,y:H/2+6,vx:0,vy:0,t:0});
  room.pk.push({k:'heart',x:W/2,y:H/2+40,vx:0,vy:0,t:0});
  dropCoins(W/2,H/2,22);
  msgTxt=floorN>=2?'임원 면담 종료. 다음 층으로 가세요':'포탈이 열렸습니다';msgT=3;
 }else{
  dropCoins(W/2,H/2,ri(4,8)+floorN+(stats.rooms<=2&&floorN===0?8:0));
  if(stats.rooms===1&&floorN===0&&room.type!=='challenge')room.pk.push({k:'chest',x:W/2,y:H/2-20,vx:0,vy:0,t:0,id:1});
  const lk=rnd();
  if(lk<0.22)room.pk.push({k:'heart',x:W/2,y:H/2+16,vx:0,vy:0,t:0});
  else if(lk<0.4)room.pk.push({k:'blank',x:W/2,y:H/2+16,vx:0,vy:0,t:0});
  else if(lk<0.46)room.pk.push({k:'weapon',id:rollWeapon(0,2),x:W/2,y:H/2+16,vx:0,vy:0,t:0});
  if(rnd()<0.3)room.pk.push({k:'ammo',x:W/2+rr(-20,20),y:H/2+rr(20,34),vx:0,vy:0,t:0});
  if(rnd()<0.12)room.pk.push({k:'key',x:W/2+rr(-20,20),y:H/2+rr(20,34),vx:0,vy:0,t:0});
  if(room.type==='challenge'){room.pk.push({k:'chest',x:W/2,y:H/2-20,vx:0,vy:0,t:0,id:1});msgTxt='도전 성공! 상자가 나왔습니다';msgT=2.6}
  else if(room.kc)room.pk.push({k:'chest',x:W/2-40,y:H/2+22,vx:0,vy:0,t:0,id:2,locked:1});
 }
 setTrack(room.type==='boss'?0:1+floorN);
}
function wallAt(x,y){return solidT(Math.floor(x/T),Math.floor(y/T))}
function goRoom(dir){
 trans={t:0,ph:0,dir,next:room.nb[dir],fn:null};
}
function nextFloor(){
 startFade(()=>{
  floorN++;
  if(floorN>=3){floorN=2;winGame();return}
  newFloor();
 });
}
function shieldBlock(e,b){
 if(e.ty2>0)return false;
 const ia=Math.atan2(-b.vy,-b.vx);
 if(Math.abs(wrapA(ia-e.aa))<1.05){
  e.br=0.12;sfx('tick');
  burst(b.x,b.y,3,'#9ad8ff',70,0.2,1);
  e.tx+=b.d;
  if(e.tx>=40){
   e.tx=0;e.ty2=3.5;sfx('brk');shk=Math.max(shk,3);
   burst(e.x,e.y,12,'#9ad8ff',100,0.5,2);ring(e.x,e.y,20,'#9ad8ff',160);
   ftext(e.x,e.y-14,'방패 파괴','#9ad8ff',11);
  }
  return true;
 }
 return false;
}
