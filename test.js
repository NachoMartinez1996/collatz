'use strict';const assert=require('node:assert/strict'),C=require('./math.js');
function reference(n){let x=2n*n+1n;x=3n*x+1n;while(x%2n===0n)x/=2n;return (x-1n)/2n}
for(let n=0n;n<100000n;n++){const t=C.step(n).next;assert.equal(t,reference(n));if(n%2n===1n)assert(t>n);else if(n>0n)assert(4n*t<=3n*n)}
assert.deepEqual(C.orbit(7n).rows.map(x=>x.n),[7n,11n,17n,26n,2n,0n]);assert.equal(C.orbit(0n).status,'cero');assert.equal(C.orbit(7n,1).status,'límite');assert.deepEqual(C.blocks(C.orbit(7n).rows).map(x=>x.values.length-1),[3,2]);
for(let d=1;d<=12;d++){const M=2**d,cs=C.scan(d);for(const c of cs){if(!c.ok)continue;for(const k of [Number(c.kmin),Number(c.kmin)+1,1000]){let x=BigInt(2*(M*k+c.r)+1),x0=x;for(let t=1;t<=c.steps;t++)x=x%2n?(3n*x+1n)/2n:x/2n;assert(x<x0);assert.equal(x,c.A*BigInt(k)+c.B)}}}
assert.equal(C.scan(3).filter(c=>c.ok).length,5);assert.deepEqual(C.scan(4).filter(c=>!c.ok).map(c=>c.r),[3,7,13,15]);console.log('OK: 100.000 núcleos, órbitas y certificados modulares hasta 4096 clases.');
for(let m=0n;m<1000n;m++){const ps=C.predecessors(m,20);assert.equal(ps.length,m%3n===1n?0:20);for(const p of ps)assert.equal(C.step(p.n).next,m);for(let i=1;i<ps.length;i++)assert.equal(ps[i].n,4n*ps[i-1].n+2n)}
assert.deepEqual(C.predecessors(0n,5).map(p=>p.n),[0n,2n,10n,42n,170n]);for(let n=1n;n<10000n;n++){const {a,end}=C.exactDecrease(n);let m=n;for(let i=0;i<a;i++){assert.equal(4n*C.step(m).next,3n*m);m=C.step(m).next}assert.equal(m,end);assert.notEqual(4n*C.step(m).next,3n*m)}
for(let d=1;d<=12;d++){const t=C.refine(0,0n,d);assert.equal(t.covered,BigInt(C.scan(d).filter(c=>c.ok).length));assert.equal(t.leaves.reduce((s,l)=>s+(1n<<BigInt(d-l.d)),0n),t.total)}
const t=C.refine(0,0n,18);console.log('Árbol d=18:',t.nodes.length,t.covered.toString(),t.total.toString(),t.truncated);const inv=C.inverseTree(0n,5,4);for(const r of inv.rows.slice(1))assert.equal(C.step(r.n).next,r.parent);console.log('OK: mapa inverso, bloques de descenso exacto y refinamiento adaptativo.');

// Distancias: contraste independiente, incluyendo límites cortos.
for(const limit of [1,2,5,10,500]){const max=limit===500?20000:2000;const d=C.distanceLevels(max,limit);for(const r of d.rows){let n=r.n,j=0;while(n!==0n&&j<limit){n=reference(n);j++}assert.equal(r.distance,n===0n?j:null)}assert.equal(d.counts.reduce((s,p)=>s+p[1],0)+d.pending,max+1)}
console.log('OK: niveles de distancia y límites de exploración.');

// Parametrización inversa: todos los sufijos de longitud hasta 4 con exponentes 1..5.
let wordTests=0;function checkTail(tail,depth){const f=C.exponentFamily(tail);for(let t=0n;t<3n;t++){const a=f.first+t*f.period;if(a+BigInt(tail.reduce((s,a)=>s+a,0))>10000n)continue;const w=C.exponentWord([Number(a),...tail]);assert(w.integral);assert.equal(w.distance,f.j);for(let i=1;i<w.rows.length;i++){const r=w.rows[i];assert.equal(C.step(r.n).next,w.rows[i-1].n);assert.equal(C.step(r.n).divisions,r.a)}wordTests++}if(depth>0)for(let a=1;a<=5;a++)checkTail([...tail,a],depth-1)}checkTail([],4);assert.equal(C.exponentWord([2,4]).distance,1);assert.equal(C.exponentWord([1]).integral,false);console.log('OK: '+wordTests+' palabras de exponentes de familias inversas.');

