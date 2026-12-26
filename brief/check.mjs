import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {events,run,baseline,fork} from './salary.mjs'
const a=run(baseline), b=fork(baseline,1,1), c=fork(baseline,1,2)
assert.deepEqual([a[3].close,b[3].close,c[3].close],[880000,-420000,1680000])
assert.equal(b[11].close-a[11].close,300000)
assert.equal(a[0].remaining,2200000)
assert.deepEqual({a,b,c},JSON.parse(readFileSync(new URL('golden.json',import.meta.url))))
for(const f of [()=>run([-1]),()=>run([3]),()=>run([0.1]),()=>run(Array(13).fill(0)),()=>fork(baseline,0,1),()=>fork(baseline,1,0)])assert.throws(f)
let count=0
function visit(p){
 if(p.length<12){events[p.length].slice(1).forEach((_,k)=>visit([...p,k]));return}
 const rows=run(p);count++
 assert.equal(rows[11].remaining,0)
 for(const r of rows)assert.equal(r.close,r.open+r.income+r.essentials+r.net+r.recurring)
}
visit([])
console.log(count,'salary paths checked',a[11].close,b[11].close,c[11].close)
