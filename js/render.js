'use strict';
function resize(){
 dpr=DPQuality.ratio;
 cw=cv.width=Math.max(2,Math.floor(innerWidth*dpr));
 ch=cv.height=Math.max(2,Math.floor(innerHeight*dpr));
 sc=cw>=ch?ch/VMIN:cw/280;
 VW=Math.ceil(cw/sc);VH=Math.ceil(ch/sc);
 RB=Math.min(HS,Math.max(1.5,Math.ceil(sc*4)/4));
 buf.width=Math.round(VW*RB);buf.height=Math.round(VH*RB);
 bx.imageSmoothingEnabled=true;bx.imageSmoothingQuality='high';cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';
 U=Math.min(cw,ch)/380;
}
function ftext(x,y,txt,col,sz){
 for(let n=0;n<TXN;n++){
  txi=(txi+1)%TXN;
  const t=texts[txi];
  if(!t.a){t.a=1;t.x=x+rr(-4,4);t.y=y;t.life=0.8;t.txt=txt;t.col=col;t.sz=sz||10;return}
 }
}
function renderBg(r){
 const c=mk(W*HS,H*HS),g=c.getContext('2d'),tl=SP.tile[floorN],gr=r.grid;
 g.setTransform(HS,0,0,HS,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 const hs=(x,y)=>(Math.imul(x+1,73856093)^Math.imul(y+1,19349663)^Math.imul(r.seed,83492791))>>>0;
 const sol=(x,y)=>x<0||y<0||x>=RW||y>=RH||gr[y*RW+x]===1;
 for(let ty=0;ty<RH;ty++)for(let tx=0;tx<RW;tx++){
  const v=gr[ty*RW+tx],x=tx*T,y=ty*T,h=hs(tx,ty);
  if(v===1){
   const s=(sol(tx,ty+1)?tl.top:tl.front)[h%7===0?1:0];
   g.drawImage(s,x,y,T+0.3,T+0.3);
  }else{
   const vr=h%41===0?2:h%23===0?3:(h>>>3)%9===0?1:0;
   g.drawImage(tl.f[(tx+ty)&1][vr],x,y,T+0.3,T+0.3);
   if(v===2){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x,y,T,T)}
   else if(h%29===0){g.globalAlpha=0.6;g.drawImage(SP.dec[(h>>>5)%SP.dec.length],x+2,y+2,12,12);g.globalAlpha=1}
  }
 }
 for(let ty=0;ty<RH;ty++)for(let tx=0;tx<RW;tx++){
  if(gr[ty*RW+tx]===1)continue;
  const x=tx*T,y=ty*T;
  if(sol(tx,ty-1)){const lg=g.createLinearGradient(0,y,0,y+9);lg.addColorStop(0,'rgba(0,0,0,.5)');lg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=lg;g.fillRect(x,y,T,9)}
  if(sol(tx-1,ty)){const lg=g.createLinearGradient(x,0,x+6,0);lg.addColorStop(0,'rgba(0,0,0,.35)');lg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=lg;g.fillRect(x,y,6,T)}
  if(sol(tx+1,ty)){const lg=g.createLinearGradient(x+T,0,x+T-6,0);lg.addColorStop(0,'rgba(0,0,0,.35)');lg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=lg;g.fillRect(x+T-6,y,6,T)}
  if(sol(tx,ty+1)){const lg=g.createLinearGradient(0,y+T,0,y+T-5);lg.addColorStop(0,'rgba(0,0,0,.28)');lg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=lg;g.fillRect(x,y+T-5,T,5)}
 }
 return c;
}
function promptText(o){
 if(o.ty==='o')return '탁자 뒤집기';
 switch(o.k){
  case 'weapon':return WD[o.id].n+' 획득';
  case 'item':return ITM[o.id].n+' 획득';
  case 'chest':return o.locked?'잠긴 상자 · 열쇠 '+P.keys:'상자 열기';
  case 'active':return ACTS[o.id].n+' (액티브) 획득';
  case 'portal':return floorN>=2?'탈출하기':'다음 층으로';
  case 'shop':{
   const nm=o.sub==='heart'?'하트':o.sub==='blank'?'깃털 폭풍':o.sub==='ammo'?'탄약 보급':o.sub==='key'?'열쇠':o.sub==='active'?ACTS[o.id].n+' (액티브)':o.sub==='weapon'?WD[o.id].n:ITM[o.id].n;
   return nm+' · '+o.price+'G';
  }
  default:return '';
 }
}
function pauseText(){
 const c=(cl,i,v)=>'<span class="chip '+cl+'">'+ic(i)+v+'</span>';
 let h='<div class="chips">'+c('g','trophy',stats.score)+c('r','skull',stats.kills)+c('k','key',P.keys)+c('r','heart',P.hp+'/'+P.maxhp)+c('k','coin',P.coins)+'</div>';
 if(P.items.length){h+='<div class="chips" style="margin-top:6px">';for(let i=0;i<P.items.length;i++)h+='<span class="chip">'+ic('star')+P.items[i]+'</span>';h+='</div>'}
 return h;
}
function refillAll(f){
 for(let i=0;i<P.ws.length;i++){
  const w=P.ws[i];
  if(w.inf)continue;
  const mx=Math.round(WD[w.id].res*P.st.res);
  w.res=Math.min(mx,w.res+Math.ceil(mx*f));
 }
}
function chainLightning(src,dmg,n){
 let cx0=src.x,cy0=src.y;
 const stamp=++chainId;
 src.cm=stamp;
 for(let k=0;k<n;k++){
  let best=null,bd=3600;
  for(let i=0;i<enemies.length;i++){
   const e=enemies[i];
   if(e.dead||e.sp>0||e.gh||e.cm===stamp)continue;
   const dx=e.x-cx0,dy=e.y-cy0,d2=dx*dx+dy*dy;
   if(d2<bd){bd=d2;best=e}
  }
  if(!best)break;
  best.cm=stamp;
  spawnBolt(cx0,cy0-1,best.x,best.y-1);
  damageEnemy(best,dmg,Math.atan2(best.y-cy0,best.x-cx0),false);
  sfx('zap');
  cx0=best.x;cy0=best.y;
 }
}
function fireLightning(d,ox,oy,a){
 const cs=Math.cos(a),sn=Math.sin(a);
 let hx=ox,hy=oy,tgt=null;
 for(let s=1;s<=34&&!tgt;s++){
  hx=ox+cs*s*4;hy=oy+sn*s*4;
  if(wallAt(hx,hy))break;
  for(let i=0;i<enemies.length;i++){
   const e=enemies[i];
   if(e.dead||e.sp>0||e.gh)continue;
   if(Math.abs(hx-e.x)<e.hw+3&&Math.abs(hy-(e.y-1))<e.hw+3){tgt=e;break}
  }
  if(!tgt&&boss&&!boss.dead&&boss.sp<=0&&Math.hypot(hx-boss.x,hy-boss.y)<boss.r+2)tgt=boss;
  if(!tgt){
   const ob=room.objs;
   for(let j=0;j<ob.length;j++){
    const o=ob[j];
    if(o.dead||o.k===0)continue;
    if(Math.abs(hx-o.x)<o.w/2+1&&Math.abs(hy-o.y)<o.h/2+1){hurtObj(o,d.d*P.st.dmg);s=99;break}
   }
  }
 }
 spawnBolt(ox,oy,hx,hy);
 burst(hx,hy,4,'#bfe8ff',60,0.2,1);
 if(tgt){
  const crit=rnd()<P.st.crit,dmg=d.d*P.st.dmg*(crit?2:1)*comboMul();
  if(tgt.ty==='b')damageBoss(tgt,dmg,a,crit);else damageEnemy(tgt,dmg,a,crit);
  applyEl(tgt,dmg);
  if(tgt.ty==='e')chainLightning(tgt,dmg*0.6,2);
 }
}
function drawFly(){
 for(let i=0;i<FLY.length;i++){
  const f=FLY[i];
  if(!f.a)continue;
  const k=f.t/0.8,sz=1-k*0.55;
  bx.save();bx.globalAlpha=Math.min(1,(1-k)*2.2);
  bx.translate(rp(f.x),rp(f.y));bx.rotate(f.r);bx.scale(sz,sz);
  dimg(f.img,-f.img.lw/2,-f.img.lh/2);
  bx.restore();
 }
}
function drawHazards(){
 const hz=room.hz;
 for(let i=0;i<hz.length;i++){
  const h=hz[i],x=rp(h.x),y=rp(h.y);
  dsp(SP.spk[h.t>=2.0?2:(h.t>=1.6&&((time*16)|0)%2===0)?1:0],x,y-1,false);
 }
}
function drawDrones(){
 for(let i=0;i<P.drones;i++){
  dronePos(i);
  const x=rp(dpos.x),y=rp(dpos.y);
  shadow(x,y+8,6);
  dsp(SP.drone,x,y+Math.sin(time*8+i)*0.6,false);
 }
}
function drawBolts(){
 for(let i=0;i<bolts.length;i++){
  const b=bolts[i];
  if(!b.a)continue;
  bx.globalAlpha=Math.min(1,b.life*10);
  for(let j=0;j<6;j++)pline(b.px[j],b.py[j],b.px[j+1],b.py[j+1],'#7ac8ff',2);
  for(let j=0;j<6;j++)pline(b.px[j],b.py[j],b.px[j+1],b.py[j+1],'#ffffff',1);
  bx.globalAlpha=1;
 }
}
function drawAuras(){
 if(P.dead)return;
 const x=rp(P.x),y=rp(P.y-4);
 if(P.sh){
  bx.globalAlpha=0.5+Math.sin(time*6)*0.15;bx.strokeStyle='#9ad8ff';bx.lineWidth=1;
  bx.beginPath();bx.arc(x,y,9,0,PI2);bx.stroke();
  bx.globalAlpha=1;
 }
 if(P.zone>0){
  bx.globalAlpha=Math.min(0.8,P.zone)*0.7;bx.strokeStyle='#9ab8ff';bx.lineWidth=2;
  bx.beginPath();bx.arc(x,y,44,0,PI2);bx.stroke();
  bx.globalAlpha=0.12;bx.fillStyle='#9ab8ff';bx.fill();
  bx.globalAlpha=1;
 }
}
function drawSpecialPB(b){
 if(b.bh){
  spin(SP.bhole,rp(b.x),rp(b.y),time*5,0.85+(((time*10)|0)%2)*0.08);
  return true;
 }
 if(b.boom){
  spin(SP.pan,rp(b.x),rp(b.y),time*28,0.9);
  return true;
 }
 return false;
}
function drawGun(id,x,y,a,kick){
 const c=SP.gun[id];
 bx.save();bx.translate(x,y);bx.rotate(a);
 if(Math.cos(a)<0)bx.scale(1,-1);
 bx.drawImage(c,-3.5-kick,-c.lh/2,c.lw,c.lh);
 bx.restore();
}
function drawPlayer(){
 const p=P;
 if(p.ivt>0&&p.roll<=0&&((time*18)|0)%2===0&&!p.dead)return;
 const fr=p.moving?((time*10)|0)&3:0;
 const up=Math.sin(p.aim)<-0.35;
 const set=up?(p.fl>0?SP.plbw:SP.plb)[p.ci]:(p.fl>0?SP.plw:SP.pl)[p.ci],img=set[fr];
 const x=rp(p.x),y=rp(p.y);
 shadow(x,y+3,11);
 if(p.dead){
  spin(img,x,y-2,1.57,1);
  return;
 }
 if(p.roll>0){
  const pr=1-p.roll/p.rmax;
  spin(img,x,y-4,pr*PI2*(p.rdx>=0?1:-1),0.92);
  return;
 }
 const gx=x+(p.face>0?4:-4),gy=y-3;
 if(up)drawGun(p.ws[p.wi].id,gx,gy,p.aim,p.gk*0.4);
 dsp(img,x,y-6.4,p.face<0);
 if(!up)drawGun(p.ws[p.wi].id,gx,gy,p.aim,p.gk*0.4);
 if(p.muz>0){
  const d=WD[p.ws[p.wi].id],mx=gx+Math.cos(p.aim)*(d.ln+3),my=gy+Math.sin(p.aim)*(d.ln+3);
  spin(SP.muzzle,rp(mx),rp(my),p.aim+time*40,0.75);
 }
}
function drawEnemy(e){
 const x=rp(e.x),y=rp(e.y);
 if(e.sp>0){
  const k=1-e.sp/0.7,s=SP.en[e.k];
  bx.globalAlpha=0.55;bx.strokeStyle=EC[e.k];bx.lineWidth=1.5;
  bx.beginPath();bx.ellipse(x,y+4,3+(1-k)*9,(3+(1-k)*9)*0.5,0,0,PI2);bx.stroke();
  bx.globalAlpha=k;
  bx.drawImage(s,x-s.lw*k/2,y+5-s.lh*0.84*k,s.lw*k,s.lh*k);
  bx.globalAlpha=1;
  return;
 }
 const fr=((time*(e.k==='grunt'||e.k==='charger'?8:4)+e.rot)|0)&1;
 const img=e.fl>0?SP.enw[e.k][fr]:e.frz>0?SP.enf[e.k][fr]:SP.ena[e.k][fr];
 shadow(x,y+5,e.hw*2+2);
 if(e.el)disc(bx,x,y-2,e.hw+4+(((time*6)|0)%2),'rgba(255,50,50,0.28)');
 let ox=0,oy=Math.sin(time*5+e.rot)*(e.k==='ringer'||e.k==='blinker'?2:0);
 if(e.k==='grunt'||e.k==='charger'||e.k==='splitter'||e.k==='bomber')oy-=Math.abs(Math.sin(time*9+e.rot))*1.6;
 if(e.k==='charger'&&e.st===1)ox=Math.sin(time*70)*1;
 if(e.k==='blinker')bx.globalAlpha=e.gh?0.28:1;
 const flip=P.x<e.x&&e.k!=='spinner';
 const sq=e.fl>0;
 if(sq){bx.save();bx.translate(x,y+4);bx.scale(1+e.fl*2.2,1-e.fl*1.8);bx.translate(-x,-(y+4))}
 dsp(img,x+ox,y-3+oy,flip);
 if(e.hat>=0&&e.k!=='spinner'){
  const h=SP.hat[e.hat];
  dsp(h.i,x+ox,y-3+oy+hatY(h,SP.en[e.k]),false);
 }
 if(sq)bx.restore();
 bx.globalAlpha=1;
 if(e.k==='spinner'){
  for(let i=0;i<4;i++){const a=e.rot+i*Math.PI/2;spin(SP.shard,x+Math.cos(a)*9,y-2+Math.sin(a)*9,a+Math.PI/2,0.55)}
 }
 if(e.k==='shielder'&&e.ty2<=0){
  bx.strokeStyle=e.br>0?'#ffffff':'#9ad8ff';bx.lineWidth=2.5;
  bx.beginPath();bx.arc(x,y-2,e.hw+5,e.aa-0.85,e.aa+0.85);bx.stroke();
 }
 const tell=(e.k==='grunt'||e.k==='shotty'||e.k==='ringer'||e.k==='splitter'||e.k==='shielder'||e.k==='bomber')&&e.at<0.3&&e.at>0;
 if(tell||(e.k==='charger'&&e.st===1)||(e.k==='sniper'&&e.st===1)||(e.k==='blinker'&&e.st===2&&e.tt<0.2)){
  if(((time*16)|0)%2===0){bx.fillStyle='#ffe060';bx.fillRect(x-1,y-22,2,5);bx.fillRect(x-1,y-16,2,2)}
 }
 if(e.burn>0){bx.fillStyle='#ff8a2a';bx.fillRect(x-4,y-e.hw-11,2,2)}
 if(e.psn>0){bx.fillStyle='#7aff5a';bx.fillRect(x-1,y-e.hw-11,2,2)}
 if(e.frz>0){bx.fillStyle='#7ad8ff';bx.fillRect(x+2,y-e.hw-11,2,2)}
 if(e.el){
  bx.fillStyle='#000000';bx.fillRect(x-8,y-e.hw-15,16,3);
  bx.fillStyle='#ff4a4a';bx.fillRect(x-7,y-e.hw-14,rp(14*Math.max(0,e.hp/e.mhp)),1);
 }
 if(e.k==='sniper'&&e.st===1){
  const cs=Math.cos(e.aa),sn=Math.sin(e.aa);
  bx.fillStyle=e.tt>0.3?'rgba(255,60,60,.55)':'rgba(255,255,255,.9)';
  for(let d=8;d<260;d+=4){
   const px=e.x+cs*d,py=e.y+sn*d;
   if(wallAt(px,py))break;
   bx.fillRect(rp(px),rp(py),1,1);
  }
 }
}
function drawBoss(b){
 const x=rp(b.x),y0=rp(b.y),bob=rp(Math.sin(time*3)*2),flash=b.fl>0,set=(flash?SP.bossw:SP.boss)[b.id];
 bx.globalAlpha=b.al;
 if(b.id===0){
  const y=y0+bob,img=set[((time*8)|0)&3];
  shadow(x,y0+20,34);
  dsp(img,x,y+2,false);
  if(!flash){
   const pt=SP.boss[0][0].pt,ex=clamp((P.x-b.x)/40,-1.2,1.2),ey=clamp((P.y-b.y)/40,-1,1.2);
   for(let i=0;i<2;i++){
    const q=i?pt.er:pt.el;
    disc(bx,x+q[0]+ex,y+2+q[1]+ey,1.6,'#1a0806');
    bx.fillStyle='#ffffff';bx.fillRect(x+q[0]+ex-1,y+2+q[1]+ey-1,0.8,0.8);
   }
  }
  if(b.pat===4&&b.pt<0.65&&((time*20)|0)%2===0){bx.fillStyle='#ff4040';bx.fillRect(x-14,y-26,28,2)}
 }else if(b.id===1){
  const dash=b.pat===0&&b.pt>0.7,y=y0+(dash?0:bob);
  shadow(x,y0+16,42);
  dsp(set[((time*(dash?18:7))|0)&3],x,y,false);
 }else{
  const y=y0+bob*2,s=1+Math.sin(time*4)*0.025;
  shadow(x,y0+30,34);
  spin(set[0],x,y,0,s);
  if(!flash){
   const dx=P.x-b.x,dy=P.y-b.y,dd=Math.hypot(dx,dy)||1,ix=dx/dd*Math.min(8,dd/6),iy=dy/dd*Math.min(8,dd/6);
   dsp(SP.iris,x+ix,y+iy,false);
  }
  for(let i=0;i<4;i++){
   const a=time*1.4+i*PI2/4;
   dsp(SP.shard,x+Math.cos(a)*32,y+Math.sin(a)*24,false);
  }
 }
 bx.globalAlpha=1;
 if(b.id===1&&b.pat===0&&b.pt<0.7&&b.al>0.5){
  bx.strokeStyle='rgba(255,60,60,.65)';bx.lineWidth=1;bx.setLineDash([2,3]);
  bx.beginPath();bx.moveTo(b.x+b.dx*10,b.y+b.dy*10);bx.lineTo(b.x+b.dx*200,b.y+b.dy*200);bx.stroke();
  bx.setLineDash([]);
 }
}
function drawObj(o){
 const x=rp(o.x),y=rp(o.y);
 if(o.k===0){
  if(o.fd){
   shadow(x,y+5,30);
   dsp(o.fl>0?SP.tuw:SP.tu,x,y-2,false);
   const hp=o.hp/o.mhp;
   if(hp<0.66){bx.fillStyle='#2a1608';bx.fillRect(x-8,y-7,1,5);bx.fillRect(x-7,y-4,2,1)}
   if(hp<0.33){bx.fillStyle='#2a1608';bx.fillRect(x+6,y-8,1,6);bx.fillRect(x+4,y-5,2,1);bx.fillRect(x+9,y-6,1,5)}
  }else{shadow(x,y+5,28);dsp(o.fl>0?SP.tfw:SP.tf,x,y,false)}
 }else if(o.k===1){
  shadow(x,y+6,15);dsp(o.fl>0?SP.crw:SP.cr,x,y-2,false);
 }else{
  shadow(x,y+6,13);dsp(o.fl>0?SP.baw:SP.ba,x,y-2,false);
 }
}
function drawGoods(kind,id,x,y){
 if(kind==='heart')dsp(SP.heart,x,y,false);
 else if(kind==='blank')dsp(SP.blank,x,y,false);
 else if(kind==='ammo')dsp(SP.ammo,x,y,false);
 else if(kind==='key')dsp(SP.key,x,y,false);
 else if(kind==='weapon'){const c=SP.gun[id];bx.drawImage(c,x-WD[id].ln/2-4,y-c.lh/2,c.lw,c.lh)}
 else if(kind==='active')dsp(SP.act[id],x,y-1,false);
 else dsp(SP.itm[id],x,y-1,false);
}
function drawPK(){
 const pk=room.pk;
 for(let i=0;i<pk.length;i++){
  const o=pk[i],x=rp(o.x),b=rp(Math.sin(o.t*4)*1.5);
  switch(o.k){
   case 'coin':dsp(SP.coin[((o.t*10)|0)%6],x,rp(o.y)-1,false);break;
   case 'heart':case 'blank':case 'ammo':case 'key':shadow(o.x,o.y+4,8);drawGoods(o.k,o.id,x,rp(o.y)-2+b);break;
   case 'weapon':{
    shadow(o.x,o.y+5,14);
    drawGoods('weapon',o.id,x,rp(o.y)-3+b);
    if(((time*3+i)|0)%2===0){bx.fillStyle='#ffffff';bx.fillRect(x+WD[o.id].ln/2+2,rp(o.y)-8+b,1,3);bx.fillRect(x+WD[o.id].ln/2+1,rp(o.y)-7+b,3,1)}
    break;
   }
   case 'item':case 'active':shadow(o.x,o.y+5,12);drawGoods(o.k,o.id,x,rp(o.y)-3+b);break;
   case 'chest':
    shadow(o.x,o.y+6,18);dsp(SP.chest,x,rp(o.y)-1,false);
    if(o.locked){dsp(SP.key,x,rp(o.y)-15+b,false)}
    break;
   case 'portal':{
    const y=rp(o.y);
    spin(SP.portal,x,y-2,-time*3,1+Math.sin(time*5)*0.05);
    if(rnd()<0.3)part(o.x+rr(-9,9),o.y+rr(-8,8),0,-24,0.6,'#f7b8c0',1,0,0);
    break;
   }
   case 'shop':{
    if(o.sold)break;
    const y=rp(o.y);
    dsp(SP.stall,x,y+5,false);
    drawGoods(o.sub,o.id,x,y-5+b);
    break;
   }
   default:break;
  }
 }
}
function drawDoors(){
 const r=room,d=r.doors;
 if(!r.locked)return;
 if(d.n)dsp(SP.doorH,12*T,6,false);
 if(d.s)dsp(SP.doorH,12*T,(RH-1)*T+6,false);
 if(d.w)dsp(SP.doorV,8,8*T,false);
 if(d.e)dsp(SP.doorV,(RW-1)*T+8,8*T,false);
}
function drawTorches(){
 const xs=[4,9,14,19];
 for(let i=0;i<xs.length;i++){
  const x=xs[i]*T+8,f=Math.sin(time*9+i*2.3)*0.5+0.5;
  dsp(SP.torch[((time*10+i)|0)&3],x,T-7,false);
  bx.globalCompositeOperation='lighter';bx.globalAlpha=0.3+f*0.18;
  bx.drawImage(GLOW,x-32,T-10-32,64,64);
  bx.globalAlpha=1;bx.globalCompositeOperation='source-over';
 }
}
function render(){
 bx.setTransform(1,0,0,1,0,0);
 bx.globalAlpha=1;bx.globalCompositeOperation='source-over';
 if(!voidPat)mkVoid();
 bx.setTransform(RB,0,0,RB,-((cam.x*0.5)%32)*RB,-((cam.y*0.5)%32)*RB);
 bx.fillStyle=voidPat;bx.fillRect(0,0,VW+34,VH+34);
 if(state!=='title'&&room&&P){
  const ox=rp(-cam.x+shx),oy=rp(-cam.y+shy);
  bx.setTransform(RB,0,0,RB,ox*RB,oy*RB);
  bx.drawImage(room.bg,0,0,W,H);
  drawDoors();
  drawTorches();
  if(room.type==='shop')drawShopkeeper();
  drawHazards();
  drawPK();
  dl.length=0;
  dl.push(P);
  for(let i=0;i<enemies.length;i++)dl.push(enemies[i]);
  if(boss)dl.push(boss);
  for(let i=0;i<room.objs.length;i++)if(!room.objs[i].dead)dl.push(room.objs[i]);
  dl.sort(cmpY);
  for(let i=0;i<dl.length;i++){
   const e=dl[i];
   if(e.ty==='p')drawPlayer();else if(e.ty==='e')drawEnemy(e);else if(e.ty==='b')drawBoss(e);else drawObj(e);
  }
  drawDrones();
  drawFly();
  for(let i=0;i<PBN;i++){
   const b=pbs[i];
   if(!b.a)continue;
   if(drawSpecialPB(b)){}
   else if(b.flame){
    const k=b.life/0.32,r=Math.max(1,rp(b.r));
    bx.globalAlpha=Math.min(1,k+0.2);
    disc(bx,rp(b.x),rp(b.y),r,k>0.6?'#ffe070':k>0.3?'#ff8a2a':'#c03a1a');
    bx.globalAlpha=1;
   }else{
    const s=PBS[b.id];
    bx.drawImage(s,rp(b.x-s.lw/2),rp(b.y-s.lh/2),s.lw,s.lh);
   }
  }
  for(let i=0;i<EBN;i++){
   const b=ebs[i];
   if(!b.a)continue;
   const s=EBS[b.ci][b.sz];
   bx.drawImage(s,rp(b.x-s.lw/2),rp(b.y-s.lh/2),s.lw,s.lh);
   if(b.k===3&&((time*(8+b.t*6))|0)%2===0)disc(bx,rp(b.x),rp(b.y),2,'#ffffff');
  }
  drawBolts();
  drawAuras();
  for(let i=0;i<PTN;i++){
   const p=parts[i];
   if(!p.a)continue;
   const k=p.life/p.max;
   if(p.k===2){bx.globalAlpha=k;bx.fillStyle=p.col;const s=rp(2+(1-k)*3);bx.fillRect(rp(p.x-s/2),rp(p.y-s/2),s,s);bx.globalAlpha=1}
   else if(p.k===1){bx.fillStyle='rgba(0,0,0,.3)';bx.fillRect(rp(p.x),rp(p.y),2,1);bx.fillStyle=p.col;bx.fillRect(rp(p.x),rp(p.y-p.z),rp(p.s),rp(p.s))}
   else{bx.globalAlpha=Math.min(1,k*1.6);bx.fillStyle=p.col;const s=Math.max(1,rp(p.s*(k>0.5?1:0.6)));bx.fillRect(rp(p.x),rp(p.y),s,s);bx.globalAlpha=1}
  }
  for(let i=0;i<rings.length;i++){
   const r=rings[i];
   if(!r.a)continue;
   bx.globalAlpha=Math.max(0,1-r.r/r.max)*0.9;bx.strokeStyle=r.col;bx.lineWidth=2;
   bx.beginPath();bx.arc(r.x,r.y,r.r,0,PI2);bx.stroke();
   bx.globalAlpha=1;
  }
  if(tc.on&&!P.dead){
   const a=P.aim,rx=P.x+Math.cos(a)*34,ry=P.y-4+Math.sin(a)*34;
   bx.fillStyle='rgba(255,255,255,.55)';bx.fillRect(rp(rx)-1,rp(ry)-1,3,3);bx.fillRect(rp(rx)-4,rp(ry),2,1);bx.fillRect(rp(rx)+3,rp(ry),2,1);
  }
  bx.setTransform(1,0,0,1,0,0);
 }
 cx.setTransform(1,0,0,1,0,0);
 cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';
 cx.fillStyle='#0c0808';cx.fillRect(0,0,cw,ch);
 cx.drawImage(buf,0,0,VW*sc,VH*sc);
}
function txt(s,x,y,sz,col,al,bold){
 cx.font=(bold===false?'':'bold ')+Math.round(sz)+'px '+FONT;
 cx.textAlign=al||'left';cx.textBaseline='middle';
 cx.lineWidth=Math.max(2,sz/5);cx.strokeStyle='#000';cx.lineJoin='round';
 cx.strokeText(s,x,y);cx.fillStyle=col||'#fff';cx.fillText(s,x,y);
}
function rrect(g,x,y,w,h,r){
 g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();
}
function updateCam(rdt){
 let tx,ty;
 const lx=Math.cos(P.aim)*14,ly=Math.sin(P.aim)*14;
 if(VW>=W)tx=(W-VW)/2;else tx=clamp(P.x+lx*0.6-VW/2,-6,W-VW+6);
 if(VH>=H)ty=(H-VH)/2;else ty=clamp(P.y+ly*0.6-VH/2,-6,H-VH+6);
 const k=Math.min(1,rdt*9);
 cam.x+=(tx-cam.x)*k;cam.y+=(ty-cam.y)*k;
 kickx*=Math.pow(0.0005,rdt);kicky*=Math.pow(0.0005,rdt);
 shx=(rnd()*2-1)*shk*0.5*cfg.shk+kickx*cfg.shk;shy=(rnd()*2-1)*shk*0.5*cfg.shk+kicky*cfg.shk;
}