// Cada palabra directa define exactamente una clase de núcleos; verificar fórmula y umbral.
let forwardTests=0;function checkForward(w,depth){if(w.length){const f=C.forwardWord(w);for(const k of [0n,1n,7n]){const initial=f.r+f.M*k;let n=initial;for(let i=0;i<w.length;i++){const t=C.step(n),p=f.trace[i];assert.equal(t.divisions,w[i]);n=t.next;assert.equal(p.A*(2n*initial+1n)+p.C,(2n*n+1n)*(1n<<BigInt(p.S)));if(k>=f.minK)assert.equal(n<initial,p.firstK!==null&&k>=p.firstK)}}forwardTests++}if(depth>0)for(let a=1;a<=5;a++)checkForward([...w,a],depth-1)}checkForward([],5);console.log('OK: '+forwardTests+' palabras directas y umbrales de descenso.');

// Partición exacta de núcleos que no descienden en los primeros j pasos.
for(const min of [1n,100n,10000n])for(const j of [1,2,3,5,8,10]){const t=C.resistantTree(j,min);assert.equal(t.completed,j);for(let n=min;n<min+1000n;n++){let v=n,ok=true;for(let i=0;i<j;i++){v=reference(v);if(v<n){ok=false;break}}const hits=t.rows.filter(r=>n%r.M===r.r&&(n-r.r)/r.M>=r.lo&&(r.hi===null||(n-r.r)/r.M<=r.hi)).length;assert.equal(hits,Number(ok))}}
assert(C.resistantTree(16,1n,10).truncated);console.log('OK: 18000 comprobaciones de familias resistentes.');

let suffixChecks=0;
for(let d=1;d<=10;d++){const seen=new Set();for(let r=0;r<2**d;r++){const f=C.binarySuffix(r.toString(2).padStart(d,'0'));assert(!seen.has(f.parity));seen.add(f.parity);for(const k of [0n,1n,5n]){let x=2n*(f.M*k+f.r)+1n;for(const row of f.rows){assert.equal(x,row.A*k+row.B);assert.equal(x%2n===1n,row.odd);x=x%2n?(3n*x+1n)/2n:x/2n}assert.equal(x,f.A*k+f.B);let n=f.M*k+f.r;for(const a of f.word){const z=C.step(n);assert.equal(z.divisions,a);n=z.next}assert(C.step(n).divisions>=f.nextAtLeast);suffixChecks++}for(const b of [0,1]){const g=C.binarySuffix(String(b)+r.toString(2).padStart(d,'0'));assert.equal(g.parity,f.parity+String(b?f.child1:f.child0))}}}
for(const w of [[1],[2],[1,2],[1,1,3],[2,1,2],[3,2,1]])for(let h=1;h<=5;h++){const p=C.periodicWord(w,h),f=C.forwardWord(Array.from({length:h},()=>w).flat());assert.equal(p.r,f.r);assert.equal(p.M,f.M);if(p.positiveCycle){let n=(p.fixed-1n)/2n;for(const a of w){const z=C.step(n);assert.equal(z.divisions,a);n=z.next}assert.equal(n,(p.fixed-1n)/2n)}}
console.log('OK: '+suffixChecks+' sufijos y 30 palabras periódicas.');

let decodeTests=0;for(let d=0;d<=11;d++){for(let r=0;r<2**d;r++){const bits=r.toString(2).padStart(d,'0'),code=d===0?'1':C.binarySuffix(bits).parity,f=C.decodeParity(code);assert.equal(f.r,BigInt(r));assert.equal(f.M,1n<<BigInt(d));decodeTests++}}
for(const mode of ['escape','alternating','thue','zero','one']){const p=C.growthPaths(40,mode);let old=0n;for(const row of p.rows){assert.equal(row.r%(1n<<BigInt(row.S-(row.b?3:2))),old);if(row.forced)assert(row.r>old);old=row.r;const f=C.forwardWord(p.word.slice(0,row.block*2));assert.equal(f.r,row.r);assert.equal(f.M,row.M);let n=row.r;for(const a of p.word.slice(0,row.block*2)){const s=C.step(n);assert.equal(s.divisions,a);n=s.next;assert(n>row.r)}}}
console.log('OK: '+decodeTests+' decodificaciones y 200 bloques de crecimiento.');

