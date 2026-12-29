'use strict';
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function spr(rows,pal){
 let w=0;
 for(let i=0;i<rows.length;i++)if(rows[i].length>w)w=rows[i].length;
 const c=mk(w,rows.length),g=c.getContext('2d');
 for(let y=0;y<rows.length;y++)for(let x=0;x<rows[y].length;x++){
  const col=pal[rows[y][x]];
  if(col){g.fillStyle=col;g.fillRect(x,y,1,1)}
 }
 return scale3(c);
}
function tintOf(c,col,al){
 const o=mk(c.width,c.height),g=o.getContext('2d');o.lw=c.lw;o.lh=c.lh;
 g.drawImage(c,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=al;g.fillStyle=col;g.fillRect(0,0,o.width,o.height);
 return o;
}
function bulSpr(r,o,orb){
 const m=r+2.5,s=Math.ceil(m*2),c=mk(s*HS,s*HS),g=c.getContext('2d');
 g.scale(HS,HS);g.imageSmoothingQuality='high';
 const c0=s/2,gr=g.createRadialGradient(c0,c0,r*0.5,c0,c0,c0);
 gr.addColorStop(0,h2a(o,0.55));gr.addColorStop(1,h2a(o,0));
 g.fillStyle=gr;g.fillRect(0,0,s,s);
 g.fillStyle='#201012';g.beginPath();g.arc(c0,c0,r+1,0,PI2);g.fill();
 const d=(r+0.6)*2*10/9.2;
 g.drawImage(orb,c0-d/2,c0-d/2,d,d);
 c.lw=s;c.lh=s;
 return c;
}
function art(n){
 const m=ATLAS.meta[n],c=mk(m[3],m[4]),g=c.getContext('2d');
 g.drawImage(IMG[m[0]],m[1],m[2],m[3],m[4],0,0,m[3],m[4]);
 const z=/^(pl|en_|hat)/.test(n)?1.18:1;
 c.lw=m[5]*z;c.lh=m[6]*z;c.pt={};
 for(const k in m[7]||{})c.pt[k]=[m[7][k][0]*z,m[7][k][1]*z];
 return c;
}
function arts(n,cnt){const a=[];for(let i=0;i<cnt;i++)a.push(art(n+i));return a}
function buildEnemyArt(k){
 const a=arts('en_'+k+'_',2);
 SP.ena[k]=a;SP.en[k]=a[0];SP.enw[k]=a.map(whiteOf);SP.enf[k]=a.map(c=>tintOf(c,'#60b0ff',0.6));
}
function buildSprites(){
 SP.pl=[];SP.plw=[];SP.plb=[];SP.plbw=[];
 for(let i=0;i<CH.length;i++){
  const f=arts('pl'+i+'_0',4),b=arts('pl'+i+'_1',4);
  SP.pl.push(f);SP.plw.push(f.map(whiteOf));SP.plb.push(b);SP.plbw.push(b.map(whiteOf));
 }
 SP.en={};SP.ena={};SP.enw={};SP.enf={};
 for(const k in ED)buildEnemyArt(k);
 buildEnemyArt('shop');
 const HT=[0,0,0,1,2,0],HB=[2.83,2.6,1.9,0,0,1.9];
 SP.hat=HT.map((t,i)=>({i:art('hat'+i),t,bot:HB[i]}));
 SP.heart=art('heart');SP.heartE=art('heartE');
 SP.chest=art('chest');SP.chestO=art('chestO');
 SP.tf=art('tf');SP.tu=art('tu');SP.cr=art('cr');SP.ba=art('ba');
 SP.tfw=whiteOf(SP.tf);SP.tuw=whiteOf(SP.tu);SP.crw=whiteOf(SP.cr);SP.baw=whiteOf(SP.ba);
 SP.gun=arts('gun',WD.length);SP.itm=arts('itm',ITM.length);SP.act=arts('act',ACTS.length);
 SP.coin=arts('coin',6);SP.torch=arts('torch',4);SP.spk=arts('spk',3);SP.dec=arts('dec',6);
 SP.blank=art('blank');SP.ammo=art('ammo');SP.key=art('key');SP.drone=art('drone');
 SP.doorH=art('doorH');SP.doorV=art('doorV');SP.stall=art('stall');SP.counter=art('counter');
 SP.portal=art('portal');SP.bhole=art('bhole');SP.pan=art('pan');SP.muzzle=art('muzzle');
 SP.iris=art('iris');SP.shard=art('shard');
 SP.boss=[arts('boss0_',4),arts('boss1_',4),[art('boss2')]];
 SP.bossw=SP.boss.map(a=>a.map(whiteOf));
 SP.tile=[];
 for(let t=0;t<THEMES.length;t++)SP.tile.push({f:[arts('fl'+t+'_0',4),arts('fl'+t+'_1',4)],top:arts('wt'+t+'_',2),front:arts('wf'+t+'_',2)});
 SP.tt={far:art('cityfar'),near:art('citynear'),moon:art('moon'),sign:art('sign'),road:art('road')};
 for(let i=0;i<BC.length;i++){
  const orb=art('eorb'+i);
  EBS.push([]);
  for(let j=0;j<SZ.length;j++)EBS[i].push(bulSpr(SZ[j],BC[i][0],orb));
 }
 for(let i=0;i<WD.length;i++){
  const d=WD[i],r=d.rocket?3:d.big?(d.sn===6?2:4):2;
  PBS.push(bulSpr(r,d.col,art('porb'+i)));
 }
 let g;
 g=GLOW.getContext('2d');
 const gr=g.createRadialGradient(32,32,0,32,32,32);
 gr.addColorStop(0,'rgba(255,200,120,.9)');gr.addColorStop(1,'rgba(255,120,40,0)');
 g.fillStyle=gr;g.fillRect(0,0,64,64);
 g=RVIG.getContext('2d');
 const rg=g.createRadialGradient(128,128,80,128,128,181);
 rg.addColorStop(0,'rgba(255,20,40,0)');rg.addColorStop(1,'rgba(255,20,40,.8)');
 g.fillStyle=rg;g.fillRect(0,0,256,256);
 g=VIG.getContext('2d');
 const vg=g.createRadialGradient(128,128,70,128,128,181);
 vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(9,1,2,.75)');
 g.fillStyle=vg;g.fillRect(0,0,256,256);
}
function part(x,y,vx,vy,life,col,s,k,dr){
 for(let n=0;n<PTN;n++){
  pti=(pti+1)%PTN;
  const p=parts[pti];
  if(!p.a){p.a=1;p.x=x;p.y=y;p.vx=vx;p.vy=vy;p.life=life;p.max=life;p.col=col;p.s=s;p.k=k||0;p.dr=dr===undefined?3:dr;p.z=0;p.vz=0;return p}
 }
 return null;
}
function mkShop(sub,id,price,x,y){
 return {k:'shop',sub,id,price:Math.round(price*(1+floorN*0.2)),x,y,vx:0,vy:0,t:rnd()*6,sold:0};
}
function mkBoss(id){
 const hp=Math.round([460,620,820][id]*(1+DIFF*0.25));
 return {ty:'b',id,x:W/2,y:H/2-50,hp,mhp:hp,r:[15,17,19][id],fl:0,t:0,pat:-1,pt:0,idle:1.4,sub:0,sub2:0,ph:0,sp:2.6,dead:0,dt:0,al:1,tx:W/2,ty2:H/2-50,dx:0,dy:0,last:-1,burn:0,psn:0,dtk:0,p2:0,nm:BNAME[id]};
}
function startRoll(){
 if(state==='play'&&!P.dead&&!trans&&(P.roll>0||P.rcd>0)){P.rbuf=0.2;return}
 if(state!=='play'||P.dead||P.roll>0||P.rcd>0||trans)return;
 readInput();
 let dx=inp.mx,dy=inp.my;
 const m=Math.hypot(dx,dy);
 if(m<0.2){dx=Math.cos(P.aim);dy=Math.sin(P.aim)}else{dx/=m;dy/=m}
 P.rdx=dx;P.rdy=dy;P.roll=0.36;P.rmax=0.36;P.rbuf=0;
 if(cfg.vib&&navigator.vibrate)navigator.vibrate(8);
 sfx('roll');
 burst(P.x,P.y+4,6,'#aab0c0',40,0.35,1);
}
function startFade(fn){
 trans={t:0,ph:0,dir:null,next:null,fn};
}
function startPat(b,p){b.pat=p;b.pt=0;b.sub=0;b.sub2=rnd()*PI2;b.last=p;b.n=0}
function mkW(id){
 const w={id,ammo:0,rt:0,rmax:1,cd:0,bq:0,bt:0,res:Math.round(WD[id].res*P.st.res),inf:0};
 w.ammo=capOf(w);
 return w;
}
function dimg(c,x,y){bx.drawImage(c,x,y,c.lw,c.lh)}
function mkVoid(){
 const c=document.createElement('canvas');c.width=c.height=32*HS;
 const g=c.getContext('2d');g.scale(HS,HS);
 g.fillStyle='#11090a';g.fillRect(0,0,32,32);
 g.fillStyle='#1c0e10';g.fillRect(0,0,16,16);g.fillRect(16,16,16,16);
 g.strokeStyle='rgba(170,90,101,.14)';g.lineWidth=1;g.strokeRect(.5,.5,15,15);g.strokeRect(16.5,16.5,15,15);
 voidPat=bx.createPattern(c,'repeat');
 voidPat.setTransform(new DOMMatrix().scale(1/HS));
}
function mkRow(label,node,icn){
 const r=document.createElement('div');r.className='srow';
 const l=document.createElement('span');l.innerHTML=(icn?ic(icn):'')+label;
 r.append(l,node);return r;
}
function mkRange(key,min,max,step,fmt){
 const w=document.createElement('div');w.className='rg';
 const i=document.createElement('input');i.type='range';i.min=min;i.max=max;i.step=step;i.value=cfg[key];
 const v=document.createElement('b');v.textContent=fmt(cfg[key]);
 i.addEventListener('input',()=>{cfg[key]=+i.value;v.textContent=fmt(cfg[key]);applyCfg();saveCfg()});
 i.addEventListener('change',()=>{initAudio();sfx('tick')});
 w.append(i,v);return w;
}
function mkSeg(key,opts){
 const w=document.createElement('div');w.className='seg';
 for(let j=0;j<opts.length;j++){
  const b=document.createElement('button');b.textContent=opts[j][1];
  if(cfg[key]===opts[j][0])b.className='on';
  b.addEventListener('click',()=>{
   cfg[key]=opts[j][0];
   for(let k=0;k<w.children.length;k++)w.children[k].classList.toggle('on',k===j);
   applyCfg();saveCfg();initAudio();sfx('tick');
   if(key==='q'){$('qNote').style.display='block';$('bReload').style.display=state==='title'?'':'none'}
  });
  w.appendChild(b);
 }
 return w;
}
function startGame(){
 initAudio();
 stats.kills=0;stats.rooms=0;stats.coins=0;stats.score=0;stats.just=0;freeze=0;
 floorN=0;trans=null;fade=0;tscale=1;hitstop=0;shk=0;flashR=0;flashW=0;msgT=0;banT=0;
 for(let i=0;i<PTN;i++)parts[i].a=0;
 for(let i=0;i<TXN;i++)texts[i].a=0;
 for(let i=0;i<rings.length;i++)rings[i].a=0;
 meta.ch=selChar;meta.df=DIFF;saveMeta();
 newPlayer(selChar);
 room={grid:new Uint8Array(RW*RH),objs:[],pk:[],hz:[],locked:0};
 newFloor();
 cam.x=P.x-VW/2;cam.y=P.y-VH/2;
 state='play';setPanel(null);
 tutS=meta.tut?-1:0;tutT=0;tutX=P.x;tutY=P.y;tutShow();
 if(cfg.fs&&COARSE&&!isFs())enterFs();
}
