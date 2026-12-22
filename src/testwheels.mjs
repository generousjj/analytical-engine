import {WheelWindow as W} from './wheels.mjs'
import {Journey} from './path.mjs'
import {PlateProgram as P} from './program.mjs'
import {SignedSeries as S} from './signed.mjs'
import {WheelProduct as M} from './product.mjs'
import assert from 'node:assert/strict'
for(const [m,targets,expected] of [
 [new Journey('99','1'),['V0'],'100'],
 [new P(P.example),['V0'],'30'],
 [new P(P.large),['V4'],'7'+'0'.repeat(39)],
 [new P('V1=19\nV2=-2\nV1/V2->V6'),['V6'],'−9'],
 [new S([['+','7'],['-','8']]),['V1'],'−1'],
 [new M(),['V3','V2'],'42900'],
 [new M('-999','999'),['V3','V2'],'−998001'],
 [new M('9'.repeat(40),'9'.repeat(40),40),['V3','V2'],String(BigInt('9'.repeat(40))**2n)],
 [new M('0','3',3,true),['V2'],'0']
]){
 const frame=m.at(1e5);frame.destinations=targets;
 const w=new W(frame);assert.equal(w.number,expected);
 assert.ok(w.read(w.leading).figures.includes(w.magnitude[0]));
 const seen=new Set(),history=[];
 let page=w.read(0);
 for(let i=0;i<=30;i++){
 history.push(page.first);for(let j=page.first;j<page.first+page.count;j++)seen.add(j);
 if(page.next===null)break;
 page=w.read(page.next)
 }
 assert.equal(seen.size,w.values.length);
 while(page.prev!==null){
 assert.equal(page.first,history.pop());page=w.read(page.prev)
 }
 assert.deepEqual(history,[0]);
 assert.equal(page.first,0)
}
console.log('Destination wheel decoding passed for addition, signed values, programs, division and 80-digit products')
