// Run the game with inert browser surfaces to check game logic offline.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const noop=()=>{};
const ctx={fillRect:noop,fillText:noop,beginPath:noop,arc:noop,stroke:noop,createLinearGradient:()=>({addColorStop:noop})};
const el={getContext:()=>ctx,style:{},classList:{toggle:noop},querySelector:()=>el};
const sandbox={document:{querySelector:()=>el,querySelectorAll:()=>[el,el],body:el},
 innerWidth:1200,innerHeight:800,requestAnimationFrame:noop,addEventListener:noop,setInterval:noop,
 matchMedia:()=>({matches:false}),assert,console};
for(const key of ['onblur','onresize','onkeydown','onkeyup'])sandbox[key]=null;
vm.runInNewContext(fs.readFileSync(__dirname+'/index.html','utf8').split('<script>')[1].split('</script>')[0]+`
board(0);
assert.equal(army.length,14);
assert(!moves(at(0)).includes(16)); // blocked by ally
assert(moves(at(8)).includes(10));
play(at(8),10);
assert.equal(turn,1);
assert.equal(score[0],0);
play(at(12),10);
arena();
assert.equal(fight.target,10);
local=true;
keys.add('KeyF');
for(let i=0;i<3500&&fight;i++)step(.01);
assert.equal(army.length,13);
assert.equal(at(10).t,0);
assert.equal(score[0],1);
assert.equal(round,2);
start();
play(at(8),10);play(at(12),10);
fight.time=30;step(.01);step(2);
assert.equal(at(10).t,0);
score=[9,8];turn=1;finish();assert.equal(winner,0);
start();local=false;
play(at(8),10);computer();
assert(fight||round===2);
if(fight){for(let i=0;i<3500&&fight;i++)step(.01)}
assert.equal(round,2);
start();army=army.filter(p=>p.t===1);finish();assert.equal(winner,1);
console.log('Movement, combat, timeout, CPU, scoring and victory checks passed.');
`,sandbox);
