#include "game.h"
static float len(float x,float y){return __builtin_sqrtf(x*x+y*y);}
static float clamp(float x,float lo,float hi){return x<lo?lo:x>hi?hi:x;}
int actor(int t,int i){
 Actor a=g.a[t&1];
 switch(i){
 case 0:return a.x;case 1:return a.y;case 2:return a.kind;case 3:return a.life;
 case 4:return a.max;case 5:return a.cool;case 6:return a.dash;default:return a.flash;
 }
}
int shot(int n,int i){
 Shot s=g.shots[n&63];
 return !s.ttl?-1:i==0?s.x:i==1?s.y:s.team;
}
int rock(int n,int i){
 int x= n%2?591:309,y=n<2?180:414;
 if(i==2)return ((g.timer/150+n+10)%4==0)?0:29;
 return i?y:x;
}
static int blocked(float x,float y,int r){
 for(int i=0;i<4;i++)if(rock(i,2)&&len(x-rock(i,0),y-rock(i,1))<r+29)return 1;
 return 0;
}
void begin(int from,int to){
 g.battle=1;g.timer=-108;g.outcome=g.rest=0;
 for(int i=0;i<SHOTS;i++)g.shots[i].ttl=0;
 for(int t=0;t<2;t++){
  int n=t==g.turn?from:to,k=cell(n);
  int bonus=(t?5-terrain(to):terrain(to))*7;
  g.a[t]=(Actor){.x=t?783:117,.y=297,.kind=k,.life=hp(n)+bonus,.max=types[k].hp+bonus};
 }
 g.events|=2;
}
static int pattern(int t){
 int p=types[g.a[t].kind].pattern;
 return p==6?types[g.a[1-t].kind].pattern:p;
}
static int brain(int t){
 Actor a=g.a[t],b=g.a[1-t];
 float x=b.x-a.x,y=b.y-a.y,d=len(x,y);
 int close=pattern(t)==0||pattern(t)==4;
 float approach=close?1:d>320?1:d<155?-1:0;
 float strafe=close?0:((g.timer/68+t)%2?.68f:-.68f);
 float dx=x*approach-y*strafe,dy=y*approach+x*strafe;
 int dash=0;
 if(g.level==2)for(int j=0;j<SHOTS;j++){
  Shot s=g.shots[j];
  if(s.ttl&&s.team!=t&&len(a.x-s.x,a.y-s.y)<85&&a.dash<=0){
   dx=-s.vy*20;dy=s.vx*20;dash=32;break;
  }
 }
 if(blocked(a.x+(dx>0?16:-16),a.y+(dy>0?16:-16),22))dy=a.y<297?240:-240;
 return (dx<-6)|((dx>6)<<1)|((dy<-6)<<2)|((dy>6)<<3)|16|dash;
}
static void hurt(Actor *b,int amount){
 if(b->dash>108)return;
 b->life=max(0,b->life-amount);b->flash=9;g.events|=8;
}
static void update(int t,int mask){
 Actor *a=&g.a[t],*b=&g.a[1-t];
 Class s=types[a->kind];
 int botSide=bot(t);
 if(botSide)mask=brain(t);
 if(a->cool)a->cool--;
 if(a->dash)a->dash--;
 if(a->flash)a->flash--;
 float dx=!!(mask&2)-!!(mask&1),dy=!!(mask&8)-!!(mask&4);
 float speed=s.speed*(botSide?.7f+.13f*g.level:1.f);
 if(dx&&dy)speed*=.7071f;
 if((mask&32)&&!a->dash&&(dx||dy)){
  a->dash=120;a->vx=dx*speed*3;a->vy=dy*speed*3;g.events|=64;
 }
 float x=clamp(a->x+(a->dash>110?a->vx:dx*speed),26,874);
 float y=clamp(a->y+(a->dash>110?a->vy:dy*speed),64,530);
 if(!blocked(x,a->y,20)||blocked(a->x,a->y,20))a->x=x;
 if(!blocked(a->x,y,20)||blocked(a->x,a->y,20))a->y=y;
 if(!(mask&16)||a->cool)return;
 float u=b->x-a->x,v=b->y-a->y,d=len(u,v);
 int p=pattern(t),radius=p==0?92:138;
 if(botSide&&(p==0||p==4)&&d>radius)return;
 a->cool=s.delay+(botSide?(2-g.level)*9:0);
 g.events|=4;
 if(p==0||p==4){if(d<=radius)hurt(b,s.damage);return;}
 if(d<1)d=1;
 float velocity=p==2?6:p==3?13:9;
 float aim=botSide?((int)(roll()%101)-50)*(.003f-.0013f*g.level):0;
 for(int j=p==5?-1:0;j<=(p==5?1:0);j++){
  float angle=j*.244f+aim;
  for(int i=0;i<SHOTS;i++)if(!g.shots[i].ttl){
   g.shots[i]=(Shot){a->x,a->y,(u-v*angle)*velocity/d,(v+u*angle)*velocity/d,t,s.damage,155};break;
  }
 }
}
void tick(int left,int right){
 if(!g.battle)return;
 if(g.rest){
  if(--g.rest)return;
  int t=g.outcome-1;
  if(t==2)g.board[g.dst].hp=0;
  else {
   Actor a=g.a[t];
   g.board[g.dst]=(Piece){a.kind,min(a.life,types[a.kind].hp)};
  }
  g.board[g.src].hp=0;g.battle=0;end_turn(1);return;
 }
 if(++g.timer<0)return;
 update(0,left);update(1,right);
 for(int i=0;i<SHOTS;i++){
  Shot *s=&g.shots[i];if(!s->ttl)continue;
  s->ttl--;s->x+=s->vx;s->y+=s->vy;
  Actor *b=&g.a[1-s->team];
  if(s->x<0||s->x>900||s->y<40||s->y>555||blocked(s->x,s->y,4))s->ttl=0;
  else if(len(s->x-b->x,s->y-b->y)<28){hurt(b,s->damage);s->ttl=0;}
 }
 // Sudden death puts a hard bound on stalemates.
 if(g.timer>=1800&&g.timer%15==0)for(int i=0;i<2;i++)g.a[i].life=max(0,g.a[i].life-6);
 if(!g.a[0].life||!g.a[1].life){
  g.outcome=g.a[0].life?1:g.a[1].life?2:3;g.rest=84;g.events|=128;
 }
}
