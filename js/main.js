'use strict';
const T=16,RW=24,RH=16,W=RW*T,H=RH*T,VMIN=216,PI2=Math.PI*2;
const COARSE=matchMedia('(pointer:coarse)').matches||(navigator.maxTouchPoints>0&&!matchMedia('(any-pointer:fine)').matches);
const cfg=Object.assign({mas:0.85,bgm:1,sfx:1,shk:1,fl:1,q:0,tch:0,tsz:1,fps:0,vib:1,fs:1,af:1},(()=>{try{return JSON.parse(localStorage.getItem('bcrypt_cfg'))||{}}catch(err){return {}}})());
const HS=cfg.q>0?cfg.q:((navigator.deviceMemory&&navigator.deviceMemory<=2)?2:(COARSE?3:4));
const rp=v=>Math.round(v*HS)/HS;
const $=id=>document.getElementById(id);
const ic=n=>'<svg class="i"><use href="#i-'+n+'"/></svg>';
const cv=$('c'),cx=cv.getContext('2d');
const buf=document.createElement('canvas');
let bx=buf.getContext('2d');
const bx0=bx;
let rnd=Math.random;
const rr=(a,b)=>a+rnd()*(b-a);
const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const pick=a=>a[Math.floor(rnd()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
let cw=1,ch=1,sc=1,VW=1,VH=1,dpr=1,U=1;
window.addEventListener('resize',resize);
window.addEventListener('orientationchange',()=>setTimeout(resize,120));
let ac=null,mg=null,sg=null,mu=null,nb=null,muted=false,curTrack=0,nextT=0,mstep=0;
const GLOW=mk(64,64),VIG=mk(256,256),RVIG=mk(256,256);
for(let i=0;i<WD.length;i++)WD[i].res=RESV[i];
const ITM=[
 {n:'고추장 탄환',d:'공격력 +18%',col:'#ff6a4a',f:()=>{P.st.dmg*=1.18}},
 {n:'카페인 수혈',d:'연사 속도 +15%',col:'#ffd24a',f:()=>{P.st.rate*=1.15}},
 {n:'급하게 장전',d:'장전 시간 -25%',col:'#4ad8ff',f:()=>{P.st.rl*=0.75}},
 {n:'도망용 운동화',d:'이동 속도 +10%',col:'#7aff7a',f:()=>{P.st.speed*=1.1}},
 {n:'삼계탕',d:'최대 체력 +1',col:'#ff4a6a',f:()=>{P.maxhp++;P.hp++}},
 {n:'대나무 꼬치',d:'탄 관통 +1',col:'#f28795',f:()=>{P.st.pierce++}},
 {n:'전동 킥보드',d:'구르기 쿨타임 -30%',col:'#4a9aff',f:()=>{P.st.roll*=0.7}},
 {n:'자석 지갑',d:'코인 흡수 범위 증가',col:'#ffb04a',f:()=>{P.st.mag+=40}},
 {n:'에어캡 뽁뽁이',d:'블랭크 +2',col:'#f396a2',f:()=>{P.blanks+=2}},
 {n:'안경 닦이',d:'치명타 확률 +15%',col:'#f396a2',f:()=>{P.st.crit+=0.15}},
 {n:'대용량 모이통',d:'탄창 용량 +40%',col:'#d0d0d0',f:()=>{P.st.cap*=1.4;for(let i=0;i<P.ws.length;i++)P.ws[i].ammo=capOf(P.ws[i])}},
 {n:'화끈 양념',d:'탄환에 화상 부여',col:'#ff7a2a',f:()=>{P.st.el.burn+=0.25}},
 {n:'아이스 아메리카노',d:'탄환에 빙결 부여',col:'#7ad8ff',f:()=>{P.st.el.frz+=0.25}},
 {n:'유통기한 지난 우유',d:'탄환에 중독 부여',col:'#7aff5a',f:()=>{P.st.el.psn+=0.3}},
 {n:'정전기 패딩',d:'적중 시 주변 적에게 전이',col:'#ffe85a',f:()=>{P.st.el.shk+=0.25}},
 {n:'배달 드론',d:'자동 사격 드론 +1',col:'#aaffee',f:()=>{P.drones++}},
 {n:'모기 친구',d:'15킬마다 체력 1 회복',col:'#ff3a5a',f:()=>{P.st.vamp=1}},
 {n:'에코백',d:'최대 탄약 +50% 및 보급',col:'#c0a060',f:()=>{P.st.res*=1.5;refillAll(0.5)}},
 {n:'알 복권',d:'코인 드롭 증가',col:'#ffd24a',f:()=>{P.st.luck++}},
 {n:'달걀 부적',d:'방마다 첫 피격 무효',col:'#9ad8ff',f:()=>{P.st.shield=1;P.sh=1}}
];
const pickQ=a=>a[(Math.random()*a.length)|0];
let state='title',selChar=0,floorN=0,FL=null,room=null,P=null,boss=null,enemies=[];
let time=0,hitstop=0,tscale=1,shk=0,shx=0,shy=0,kickx=0,kicky=0,flashR=0,flashW=0,fade=0,trans=null,msgT=0,msgTxt='',banT=0,banTxt='',banSub='',deadT=0,ebi=0,pbi=0,pti=0,txi=0,hitObj=null,freeze=0,DIFF=0;
const wrapA=a=>{while(a>Math.PI)a-=PI2;while(a<-Math.PI)a+=PI2;return a};
let meta={soul:0,up:{},best:0,runs:0,wins:0,kills:0,ch:0,df:0,db:0,dd:0},chainId=0;
let curSlot=-1,MUT=0,DAILY=0;
for(let i=0;i<24;i++)FLY.push({a:0,img:null,x:0,y:0,vx:0,vy:0,r:0,vr:0,t:0});
let dustT=0;
const cmpY=(a,b)=>a.y-b.y;
let voidPat=null;
let curPanel='pTitle',setBack='pTitle',touchSeen=false,fpsV=0,fpsN=0,fpsT=0;
let tutS=-1,tutT=0,tutX=0,tutY=0;
const TUT=[
 ['move',()=>tc.on?'왼쪽 스틱으로 이동':'WASD로 이동'],
 ['aim',()=>tc.on?'오른쪽 스틱으로 조준 (안 쓰면 자동)':'마우스로 조준 · 클릭 사격'],
 ['bolt',()=>tc.on?'구르기 버튼으로 회피':'Space·우클릭으로 회피'],
 ['use',()=>tc.on?'상자 앞에서 조작 버튼':'상자 앞에서 E']
];
let lastRes=null;
let last=0;
Promise.all(Object.keys(ATLAS.img).map(k=>{const im=new Image();im.src='data:image/webp;base64,'+ATLAS.img[k];IMG[k]=im;return im.decode()})).then(init);
