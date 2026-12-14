#include "game.h"
Game g;
// HP, board reach, flight, speed, recovery (60 Hz), damage, attack type
const Class types[16]={
 {65,3,0,5,23,30,0},{76,3,0,4,34,20,1},{92,4,1,5,39,19,1},
 {158,3,0,3,57,38,2},{88,4,0,5,24,16,3},{110,4,1,4,65,35,4},
 {124,4,1,4,42,18,5},{109,3,1,4,36,23,1},
 {62,3,0,5,23,25,0},{80,3,0,4,45,11,5},{85,4,1,5,37,18,4},
 {146,3,0,3,51,35,2},{84,4,0,5,26,17,3},{135,4,1,4,49,17,5},
 {105,4,1,4,32,20,6},{106,3,1,4,33,21,3}
};
int power(int n){return n==4||n==36||n==40||n==44||n==76;}
int terrain(int n){
 int x=n%9,y=n/9;
 if(n==36)return 5;
 if(n==44)return 0;
 return x==4||y==4||ab(x-4)+ab(y-4)==5?g.phase:((x+y)%2?5:0);
}
int bot(int t){return g.mode==3||g.mode==t;}
int cell(int n){return side(n)<0?-1:g.board[n].kind;}
int hp(int n){return valid(n)?g.board[n].hp:0;}
int stat(int k,int i){
 if((unsigned)k>=16)return 0;
 Class s=types[k];
 return i==0?s.hp:i==1?s.range:i==2?s.fly:s.pattern;
}
int info(int i){
 switch(i){
 case 0:return g.turn;case 1:return g.ply;case 2:return g.phase;case 3:return g.result;
 case 4:return g.battle;case 5:return g.timer;case 6:return g.outcome;case 7:return g.src;
 case 8:return g.dst;case 9:return g.mode;case 10:return g.level;case 11:return g.trial;
 case 12:return g.used[g.turn];case 13:return g.direction;case 14:return g.rest;
 default:return -1;
 }
}
int sounds(void){int e=g.events;g.events=0;return e;}
void reset(int mode,int level,int trial,unsigned seed){
 unsigned char *p=(unsigned char*)&g;
 for(unsigned i=0;i<sizeof g;i++)p[i]=0;
 g.seed=seed;g.mode=mode;g.level=level;g.trial=trial;g.phase=3;g.direction=1;
 const int back[]={2,3,4,5,7,6,4,3,2};
 for(int t=0;t<2;t++)for(int y=0;y<9;y++)for(int x=0;x<2;x++){
  int n=y*9+(t?8-x:x),k=8*t+(x?(y==0||y==8?1:0):back[y]);
  if(trial==1&&x&&y%2)continue;
  if(trial==2&&!t&&x&&y!=4)continue;
  if(trial==3&&!t&&y!=4&&y!=3&&y!=5)continue;
  g.board[n]=(Piece){k,types[k].hp};
 }
}
// Ground units go around friendly pieces but cannot pass through any occupied tile.
static void reach(int from,unsigned char *out){
 for(int i=0;i<N;i++)out[i]=0;
 if(side(from)!=g.turn)return;
 Class s=types[cell(from)];
 if(s.fly){
  for(int n=0;n<N;n++)out[n]=dist(from,n)<=s.range&&side(n)!=g.turn;
  return;
 }
 int q[N],head=0,tail=1;q[0]=from;
 unsigned char steps[N]={0};steps[from]=1;
 while(head<tail){
  int i=q[head++];
  if(steps[i]>s.range)continue;
  int next[]={i-9,i+9,i-1,i+1};
  for(int j=0;j<4;j++){
   int n=next[j];
   if(!valid(n)||dist(i,n)>1||steps[n]||side(n)==g.turn)continue;
   steps[n]=steps[i]+1;out[n]=1;
   if(side(n)<0)q[tail++]=n;
  }
 }
}
int caster(void){
 for(int n=0;n<N;n++)if(cell(n)==g.turn*8+7)return n;
 return -1;
}
// Spells 1..5 are heal, blink, exchange, invert and recall.
int legal(int from,int to,int spell){
 if(g.result||g.battle||!valid(to)||!valid(from)||side(from)!=g.turn)return 0;
 if(!spell){unsigned char r[N];reach(from,r);return r[to];}
 if(spell<1||spell>5||caster()<0||(g.used[g.turn]&(1<<spell)))return 0;
 switch(spell){
 case 1:return to==from&&hp(to)<types[cell(to)].hp;
 case 2:return side(to)<0&&!power(to);
 case 3:return side(to)==g.turn&&to!=from;
 case 4:return to==caster();
 case 5:{
  int count=0;
  for(int i=0;i<N;i++)count+=side(i)==g.turn;
  return count<18&&side(to)<0&&dist(to,caster())==1;
 }}
 return 0;
}
void end_turn(int combat){
 int pts[2]={0},alive[2]={0};
 for(int i=0;i<N;i++)if(side(i)>=0){
  int t=side(i);alive[t]++;pts[t]+=power(i);
 }
 g.quiet=combat?0:g.quiet+1;
 for(int t=0;t<2;t++)if(pts[t]==5||!alive[1-t])g.result=t+1;
 if(!alive[0]&&!alive[1])g.result=3;
 if(!g.result&&(g.quiet>=100||g.ply>=399))g.result=3;
 g.turn^=1;g.ply++;
 if(!(g.ply%2)){
  g.phase+=g.direction;
  if(g.phase==0||g.phase==5)g.direction=-g.direction;
  for(int n=0;n<N;n++)if(side(n)>=0)
   g.board[n].hp=min(types[cell(n)].hp,hp(n)+(power(n)?12:3));
 }
 if(g.result)g.events|=32;
}
int play(int from,int to,int spell){
 if(!legal(from,to,spell))return 0;
 g.src=from;g.dst=to;
 if(spell){g.used[g.turn]|=1<<spell;g.events|=16;}
 else g.events|=1;
 if(spell==1)g.board[from].hp=types[cell(from)].hp;
 else if(spell==4){g.phase=5-g.phase;g.direction=-g.direction;}
 else if(spell==5){int k=g.turn*8;g.board[to]=(Piece){k,types[k].hp};}
 else if(!spell&&side(to)>=0){begin(from,to);return 1;}
 else {Piece p=g.board[from];g.board[from]=g.board[to];g.board[to]=p;}
 end_turn(0);return 1;
}
void think(void){
 if(!bot(g.turn)||g.battle||g.result)return;
 int best=-100000,a=-1,b=-1,t=g.turn;
 for(int i=0;i<N;i++)if(side(i)==t){
  if(g.level&&hp(i)*3<types[cell(i)].hp&&legal(i,i,1)){play(i,i,1);return;}
  unsigned char r[N];reach(i,r);
  for(int j=0;j<N;j++)if(r[j]){
   int near=10;
   for(int n=4;n<N;n++)if(power(n)&&side(n)!=t)near=min(near,dist(n,j));
   int light=t?5-terrain(j):terrain(j);
   int score=power(j)*210-power(i)*180-near*17+light*5+(int)(roll()%(g.level?20:95));
   if(side(j)>=0)score+=90+(hp(i)-hp(j))*(g.level==2?1:0);
   if(cell(i)%8==7)score-=35;
   if(score>best){best=score;a=i;b=j;}
  }
 }
 if(a>=0)play(a,b,0);else end_turn(0);
}
