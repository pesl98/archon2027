const assert=require('node:assert/strict'),fs=require('node:fs');
const bytes=fs.readFileSync('web/core.wasm');
assert.deepEqual(bytes,Buffer.from(fs.readFileSync('web/core.js','utf8').split("'")[1],'base64'));
const E=new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports;
const I=E.info;
E.reset(2,1,0,42);
const board=Array.from({length:81},(_,i)=>i);
assert.equal(board.filter(i=>E.cell(i)>=0).length,36);
assert.equal(board.filter(E.power).length,5);
assert(!E.play(1,0,0));assert(!E.play(-1,4,0));
assert(E.play(1,4,0));assert(E.play(7,4,0));assert(I(4));
for(let i=0;i<3000&&I(4);i++)E.tick(16,0);
assert(!I(4));assert.equal(E.cell(4),1);assert.equal(I(2),4);
assert(E.play(36,36,4));assert.equal(I(2),1);
assert(E.play(44,43,3));assert.equal(E.cell(43),15);
assert(!E.play(36,36,4));assert(E.play(10,32,2));
assert(E.play(43,42,5)); // may only recall if a free adjacent square exists
let wins=[0,0,0,0],duels=0;
for(let seed=0;seed<144;seed++){
 E.reset(3,seed%3,0,seed);
 for(let turn=0;turn<401&&!I(3);turn++){
  let prev=I(1);E.think();
  if(I(4))duels++;
  for(let i=0;i<3000&&I(4);i++)E.tick(0,0);
  assert(!I(4));assert.equal(I(1),prev+1);
  for(let n of board)if(E.cell(n)>=0)assert(E.hp(n)>0&&E.hp(n)<=E.stat(E.cell(n),0));
 }
 assert(I(3));wins[I(3)]++
}
console.log({wins,duels})