for(let m=0n;m<10000n;m++){const p=C.leastPredecessor(m);if(m%3n===1n)assert.equal(p,null);else{assert.equal(p,C.predecessors(m,1)[0].n);assert.equal(C.step(p).next,m)}}
let ternaryChecks=0;for(let d=1;d<=8;d++){const M=3**d;for(let r=0;r<M;r++){const c=C.inverseCertificate(d,r);for(const k of [c.kmin,c.kmin+1n,100n]){const initial=c.M*k+c.r;let m=initial;for(const row of c.trace.slice(1)){const old=m;m=C.leastPredecessor(m);assert.equal(m,row.A*k+row.B);assert.equal(C.step(m).next,old)}if(c.ok)assert(m<initial);ternaryChecks++}}}
let witnessChecks=0;for(let n=1n;n<=2000n;n++){const w=C.minimumWitness(n,20,10);if(w.ok){assert(w.smaller<n);for(let i=1;i<w.forward.length;i++)assert.equal(C.step(w.forward[i-1]).next,w.forward[i]);assert.equal(w.backward[0],w.forward.at(-1));for(let i=1;i<w.backward.length;i++)assert.equal(C.step(w.backward[i]).next,w.backward[i-1]);assert.equal(w.backward.at(-1),w.smaller);witnessChecks++}}
assert.equal(C.minimumWitness(15n,0,2).smaller,13n);assert.equal(C.minimumWitness(5n,0,1).smaller,3n);console.log('OK: '+ternaryChecks+' clases ternarias muestreadas y '+witnessChecks+' testigos mínimos.');

let mixedChecks=0;
for(const j of [1,2,3,5,7])for(const b of [0,1,2,3]){
 const s=C.mixedSieve(j,b);
 const index=new Map();for(const r of s.rows)index.set(r.word.join(',')+':'+r.r,r);
 for(let n=1n;n<=1000n;n++){
  let v=n,word=[],vals=[n],resists=true;
  for(let i=0;i<j;i++){const p=C.step(v);v=p.next;word.push(p.divisions);vals.push(v);if(v<n)resists=false}
  let expected=resists;
  if(expected)for(let i=0;i<=j;i++){let q=vals[i];for(let h=0;h<b+i;h++){q=C.leastPredecessor(q);if(q===null)break;if(q<n)expected=false}}
  const M=(1n<<BigInt(word.reduce((a,v)=>a+v,0)))*3n**BigInt(b),r=index.get(word.join(',')+':'+n%M);
  const k=r?(n-r.r)/r.M:0n,actual=!!r&&r.ok&&k>=r.lo&&(r.hi===null||k<=r.hi);
  assert.equal(actual,expected);mixedChecks++;
 }
 assert(s.mixedWeight<=s.initialWeight);assert(s.initialWeight<=s.directWeight);
 for(const r of s.rows.filter(r=>r.cert).slice(0,100)){const k=r.cert.oldLo,n=r.M*k+r.r;let v=n;for(let i=0;i<r.cert.i;i++)v=C.step(v).next;for(let h=0;h<r.cert.g;h++)v=C.leastPredecessor(v);assert.equal(v,r.cert.A*k+r.cert.B);assert(v<n||r.cert.oldHi!==null);}
}
console.log('OK: '+mixedChecks+' comparaciones de criba mixta.');

