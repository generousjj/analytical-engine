import assert from 'node:assert/strict'
import {PrismReader as R} from './reader.mjs'
import {PlateProgram as P} from './program.mjs'
for(const op of R.ops)assert.equal(R.decode(R.punch(op)).op,op)
for(let i=0;i<8;i++)for(const write of [false,true]){
 const key='V'+i;assert.deepEqual(R.decode(R.punch(key,write)),{key,write})
}
for(const holes of [[1,0],[1,0,0,1],[0,0,0,0],Array(10).fill(true),[1,0,0,0,0,0,0,0,1,1]])assert.throws(()=>R.decode(holes))
const p=new P(P.example);
assert.equal(p.operations.length,4);assert.equal(p.addresses.length,12);
for(const deck of [p.operations,p.addresses]){
 let last=0;
 for(let t=0;t<=p.duration;t+=.0625){
 const r=R.at(deck,t);
 assert(r.cursor>=last);last=r.cursor;
 if(r.angle>0){assert.equal(r.press,0);assert(!r.pins.some(Boolean))}
 if(r.phase==='Read')assert.deepEqual(R.decode(r.pins.map(n=>!n)),R.decode(r.face.holes));
 }
 assert.equal(last,deck.length)
}
for(const {start,variable} of p.cycles){
 const f=p.at(start+2);
 if(variable)assert.equal(f.readers[1].face,variable)
}
console.log('Card decoding, malformed punches, read windows, independent advance and clearance passed')
