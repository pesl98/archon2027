'use strict';
// Local-file builds use the byte-identical embedded copy. No HTTP server needed.
const E=new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(atob(binary),s=>s.charCodeAt(0)))).exports;
const dialog=$('#dialog'),I=E.info,keys=new Set(),marks=new Uint8Array(81);
let selected=-1,spell=0,cursor=-1,drag=null,buttons=0,clock=0,delay=0,last=0,prevPad=0;
const spells=['','Heal','Blink','Exchange','Reverse','Recall'];
const prompts=['','Select a wounded ally','Select an ally, then an empty tile outside a power point','Select two allies to swap','Confirm at your spellcaster','Select a free tile next to your spellcaster'];
const keyboard=[['KeyA','KeyD','KeyW','KeyS','KeyF','KeyG'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyK','KeyL']];
function clear(){drag=null;buttons=0;keys.clear()}
function reset(mode=1,level=1,trial=0){
 E.reset(mode,level,trial,Math.random()*4294967296);cursor=-1;clear();sync()
}
function sync(){
 selected=-1;spell=0;marks.fill(0);delay=I(9)===3?.38:.86;
 const duel=I(4),result=I(3),t=I(0);
 document.body.classList.toggle('duel',!!duel);
 for(let i=0;i<2;i++){
  let n=0,p=0;
  for(let j=0;j<81;j++)if(E.cell(j)>=0&&(E.cell(j)>>3)===i){n++;p+=E.power(j)}
  $(i?'#moon':'#sun').textContent=(i===t?'▶ ':'')+team[i]+' '+n+'  ✦ '+p+'/5'
 }
 $('#round').textContent=duel?'DUEL':('Round '+(1+(I(1)>>1))+' · '+['Night','Blue','Teal','Green','Lime','Day'][I(2)]+(I(13)>0?' ↑':' ↓'));
 $('#magic').disabled=!!(duel||result||E.bot(t)||E.caster()<0);
 $('#hint').textContent=result?['','Dawn wins','Dusk wins','Draw'][result]:duel?
 (matchMedia('(pointer:coarse)').matches?'Drag to move · Hold Fire · Dash while moving':I(9)===2?'WASD / F / G   •   Arrows / K / L':(I(9)===0?'Arrows · K fire · L dash':I(9)===3?'Spectator mode':'WASD · F fire · G dash')):
 E.bot(t)?team[t]+' is thinking…':team[t]+' to move · Select a unit';
 if(result)popup('<h2>'+$('#hint').textContent+'</h2><p>Match over after '+I(1)+' turns.</p><button id="again">Rematch</button><button id="choose">New match</button>',()=>{
  $('#again').onclick=()=>{dialog.close();reset(I(9),I(10),I(11))};$('#choose').onclick=menu
 })
}
function select(n){
 selected=n;marks.fill(0);
 if(n<0){sync();return}
 let k=E.cell(n);
 for(let j=0;j<81;j++)marks[j]=E.legal(n,j,spell);
 $('#hint').textContent=spell?prompts[spell]:names[k]+' · '+E.hp(n)+'/'+E.stat(k,0)+' HP · '+(E.stat(k,2)?'Fly ':'Walk ')+E.stat(k,1)+' · '+attacks[E.stat(k,3)];
 tone(440,660,.14)
}
function pick(n){
 if(I(4)||I(3)||E.bot(I(0))||n<0||n>80||dialog.open)return;
 if(spell===1&&E.legal(n,n,1)){E.play(n,n,1);sync();return}
 if(marks[n]&&E.play(selected,n,spell)){clear();sync();return}
 if(spell===1||spell===4||spell===5)return;
 if(E.cell(n)>=0&&(E.cell(n)>>3)===I(0)&&n!==selected)select(n);else sync()
}
function popup(html,bind){
 clear();dialog.innerHTML=html+'<button id="close">Close</button>';$('#close').onclick=()=>dialog.close();
 bind?.();if(!dialog.open)dialog.showModal()
}
function menu(){
 popup('<h2>New match</h2><label>Play as<select id="mode"><option value="1">Dawn vs CPU</option><option value="0">Dusk vs CPU</option><option value="2">Two players</option><option value="3">CPU vs CPU</option></select></label>'+
 '<label>CPU skill<select id="level"><option>Apprentice</option><option selected>Adept</option><option>Master</option></select></label>'+
 '<label>Formation<select id="trial"><option>Full armies</option><option>Open ranks</option><option>Dawn outnumbered</option><option>Dawn’s last stand</option></select></label>'+
 '<p>Starting a match replaces the current game.</p><button id="go">Start match</button>',()=>{
 $('#mode').value=I(9);$('#level').selectedIndex=I(10);$('#trial').selectedIndex=I(11);
 $('#go').onclick=()=>{dialog.close();reset(+$('#mode').value,$('#level').selectedIndex,$('#trial').selectedIndex)}
 })
}
function magic(){
 if($('#magic').disabled)return;
 popup('<h2>Spellbook</h2><p>Each spell costs a turn and can be used once. Your spellcaster must survive.</p>'+spells.slice(1).map((s,i)=>'<p><button data-s="'+(i+1)+'" '+(I(12)&(2<<i)?'disabled':'')+'>'+s+'</button> '+['Restore a wounded ally.','Move an ally to an empty ordinary tile.','Swap two friendly units.','Invert the light cycle.','Call a foot soldier beside your caster, up to 18 units.'][i]+'</p>').join(''),()=>{
  for(let b of dialog.querySelectorAll('[data-s]'))b.onclick=()=>{
   dialog.close();sync();spell=+b.dataset.s;
   if(spell>=4)select(E.caster());
   if(spell===1)for(let i=0;i<81;i++)marks[i]=E.legal(i,i,1);
   $('#hint').textContent=prompts[spell]+' · Esc cancels'
  }
 })
}
function guide(){
 popup('<h2>Field guide</h2><p><b>Win</b> by occupying all five glowing power points or eliminating the other army. A match draws after 100 turns without combat or 400 total turns.</p>'+
 '<p><b>Move</b> by selecting a piece and then a highlighted tile. Walkers move orthogonally around obstacles. Fliers cross units and move diagonally. Red targets start duels.</p>'+
 '<p><b>Light</b> gives Dawn up to 35 extra health in combat. Darkness favours Dusk. Coloured tiles change after each round. Wounds persist. Units recover 3 HP per round or 12 on a power point.</p>'+
 '<p><b>Combat</b> · Dawn uses WASD, F to attack and G to dash. Dusk uses arrows, K and L. Hold attack to auto-aim. Knights and goblins must get close. Pillars block shots and fade periodically. After 30 seconds both lose health.</p>'+
 '<p><b>Gamepad</b> · D-pad selects tiles, A confirms, B cancels. In duels use left stick, A to attack, B to dash. Touch users drag to move and hold Fire. Escape cancels a spell or pauses play.</p>')
}
$('#book').onclick=guide;$('#new').onclick=menu;$('#magic').onclick=magic;
function tile(e){
 let r=field.getBoundingClientRect();
 return Math.floor((e.clientX-r.left)*9/r.width)+9*Math.floor((e.clientY-r.top)*9/r.height)
}
field.onpointerdown=e=>{
 if(!I(4)){cursor=-1;pick(tile(e));return}
 field.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,mask:0}
};
field.onpointermove=e=>{
 if(drag?.id===e.pointerId)drag.mask=directions((e.clientX-drag.x)/24,(e.clientY-drag.y)/24);
 else if(e.pointerType==='mouse')cursor=tile(e)
};
field.onpointerleave=()=>cursor=-1;
field.onlostpointercapture=()=>drag=null;
document.querySelectorAll('#touch button').forEach((b,i)=>{
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);buttons|=16<<i};
 b.onlostpointercapture=()=>buttons&=~(16<<i)
});
function navigate(m){
 if(m&32){sync();return}
 if(cursor<0)cursor=I(0)?43:37;
 else{
  let x=cursor%9,y=Math.floor(cursor/9);
  cursor=Math.min(8,Math.max(0,x+!!(m&2)-!!(m&1)))+9*Math.min(8,Math.max(0,y+!!(m&8)-!!(m&4)))
 }
 if(m&16)pick(cursor)
}
onkeydown=e=>{
 if(dialog.open)return;
 wake();keys.add(e.code);
 if(e.code==='Escape'){e.preventDefault();if(selected>=0||spell)sync();else guide();return}
 if(e.code.startsWith('Arrow'))e.preventDefault();
 if(!I(4)){
  let i=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].indexOf(e.code);
  if(i>=0){e.preventDefault();navigate(1<<i)}
 }
};
onkeyup=e=>keys.delete(e.code);
onblur=()=>{clear();if(I(4)&&!dialog.open&&I(9)!==3)guide()};
function directions(x,y){return +(x<-.32)|((x>.32)<<1)|((y<-.32)<<2)|((y>.32)<<3)}
function pad(g){
 if(!g)return 0;
 let bits=directions(g.axes[0],g.axes[1]);
 [14,15,12,13,0,1].forEach((j,i)=>{if(g.buttons[j]?.pressed)bits|=1<<i});
 return bits
}
function frame(now){
 let dt=Math.min(.1,(now-last)/1000);last=now;
 if(!dialog.open&&!I(3)){
  let pads=navigator.getGamepads?.()||[],p=pad(pads[0]),rising=p&~prevPad;prevPad=p;
  if(I(4)){
   const input=keyboard.map((list,t)=>list.reduce((v,k,i)=>v|(keys.has(k)?1<<i:0),0));
   input[I(9)===0?1:0]|=p|buttons|(drag?.mask||0);input[1]|=pad(pads[1]);
   clock+=dt;
   while(clock>=1/60&&I(4)){E.tick(...input);clock-=1/60}
   if(!I(4)){clear();sync()}
  }else if(E.bot(I(0))){if((delay-=dt)<=0){E.think();sync()}}
  else if(rising)navigate(rising)
 }
 sounds(E.sounds());
 if(I(4))arena(now/1000);else board(now/1000);
 requestAnimationFrame(frame)
}
reset();requestAnimationFrame(frame)