let branchChecks=0,branchExtra=0;
for(let n=1n;n<=2000n;n++){const w=C.branchingWitness(n,0,8);const g=C.minimumWitness(n,0,8);if(g.ok&&w.complete)assert(w.ok);if(w.ok){if(!g.ok)branchExtra++;assert(w.backward.at(-1)<n);for(let j=1;j<w.backward.length;j++)assert.equal(C.step(w.backward[j]).next,w.backward[j-1]);const f=C.witnessFamily(n,w),k=(n-f.r)/f.M;assert(k>=f.lo&&(f.hi===null||k<=f.hi));for(const z of [k,k+1n,f.lo]){if(f.hi!==null&&z>f.hi)continue;let v=f.M*z+f.r;for(const p of f.forward.slice(1)){v=C.step(v).next;assert.equal(v,p.A*z+p.B)}for(let i=1;i<f.backward.length;i++){const p=f.backward[i],q=p.A*z+p.B;assert.equal(C.step(q).next,v);v=q}assert(v<f.M*z+f.r)}}branchChecks++}
console.log('OK: '+branchChecks+' búsquedas inversas ramificadas; '+branchExtra+' testigos adicionales frente a la rama mínima.');

let quotientChecks=0,shorter=0;
for(let n=0n;n<=10000n;n++){const c=C.siblingCore(n);assert.equal(C.step(c.core).next,C.step(n).next);assert(c.core%4n!==2n);assert.equal(C.siblingCore(c.core).h,0);assert.equal(n,4n**BigInt(c.h)*c.core+2n*(4n**BigInt(c.h)-1n)/3n);const q=C.quotientOrbit(n,500),o=C.orbit(n,500);assert.equal(q.status,o.status);if(q.rows.length<o.rows.length)shorter++;for(let i=1;i<q.rows.length;i++){const r=q.rows[i];assert.equal(r.raw,C.step(q.rows[i-1].n).next);assert.equal(C.siblingCore(r.raw).core,r.n)}const l=C.localClassReduce(n);for(let i=1;i<l.rows.length;i++){const a=l.rows[i-1].n,b=l.rows[i].n;assert(b<a);assert(C.step(a).next===b||C.step(b).next===a||C.step(a).next===C.step(b).next)}quotientChecks++}
assert.equal(C.siblingCore(42n).core,0n);assert.equal(C.siblingCore(26n).core,1n);assert(C.compareClasses(7n,13n,500).meet!==null);console.log('OK: '+quotientChecks+' núcleos del cociente; '+shorter+' órbitas con menos pasos registrados.');

let rewriteChecks=0;
for(const [d,b] of [[4,1],[6,2],[8,3]]){
 const cat=C.rewriteCatalog(d,b,1);assert.equal(BigInt(cat.rules.length+cat.pending.length),cat.M);
 assert.equal(new Set([...cat.rules.map(w=>w.r),...cat.pending]).size,Number(cat.M));
 for(const w of cat.rules){for(const k of [w.kmin,w.kmin+1n,100n]){
 let v=w.M*k+w.r;const initial=v;
 for(const p of w.trace.slice(1)){const next=p.A*k+p.B;if(p.op==='F'){const z=C.step(v);assert.equal(z.next,next);assert.equal(z.divisions,p.a)}else if(p.op==='G'){assert.equal(C.predecessors(v,p.h+1).at(-1).n,next);assert.equal(C.step(next).next,v)}else if(p.op==='S'){assert.equal(v,4n*next+2n);assert.equal(C.step(v).next,C.step(next).next)}else throw Error('Operación no reconocida');v=next}
 assert(v>=0n&&v<initial);rewriteChecks++}}
 for(let n=1n;n<=500n;n++){const w=C.rewriteRun(n,cat);for(let i=1;i<w.rows.length;i++)assert(w.rows[i].n<w.rows[i-1].n);if(w.status==='cero')assert.equal(w.rows.at(-1).n,0n)}
}
console.log('OK: '+rewriteChecks+' certificados de reescritura muestreados.');

