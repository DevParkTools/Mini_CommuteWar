'use strict';
function roomLogic(dt){
 if(!room.locked)return;
 if(room.type==='boss'){
  if(boss&&boss.dead===2){boss=null;clearEB(0,0,9999);clearRoom()}
  return;
 }
 if(room.spT>0){
  room.spT-=dt;
  if(room.spT<=0&&room.wv.length>0)spawnWave(room.wv.shift());
 }else if(enemies.length===0){
  if(room.wv.length>0)room.spT=0.9;else clearRoom();
 }
}
function msg(t,s){msgTxt=t;msgT=s||2}
function flipTable(o){
 if(o.fd)return;
 o.fd=1;o.hp=o.mhp;
 sfx('flip');shk=Math.max(shk,3);
 burst(o.x,o.y,10,'#c08850',70,0.35,1);
 msg('책상을 세웠다. 뒤에 숨으세요',1.6);
}
function hudExtra(pad,y3,y4){
 const g=cx;
 const kx=pad+34*U,ky=y3+1.5*U;
 g.fillStyle='#8a5a10';g.beginPath();g.arc(kx,ky,2.6*U,0,PI2);g.fill();
 g.fillStyle='#ffd24a';g.beginPath();g.arc(kx,ky,1.9*U,0,PI2);g.fill();
 g.fillRect(kx+1.5*U,ky-0.7*U,5*U,1.4*U);g.fillRect(kx+5*U,ky,1.2*U,2.4*U);
 txt(''+P.keys,kx+9*U,ky,9*U,'#ffe27a','left');
 const ya=y4+40*U;
 if(P.act>=0){
  const a=ACTS[P.act],rdy=P.actC>=a.c;
  txt(a.n,pad,ya,9*U,rdy?a.col:'#a5898d','left');
  for(let i=0;i<a.c;i++){
   g.fillStyle=i<P.actC?a.col:'rgba(255,255,255,.18)';
   g.fillRect(pad+i*7*U,ya+8*U,6*U,3*U);
  }
  if(rdy)txt(tc.on?'[액티브]':'[V]',pad+(a.c*7+2)*U,ya+9.5*U,8*U,'#ffe27a','left');
 }
 if(P.combo>=2){
  const cy=40*dpr+31*U,k=Math.max(0,P.comboT/3.2);
  txt('COMBO x'+P.combo,cw/2,cy,(10+Math.min(7,P.combo*0.25))*U,P.combo>=10?'#ffd24a':'#ffffff','center');
  g.fillStyle='rgba(0,0,0,.5)';g.fillRect(cw/2-30*U,cy+9*U,60*U,3*U);
  g.fillStyle='#ffd24a';g.fillRect(cw/2-30*U,cy+9*U,60*U*k,3*U);
 }
 txt('SCORE '+stats.score,cw/2,40*dpr+17*U,8*U,'#fad5da','center');
 if(freeze>0){
  g.fillStyle='rgba(110,170,255,'+Math.min(0.16,freeze*0.2)+')';g.fillRect(0,0,cw,ch);
  txt('시간 정지 '+freeze.toFixed(1),cw/2,ch*0.3,10*U,'#bfe0ff','center');
 }
}
function drawShopkeeper(){
 const x=W/2,y=84;
 shadow(x,y+6,14);
 dsp(SP.ena.shop[((time*2)|0)&1],x,y-3,false);
 dsp(SP.counter,x,y+11,false);
}
function hud(){
 cx.setTransform(1,0,0,1,0,0);
 if(state==='title'){drawTitleBg();return}
 if(!P||!room)return;
 const ps=Math.max(2,Math.round(U*1.25)),pad=Math.round(10*U);
 const g=cx;
 g.globalAlpha=1;
 g.drawImage(VIG,0,0,cw,ch);
 if(cfg.fl&&flashR>0){g.fillStyle='rgba(255,30,60,'+Math.min(0.5,flashR)+')';g.fillRect(0,0,cw,ch)}
 if(cfg.fl&&flashW>0){g.fillStyle='rgba(255,255,255,'+Math.min(0.9,flashW*1.6)+')';g.fillRect(0,0,cw,ch)}
 for(let i=0;i<TXN;i++){
  const t=texts[i];
  if(!t.a)continue;
  const s=w2s(t.x,t.y);
  g.globalAlpha=Math.min(1,t.life*2);
  txt(t.txt,s[0],s[1],t.sz*sc*0.6,t.col,'center');
  g.globalAlpha=1;
 }
 {
  const pw=Math.max(P.maxhp*(9*ps+ps*1.2),78*U)+10*U,ph=18*ps+16*U+40*U;
  g.fillStyle='rgba(19,7,9,.5)';rrect(g,pad-6*U,pad-6*U,pw,ph,6*U);g.fill();
  g.strokeStyle='rgba(228,132,145,.55)';g.lineWidth=Math.max(1,U*0.8);g.stroke();
 }
 for(let i=0;i<P.maxhp;i++)px(i<P.hp?SP.heart:SP.heartE,pad+i*(9*ps+ps*1.2),pad,ps);
 const y2=pad+8*ps+ps*2;
 for(let i=0;i<P.blanks&&i<9;i++){
  const bxp=pad+i*(7*ps)+3*ps;
  g.fillStyle='#62222b';g.beginPath();g.arc(bxp,y2+3*ps,3*ps,0,PI2);g.fill();
  g.fillStyle='#f07989';g.beginPath();g.arc(bxp,y2+3*ps,2.2*ps,0,PI2);g.fill();
  g.fillStyle='#e0e8ff';g.beginPath();g.arc(bxp-ps*0.6,y2+3*ps-ps*0.6,0.8*ps,0,PI2);g.fill();
 }
 const y3=y2+8*ps;
 g.fillStyle='#8a5a10';g.beginPath();g.arc(pad+2.5*ps,y3+ps*1.5,2.5*ps,0,PI2);g.fill();
 g.fillStyle='#ffd24a';g.beginPath();g.arc(pad+2.5*ps,y3+ps*1.5,1.8*ps,0,PI2);g.fill();
 txt(''+P.coins,pad+6*ps,y3+ps*1.5,9*U,'#ffe27a','left');
 const w=P.ws[P.wi],d=WD[w.id],cap=capOf(w);
 const y4=y3+16*U;
 txt(d.n,pad,y4,9.5*U,d.col,'left');
 txt(w.rt>0?'장전 중':(w.ammo+' / '+cap+(w.inf?'  ∞':'  · '+w.res)),pad,y4+13*U,9*U,w.ammo<=cap*0.25?'#ff7a6a':'#f6eaeb','left');
 for(let i=0;i<P.ws.length;i++){
  const wd=WD[P.ws[i].id],sx=pad+i*(18*U),sy=y4+25*U;
  g.fillStyle=i===P.wi?'rgba(255,210,74,.35)':'rgba(255,255,255,.1)';g.fillRect(sx,sy,16*U,9*U);
  g.fillStyle=wd.col;g.fillRect(sx+2*U,sy+3*U,Math.min(12*U,wd.ln*U*0.8),2*U);
 }
 hudExtra(pad,y3,y4);
 const sp=w2s(P.x,P.y);
 if(w.rt>0){
  const k=1-w.rt/w.rmax,bw=22*sc*0.5;
  g.fillStyle='rgba(0,0,0,.6)';g.fillRect(sp[0]-bw/2,sp[1]-24*sc*0.5,bw,3*sc*0.5+1);
  g.fillStyle='#ffd24a';g.fillRect(sp[0]-bw/2,sp[1]-24*sc*0.5,bw*k,3*sc*0.5+1);
 }
 const th=THEMES[floorN];
 plateTxt((floorN+1)+'F · '+th.n,cw/2,40*dpr+6*U,8.5*U,'#fad5da');
 const cs=7*U,mxp=cw-pad-5*cs;
 g.fillStyle='rgba(19,7,9,.5)';rrect(g,mxp-5*U,pad-5*U,5*cs+7*U,5*cs+7*U,5*U);g.fill();
 for(let i=0;i<FL.rooms.length;i++){
  const r=FL.rooms[i];
  if(!r.seen&&!r.visited)continue;
  const x=cw-pad-5*cs+r.gx*cs,y=pad+r.gy*cs,cur=r===room;
  let col=r.visited?'#7c5e62':'#412d2f';
  if(r.type==='boss')col=r.visited?'#c04a4a':'#6a2a2a';
  else if(r.type==='shop')col=r.visited?'#d8b040':'#6a5820';
  else if(r.type==='treasure')col=r.visited?'#40c0d8':'#206070';
  else if(r.type==='challenge')col=r.visited?'#e08a30':'#7a4a1a';
  if(!r.visited&&r.type==='combat')col='#412d2f';
  g.fillStyle='rgba(0,0,0,.5)';g.fillRect(x-1,y-1,cs,cs);
  g.fillStyle=col;g.fillRect(x,y,cs-2,cs-2);
  if(cur){g.fillStyle='#ffffff';g.fillRect(x+cs*0.2,y+cs*0.2,cs*0.4,cs*0.4)}
 }
 if(boss&&!boss.dead&&boss.sp<=0){
  const bw=Math.min(cw*0.62,320*U),bxx=cw/2-bw/2,byy=40*dpr+22*U,bh=9*U;
  g.fillStyle='rgba(0,0,0,.75)';rrect(g,bxx-4*U,byy-4*U,bw+8*U,bh+8*U,4*U);g.fill();
  g.fillStyle='#3a1418';g.fillRect(bxx,byy,bw,bh);
  const k=Math.max(0,boss.hp/boss.mhp),gr=g.createLinearGradient(0,byy,0,byy+bh);
  gr.addColorStop(0,boss.fl>0?'#ffffff':'#ff7a6a');gr.addColorStop(1,boss.fl>0?'#ffffff':'#c02a34');
  g.fillStyle=gr;g.fillRect(bxx,byy,bw*k,bh);
  g.fillStyle='rgba(255,255,255,.25)';g.fillRect(bxx,byy,bw*k,bh*0.3);
  g.fillStyle='rgba(0,0,0,.55)';for(let q=1;q<4;q++)g.fillRect(bxx+bw*q/4-U*0.4,byy,U*0.8,bh);
  g.strokeStyle='#ffd0d0';g.lineWidth=Math.max(1,U*0.9);g.strokeRect(bxx,byy,bw,bh);
  txt(boss.nm,cw/2,byy+bh+10*U,10*U,'#ffd0d0','center');
 }
 if(P.near&&!P.dead){
  const o=P.near,s=w2s(o.x,o.y-(o.ty==='o'?14:14));
  const t=promptText(o);
  txt((tc.on?'':'E · ')+t,s[0],s[1],9*U,'#ffe27a','center');
  if(o.k==='shop'&&o.sub==='weapon'){txt(WD[o.id].tier===2?'★★★':'★★',s[0],s[1]-11*U,8*U,'#ffd24a','center')}
 }
 if(room.type==='shop'){
  const s=w2s(W/2,64);
  if(!room.shopQ)room.shopQ=pickQ(Q.shop);
  txt(room.shopQ,s[0],s[1],8.5*U,'#ffe9a0','center');
 }
 if(msgT>0){g.globalAlpha=Math.min(1,msgT*2);plateTxt(msgTxt,cw/2,ch*0.2+(tc.on?10*U:0),10*U,'#ffffff');g.globalAlpha=1}
 if(banT>0){
  const a=Math.max(0,Math.min(1,banT*1.5,(2.6-banT)*3)),sl=Math.min(1,(2.6-banT)*5),by=ch*0.38,bh=46*U;
  const isB=boss&&banSub.charAt(0)==='“',off=(1-sl)*cw*0.5;
  g.globalAlpha=a*0.8;
  g.fillStyle=isB?'#2a0a10':'#1e0a0d';g.fillRect(-off,by-bh/2,cw,bh);
  g.fillStyle=isB?'#ff6a6a':'#ffd24a';g.fillRect(-off,by-bh/2,cw,2*U);g.fillRect(-off,by+bh/2-2*U,cw,2*U);
  g.globalAlpha=a;
  txt(banTxt,cw/2-off*0.6,by-5*U,24*U,isB?'#ff8a8a':'#ffd24a','center');
  txt(banSub,cw/2+off*0.6,by+15*U,10*U,'#fbdce0','center');
  g.globalAlpha=1;
 }
 if(tc.on){
  const R=Math.min(cw,ch)*0.12,por=ch>cw;
  for(let i=0;i<(state==='play'?2:0);i++){
   const s=i?tc.a:tc.m,act=s.id>=0;
   const ox=act?s.ox:cw*(i?(por?0.78:0.8):(por?0.22:0.15)),oy=act?s.oy:ch*(por?0.66:0.72);
   g.fillStyle='#fff';g.strokeStyle='#fff';g.lineWidth=Math.max(2,U*1.2);
   g.globalAlpha=act?0.28:0.12;g.beginPath();g.arc(ox,oy,R,0,PI2);g.fill();
   g.globalAlpha=act?0.5:0.4;g.beginPath();g.arc(ox,oy,R,0,PI2);g.stroke();
   g.globalAlpha=act?0.55:0.3;g.beginPath();g.arc(ox+(act?clamp(s.x*R,-R,R):0),oy+(act?clamp(s.y*R,-R,R):0),R*0.42,0,PI2);g.fill();
   g.globalAlpha=1;
   if(!act)txt(i?'조준·사격':'이동',ox,oy+R+10*U,7.5*U,'#fad5da','center');
  }
 }else if(!P.dead&&state==='play'){
  const mxp2=mouse.x,myp2=mouse.y,r=6*U;
  g.strokeStyle='#fff';g.lineWidth=Math.max(1.5,U*0.8);
  g.beginPath();g.arc(mxp2,myp2,r,0,PI2);g.stroke();
  g.beginPath();g.moveTo(mxp2-r*1.6,myp2);g.lineTo(mxp2-r*0.5,myp2);g.moveTo(mxp2+r*0.5,myp2);g.lineTo(mxp2+r*1.6,myp2);g.moveTo(mxp2,myp2-r*1.6);g.lineTo(mxp2,myp2-r*0.5);g.moveTo(mxp2,myp2+r*0.5);g.lineTo(mxp2,myp2+r*1.6);g.stroke();
 }
 if(P&&!P.dead&&P.hp<=1&&state==='play'){g.globalAlpha=0.35+0.3*Math.abs(Math.sin(time*5));g.drawImage(RVIG,0,0,cw,ch);g.globalAlpha=1}
 if(cfg.fps)txt(fpsV+' FPS',6*U,ch-8*U,7*U,'#9aff9a','left');
 if(fade>0){g.fillStyle='rgba(0,0,0,'+fade+')';g.fillRect(0,0,cw,ch)}
 const bu=$('bUse');
 if(bu){const on=!!P.near;if(bu.classList.contains('hl')!==on)bu.classList.toggle('hl',on)}
}
function drawTitleBg(){
 const g=cx,t=performance.now()/1000,gy=ch>cw*1.15?ch*0.64:ch*0.88,tt=SP.tt;
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 const gr=g.createLinearGradient(0,0,0,ch);gr.addColorStop(0,'#300e13');gr.addColorStop(0.6,'#542026');gr.addColorStop(1,'#270f12');
 g.fillStyle=gr;g.fillRect(0,0,cw,ch);
 g.fillStyle='#fff';
 for(let i=0;i<46;i++){
  g.globalAlpha=0.25+0.6*Math.abs(Math.sin(t*1.4+i*1.7));
  const sz=(1+(i%3))*U*0.8;
  g.fillRect(((i*97)%101)/101*cw,((i*53)%61)/100*ch,sz,sz);
 }
 g.globalAlpha=1;
 const mr=Math.min(cw,ch)*0.1,mx=cw*0.8,my=ch*0.22,mg=g.createRadialGradient(mx,my,mr*0.6,mx,my,mr*2.4);
 mg.addColorStop(0,'rgba(255,240,190,.45)');mg.addColorStop(1,'rgba(255,240,190,0)');
 g.fillStyle=mg;g.fillRect(mx-mr*2.5,my-mr*2.5,mr*5,mr*5);
 const ms=mr*2*96/92;g.drawImage(tt.moon,mx-ms/2,my-ms/2,ms,ms);
 const hk=U*Math.min(1.6,ch/380);
 const strip=(c,s,base,off,al)=>{
  const w=c.lw*s,h=c.lh*s;
  g.globalAlpha=al;
  for(let x=-off;x<cw;x+=w)g.drawImage(c,x,gy-base*s,w+1,h);
  g.globalAlpha=1;
 };
 strip(tt.far,hk*0.6,183,37*U,0.7);
 strip(tt.near,hk*0.46,192,0,1);
 const sw=Math.min(cw,ch)*0.34,sx=cw*0.2,sy=gy-sw,sh=sw*0.5,ss=sw/84,scx=sx+sw/2,scy=sy+sh/2;
 const fl=0.8+0.2*Math.sin(t*9)*(Math.sin(t*0.7)>0.6?1.6:0.3);
 g.drawImage(tt.sign,scx-50*ss,scy+6*ss-65*ss,100*ss,130*ss);
 g.shadowColor='#ff4aa0';g.shadowBlur=18*U*fl;
 txt('부화',scx,sy+sh*0.4,sh*0.42,'#ff9ad0','center');
 g.shadowBlur=0;txt('꼬꼬',scx,sy+sh*0.76,sh*0.19,'#ffe27a','center');
 g.fillStyle='#271315';g.fillRect(0,gy,cw,ch-gy);
 const rs=Math.max(U*1.2,Math.min(U*2.2,(ch-gy)/40));
 for(let x=0;x<cw;x+=400*rs)g.drawImage(tt.road,x,gy-8*rs,400*rs+1,50*rs);
 for(let k=0;k<26;k++){
  const ey=ch-((t*(18+(k%5)*7)*U+k*53)%(ch*0.55)),ex=((k*71)%103)/103*cw+Math.sin(t*2+k)*6*U;
  g.globalAlpha=Math.max(0,Math.min(0.8,(ey-ch*0.4)/ (ch*0.15)));g.fillStyle=k%2?'#ffb050':'#ff6a3a';g.fillRect(ex,ey,2*U,2*U);
 }
 g.globalAlpha=1;
 const ps=U*2.75,sp=75*U,L=cw+160*U,gyy=gy+10*U;
 const pim=SP.pl[selChar][((t*10)|0)&3],hop=Math.abs(Math.sin(t*10))*5*U,pxx=((t*sp)%L)-80*U;
 for(let i=5;i>=0;i--){
  const c=SP.ena.grunt[((t*8+i)|0)&1],cxx=((t*sp-(34+i*28)*U)%L+L)%L-80*U,hy=Math.abs(Math.sin(t*9+i*1.7))*5*U;
  const cy=gyy-c.lh*0.845*ps-hy;
  px(c,cxx-c.lw*ps/2,cy,ps);
  if(i%2===0){const h=SP.hat[i%SP.hat.length];px(h.i,cxx-h.i.lw*ps/2,cy+(c.lh/2+hatY(h,SP.en.grunt)-h.i.lh/2)*ps,ps)}
 }
 px(pim,pxx-pim.lw*ps/2,gyy-pim.lh*0.944*ps-hop,ps);
 if(((t*0.8)|0)%2===0)txt('살려줘!',pxx,gyy-pim.lh*0.944*ps-hop-6*U,9*U,'#ffffff','center');
 else txt('꼬꼬댁!',pxx-60*U,gyy-pim.lh*0.944*ps-6*U,9*U,'#ffd24a','center');
 g.drawImage(VIG,0,0,cw,ch);
}
function setPanel(id){
 const ids=['pTitle','pSlots','pSetup','pSet','pHelp','pPause','pOver','pWin','pMeta'];
 curPanel=id;
 for(let i=0;i<ids.length;i++)$(ids[i]).style.display=ids[i]===id?'flex':'none';
 $('top').style.display=(id===null&&(state==='play')||id==='pPause')?'flex':'none';
 $('tb').style.display=(tc.on&&id===null&&state==='play')?'flex':'none';
 const el=id?$(id):null;
 if(el)el.scrollTop=0;
 tutShow();
 $('ui').classList.toggle('dim',!!id&&id!=='pTitle');
 if(id==='pTitle')updateQuick();
}
function buildHelp(){
 const it=[['move','이동','WASD · 왼쪽 스틱'],['aim','조준·사격','마우스 · 오른쪽 스틱'],['bolt','구르기','Space·우클릭 · 버튼 (무적)'],['reload','장전','R'],['swap','무기 교체','Q · 휠 · 1-3'],['blank','깃털 폭풍','F · 주변 탄 소멸'],['star','액티브','V'],['use','조작','E · 탁자 뒤집기·상자'],['pause','일시정지','P · ESC'],['fs','전체화면','버튼'],['shield','저스트 회피','아슬하게 구르면 보너스'],['coin','상점·상자','코인·열쇠로 이용']];
 let h='';
 for(let i=0;i<it.length;i++)h+='<div>'+ic(it[i][0])+'<p style="margin:0"><b>'+it[i][1]+'</b><span>'+it[i][2]+'</span></p></div>';
 $('helpGrid').innerHTML=h;
}
function mkRotate(){
 const b=document.createElement('button');
 b.className='btn g';
 const show=()=>{b.textContent=DPRotate.on?'켜짐':'꺼짐'};
 b.addEventListener('click',()=>{DPRotate.toggle();show()});
 show();
 return b;
}
function buildSettings(){
 const box=$('setList');box.innerHTML='';
 const pc=v=>Math.round(v*100)+'%';
 box.append(
  mkRow('마스터',mkRange('mas',0,1,0.05,pc),'vol'),
  mkRow('배경음',mkRange('bgm',0,1,0.05,pc),'music'),
  mkRow('효과음',mkRange('sfx',0,1,0.05,pc),'bolt'),
  mkRow('해상도',mkSeg('q',[[0,'자동'],[2,'보통'],[3,'높음'],[4,'최고']]),'monitor'),
  mkRow('화면 흔들림',mkRange('shk',0,1.5,0.1,pc),'wave'),
  mkRow('번쩍임',mkSeg('fl',[[1,'ON'],[0,'OFF']]),'star'),
  mkRow('터치 UI',mkSeg('tch',[[0,'자동'],[1,'항상'],[2,'숨김']]),'aim'),
  mkRow('버튼 크기',mkRange('tsz',0.7,1.5,0.05,pc),'size'),
  mkRow('자동 사격 (터치)',mkSeg('af',[[1,'ON'],[0,'OFF']]),'aim'),
  mkRow('진동',mkSeg('vib',[[1,'ON'],[0,'OFF']]),'phone'),
  mkRow('자동 전체화면',mkSeg('fs',[[1,'ON'],[0,'OFF']]),'fs'),
  ...(DPRotate.can?[mkRow('화면 회전',mkRotate(),'reload')]:[]),
  mkRow('FPS',mkSeg('fps',[[1,'ON'],[0,'OFF']]),'gauge')
 );
}
function openSettings(back){
 setBack=back;
 $('qNote').style.display='none';
 $('bReload').style.display='none';
 setPanel('pSet');
}
function makeCard(){
 const r=lastRes;
 if(!r)return;
 const W2=1080,H2=1350,c=document.createElement('canvas');c.width=W2;c.height=H2;
 const g=c.getContext('2d'),F='"KR","Noto Sans KR","Malgun Gothic",sans-serif';
 const gr=g.createLinearGradient(0,0,0,H2);gr.addColorStop(0,'#4c1920');gr.addColorStop(1,'#0c0808');
 g.fillStyle=gr;g.fillRect(0,0,W2,H2);
 g.fillStyle='rgba(255,255,255,.035)';
 for(let y=0;y<H2;y+=60)for(let x=((y/60)%2)*60;x<W2;x+=120)g.fillRect(x,y,60,60);
 g.textAlign='center';g.textBaseline='middle';
 const tx=(s,x,y,sz,col,st)=>{g.font='900 '+sz+'px '+F;g.lineWidth=sz/7;g.strokeStyle=st||'#000';g.lineJoin='round';g.strokeText(s,x,y);g.fillStyle=col;g.fillText(s,x,y)};
 tx('새 대표님은 닭입니다',W2/2,130,128,'#ffd24a','#c0392b');
 tx(r.win?'퇴사 성공!':'사직서 반려',W2/2,250,56,r.win?'#7aff9a':'#ff7a8a');
 const rc={S:'#ffd24a',A:'#7aff9a',B:'#8ad0ff',C:'#ebc1c7'}[r.rk];
 tx(r.rk,W2/2,480,330,rc);
 tx(r.title,W2/2,690,84,'#ffffff');
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 const pim=SP.pl[selChar][0],ch0=SP.en.grunt,ps=10;
 g.drawImage(pim,110,940-pim.lh*0.944*ps,pim.lw*ps,pim.lh*ps);
 for(let i=0;i<3;i++){
  const x=360+i*200,y=945-ch0.lh*0.845*ps+(i%2)*14,h=SP.hat[(i*2+1)%SP.hat.length];
  g.drawImage(ch0,x,y,ch0.lw*ps,ch0.lh*ps);
  g.drawImage(h.i,x+(ch0.lw-h.i.lw)*ps/2,y+(ch0.lh/2+hatY(h,ch0)-h.i.lh/2)*ps,h.i.lw*ps,h.i.lh*ps);
 }
 tx('“'+r.quip+'”',W2/2,1030,50,'#ffe27a');
 tx('점수 '+r.sc+'  ·  처치 '+r.kills+'  ·  '+r.floor+'층',W2/2,1130,46,'#ffffff');
 tx('이 점수, 넘을 수 있나요?',W2/2,1250,64,'#ff7a8a');
 c.toBlob(bl=>{
  if(!bl)return;
  const f=new File([bl],'toegeun.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(()=>{});return}
  const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='toegeun.png';document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
 },'image/png');
}
function toTitle(){
 state='title';setTrack(0);setPanel('pTitle');tscale=1;
}
function buildCards(){
 const box=$('cards');
 box.innerHTML='';
 for(let i=0;i<CH.length;i++){
  const c=CH[i],div=document.createElement('div');
  div.className='card'+(i===selChar?' sel':'');
  const cvs=document.createElement('canvas');
  cvs.width=16*HS;cvs.height=18*HS;
  const cg=cvs.getContext('2d');cg.imageSmoothingQuality='high';cg.drawImage(SP.pl[i][0],0,0,cvs.width,cvs.height);
  const wd=WD[c.w];
  div.appendChild(cvs);
  const b=document.createElement('b');b.textContent=c.n;
  const r=document.createElement('span');r.textContent=c.role;
  const h=document.createElement('span');h.className='hp';h.innerHTML=ic('heart').repeat(c.hp);
  const w=document.createElement('span');w.style.color=wd.col;w.textContent=wd.n;
  const ds=document.createElement('span');ds.textContent=c.desc;
  div.append(b,r,h,w,ds);
  div.addEventListener('pointerdown',e=>{e.stopPropagation();selChar=i;initAudio();const cs=box.children;for(let j=0;j<cs.length;j++)cs[j].classList.toggle('sel',j===i)});
  box.appendChild(div);
 }
}
