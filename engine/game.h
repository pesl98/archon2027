#pragma once
#define N 81
#define SHOTS 64
typedef struct { int kind,hp; } Piece;
typedef struct { int hp,range,fly,speed,delay,damage,pattern; } Class;
typedef struct { float x,y; int kind,life,max,cool,dash,flash; float vx,vy; } Actor;
typedef struct { float x,y,vx,vy; int team,damage,ttl; } Shot;
typedef struct {
 Piece board[N];
 int turn,ply,phase,direction,used[2],result,mode,level,trial;
 int src,dst,battle,timer,outcome,rest,events,quiet;
 unsigned seed;
 Actor a[2];
 Shot shots[SHOTS];
} Game;
extern Game g;
extern const Class types[16];
static inline int min(int a,int b){return a<b?a:b;}
static inline int max(int a,int b){return a>b?a:b;}
static inline int ab(int x){return x<0?-x:x;}
static inline int valid(int n){return (unsigned)n<N;}
static inline int side(int n){return !valid(n)||!g.board[n].hp?-1:g.board[n].kind/8;}
static inline int dist(int a,int b){return max(ab(a%9-b%9),ab(a/9-b/9));}
static inline unsigned roll(void){return (g.seed=g.seed*1664525u+1013904223u)>>8;}
int power(int n);
int terrain(int n);
int bot(int t);
void begin(int from,int to);
void end_turn(int combat);
int cell(int n); int hp(int n);