let adaptiveChecks=0;
for(const mode of ['balanced','binary','ternary']){
 const cat=C.adaptiveRewrite(8,3,3000,1,mode);assert.equal(cat.weight+cat.pendingWeight,cat.total);
 const coverage=new Uint8Array(Number(cat.total));
 for(const w of cat.rules){assert(C.verifyRewrite(w));const bad={...w,B:w.B+1n};assert(!C.verifyRewrite(bad));for(let r=Number(w.r);r<coverage.length;r+=Number(w.M))coverage[r]++;adaptiveChecks++}
 for(const p of cat.pending)for(let r=Number(p.r);r<coverage.length;r+=Number(p.M))coverage[r]++;
 assert(coverage.every(v=>v===1));
}
const acat=C.adaptiveRewrite(8,3,3000);
let compositions=0;
for(const w of acat.rules){for(const v of acat.rules){const c=C.composeRewrite(w,v);if(c){assert(C.verifyRewrite(c));compositions++;break}}}
assert(compositions>0);
const exact=C.composeRewrite(C.rewriteCertificate(3456n,495n),C.rewriteCertificate(12n,11n));
assert(exact);assert.equal(exact.A,1728n);assert.equal(exact.B,247n);
assert.equal(acat.weight,6477n);
const truncated=C.adaptiveRewrite(12,5,50);assert(truncated.truncated);assert.equal(truncated.weight+truncated.pendingWeight,truncated.total);
console.log('OK: '+adaptiveChecks+' certificados adaptativos verificados simbólicamente, particiones exactas y '+compositions+' composiciones.');

const target24=C.rewriteCertificate(24n,9n),pulled=C.pullbackWord([1,2,1,1,2],target24);
assert(pulled.compatible);assert(C.verifyRewrite(pulled.cert));assert.equal(pulled.cert.M,1024n);assert.equal(pulled.cert.r,813n);assert.equal(pulled.cert.A,729n);assert.equal(pulled.cert.B,579n);
let pullChecks=0;
const smallPull=C.adaptiveRewrite(4,1,3000);
for(const word of [[1],[2],[3],[1,1],[1,2],[2,1],[1,1,3],[1,2,1,1,2]])for(const v of smallPull.rules){const p=C.pullbackWord(word,v);for(let k=0n;k<2n*v.M;k++){const hit=(p.A*k+p.B-v.r)%v.M===0n;assert.equal(hit,p.compatible&&(k-p.c)%p.P===0n);pullChecks++}if(p.cert)assert(C.verifyRewrite(p.cert))}
const reuse=C.reuseCatalog(6,2,2,1,5);assert.equal(reuse.examined,720);assert.equal(reuse.reused.length,240);assert.equal(reuse.extra,0n);assert.equal(reuse.weight,6432n);assert.equal(reuse.directWeight,6477n);
const covReuse=new Uint8Array(Number(reuse.total));for(const v of [...reuse.base.rules,...reuse.reused,...reuse.pending])for(let i=Number(v.r);i<covReuse.length;i+=Number(v.M))covReuse[i]++;assert(covReuse.every(x=>x===1));for(const v of reuse.reused)assert(C.verifyRewrite(v));
console.log('OK: '+pullChecks+' congruencias de traslado y '+reuse.reused.length+' certificados reutilizados.');

const trans=C.translationRule([1,7],[7,1]);assert(trans.cert);assert.equal(trans.M,256n);assert.equal(trans.r,241n);assert.equal(trans.distance,7n);assert.equal(trans.cert.B,234n);
let transChecks=0;
for(let j=2;j<=5;j++)for(let S=j;S<=14;S++){const cat=C.translationSearch(j,S);const seen=new Set();for(const w of cat.rules){assert(C.verifyRewrite(w.cert));assert(!seen.has(w.r));seen.add(w.r);for(const k of [w.kmin,w.kmin+1n,100n]){let n=w.M*k+w.r,q=n-w.distance,a=n,b=q;for(const e of w.from){const s=C.step(a);assert.equal(s.divisions,e);a=s.next}for(const e of w.to){const s=C.step(b);assert.equal(s.divisions,e);b=s.next}assert.equal(a,b);assert(q<n);transChecks++}const cost=C.affineCost(w.M,w.r,w.cert.A,w.cert.B);assert.equal(cost.slopeNum,1n);assert.equal(cost.slopeDen,1n);assert.equal(cost.offsetNum,-w.distance);assert.equal(cost.offsetDen,1n)}}
for(let a=1;a<=10;a++)for(let b=a+1;b<=18;b++){const z=C.translationRule([a,b+1-a],[b,1]);assert.equal(z.ok,(b-a)%6===0)}
console.log('OK: '+transChecks+' muestras de traslaciones y clasificación de dos transiciones.');
