'use strict';
const FONT='"KR","Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif';
const lastS={};
const TR=[
 {bpm:84,root:52,sc:[0,3,5,7,10],k:'x.......x.......',s:'....x.......x...',h:'..x...x...x...x.',b:'0...0...2...3.2.',l:'4..2..3...5.4...4..2..3..6..5.3.',bw:'triangle',lw:'sine'},
 {bpm:112,root:45,sc:[0,2,3,5,7,8,10],k:'x.....x.x.....x.',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.',b:'0.0.0.0.3.3.2.2.',l:'4.2.4.5.7.5.4.2.4.2.4.5.9.7.5.4.',bw:'sawtooth',lw:'square'},
 {bpm:124,root:43,sc:[0,1,3,5,7,8,10],k:'x...x...x...x...',s:'....x.......x..x',h:'.x.x.x.x.x.x.x.x',b:'0.0.1.0.0.3.1.0.',l:'7.5.3.5.7.8.7.5.3.5.7.a.8.7.5.3.',bw:'sawtooth',lw:'square'},
 {bpm:132,root:41,sc:[0,2,3,5,7,8,11],k:'x..x..x.x..x..x.',s:'....x.......x...',h:'xxxxxxxxxxxxxxxx',b:'0.0.0.0.5.5.3.3.',l:'7.8.7.5.3.5.7.8.a.8.7.5.7.8.a.c.',bw:'sawtooth',lw:'square'},
 {bpm:150,root:38,sc:[0,2,3,5,7,8,10],k:'x..xx..xx..xx..x',s:'....x.......x..x',h:'xxxxxxxxxxxxxxxx',b:'0.00.00.0.00.3.2',l:'7.7.5.7.8.7.5.3.7.7.5.7.a.8.7.5.',bw:'sawtooth',lw:'sawtooth'}
];
const BC=[['#ff4f86','#ffe0ea','#7a1a3a'],['#ffa030','#fff2c8','#80400a'],['#38d0ff','#e0fbff','#0a4a70'],['#f07787','#fce3e6','#712933'],['#5aff80','#e6ffec','#1a6a30'],['#ff3030','#ffd8d8','#701010']];
const SZ=[3,4,5,7,9];
const EBS=[],PBS=[],SP={},IMG={};
const WD=[
 {n:'손가락 권총',d:5,r:4.2,m:12,rl:0.9,sp:0.035,bs:310,pel:1,col:'#ffd95a',ln:7,th:2,sn:0,tier:0,kick:1.2,shk:0.6},
 {n:'엄마 슬리퍼 발사기',d:15,r:2,m:6,rl:1.3,sp:0.02,bs:340,pel:1,col:'#ffb04a',ln:9,th:2,sn:1,tier:0,kick:2.4,shk:1.6},
 {n:'튀김 기관총',d:3.2,r:13,m:32,rl:1.2,sp:0.13,bs:310,pel:1,col:'#ffe27a',ln:9,th:2,sn:2,tier:0,kick:0.6,shk:0.4},
 {n:'냄비뚜껑 샷건',d:3.6,r:1.3,m:6,rl:1.5,sp:0.3,bs:290,pel:7,col:'#ff8a5a',ln:12,th:3,sn:3,tier:1,kick:3.6,shk:2.6,life:0.5},
 {n:'젓가락 소총',d:5,r:8.5,m:30,rl:1.5,sp:0.06,bs:350,pel:1,col:'#d0ff7a',ln:13,th:2,sn:4,tier:1,kick:0.9,shk:0.6},
 {n:'3연 딱밤',d:7,r:2.6,m:24,rl:1.4,sp:0.025,bs:370,pel:1,burst:3,col:'#7affd0',ln:12,th:2,sn:5,tier:1,kick:1.2,shk:0.8},
 {n:'마요 저격총',d:42,r:0.9,m:5,rl:1.9,sp:0,bs:540,pel:1,pierce:3,col:'#ffffff',ln:17,th:2,sn:6,tier:2,kick:5,shk:3.2,big:1},
 {n:'전자레인지 광선총',d:9,r:5.5,m:22,rl:1.4,sp:0.04,bs:270,pel:1,pierce:1,big:1,col:'#5ad8ff',ln:10,th:3,sn:7,tier:2,kick:0.8,shk:0.7},
 {n:'가스버너 방사기',d:1.8,r:26,m:110,rl:1.8,sp:0.2,bs:150,pel:1,flame:1,life:0.32,col:'#ff7a2a',ln:11,th:3,sn:8,tier:2,kick:0.2,shk:0.3},
 {n:'매운맛 로켓',d:30,r:1.1,m:3,rl:2.2,sp:0.02,bs:170,pel:1,rocket:1,col:'#ff4a4a',ln:14,th:4,sn:9,tier:2,kick:4.5,shk:2.8},
 {n:'탱탱볼 건',d:6.5,r:5.5,m:18,rl:1.3,sp:0.05,bs:260,pel:1,bounce:3,col:'#f28795',ln:9,th:2,sn:10,tier:1,kick:0.8,shk:0.6,life:2},
 {n:'잔소리 유도탄',d:6.5,r:5,m:20,rl:1.4,sp:0.1,bs:200,pel:1,homing:1,col:'#7aff9a',ln:10,th:3,sn:11,tier:1,kick:0.8,shk:0.6,life:1.8},
 {n:'멀티탭 코일',d:7,r:6,m:30,rl:1.5,sp:0.03,bs:0,pel:1,lt:1,col:'#9ad8ff',ln:11,th:3,sn:12,tier:2,kick:0.6,shk:0.5},
 {n:'부메랑 프라이팬',d:11,r:2.2,m:8,rl:1.2,sp:0.02,bs:260,pel:1,boom:1,pierce:99,col:'#ffd0a0',ln:9,th:2,sn:13,tier:1,kick:0.7,shk:0.5,life:3},
 {n:'배수구 블랙홀',d:5,r:0.7,m:3,rl:2.2,sp:0,bs:70,pel:1,bh:1,col:'#ef7081',ln:12,th:4,sn:14,tier:2,kick:2,shk:1.2,life:2.2}
];
const RESV=[0,60,240,48,210,150,30,120,600,18,100,120,150,60,14];
const CH=[
 {n:'카이',role:'날쌘 외근직',w:0,hp:4,desc:'손가락 권총 · 구르기 쿨타임 -35%',pal:{H:'#3a2a20',S:'#f2c9a0',J:'#3a78d8',K:'#2a5aa8',P:'#472d31',B:'#231b1c',E:'#1a1a1a'},st:{roll:0.65}},
 {n:'로자',role:'전 대표의 딸',w:3,hp:3,desc:'냄비뚜껑 샷건 · 공격력 +20%',pal:{H:'#d83a3a',S:'#e8b890',J:'#8a3a2a',K:'#6a281c',P:'#3a2a24',B:'#1a1410',E:'#1a1a1a'},st:{dmg:1.2}},
 {n:'진',role:'구내식당 조리장',w:2,hp:3,desc:'튀김 기관총 · 뽁뽁이 +1 · 장전 -20%',pal:{H:'#efe9ea',S:'#e0b898',J:'#3aa860',K:'#2a7a46',P:'#2a3a30',B:'#14201a',E:'#1a1a1a'},st:{rl:0.8},blanks:2}
];
const ACTS=[
 {n:'점심시간',d:'2.6초간 적과 적 탄이 멈춘다',c:4,col:'#80c8ff'},
 {n:'귀마개',d:'4초간 주변 탄을 소멸시킨다',c:3,col:'#9ab8ff'},
 {n:'비상구 순간이동',d:'이동 방향으로 순간이동',c:2,col:'#f28d9a'},
 {n:'깨진 알 폭탄',d:'전방에 강력한 폭발',c:3,col:'#ff8a4a'}
];
const ED={
 grunt:{hp:14,sp:38,hw:5,cost:1,nm:'닭 사원'},
 shotty:{hp:20,sp:30,hw:5,cost:2,nm:'부리 과장'},
 ringer:{hp:24,sp:26,hw:5,cost:2,nm:'꼬끼오 알림'},
 spinner:{hp:36,sp:0,hw:6,cost:3,nm:'위층 닭'},
 sniper:{hp:16,sp:26,hw:5,cost:2,nm:'모이 수금원'},
 charger:{hp:24,sp:34,hw:6,cost:2,nm:'출근길 닭 떼'},
 splitter:{hp:28,sp:22,hw:5,cost:3,nm:'썩은 달걀'},
 shielder:{hp:34,sp:30,hw:6,cost:3,nm:'병아리 인턴'},
 bomber:{hp:22,sp:26,hw:5,cost:3,nm:'튀어나온 알'},
 blinker:{hp:18,sp:0,hw:5,cost:2,nm:'야간 당직 닭'}
};
const THEMES=[
 {n:'지하 부화장',f1:'#a8793f',f2:'#9b6d36',w:'#b5423a',wl:'#d9635a',wd:'#7c2a26',sh:'#3a1c14'},
 {n:'모이 창고',f1:'#b8903e',f2:'#a98134',w:'#6f8a3a',wl:'#93b153',wd:'#4b6126',sh:'#2a2c12'},
 {n:'닭장형 사무실',f1:'#8d8f98',f2:'#80828c',w:'#c9283a',wl:'#ef5a64',wd:'#8a1826',sh:'#2c1218'}
];
const BNAME=['인사팀장 수탉','경영지원 암탉','대표이사 꼬꼬'];
const BQ=['“꼬끼오. (면담을 시작합니다)”','“꼬꼬꼬. (예산을 삭감합니다)”','“꼬끼오! (사직서를 반려합니다)”'];
const RT={S:'전설의 퇴사자',A:'명예 퇴직',B:'희망 퇴직',C:'병아리 인턴 강등'};
const Q={
 room:['대표님이 오늘부터 닭으로 바뀌었다','인수 금액은 옥수수 3톤이었다','출근 시간이 새벽 4시로 당겨졌다','구내식당 메뉴가 모이로 통일됐다','결재 도장은 발자국으로 바뀌었다','회의는 전부 꼬끼오로 진행된다','사직서를 냈더니 쪼아서 돌려줬다'],
 clear:['이 방 닭은 전부 퇴근했다','닭장이 조용해졌다','계단이 보인다','정문까지 조금 남았다','깃털만 남았다'],
 shop:['모이도 받습니다','달걀은 환불되지 않습니다','깃털 묻은 상품은 할인합니다','대표님께는 비밀입니다','영수증은 발자국으로 드립니다'],
 treasure:['닭이 품고 있던 상자다','대표님 비상금이 들어 있다','알이 아니라 상자가 맞다','아직 따뜻하다'],
 hurt:['쪼였다','부리가 매섭다','깃털이 입에 들어갔다','정장에 구멍이 났다','인사고과가 깎였다'],
 crit:['급소 명중!','정확히 볏을 맞혔다','깃털이 날린다','제대로 들어갔다'],
 chk:['꼬꼬댁!','푸드덕!','꼬끼오!','깃털만 남기고 퇴근','달걀 하나 획득'],
 kill:['자리 비움','다음 닭','연차 처리','퇴근하세요','수고하셨습니다'],
 dq:['사직서가 반려됐다','닭장으로 자리가 옮겨졌다','내일 새벽 4시에 출근해야 한다','인사팀 수탉이 면담을 잡았다','이력서에 부리 자국이 남았다','사유: 대표이사 직접 쪼음','구내식당 모이를 먹게 되었다','병아리 인턴에게 인수인계를 받는 중'],
 wq:['정문을 통과했다','사직서가 수리됐다. 발자국 도장이 찍혀 있다','다음 회사 대표는 오리라고 한다','퇴직금은 달걀 두 판이다'],
 first:['첫 닭을 퇴근시켰다. 보너스 지급','닭 사원 한 마리 귀가','신입 닭이 도망쳤다'],
 combo:{5:'콤보 5',10:'콤보 10! 깃털이 쌓인다',15:'콤보 15! 임원진 긴장',25:'콤보 25! 닭장이 비었다'}
};
const DIRS=[[0,-1,'n','s'],[0,1,'s','n'],[1,0,'e','w'],[-1,0,'w','e']];
const PBN=160,EBN=900,PTN=800,TXN=40;
const pbs=[],ebs=[],parts=[],texts=[],rings=[];
const stats={kills:0,rooms:0,coins:0,score:0,just:0};
const bolts=[];
const cam={x:0,y:0};
const mouse={x:0,y:0,down:false};
const inp={mx:0,my:0,fire:false,aim:0};
const EC={grunt:'#fff1c0',shotty:'#d4505c',ringer:'#cd7581',spinner:'#ff4a6a',sniper:'#4a8ad0',charger:'#c07a3a',splitter:'#6ad86a',shielder:'#d8b040',bomber:'#ff7a3a',blinker:'#4ac8c0'};
const DN=['보통','어려움','악몽'];
const META=[
 {k:'hp',n:'강인한 육체',d:'시작 체력 +1',max:3,c:40},
 {k:'dmg',n:'사격 숙련',d:'피해량 +5%',max:5,c:30},
 {k:'coin',n:'두둑한 주머니',d:'시작 코인 +10',max:5,c:20},
 {k:'ammo',n:'탄약 보급',d:'예비 탄약 +12%',max:3,c:35},
 {k:'roll',n:'구르기 숙련',d:'구르기 쿨다운 -8%',max:3,c:35},
 {k:'blank',n:'비상 블랭크',d:'시작 블랭크 +1',max:2,c:60}
];
const DRN={d:2.2,life:1,pierce:0};
const dpos={x:0,y:0};
const MN=['없음','유리 대포','대군집'];
const MD=['','체력 ½ · 공격 ×1.7 · 영혼 ×1.4','적 HP ×1.35 · 코인 +1 · 영혼 ×1.4'];
const FLY=[];
const K={};
const tc={on:false,m:{id:-1,ox:0,oy:0,x:0,y:0},a:{id:-1,ox:0,oy:0,x:0,y:0,len:0},bx:0};
const dl=[];
const SHADOW='rgba(0,0,0,.35)';
