let henSeed=0,henDeaths=0;
const baseHenStep=step,baseHenFloor=newFloor,baseHenEnd=endGame,baseHenPause=pauseGame;
step=rdt=>{if(!Match.frozen)baseHenStep(rdt)};
newFloor=()=>{
 if(!Match.playing){baseHenFloor();return}
 seedRun(henSeed+floorN*131);baseHenFloor();seedRun(null);
};
endGame=win=>{
 if(!Match.playing){baseHenEnd(win);return}
 if(win){MP.match.finish();return}
 henDeaths++;P.dead=0;P.hp=P.maxhp;P.ivt=2.5;deadT=0;tscale=1;
 MP.toast('재입사했습니다. -50점');
};
pauseGame=()=>{if(Match.playing)Match.askQuit();else baseHenPause()};
const MP=Match.setup({
 game:'Mini_CommuteWar',title:'퇴사 경쟁',desc:'같은 회사에서 120초 동안 탈출합니다. 닭 사원을 많이 물리친 쪽이 이깁니다. 200점마다 상대에게 닭을 보냅니다.',
 rule:'score',time:120,aiScore:[200,450,800],aiStep:10,attackEvery:200,attackText:'상대가 닭 사원을 보냈습니다',
 theme:{accent:'#ffd21f',accentInk:'#1d1630',bg:'#fff4f0',ink:'#1d1630',line:'#1d1630',font:'"Noto Sans KR",system-ui,sans-serif'},hudTop:66
},{
 prepare(m){
  henSeed=m.seed;henDeaths=0;
  meta=freshMeta();meta.tut=1;selChar=0;DIFF=0;MUT=0;DAILY=0;cfg.fs=false;
  startGame();
 },
 score:()=>Math.max(0,stats.score+stats.rooms*30-henDeaths*50),
 attacked(n){if(P&&!P.dead&&!trans)spawnWave(Array(Math.min(n*2,6)).fill('grunt'))}
});
$('bVersus').addEventListener('click',()=>{initAudio();sfx('buy');Match.open()});
