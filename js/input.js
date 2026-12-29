'use strict';
function readInput(){
 let mx=0,my=0;
 if(K.a||K.arrowleft)mx-=1;
 if(K.d||K.arrowright)mx+=1;
 if(K.w||K.arrowup)my-=1;
 if(K.s||K.arrowdown)my+=1;
 if(tc.on&&(tc.m.id>=0)){mx=tc.m.x;my=tc.m.y}
 inp.mx=mx;inp.my=my;
 if(tc.on){
  if(tc.a.id>=0){
   inp.fire=tc.a.len>0.2;
   if(tc.a.len>0.12){inp.aim=Math.atan2(tc.a.y,tc.a.x);assistAim()}
  }else{
   inp.fire=false;
   if(cfg.af&&room&&room.locked&&!P.dead){
    let bd=26000,bx2=0,by2=0,f=false;
    for(let i=0;i<enemies.length;i++){const e=enemies[i];if(e.dead||e.sp>0)continue;const dx=e.x-P.x,dy=e.y-P.y,dd=dx*dx+dy*dy;if(dd<bd){bd=dd;bx2=dx;by2=dy;f=true}}
    if(boss&&!boss.dead&&boss.sp<=0&&boss.al>=0.7){const dx=boss.x-P.x,dy=boss.y-P.y,dd=dx*dx+dy*dy;if(dd<bd||!f){bd=dd;bx2=dx;by2=dy;f=true}}
    if(f){inp.aim=Math.atan2(by2,bx2);inp.fire=true}
   }
  }
 }else{
  const wx=mouse.x/sc+cam.x,wy=mouse.y/sc+cam.y;
  inp.aim=Math.atan2(wy-(P.y-4),wx-P.x);
  inp.fire=mouse.down;
 }
}
function refreshTouch(){
 tc.on=cfg.tch===1||(cfg.tch===0&&(COARSE||touchSeen));
 $('tb').style.display=(tc.on&&curPanel===null&&state==='play')?'flex':'none';
 document.documentElement.style.setProperty('--ts',cfg.tsz);
}
function showTouchUI(){
 if(cfg.tch===2||touchSeen)return;
 touchSeen=true;
 refreshTouch();
}
function keyOf(e){
 const c=e.code||'';
 if(c.length===4&&c.startsWith('Key'))return c[3].toLowerCase();
 if(c.length===6&&c.startsWith('Digit'))return c[5];
 return e.key.toLowerCase();
}
function bindInput(){
 window.addEventListener('keydown',e=>{
  const k=keyOf(e);
  K[k]=true;
  if(k===' '||k.startsWith('arrow')||k==='tab')e.preventDefault();
  if(e.repeat)return;
  initAudio();
  if(k==='escape'||k==='p'){
   if(curPanel==='pSet'||curPanel==='pHelp'){setPanel(curPanel==='pSet'?setBack:'pTitle');return}
   if(state==='play')pauseGame();else if(state==='pause')resumeGame();return
  }
  if(state!=='play')return;
  if(k===' '||k==='shift')startRoll();
  else if(k==='r')startReload();
  else if(k==='q')swapWeapon(1);
  else if(k==='e')interact();
  else if(k==='f'||k==='b')useBlank();
  else if(k==='v')useAct();
  else if(k==='1'||k==='2'||k==='3'){const i=+k-1;if(i<P.ws.length&&i!==P.wi){P.ws[P.wi].rt=0;P.ws[P.wi].bq=0;P.wi=i;sfx('tick')}}
  else if(k==='m'){toggleMute()}
 });
 window.addEventListener('keyup',e=>{K[keyOf(e)]=false});
 window.addEventListener('blur',()=>{for(const k in K)K[k]=false;mouse.down=false;if(state==='play')pauseGame()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pauseGame()});
 window.addEventListener('contextmenu',e=>e.preventDefault());
 window.addEventListener('wheel',e=>{if(state==='play'&&!tc.on)swapWeapon(e.deltaY>0?1:-1)},{passive:true});
 window.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'||e.pointerType==='pen'){mouse.x=e.clientX*dpr;mouse.y=e.clientY*dpr;return}
  const x=e.clientX*dpr,y=e.clientY*dpr,R=Math.min(cw,ch)*0.12;
  if(e.pointerId===tc.m.id){
   let dx=(x-tc.m.ox)/R,dy=(y-tc.m.oy)/R;const l=Math.hypot(dx,dy);
   if(l>1){dx/=l;dy/=l}
   tc.m.x=l<0.12?0:dx;tc.m.y=l<0.12?0:dy;
  }else if(e.pointerId===tc.a.id){
   let dx=(x-tc.a.ox)/R,dy=(y-tc.a.oy)/R;const l=Math.hypot(dx,dy);
   tc.a.len=Math.min(1,l);
   if(l>1){dx/=l;dy/=l}
   tc.a.x=dx;tc.a.y=dy;
  }
 });
 window.addEventListener('pointerdown',e=>{
  initAudio();
  const t=e.target;
  if(e.pointerType==='mouse'||e.pointerType==='pen'){
   mouse.x=e.clientX*dpr;mouse.y=e.clientY*dpr;
   if(t!==cv)return;
   if(e.button===0)mouse.down=true;
   else if(e.button===2)startRoll();
   return;
  }
  showTouchUI();
  if(state!=='play'||t!==cv)return;
  const x=e.clientX*dpr,y=e.clientY*dpr;
  if(x<cw*0.5){
   if(tc.m.id<0){tc.m.id=e.pointerId;tc.m.ox=x;tc.m.oy=y;tc.m.x=0;tc.m.y=0}
   else startRoll();
  }else if(tc.a.id<0){
   tc.a.id=e.pointerId;tc.a.ox=x;tc.a.oy=y;tc.a.x=0;tc.a.y=0;tc.a.len=0;
  }
 });
 const up=e=>{
  if(e.pointerType==='mouse'||e.pointerType==='pen'){if(e.button===0)mouse.down=false;return}
  if(e.pointerId===tc.m.id){tc.m.id=-1;tc.m.x=0;tc.m.y=0}
  if(e.pointerId===tc.a.id){tc.a.id=-1;tc.a.x=0;tc.a.y=0;tc.a.len=0}
 };
 window.addEventListener('pointerup',up);
 window.addEventListener('pointercancel',up);
 const bs=document.querySelectorAll('#tb button');
 for(let i=0;i<bs.length;i++){
  bs[i].addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();initAudio();doAct(bs[i].dataset.a)});
 }
 const stop=e=>e.stopPropagation();
 $('bPause').addEventListener('pointerdown',e=>{stop(e);pauseGame()});
 $('bMute').addEventListener('pointerdown',e=>{stop(e);toggleMute()});
 $('bStart').addEventListener('click',()=>goGame(()=>startGame()));
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.btn,.seg button,.slot,.card'))sfx('tick')});
 $('bFs').addEventListener('pointerdown',e=>{e.stopPropagation();toggleFs()});
 $('bRot').style.display=DPRotate.can?'':'none';
 $('bRot').addEventListener('click',()=>DPRotate.toggle());
 $('bFsT').addEventListener('click',()=>toggleFs());
 $('bTutSkip').addEventListener('pointerdown',e=>{e.stopPropagation();tutS=-1;meta.tut=1;saveMeta();tutShow()});
 $('bQuick').addEventListener('click',()=>{const i=+localStorage.getItem('bcrypt_last');initAudio();loadSlot(i);goGame(()=>startGame())});
 $('bShareO').addEventListener('click',()=>makeCard());
 $('bShareW').addEventListener('click',()=>makeCard());
 $('bPlay').addEventListener('click',()=>{initAudio();sfx('buy');buildSlots();setPanel('pSlots')});
 $('bSettings').addEventListener('click',()=>{initAudio();openSettings('pTitle')});
 $('bHelp').addEventListener('click',()=>{initAudio();setPanel('pHelp')});
 $('bHelpBack').addEventListener('click',()=>setPanel('pTitle'));
 $('bSlotBack').addEventListener('click',()=>setPanel('pTitle'));
 $('bSetupBack').addEventListener('click',()=>{buildSlots();setPanel('pSlots')});
 $('bSetBack').addEventListener('click',()=>setPanel(setBack));
 $('bPSet').addEventListener('click',()=>openSettings('pPause'));
 $('bReload').addEventListener('click',()=>location.reload());
 $('bDiff').addEventListener('click',()=>cycleDiff());
 $('bMut').addEventListener('click',()=>cycleMut());
 $('bDaily').addEventListener('click',()=>toggleDaily());
 $('bMeta').addEventListener('click',()=>{buildMeta();setPanel('pMeta')});
 $('bMetaBack').addEventListener('click',()=>{refreshSetup();setPanel('pSetup')});
 $('bResume').addEventListener('click',()=>resumeGame());
 $('bQuit').addEventListener('click',()=>toTitle());
 $('bRetry').addEventListener('click',()=>toSetup());
 $('bAgain').addEventListener('click',()=>toSetup());
 $('bOverTitle').addEventListener('click',()=>toTitle());
 $('bWinTitle').addEventListener('click',()=>toTitle());
}
