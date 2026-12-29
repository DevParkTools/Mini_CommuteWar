const cfgSwitch=(tab,label,k,hint)=>({tab,type:'toggle',label,hint,get:()=>!!cfg[k],set:v=>{cfg[k]=v?1:0}});
const cfgRange=(tab,label,k,min,max,step)=>({tab,type:'range',label,min,max,step:step||.05,get:()=>cfg[k],set:v=>{cfg[k]=v}});
const cfgChoice=(tab,label,k,options,hint)=>({tab,type:'choice',label,options,hint,get:()=>cfg[k],set:v=>{cfg[k]=v}});
DPQuality.seed(cfg.q===2?'mid':cfg.q===3?'high':cfg.q===4?'max':'auto');
DPQuality.onChange(resize);
DPSettings.setup({
theme:{bg:'#fff4f0',text:'#1d1630',accent:'#ffd21f',accentText:'#1d1630',line:'#1d1630',off:'#d3bdb7'},
onChange(){applyCfg();saveCfg()},
rows:[
cfgRange('sound','전체 소리','mas',0,1),
cfgRange('sound','배경음','bgm',0,1),
cfgRange('sound','효과음','sfx',0,1),
DPFX.row,
cfgRange('screen','화면 흔들림','shk',0,1.5),
cfgSwitch('screen','번쩍임','fl'),
cfgSwitch('screen','시작할 때 전체 화면','fs'),
cfgChoice('control','조이스틱과 버튼','tch',[[0,'자동'],[1,'항상 표시'],[2,'숨김']]),
cfgRange('control','버튼 크기','tsz',.7,1.5),
cfgSwitch('control','자동 사격','af','조준만 하면 스스로 쏩니다'),
cfgSwitch('control','진동','vib')
]
});
