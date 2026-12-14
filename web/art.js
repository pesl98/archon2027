'use strict';
const $=q=>document.querySelector(q), field=$('#field'), ctx=field.getContext('2d');
const gold='#fff28b',violet='#b6a2ff',ink='#110e22',team=['Dawn','Dusk'],color=[gold,violet];
const names=['Knight','Archer','Valkyrie','Golem','Unicorn','Phoenix','Djinni','Wizard',
 'Goblin','Manticore','Banshee','Troll','Basilisk','Dragon','Shifter','Sorceress'];
const attacks=['Melee','Bolt','Boulder','Light ray','Pulse','Triple shot','Mirror'];
const tiles=['#16162a','#284267','#2d827a','#82bd44','#cadf87','#faf6dd'];
const title=$('#logo').getContext('2d');
['1e11111e141211','1f04040404041f','1f10101e101010','1f040404040404','1e11111e11111e','0e11111111110e','1111111111110e','11191915131311','1e11111111111e'].forEach((g,i)=>g.match(/../g).forEach((r,y)=>{
 for(let x=0;x<5;x++)if(parseInt(r,16)&(16>>x)){
  title.fillStyle='#965425';title.fillRect(i*18+x*3,3+y*2,3,5);
  title.fillStyle=y<4?'#fff9ab':'#ffd765';title.fillRect(i*18+x*3,1+y*2,3,2)
 }
}));
// Hand-drawn 16-bit scanlines. The shaded edges are generated once per creature.
const designs=[
 '0780 0fc0 0380 07c2 07e2 0642 03c2 1fe2 3ff7 37fe 37c2 1fc0 06c0 0c60 0c60 1c70',
 '0000 0e40 1f20 3f90 0d08 0f08 0614 0ffc 1ffe 36d4 0608 0f08 1f90 1920 30c0 3860',
 '1000 18c2 0de2 4ff2 67a2 37e2 1fc2 6fff 37fe 1fc2 0f82 1fc0 3380 0300 0600 0c00',
 '0000 07c0 0fe0 0b60 67e6 ffff ffff ffff e7e7 effe 6ff6 0ff0 0e70 0e70 1e78 0000',
 '0001 0062 0074 00f8 01fc 41de 63ee 3fe0 7fc0 7fe0 ddb0 9988 3100 2200 6600 0000',
 '0080 4182 61c6 73ee 3bdc 9ff9 cff3 77ee 3ffc 0ff0 07e0 0bd0 1388 0640 0c20 1800',
 '0180 07e0 0ff0 0b50 07e0 67e6 ffff 9ff9 dffb 7ffe 0ff0 07e0 0380 01c0 0380 0f00',
 '0180 0300 0780 0fc6 1fe9 3ff6 09c4 0fc4 07c4 1ffe 3ffc 37c4 0fe4 1ff4 3ffc 300c',
 '0000 0060 41e0 63fc 3ff0 1bf0 0fe0 07c4 1ffe 3fc4 37e0 67f0 0c30 1830 3870 0000',
 '0c00 1200 2200 2002 21c7 13ff 0dfb 07ff 1ffe 3fc0 7f80 6680 4280 c3c0 0000 0000',
 '0180 03c0 07e0 0db0 0ff0 1ef8 3ffc 77ee e7e7 4ff2 1fd8 3f88 1fc0 0f00 1800 2000',
 '1008 1818 0ff0 1ff8 1b58 0ff0 3ffc 7ffe ffff eff7 cff3 9ff9 1c38 3838 787c 0000',
 '0000 0030 00fc 01be 00f8 0070 01e0 0780 1ff8 3ffc 381c 1ff8 03e0 1fc0 7800 0000',
 '0800 0c18 0e3c 0f3f 1fb6 3ffc 7ff8 51f0 03f8 27fc 3fce 1fc3 0c60 1860 3870 0000',
 '0180 03c0 07e0 0ff0 1bd8 1ff8 0ff0 47e2 67e6 3ffc 1ff8 0ff0 1db8 398c 2104 0000',
 '0810 0c30 07e0 0ff0 0b50 0ff0 47e2 eff7 ffff 77ee 0ff0 1ff8 3ffc 7ffe 6666 4202'
];
const images=designs.map((d,k)=>{
 const rows=d.split(' ').map(r=>parseInt(r,16)),cv=document.createElement('canvas');
 cv.width=cv.height=18;
 const p=cv.getContext('2d'),lit=(x,y)=>x>=0&&x<16&&(rows[y]&(32768>>x));
 for(let pass=0;pass<2;pass++)for(let y=0;y<16;y++)for(let x=0;x<16;x++)if(lit(x,y)){
  if(!pass){p.fillStyle='#0a0817';p.fillRect(x,y,3,3)}
  else{
   p.fillStyle=(!lit(x,y-1)?['#fffbd0','#d3caff']:!lit(x,y+1)?['#cb832c','#6341be']:['#ffe957','#9377ff'])[+(k>=8)];
   p.fillRect(x+1,y+1,1,1)
  }
 }
 return cv
});
ctx.imageSmoothingEnabled=false;
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function circle(x,y,r,c,width=0){
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
 if(width){ctx.lineWidth=width;ctx.strokeStyle=c;ctx.stroke()}else{ctx.fillStyle=c;ctx.fill()}
}
function text(s,x,y,size,c='#fff'){
 ctx.font='bold '+size+'px monospace';ctx.textAlign='center';ctx.fillStyle=c;ctx.fillText(s,x,y)
}
function sprite(k,x,y,scale,flip=false){
 ctx.save();ctx.translate(Math.round(x),Math.round(y));if(flip)ctx.scale(-1,1);
 ctx.drawImage(images[k],-9*scale,-9*scale,18*scale,18*scale);ctx.restore()
}
function ring(x,y,r,c){
 circle(x,y,r,'#170f32a0',7);circle(x,y,r,c,3);
 for(let i=0;i<4;i++){let a=Math.PI*i/2;rect(x+r*Math.cos(a)-3,y+r*Math.sin(a)-3,6,6,'white')}
}
function board(time){
 for(let n=0;n<81;n++){
  let x=n%9*100,y=Math.floor(n/9)*66,k=E.cell(n),col=tiles[E.terrain(n)];
  rect(x,y,100,66,col);rect(x,y,100,2,'#ffffff14');rect(x,y+64,100,2,'#0000001a');
  if(E.power(n))ring(x+50,y+33,(k<0?16:28)+Math.sin(time*3)*2,gold);
  if(k>=0){
   sprite(k,x+50,y+32+Math.sin(time*2+n)*1.3,3,k>=8);
   if(E.hp(n)<E.stat(k,0)){
    rect(x+23,y+58,54,6,ink);rect(x+25,y+59,50*E.hp(n)/E.stat(k,0),3,'#f97560')
   }
  }
  if(marks[n]){
   let c=k>=0&&!spell?'#ff3e53':'#02ebcf';
   rect(x+1,y+1,98,64,c+'45');ctx.strokeStyle=ink;ctx.lineWidth=6;ctx.strokeRect(x+5,y+5,90,56);
   ctx.strokeStyle=c;ctx.lineWidth=4;ctx.strokeRect(x+5,y+5,90,56);
   if(k<0){circle(x+50,y+33,8,ink);circle(x+50,y+33,5,c)}
  }
  if(n===selected||n===cursor){
   ctx.strokeStyle=ink;ctx.lineWidth=8;ctx.strokeRect(x+5,y+5,90,56);
   ctx.strokeStyle=n===selected?'#ffab29':'#fff';ctx.lineWidth=4;ctx.strokeRect(x+5,y+5,90,56)
  }
 }
}
function arena(time){
 const A=E.actor,tm=E.info(5);
 rect(0,0,900,594,'#101020');rect(0,43,900,508,tiles[E.terrain(E.info(8))]);
 rect(0,43,900,508,'#0e0a21b8');
 for(let i=0;i<900;i+=45)for(let y=51;y<550;y+=45)rect(i,y,3,3,'#ffffff25');
 for(let r of [92,96,225])circle(450,297,r,'#ffffff22',2);
 for(let i=0;i<4;i++){
  let x=E.rock(i,0),y=E.rock(i,1);
  if(!E.rock(i,2)){circle(x,y,30,'#ffffff55',2);continue}
  circle(x,y+7,31,'#0e0b24');circle(x,y,30,'#837ea4');circle(x,y,24,'#484266');
  text('✦',x,y+10,30,'#cec9ee')
 }
 for(let t=0;t<2;t++){
  let x=A(t,0),y=A(t,1),k=A(t,2),life=A(t,3),col=color[t],left=t?520:20;
  text(names[k]+'  '+life+' / '+A(t,4),left+180,22,18,col);
  rect(left,29,360,7,'#524956');rect(left,29,360*life/A(t,4),7,col);
  text(A(t,6)?'Dash '+(A(t,6)/60).toFixed(1)+'s':'Dash ready',left+180,579,18,col);
  if(!life)continue;
  if(A(t,7)||A(t,6)>108)ring(x,y,35,'#fff');
  let kind=E.stat(k,3);if(kind===6)kind=E.stat(A(0,2),3);
  if((kind===0||kind===4)&&A(t,5)>0)circle(x,y,kind?138:92,col+'88',3);
  sprite(k,x,y+2*Math.sin(time*7),4,x>A(1-t,0))
 }
 for(let i=0;i<64;i++){
  let x=E.shot(i,0);if(x<0)continue;
  let y=E.shot(i,1),col=color[E.shot(i,2)];circle(x,y,14,col+'45');circle(x,y,8,col);circle(x,y,4,'white')
 }
 text(tm>1800?'OT':Math.min(30,Math.ceil(30-tm/60)),450,29,24,gold);
 if(tm<0||E.info(14)){
  rect(0,243,900,108,'#100d23ef');
  text(tm<0?'READY  '+Math.ceil(-tm/60):['','DAWN WINS','DUSK WINS','BOTH FALL'][E.info(6)],450,291,35,gold);
  text(tm<0?'Hold fire to attack  •  Dash to evade':'Returning to the board',450,326,21)
 }
}
