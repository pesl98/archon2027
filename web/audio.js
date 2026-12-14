'use strict';
let audio,enabled=true,beat=0;
function wake(){
 if(!enabled||!window.AudioContext)return;
 audio??=new AudioContext();
 if(audio.state==='suspended')audio.resume()
}
addEventListener('pointerdown',wake);addEventListener('keydown',wake);
$('#sound').onclick=()=>{
 enabled=!enabled;$('#sound').textContent=enabled?'♫ On':'♫ Off';
 if(enabled)wake();else audio?.suspend()
};
function tone(f,end,duration,shape='triangle',delay=0){
 if(!audio||!enabled)return;
 const t=audio.currentTime+delay,o=audio.createOscillator(),v=audio.createGain();
 o.type=shape;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(shape==='square'?.023:.095,t+.012);
 v.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(v).connect(audio.destination);o.start(t);o.stop(t+duration)
}
function sounds(e){
 if(e&1)tone(280,490,.18);
 if(e&2)tone(500,55,.8,'square');
 if(e&4)tone(640,90,.12,'square');
 if(e&8)tone(155,30,.19,'sawtooth');
 if(e&16)[392,494,587,784].forEach((f,i)=>tone(f,f,.6,'sine',i*.07));
 if(e&32)[330,392,494,659,784,988].forEach((f,i)=>tone(f,f,.83,'triangle',i*.16));
 if(e&64)tone(175,860,.2);
 if(e&128)tone(100,480,.53)
}
setInterval(()=>{
 if(!audio||dialog.open||document.hidden||E.info(3))return;
 let n=[0,7,12,15,12,7,14,7,-4,3,8,12,8,3,7,10][beat++%16];
 let f=110*2**(n/12);tone(f,f,.66,'sine');
 if(beat%4===1)tone(f/2,f/2,1.3);
 if(E.info(4))tone(116,35,.23)
},355)
