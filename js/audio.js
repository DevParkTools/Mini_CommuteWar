'use strict';
function initAudio(){
 if(ac){if(ac.state==='suspended')ac.resume();return}
 const A=window.AudioContext||window.webkitAudioContext;
 if(!A)return;
 ac=new A();
 mg=ac.createGain();mg.gain.value=muted?0:cfg.mas;mg.connect(ac.destination);
 sg=ac.createGain();sg.gain.value=0.5*cfg.sfx;sg.connect(mg);
 mu=ac.createGain();mu.gain.value=0.28*cfg.bgm;mu.connect(mg);
 nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
 const d=nb.getChannelData(0);
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 nextT=ac.currentTime+0.1;mstep=0;
 setInterval(sched,40);
}
function tone(f,d,type,v,f2,dest,when){
 const t=when||ac.currentTime;
 const o=ac.createOscillator(),g=ac.createGain();
 o.type=type;o.frequency.setValueAtTime(f,t);
 if(f2)o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
 o.connect(g);g.connect(dest||sg);o.start(t);o.stop(t+d+0.03);
}
function playStep(s,t,tr){
 const i=s%16,j=s%32,sd=60/tr.bpm/4;
 const dg=n=>tr.sc[n%tr.sc.length]+12*Math.floor(n/tr.sc.length);
 if(tr.k[i]==='x')tone(170,.14,'sine',.9,40,mu,t);
 if(tr.s[i]==='x'){noise(.14,.45,2200,'bandpass',900,mu,t);tone(240,.08,'triangle',.25,120,mu,t)}
 if(tr.h[i]==='x')noise(.04,.2,8000,'highpass',0,mu,t);
 const b=tr.b[i];
 if(b!=='.')tone(mf(tr.root+dg(parseInt(b,16))),sd*1.9,tr.bw,.34,0,mu,t);
 const l=tr.l[j];
 if(l!=='.')tone(mf(tr.root+12+dg(parseInt(l,16))),sd*1.5,tr.lw,.15,0,mu,t);
}
function sfx(n){
 if(!ac||ac.state!=='running')return;
 const t=ac.currentTime;
 switch(n){
  case 'cluck':if(!can(n,90))return;tone(700,.06,'square',.13,1100);tone(900,.06,'square',.12,1300,null,t+0.08);tone(620,.08,'square',.11,420,null,t+0.16);break;
  case 'pop':if(!can(n,50))return;tone(520,.09,'sine',.28,140);noise(.05,.12,4000,'highpass');break;
  case 'hit':if(!can(n,30))return;tone(260,.06,'square',.17,90);noise(.04,.12,3000,'highpass');break;
  case 'crit':tone(520,.1,'square',.22,160);tone(780,.1,'triangle',.18,300);noise(.08,.2,3500,'highpass');break;
  case 'kill':if(!can(n,40))return;noise(.28,.4,2200,'lowpass',200);tone(320,.22,'square',.2,50);break;
  case 'hurt':tone(240,.4,'sawtooth',.45,45);noise(.35,.45,1600,'lowpass',150);break;
  case 'roll':noise(.25,.22,500,'highpass',2800);break;
  case 'coin':if(!can(n,45))return;tone(1180,.07,'square',.11);tone(1760,.12,'square',.11,0,sg,t+.06);break;
  case 'heart':tone(660,.1,'triangle',.25);tone(880,.1,'triangle',.25,0,sg,t+.09);tone(1320,.18,'triangle',.25,0,sg,t+.18);break;
  case 'reload':tone(180,.06,'square',.2,120);noise(.05,.2,1500,'bandpass');break;
  case 'reloadEnd':tone(320,.05,'square',.22,640);noise(.04,.2,2500,'highpass');break;
  case 'empty':if(!can(n,120))return;tone(140,.05,'square',.18,100);break;
  case 'door':noise(.4,.45,500,'lowpass',90);tone(90,.35,'sawtooth',.3,40);break;
  case 'boom':noise(.7,.9,1600,'lowpass',60);tone(90,.5,'sawtooth',.5,25);break;
  case 'flip':noise(.18,.45,700,'lowpass',150);tone(120,.15,'square',.25,60);break;
  case 'buy':tone(900,.08,'square',.18);tone(1350,.08,'square',.18,0,sg,t+.07);tone(1800,.14,'square',.18,0,sg,t+.14);break;
  case 'err':tone(160,.14,'square',.25,100);break;
  case 'blank':noise(.5,.6,2500,'bandpass',200);tone(200,.45,'sine',.45,900);break;
  case 'spawn':if(!can(n,80))return;tone(300,.25,'triangle',.18,900);break;
  case 'boss':tone(80,1.2,'sawtooth',.5,40);noise(1.1,.4,600,'lowpass',80);break;
  case 'pick':tone(520,.08,'triangle',.25);tone(780,.08,'triangle',.25,0,sg,t+.08);tone(1040,.16,'triangle',.25,0,sg,t+.16);break;
  case 'eshot':if(!can(n,70))return;tone(330,.07,'square',.06,170);break;
  case 'eshot2':if(!can(n,90))return;tone(200,.14,'sawtooth',.12,90);break;
  case 'brk':noise(.18,.4,1800,'lowpass',250);break;
  case 'open':tone(300,.2,'square',.2,700);noise(.2,.25,2000,'highpass');break;
  case 'win':tone(523,.18,'square',.22);tone(659,.18,'square',.22,0,sg,t+.16);tone(784,.18,'square',.22,0,sg,t+.32);tone(1047,.5,'square',.22,0,sg,t+.48);break;
  case 'tick':if(!can(n,40))return;tone(900,.03,'square',.08,500);break;
  case 'act':tone(300,.3,'sawtooth',.3,900);noise(.25,.3,2000,'bandpass');break;
  case 'just':tone(900,.12,'sine',.25,1800);tone(1200,.2,'triangle',.2,0,sg,t+.08);break;
  case 'ammo':tone(500,.05,'square',.15);tone(700,.05,'square',.15,0,sg,t+.05);break;
  case 'key':tone(1400,.08,'triangle',.2);tone(2000,.12,'triangle',.2,0,sg,t+.07);break;
  case 'zap':if(!can(n,50))return;noise(.12,.25,5000,'highpass');tone(900,.08,'sawtooth',.15,200);break;
  default:break;
 }
}
function autoSwap(){
 for(let i=0;i<P.ws.length;i++){
  const w=P.ws[i];
  if(i!==P.wi&&(w.inf||w.res>0||w.ammo>0)){
   P.ws[P.wi].bq=0;P.wi=i;sfx('tick');msg('탄약이 부족합니다 '+WD[w.id].n,1.4);
   return;
  }
 }
 const s=mkW(0);
 s.inf=1;
 P.ws[P.wi]=s;
 msg('비상용 권총을 받았습니다',1.6);
}
function toggleMute(){
 muted=!muted;
 if(mg)mg.gain.value=muted?0:cfg.mas;
 $('bMute').innerHTML=ic(muted?'mute':'music');
}
