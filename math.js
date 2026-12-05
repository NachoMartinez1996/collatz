/* CollatzLab · exact arithmetic; no external dependencies. */
(function(root){
'use strict';
const v2=x=>{if(x<=0n)throw Error('Se requiere un entero positivo.');let a=0;while(x%2n===0n){x/=2n;a++}return {a,q:x}};
function step(n){if(n<0n)throw Error('Núcleo negativo');const {a,q}=v2(3n*n+2n);return {next:(q-1n)/2n,s:a,divisions:a+1}}
function orbit(n,limit=1000){const rows=[],seen=new Set();let status='límite';for(let i=0;i<=limit;i++){const t=step(n);rows.push({n,x:2n*n+1n,p:n+1n,...t});if(n===0n){status='cero';break}if(seen.has(n)){status='repetición';break}seen.add(n);if(i===limit)break;n=t.next}return {rows,status}}
function blocks(rows){const out=[];for(let i=1;i<rows.length;i++){const type=rows[i].n>rows[i-1].n?'Aumento':rows[i].n<rows[i-1].n?'Disminución':'Igual';let b=out.at(-1);if(!b||b.type!==type){b={type,values:[rows[i-1].n]};out.push(b)}b.values.push(rows[i].n)}return out}
// On the original integers use the shortcut T: odd -> (3x+1)/2, even -> x/2.
// A class of nuclei n = 2^d k+r maps to x = 2^(d+1) k+2r+1.
// A and B are exact, and parity is uniform iff A is even.
function certificate(d,r,limit=200){const m=1n<<BigInt(d),R=BigInt(r);if(R<0n||R>=m)throw Error('Residuo fuera de rango');const A0=2n*m,B0=2n*R+1n,kmin=R===0n?1n:0n;let A=A0,B=B0;const trace=[{A,B,rule:'Inicio'}];for(let t=1;t<=limit;t++){if(A%2n!==0n)return {ok:false,reason:'Paridad no uniforme; subdividir',trace,kmin};const odd=B%2n===1n;A=(odd?3n*A:A)/2n;B=(odd?3n*B+1n:B)/2n;trace.push({A,B,rule:odd?'(3x+1)/2':'x/2'});if(A<=A0&&(A-A0)*kmin+B-B0<0n)return {ok:true,trace,kmin,steps:t,A,B}}return {ok:false,reason:'Límite de pasos',trace,kmin}}
function scan(d){return Array.from({length:2**d},(_,r)=>({r,...certificate(d,r)}))}
// All preimages of m: (2^s(2m+1)-2)/3, with s in one parity class.
function predecessors(m,count=12,offset=0){if(m<0n)throw Error('Núcleo negativo');const q=2n*m+1n;if(q%3n===0n)return [];const first=q%3n===1n?1:0;return Array.from({length:count},(_,i)=>{const s=first+2*(i+offset);return {s,n:((1n<<BigInt(s))*q-2n)/3n}})}
function inverseTree(m,depth=3,branch=4,cap=2000){const rows=[{n:m,depth:0,parent:null,s:null}],seen=new Set([m]);let truncated=false;for(let i=0;i<rows.length;i++){const r=rows[i];if(r.depth>=depth)continue;for(const p of predecessors(r.n,branch)){if(seen.has(p.n))continue;if(rows.length>=cap){truncated=true;return {rows,truncated}}seen.add(p.n);rows.push({n:p.n,depth:r.depth+1,parent:r.n,s:p.s})}}return {rows,truncated}}
// Refine only unresolved residue classes; retained leaves partition the selected class.
function refine(d,r,maxDepth,cap=20000){r=BigInt(r);if(d<0||maxDepth<d||maxDepth>24)throw Error('Profundidad inválida');const queue=[{d,r}],leaves=[],nodes=[];let covered=0n;const unit=l=>1n<<BigInt(maxDepth-l.d);for(let i=0;i<queue.length;i++){const item=queue[i],c=certificate(item.d,item.r),node={...item,...c};nodes.push(node);if(c.ok){leaves.push(node);covered+=unit(node)}else if(item.d<maxDepth&&queue.length+2<=cap){queue.push({d:item.d+1,r:item.r},{d:item.d+1,r:item.r+(1n<<BigInt(item.d))})}else{leaves.push(node)}}const total=1n<<BigInt(maxDepth-d);return {nodes,leaves,covered,total,truncated:leaves.some(l=>!l.ok&&l.d<maxDepth)}}
function exactDecrease(n){if(n===0n)return {a:0,q:0n,end:0n};const a=Math.floor(v2(n).a/2),q=n/(4n**BigInt(a));return {a,q,end:3n**BigInt(a)*q}}
function distanceLevels(max,limit=500){
 if(!Number.isInteger(max)||max<0||max>20000||!Number.isInteger(limit)||limit<1||limit>1000)throw Error('Límites inválidos');
 const known=new Map([[0n,0]]),rows=[],counts=new Map();
 for(let i=0;i<=max;i++){
  let n=BigInt(i),path=[],seen=new Set(),distance=null;
  while(true){
   if(known.has(n)){const d=known.get(n);if(path.length+d<=limit)distance=path.length+d;break}
   if(path.length>=limit||seen.has(n))break;
   seen.add(n);path.push(n);n=step(n).next;
  }
  if(distance!==null){for(let j=0;j<path.length;j++)known.set(path[j],distance-j);counts.set(distance,(counts.get(distance)||0)+1)}
  rows.push({n:BigInt(i),distance});
 }
 return {rows,counts:[...counts].sort((a,b)=>a[0]-b[0]),pending:rows.filter(r=>r.distance===null).length};
}
const powMod=(b,e,m)=>{let r=1n;while(e>0n){if(e%2n)r=r*b%m;b=b*b%m;e/=2n}return r};
function exponentFamily(tail){
 if(!Array.isArray(tail)||tail.length>29||tail.some(a=>!Number.isInteger(a)||a<1||a>2000))throw Error('Hasta 29 exponentes entre 1 y 2000.');
 const j=tail.length+1,M=3n**BigInt(j),inv2=(M+1n)/2n;
 let target=1n,inv=1n,p=1n;
 for(const a of tail){inv=inv*powMod(inv2,BigInt(a),M)%M;p*=3n;target=(target+p*inv)%M}
 let r=0n,period=2n,mod=3n;
 for(let k=2;k<=j;k++){mod*=3n;let found=false;for(let t=0n;t<3n;t++){const candidate=r+t*period;if(powMod(2n,candidate,mod)===target%mod){r=candidate;found=true;break}}if(!found)throw Error('No se encontró el exponente');period*=3n}
 const first=r>=4n?r:r+((4n-r+period-1n)/period)*period;
 return {j,M,target,r,period,first};
}
function exponentWord(exponents){
 if(!Array.isArray(exponents)||exponents.length<1||exponents.length>30||exponents.some(a=>!Number.isInteger(a)||a<1||a>10000)||exponents.reduce((s,a)=>s+a,0)>10000)throw Error('Se requieren 1–30 exponentes positivos con suma máxima 10.000.');
 let numerator=1n,denominator=1n,x=1n,rows=[{a:null,x,n:0n}],bad=null;
 for(let i=0;i<exponents.length;i++){const a=exponents[i];numerator=(numerator<<BigInt(a))-denominator;denominator*=3n;if(bad!==null)continue;const v=(x<<BigInt(a))-1n;if(v%3n!==0n){bad=i+1;continue}x=v/3n;rows.push({a,x,n:(x-1n)/2n})}
 const integral=numerator%denominator===0n;
 const distance=integral?exponents.length-rows.slice(1).filter(r=>r.x===1n).length:null;
 return {numerator,denominator,integral,rows,bad,distance};
}
function forwardWord(word){
 if(!Array.isArray(word)||word.length<1||word.length>100||word.some(a=>!Number.isInteger(a)||a<1||a>1000)||word.reduce((s,a)=>s+a,0)>2000)throw Error('Ingresá 1–100 exponentes positivos, suma máxima 2000 y máximo individual 1000.');
 let S=0,A=1n,C=0n;const prefixes=[];
 for(const a of word){C=3n*C+(1n<<BigInt(S));A*=3n;S+=a;prefixes.push({S,A,C})}
 const M=1n<<BigInt(S),Q=2n*M;
 // Invert odd A modulo Q by Newton iteration, doubling the precision.
 let inv=1n;for(let b=1;b<=S;b*=2)inv=(inv*(2n-A*inv))&(Q-1n);
 const xres=((M-C)*inv)&(Q-1n),r=(xres-1n)/2n;
 const minK=r===0n?1n:0n,xmin=2n*(r+M*minK)+1n;
 const trace=prefixes.map(p=>{const den=1n<<BigInt(p.S),gap=den-p.A;
  const firstX=2n*r+1n;
  let firstK=null;
  if(gap>0n){const diff=p.C-gap*firstX;firstK=diff<0n?0n:diff/(2n*M*gap)+1n;if(firstK<minK)firstK=minK}
  return {...p,gap,firstK,universal:firstK===minK,atMin:(p.A*xmin+p.C)/den};
 });
 return {S,M,r,minK,trace,universal:trace.some(p=>p.universal),firstCertified:trace.findIndex(p=>p.universal)+1};
}
function resistantTree(depth,minN=1n,cap=20000){
 if(!Number.isInteger(depth)||depth<1||depth>16||typeof minN!=='bigint'||minN<1n||!Number.isInteger(cap)||cap<1||cap>20000)throw Error('Límites inválidos.');
 const xmin=2n*minN+1n;let num=1n,den=1n,bound=0;const bounds=[0];
 for(let j=1;j<=depth;j++){num*=3n*xmin+1n;den*=xmin;while((den<<BigInt(bound+1))<=num)bound++;bounds.push(bound)}
 let active=[{word:[],S:0,M:1n,r:0n,lo:minN,hi:null}],levels=[],visited=0,truncated=false;
 for(let j=1;j<=depth;j++){
  const next=[];let stop=false;
  for(const parent of active){for(let a=1;a<=bounds[j]-parent.S;a++){
   if(visited>=cap){stop=true;break}visited++;
   const word=[...parent.word,a],f=forwardWord(word),lo=minN>f.r?(minN-f.r+f.M-1n)/f.M:0n;
   let hi=null;for(const p of f.trace)if(p.firstK!==null){const h=p.firstK-1n;if(hi===null||h<hi)hi=h}
   if(hi!==null&&hi<lo)continue;
   next.push({word,S:f.S,M:f.M,r:f.r,lo,hi});
  }if(stop)break}
  if(stop){truncated=true;break}
  active=next;
  const scale=active.reduce((m,r)=>Math.max(m,r.S),0),weight=active.reduce((s,r)=>s+(r.hi===null?1n<<BigInt(scale-r.S):0n),0n);
  const finiteCount=active.reduce((s,r)=>s+(r.hi===null?0n:r.hi-r.lo+1n),0n);
  levels.push({j,bound:bounds[j],families:active.length,infinite:active.filter(r=>r.hi===null).length,finiteCount,weight,denominator:1n<<BigInt(scale)});
 }
 return {levels,rows:active,visited,truncated,completed:levels.length};
}
function binarySuffix(bits){
 if(typeof bits!=='string'||!/^[01]{1,512}$/.test(bits))throw Error('Ingresá entre 1 y 512 bits, incluidos los ceros iniciales.');
 const d=bits.length,M=1n<<BigInt(d),r=BigInt('0b'+bits),kmin=r===0n?1n:0n;
 let A=2n*M,B=2n*r+1n,oddAt=0,word=[],parities=[],rows=[],firstDescent=null;
 for(let t=0;t<=d;t++){
  const odd=B%2n===1n;parities.push(odd?'1':'0');
  if(t>0&&odd){word.push(t-oddAt);oddAt=t}
  const diff=(A-2n*M)*kmin+B-(2n*r+1n);
  const universal=t>0&&A<=2n*M&&diff<0n;
  if(universal&&firstDescent===null)firstDescent=t;
  rows.push({t,A,B,odd,universal});
  A=odd?3n*A/2n:A/2n;B=odd?(3n*B+1n)/2n:B/2n;
 }
 return {d,M,r,kmin,parity:parities.join(''),word,nextAtLeast:d-oddAt+1,A,B,rows,firstDescent,child0:Number(B%2n),child1:Number((B+A)%2n)};
}
function periodicWord(word,repeats=3){
 if(!Number.isInteger(repeats)||repeats<1||repeats>100)throw Error('Repeticiones entre 1 y 100.');
 const f=forwardWord(word),p=f.trace.at(-1),D=1n<<BigInt(p.S),den=D-p.A,num=p.C;
 const bits=p.S*repeats;if(bits>2000)throw Error('La longitud binaria total no puede superar 2000.');
 const M=1n<<BigInt(bits),mask=M-1n;let inv=1n;
 for(let b=1;b<bits;b*=2)inv=(inv*(2n-den*inv))&mask;
 const r=(((num-den)/2n)*inv)&mask;
 const fixed=num%den===0n?num/den:null;
 return {A:p.A,C:num,D,den,num,bits,M,r,fixed,positiveCycle:fixed!==null&&fixed>0n};
}
function decodeParity(code){
 if(typeof code!=='string'||!/^1[01]{0,511}$/.test(code))throw Error('Código de 1 a 512 paridades que comienza en 1.');
 let r=0n,M=1n,A=3n,B=2n,h=1,U=1n;const rows=[{i:0,bit:1,r,M,added:null}];
 // T^i(2(Mk+r)+1)=A k+B, before matching the parity at i>=1.
 for(let i=1;i<code.length;i++){
  const bit=Number(code[i]),b=Number((B%2n+2n)%2n)^bit;
  r+=BigInt(b)*M;M*=2n;B+=A*BigInt(b);
  if(bit){U=3n*U+(1n<<BigInt(i));h++}
  rows.push({i,bit,r,M,added:b});
  B=bit?(3n*B+1n)/2n:B/2n;A=bit?3n*A:A;
 }
 return {r,M,bits:r.toString(2).padStart(code.length-1,'0').slice(code.length===1?1:0),rows,h,U};
}
function growthPaths(blocks=12,mode='escape'){
 if(!Number.isInteger(blocks)||blocks<1||blocks>100||!['escape','alternating','thue','zero','one'].includes(mode))throw Error('Parámetros inválidos.');
 let word=[],r=0n,rows=[],stage=1,phase=0;
 for(let i=0;i<blocks;i++){
  const w0=[...word,1,1],w1=[...word,1,2];
  // Compute the residues using the parity code directly; forwardWord limits length to 100.
  const code=w=>'1'+w.map(a=>'0'.repeat(a-1)+'1').join('');
  const f0=decodeParity(code(w0)),f1=decodeParity(code(w1));
  let forced=false,b;
  if(mode==='escape'){if(phase<stage){b=0;phase++}else if(phase===stage){b=1;phase++}else{forced=true;b=f0.r===r?1:0;stage++;phase=0}}else b=mode==='alternating'?i%2:mode==='thue'?(i.toString(2).split('1').length-1)%2:mode==='one'?1:0;
  const f=b?f1:f0;word=b?w1:w0;
  rows.push({block:i+1,b,forced,S:code(word).length-1,r:f.r,M:f.M,bits:f.bits,increased:f.r>r});
  r=f.r;
 }
 return {word,rows};
}
function leastPredecessor(m){
 if(m<0n)throw Error('Núcleo negativo.');
 const r=m%3n;if(r===1n)return null;
 return r===0n?4n*m/3n:(2n*m-1n)/3n;
}
function inverseCertificate(d,r){
 if(!Number.isInteger(d)||d<1||d>8)throw Error('Exponente ternario entre 1 y 8.');
 const M=3n**BigInt(d);r=BigInt(r);if(r<0n||r>=M)throw Error('Residuo fuera del módulo.');
 const kmin=r===0n?1n:0n;
 let A=M,B=r;const trace=[{A,B,rule:'Inicio'}];
 for(let j=1;j<=d;j++){
  if(A%3n!==0n)throw Error('Clase no uniforme.');
  const c=B%3n;if(c===1n)return {r,M,kmin,trace,ok:false,reason:'Sin predecesores'};
  A=(c===0n?4n*A:2n*A)/3n;B=(c===0n?4n*B:2n*B-1n)/3n;
  trace.push({A,B,rule:c===0n?'4m/3':'(2m−1)/3'});
  if(A<=M&&(A-M)*kmin+B-r<0n)return {r,M,kmin,trace,ok:true,steps:j};
 }
 return {r,M,kmin,trace,ok:false,reason:'Más dígitos necesarios o sin descenso certificado'};
}
function minimumWitness(n,forwardLimit=100,backLimit=30){
 if(typeof n!=='bigint'||n<1n||!Number.isInteger(forwardLimit)||forwardLimit<0||forwardLimit>1000||!Number.isInteger(backLimit)||backLimit<1||backLimit>100)throw Error('Límites inválidos o núcleo no positivo.');
 const forward=[n],seen=new Set([n]);let m=n;
 for(let i=0;i<=forwardLimit;i++){
  if(m<n)return {ok:true,kind:'directo',forward,backward:[m],smaller:m};
  let v=m,backward=[v],backSeen=new Set([v]);
  for(let j=0;j<backLimit;j++){
   const p=leastPredecessor(v);if(p===null||backSeen.has(p))break;
   backward.push(p);if(p<n)return {ok:true,kind:'inverso',forward,backward,smaller:p};
   backSeen.add(p);v=p;
  }
  if(i===forwardLimit)break;
  const p=step(m).next;if(seen.has(p))break;
  forward.push(p);seen.add(p);m=p;
 }
 return {ok:false,forward,backward:[],smaller:null};
}
function mixedSieve(depth,ternary,cap=30000){
 if(!Number.isInteger(depth)||depth<1||depth>9||!Number.isInteger(ternary)||ternary<0||ternary>5||!Number.isInteger(cap)||cap<1||cap>30000)throw Error('Límites: 1–9 pasos directos, 0–5 dígitos ternarios.');
 const base=resistantTree(depth,1n),Q=3n**BigInt(ternary);
 if(base.completed!==depth||BigInt(base.rows.length)*Q>BigInt(cap))throw Error('Demasiadas clases; reducí la profundidad o los dígitos ternarios.');
 const rows=[],scale=base.rows.reduce((m,r)=>Math.max(m,r.S),0),denominator=(1n<<BigInt(scale))*Q;
 let directWeight=0n,initialWeight=0n,mixedWeight=0n;
 const ceil=(a,b)=>a<=0n?a/b:(a+b-1n)/b;
 const floor=(a,b)=>a>=0n?a/b:(a-b+1n)/b;
 for(const w of base.rows){
  const f=forwardWord(w.word),unit=1n<<BigInt(scale-w.S),M=w.M*Q;
  for(let c=0n;c<Q;c++){
   const r=w.M*c+w.r;
   const startLo=ceil(w.lo-c,Q)>0n?ceil(w.lo-c,Q):0n,startHi=w.hi===null?null:floor(w.hi-c,Q);
   if(startHi!==null&&startHi<startLo)continue;
   let lo=startLo,hi=startHi,initialSurvives=false,cert=null;
   if(startHi===null)directWeight+=unit;
   for(let i=0;i<=depth;i++){
    if(hi!==null&&hi<lo)break;
    const p=i===0?{A:1n,C:0n,S:0}:f.trace[i-1],D=1n<<BigInt(p.S);
    let A=p.A*M/D,B=(p.A*(2n*r+1n)+p.C-D)/(2n*D);
    for(let g=1;g<=ternary+i;g++){
     if(A%3n!==0n)throw Error('Coeficiente no uniforme');
     const z=B%3n;if(z===1n)break;
     A=(z===0n?4n*A:2n*A)/3n;B=(z===0n?4n*B:2n*B-1n)/3n;
     const delta=A-M,b=B-r,oldLo=lo,oldHi=hi;
     if(delta>0n){const bound=ceil(-b,delta);if(bound>lo)lo=bound}
     else if(delta<0n){const bound=floor(b,-delta);if(hi===null||bound<hi)hi=bound}
     else if(b<0n)hi=lo-1n;
     if(hi!==null&&hi<lo){cert={i,g,A,B,oldLo,oldHi};break}
    }
    if(i===0){initialSurvives=hi===null;if(initialSurvives)initialWeight+=unit}
   }
   const ok=hi===null||hi>=lo;
   if(hi===null)mixedWeight+=unit;
   rows.push({word:w.word,M,r,startLo,startHi,lo,hi,ok,cert,initialSurvives});
  }
 }
 return {rows,denominator,directWeight,initialWeight,mixedWeight,excluded:rows.filter(r=>!r.ok).length};
}
function branchingWitness(n,forwardLimit=10,backLimit=8,cap=20000){
 if(typeof n!=='bigint'||n<1n||!Number.isInteger(forwardLimit)||forwardLimit<0||forwardLimit>100||!Number.isInteger(backLimit)||backLimit<1||backLimit>20||!Number.isInteger(cap)||cap<1||cap>50000)throw Error('Límites inválidos.');
 let visited=0,forward=[n],word=[],seenForward=new Set([n]);
 const p2=Array.from({length:backLimit+1},(_,i)=>2n**BigInt(i)),p3=Array.from({length:backLimit+1},(_,i)=>3n**BigInt(i));
 for(let i=0;i<=forwardLimit;i++){
  const m=forward.at(-1);
  if(m<n)return {ok:true,kind:'directo',forward,word,backward:[m],ranks:[],visited,complete:true};
  const queue=[{v:m,path:[m],ranks:[]}],seen=new Set([m]);
  for(let t=0;t<queue.length;t++){
   const node=queue[t],remaining=backLimit-node.ranks.length;
   if(remaining===0||(node.v+1n)*p2[remaining]>=(n+1n)*p3[remaining])continue;
   let q=leastPredecessor(node.v);if(q===null)continue;
   for(let h=0;(q+1n)*p2[remaining-1]<(n+1n)*p3[remaining-1];h++,q=4n*q+2n){
    if(visited>=cap)return {ok:false,forward,word,visited,complete:false};
    visited++;
    if(seen.has(q))continue;
    const path=[...node.path,q],ranks=[...node.ranks,h];
    if(q<n)return {ok:true,kind:'inverso',forward,word,backward:path,ranks,visited,complete:true};
    seen.add(q);queue.push({v:q,path,ranks});
   }
  }
  if(i===forwardLimit)break;
  const z=step(m);if(seenForward.has(z.next))break;
  word.push(z.divisions);forward.push(z.next);seenForward.add(z.next);
 }
 return {ok:false,forward,word,visited,complete:true};
}
function witnessFamily(n,w){
 if(!w.ok)throw Error('No hay testigo.');
 const f=w.word.length?forwardWord(w.word):null,S=f?.S??0,depth=w.ranks.length,b=Math.max(0,depth-w.word.length),M=(1n<<BigInt(S))*3n**BigInt(b),r=n%M;
 const kmin=r===0n?1n:0n,forward=[{A:M,B:r}],backward=[];
 for(const p of f?.trace??[]){const D=1n<<BigInt(p.S);forward.push({A:p.A*M/D,B:(p.A*(2n*r+1n)+p.C-D)/(2n*D)})}
 let {A,B}=forward.at(-1);backward.push({A,B});
 for(const h of w.ranks){
  if(A%3n!==0n||B%3n===1n)throw Error('Rama no uniforme.');
  const s=(B%3n===0n?1:0)+2*h,scale=1n<<BigInt(s);
  A=2n*scale*A/3n;B=(scale*(2n*B+1n)-2n)/3n;backward.push({A,B,h});
 }
 const delta=A-M,c=B-r;
 let lo=kmin,hi=null;
 if(delta>0n)hi=(-c-1n)>=0n?(-c-1n)/delta:-1n;
 else if(delta<0n&&c>=0n){const t=c/(-delta)+1n;if(t>lo)lo=t}
 else if(delta===0n&&c>=0n)hi=lo-1n;
 return {M,r,kmin,lo,hi,forward,backward,universal:lo===kmin&&hi===null};
}
function siblingCore(n){
 if(typeof n!=='bigint'||n<0n)throw Error('Núcleo no negativo requerido.');
 let h=0,v=n;while(v%4n===2n){v=(v-2n)/4n;h++}
 return {core:v,h};
}
function quotientOrbit(n,limit=1000){
 if(typeof n!=='bigint'||n<0n||!Number.isInteger(limit)||limit<1||limit>10000)throw Error('Límites inválidos.');
 const start=siblingCore(n),rows=[{n:start.core,raw:n,h:start.h}],seen=new Set([start.core]);
 let status=start.core===0n?'cero':'límite';
 for(let i=0;i<limit&&status==='límite';i++){const raw=step(rows.at(-1).n).next,c=siblingCore(raw);rows.push({n:c.core,raw,h:c.h});if(c.core===0n)status='cero';else if(seen.has(c.core))status='repetición';seen.add(c.core)}
 return {rows,status};
}
function compareClasses(n,m,limit=1000){
 if(typeof n!=='bigint'||typeof m!=='bigint'||n<0n||m<0n||!Number.isInteger(limit)||limit<1||limit>10000)throw Error('Límites inválidos.');
 const a=quotientOrbit(n,limit),b=quotientOrbit(m,limit),index=new Map();
 a.rows.forEach((r,i)=>{if(!index.has(r.n))index.set(r.n,i)});
 let meet=null;for(let j=0;j<b.rows.length;j++){const r=b.rows[j],i=index.get(r.n);if(i!==undefined){meet={n:r.n,i,j};break}}
 return {a,b,meet,distinct:meet===null&&a.status==='repetición'&&b.status==='repetición'};
}
function localClassReduce(n){
 if(typeof n!=='bigint'||n<0n)throw Error('Núcleo no negativo requerido.');
 let v=n;const rows=[{n:v,rule:'Inicio'}];while(v>0n){
  const c=siblingCore(v);if(c.core<v){v=c.core;rows.push({n:v,rule:'Quitar sufijo 10 ('+c.h+')'});continue}
  if(v%3n===2n){v=(2n*v-1n)/3n;rows.push({n:v,rule:'Menor predecesor'});continue}
  if(v%2n===0n){v=step(v).next;rows.push({n:v,rule:'Descenso directo'});continue}break;
 }
 return {rows,minimum:v};
}
function rewriteCertificate(M,r,maxForward=20,maxBack=8,maxRank=1){
 if(typeof M!=='bigint'||M<1n||typeof r!=='bigint'||r<0n||r>=M)throw Error('Clase inválida.');
 const kmin=r===0n?1n:0n,initial=M*kmin+r,root={A:M,B:r,op:'Inicio'},forward=[root];
 const smaller=(A,B)=>A<=M&&A*kmin+B<initial;
 const result=(path)=>({M,r,kmin,trace:path,A:path.at(-1).A,B:path.at(-1).B});
 // Test whole affine class. S is valid even without a known F exponent.
 const siblings=(A,B)=>{let path=[];while(A%4n===0n&&B%4n===2n){A/=4n;B=(B-2n)/4n;path.push({A,B,op:'S'})}return path};
 for(let i=0;i<=maxForward;i++){
  const {A,B}=forward.at(-1);
  if(i>0&&smaller(A,B))return result(forward.slice());
  const sib=siblings(A,B);if(sib.length&&smaller(sib.at(-1).A,sib.at(-1).B))return result([...forward,...sib]);
  // First test the linear least-predecessor route; then alternate branches.
  const search=rank=>{
   const queue=[{A,B,tail:[]}],seen=new Set([A+':'+B]);
   for(let p=0;p<queue.length;p++){
    const node=queue[p],remaining=maxBack-node.tail.length;
    if(!remaining||node.A%3n!==0n||node.B%3n===1n)continue;
    const d=BigInt(remaining),two=2n**d,three=3n**d;
    if(node.A*two>M*three|| (node.A*kmin+node.B+1n)*two>=(initial+1n)*three)continue;
    let a=(node.B%3n===0n?4n:2n)*node.A/3n,b=node.B%3n===0n?4n*node.B/3n:(2n*node.B-1n)/3n;
    for(let h=0;h<=rank;h++,a*=4n,b=4n*b+2n){
     const key=a+':'+b;if(seen.has(key))continue;seen.add(key);
     const next={A:a,B:b,op:'G',h},tail=[...node.tail,next];
     if(smaller(a,b))return result([...forward,...tail]);
     queue.push({A:a,B:b,tail});
    }
   }
   return null;
  };
  if(maxBack>0){const c=search(0)||(maxRank>0?search(maxRank):null);if(c)return c}
  if(i===maxForward)break;
  const s=v2(3n*B+2n).a;if(s>=v2(A).a)break;
  const D=1n<<BigInt(s+1);
  forward.push({A:3n*A/D,B:(3n*B+2n-(1n<<BigInt(s)))/D,op:'F',a:s+1});
 }
 return null;
}
function rewriteCatalog(d,b,maxRank=1){
 if(!Number.isInteger(d)||d<1||d>12||!Number.isInteger(b)||b<0||b>5||!Number.isInteger(maxRank)||maxRank<0||maxRank>2)throw Error('Parámetros inválidos.');
 const M=(1n<<BigInt(d))*3n**BigInt(b);if(M>30000n)throw Error('Máximo 30.000 clases; reducí los exponentes.');
 const rules=[],pending=[],byType={direct:0,linear:0,branch:0,sibling:0};
 for(let r=0n;r<M;r++){
  const w=rewriteCertificate(M,r,20,8,maxRank);
  if(!w){pending.push(r);continue}
  const type=w.trace.some(p=>p.op==='G'&&p.h>0)?'branch':w.trace.some(p=>p.op==='G')?'linear':w.trace.some(p=>p.op==='S')?'sibling':'direct';
  byType[type]++;rules.push({...w,type});
 }
 return {M,rules,pending,byType};
}
function rewriteRun(n,catalog,limit=1000){
 if(typeof n!=='bigint'||n<0n||!Number.isInteger(limit)||limit<1||limit>10000)throw Error('Parámetros inválidos.');
 const index=new Map(catalog.rules.map(r=>[r.r,r])),rows=[{n}],M=catalog.M;let status=n===0n?'cero':'límite';
 for(let i=0;i<limit&&n>0n;i++){const r=n%M,w=index.get(r);if(!w){status='sin regla';break}const k=(n-r)/M,next=w.A*k+w.B;if(next<0n||next>=n)throw Error('Regla inválida');rows.push({n:next,r,type:w.type});n=next;if(n===0n)status='cero'}
 return {rows,status};
}
function verifyRewrite(w){
 try{
 const {M,r,kmin,trace}=w;
 if(typeof M!=='bigint'||M<=0n||typeof r!=='bigint'||r<0n||r>=M||kmin!==(r===0n?1n:0n)||!Array.isArray(trace)||trace.length<2)return false;
 let A=M,B=r;if(trace[0].A!==A||trace[0].B!==B)return false;
 for(const p of trace.slice(1)){
  let a,b;
  if(p.op==='F'){
   if(!Number.isInteger(p.a)||p.a<1||p.a>2000)return false;
   const D=2n**BigInt(p.a),half=D/2n;
   if(A%D!==0n||(3n*B+2n)%D!==half)return false;
   a=3n*A/D;b=(3n*B+2n-half)/D;
  }else if(p.op==='G'){
   if(A%3n!==0n||B%3n===1n||!Number.isInteger(p.h)||p.h<0||p.h>1000)return false;
   const factor=2n**BigInt((B%3n===0n?1:0)+2*p.h);
   a=2n*factor*A/3n;b=(factor*(2n*B+1n)-2n)/3n;
  }else if(p.op==='S'){
   if(A%4n!==0n||B%4n!==2n)return false;
   a=A/4n;b=(B-2n)/4n;
  }else return false;
  if(a!==p.A||b!==p.B||a<=0n||a*kmin+b<0n)return false;A=a;B=b;
 }
 return A===w.A&&B===w.B&&A<=M&&A*kmin+B<M*kmin+r;
 }catch{return false}
}
function composeRewrite(w,v){
 if(!verifyRewrite(w)||!verifyRewrite(v)||w.A%v.M!==0n||(w.B-v.r)%v.M!==0n)return null;
 const u=w.A/v.M,t=(w.B-v.r)/v.M;
 if(u*w.kmin+t<v.kmin)return null;
 const trace=[...w.trace,...v.trace.slice(1).map(p=>({...p,A:p.A*u,B:p.A*t+p.B}))],last=trace.at(-1);
 const c={M:w.M,r:w.r,kmin:w.kmin,A:last.A,B:last.B,trace};
 return verifyRewrite(c)?c:null;
}
function adaptiveRewrite(d=12,b=5,cap=12000,rank=1,mode='balanced'){
 if(!Number.isInteger(d)||d<1||d>18||!Number.isInteger(b)||b<0||b>8||!Number.isInteger(cap)||cap<1||cap>30000||!Number.isInteger(rank)||rank<0||rank>2||!['balanced','binary','ternary'].includes(mode))throw Error('Límites inválidos.');
 const total=2n**BigInt(d)*3n**BigInt(b),rules=[],pending=[],queue=[{M:1n,r:0n,d:0,b:0}];let head=0,checked=0,weight=0n,peak=1;
 while(head<queue.length&&checked<cap){
  const n=queue[head++];checked++;
  const w=rewriteCertificate(n.M,n.r,20,8,rank);
  if(w){if(!verifyRewrite(w))throw Error('Certificado rechazado');rules.push({...w,d:n.d,b:n.b});weight+=total/n.M;continue}
  if(n.d===d&&n.b===b){pending.push({...n,reason:'profundidad'});continue}
  let p;
  if(n.d===d)p=3;else if(n.b===b)p=2;else p=mode==='binary'?2:mode==='ternary'?3:(n.d<2*(n.b+1)?2:3);
  const M=n.M*BigInt(p);
  for(let c=0;c<p;c++)queue.push({M,r:n.r+n.M*BigInt(c),d:n.d+(p===2),b:n.b+(p===3)});
  peak=Math.max(peak,queue.length-head);
 }
 for(const n of queue.slice(head))pending.push({...n,reason:'presupuesto'});
 const pendingWeight=pending.reduce((s,p)=>s+total/p.M,0n);
 if(weight+pendingWeight!==total)throw Error('Partición incompleta');
 return {rules,pending,checked,total,weight,pendingWeight,truncated:head<queue.length,peak};
}
function pullbackWord(word,target){
 if(!verifyRewrite(target))throw Error('Regla de destino no válida.');
 const f=forwardWord(word),M=f.M,r=f.r;
 const trace=[{A:M,B:r,op:'Inicio'},...f.trace.map((p,i)=>({A:p.A*M/(1n<<BigInt(p.S)),B:(p.A*(2n*r+1n)+p.C-(1n<<BigInt(p.S)))/(2n*(1n<<BigInt(p.S))),op:'F',a:word[i]}))];
 const {A,B}=trace.at(-1),L=target.M,delta=target.r-B;
 let old=A,g=L,u=1n,v=0n;
 while(g!==0n){const q=old/g;[old,g]=[g,old-q*g];[u,v]=[v,u-q*v]}
 g=old;const P=L/g;
 if(delta%g!==0n)return {compatible:false,reason:'Congruencia incompatible',M,r,A,B,g,P};
 const c=((u*(delta/g))%P+P)%P,MM=M*P,rr=M*c+r,kmin=rr===0n?1n:0n,AA=A*P,BB=A*c+B;
 const tA=AA/L,tB=(BB-target.r)/L;
 const path=[...trace.map(p=>({...p,A:p.A*P,B:p.A*c+p.B})),...target.trace.slice(1).map(p=>({...p,A:p.A*tA,B:p.A*tB+p.B}))];
 const last=path.at(-1),cert={M:MM,r:rr,kmin,A:last.A,B:last.B,trace:path};
 const valid=tA*kmin+tB>=target.kmin&&verifyRewrite(cert);
 return {compatible:true,M,r,A,B,g,P,c,cert:valid?cert:null,candidate:cert,reason:valid?'Descenso uniforme certificado':'La congruencia existe, pero no se certifica descenso uniforme'};
}
function reuseCatalog(d,b,extraD=2,extraB=1,depth=5){
 if(!Number.isInteger(d)||d<1||d>9||!Number.isInteger(b)||b<0||b>4||!Number.isInteger(extraD)||extraD<0||extraD>3||!Number.isInteger(extraB)||extraB<0||extraB>2||!Number.isInteger(depth)||depth<1||depth>6)throw Error('Parámetros fuera de límites.');
 const base=adaptiveRewrite(d,b,30000,1,'balanced'),factor=2**extraD*3**extraB;
 if(base.truncated||base.pending.length*factor>15000)throw Error('Demasiadas clases pendientes subdivididas; reducí los límites.');
 const total=base.total*BigInt(factor),idx=new Map();for(const w of base.rules){if(!idx.has(w.M))idx.set(w.M,new Map());idx.get(w.M).set(w.r,w)}
 const reused=[],pending=[];let weight=base.weight*BigInt(factor),directWeight=weight,overlap=0n,extra=0n,examined=0;
 for(const p of base.pending)for(let c=0;c<factor;c++){
  const M=p.M*BigInt(factor),r=p.r+p.M*BigInt(c),kmin=r===0n?1n:0n,unit=total/M;examined++;
  const queue=[{A:M,B:r,trace:[{A:M,B:r,op:'Inicio'}]}],seen=new Set([M+':'+r]);let found=null;
  for(let j=0;j<queue.length&&!found;j++){
   const {A,B,trace}=queue[j];
   if(trace.length>1)for(const [L,map] of idx){
    if(A%L!==0n)continue;const v=map.get(B%L);if(!v)continue;const u=A/L,t=(B-v.r)/L;if(u*kmin+t<v.kmin)continue;
    const path=[...trace,...v.trace.slice(1).map(z=>({...z,A:z.A*u,B:z.A*t+z.B}))],z=path.at(-1);
    if(z.A<=M&&z.A*kmin+z.B<M*kmin+r){const w={M,r,kmin,A:z.A,B:z.B,trace:path,prefix:trace.length-1,source:{M:v.M,r:v.r}};
     if(!verifyRewrite(w))throw Error('Composición rechazada');found=w;break}
   }
   if(found||trace.length-1>=depth)continue;
   const push=(a,bb,op,other={})=>{const key=a+':'+bb;if(!seen.has(key)){seen.add(key);queue.push({A:a,B:bb,trace:[...trace,{A:a,B:bb,op,...other}]})}};
   if(A%4n===0n&&B%4n===2n)push(A/4n,(B-2n)/4n,'S');
   const s=v2(3n*B+2n).a;if(s<v2(A).a){const D=2n**BigInt(s+1);push(3n*A/D,(3n*B+2n-D/2n)/D,'F',{a:s+1})}
   if(A%3n===0n&&B%3n!==1n){let a=(B%3n===0n?4n:2n)*A/3n,bb=B%3n===0n?4n*B/3n:(2n*B-1n)/3n;for(let h=0;h<=1;h++,a*=4n,bb=4n*bb+2n)push(a,bb,'G',{h})}
  }
  const direct=rewriteCertificate(M,r,20,8,1);if(direct){if(!verifyRewrite(direct))throw Error('Certificado directo rechazado');directWeight+=unit}
  if(found){reused.push({...found,direct:!!direct});weight+=unit;if(direct)overlap+=unit;else extra+=unit}else pending.push({M,r,direct:!!direct});
 }
 return {base,total,weight,directWeight,overlap,extra,examined,reused,pending};
}
function affineCost(M,r,A,B){
 if(M<=0n||A<=0n)throw Error('Coeficientes positivos requeridos.');
 const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b]}return a};
 const g=gcd(A,M),c=M*B-A*r,h=gcd(c,M);
 return {slopeNum:A/g,slopeDen:M/g,offsetNum:c/h,offsetDen:M/h,kind:A<M?'contractiva':A>M?'expansiva':c<0n?'traslación descendente':c>0n?'traslación ascendente':'identidad'};
}
function translationRule(from,to){
 const a=forwardWord(from),b=forwardWord(to),p=a.trace.at(-1),q=b.trace.at(-1),M=a.M,r=a.r,kmin=r===0n?1n:0n;
 if(from.length!==to.length||a.S!==b.S)return {ok:false,reason:'Las palabras deben tener la misma longitud y suma.'};
 const divisor=2n*p.A,diff=q.C-p.C;
 if(diff<=0n||diff%divisor!==0n)return {ok:false,reason:'La diferencia de constantes no da una traslación entera positiva.',diff,divisor};
 const distance=diff/divisor,threshold=distance<=r?0n:(distance-r+M-1n)/M,firstK=threshold>kmin?threshold:kmin;
 const out={ok:true,M,r,distance,firstK,kmin,from,to,cert:null,reason:'Traslación válida desde el parámetro indicado.'};
 if(firstK!==kmin)return out;
 const trace=[{A:M,B:r,op:'Inicio'},...a.trace.map((v,i)=>{const D=2n**BigInt(v.S);return {A:v.A*M/D,B:(v.A*(2n*r+1n)+v.C-D)/(2n*D),op:'F',a:from[i]}})];
 const other=[{A:M,B:r-distance},...b.trace.map(v=>{const D=2n**BigInt(v.S);return {A:v.A*M/D,B:(v.A*(2n*(r-distance)+1n)+v.C-D)/(2n*D)}})];
 const last=trace.at(-1),end=other.at(-1);
 if(last.A!==end.A||last.B!==end.B)throw Error('Destino afín distinto.');
 for(let i=to.length-1;i>=0;i--){const m=trace.at(-1),res=(m.B%3n+3n)%3n,least=res===0n?2:1,h=(to[i]-least)/2;if(res===1n||!Number.isInteger(h)||h<0)throw Error('Predecesor incompatible.');trace.push({...other[i],op:'G',h})}
 const cert={M,r,kmin,A:M,B:r-distance,trace};
 if(!verifyRewrite(cert))throw Error('Certificado de traslación rechazado.');
 out.cert=cert;return out;
}
function translationSearch(j,S,cap=5000){
 if(!Number.isInteger(j)||j<2||j>8||!Number.isInteger(S)||S<j||S>22||!Number.isInteger(cap)||cap<1||cap>5000)throw Error('Límites: longitud 2–8, suma hasta 22, máximo 5000 palabras.');
 const words=[],groups=new Map(),D=2n*3n**BigInt(j);
 function walk(w,remaining,left){if(left===1){if(words.length>=cap)throw Error('Demasiadas palabras; reducí la longitud o suma.');const word=[...w,remaining],f=forwardWord(word),C=f.trace.at(-1).C,obj={word,C,r:f.r,M:f.M};words.push(obj);const key=C%D;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(obj);return}for(let a=1;a<=remaining-left+1;a++)walk([...w,a],remaining-a,left-1)}
 walk([],S,j);const rules=[];
 for(const group of groups.values()){group.sort((a,b)=>a.C>b.C?-1:a.C<b.C?1:0);for(const w of group){const min=w.r===0n?w.M:w.r;const target=group.find(v=>v.C>w.C&&(v.C-w.C)/D<=min);if(target){const z=translationRule(w.word,target.word);if(!z.cert)throw Error('Falta certificado');rules.push(z)}}}
 return {words:words.length,groups:groups.size,M:2n**BigInt(S),rules};
}
const api={affineCost,translationRule,translationSearch,pullbackWord,reuseCatalog,verifyRewrite,composeRewrite,adaptiveRewrite,rewriteCertificate,rewriteCatalog,rewriteRun,siblingCore,quotientOrbit,compareClasses,localClassReduce,branchingWitness,witnessFamily,mixedSieve,leastPredecessor,inverseCertificate,minimumWitness,decodeParity,growthPaths,binarySuffix,periodicWord,resistantTree,forwardWord,exponentFamily,exponentWord,distanceLevels,v2,step,orbit,blocks,certificate,scan,predecessors,inverseTree,refine,exactDecrease};if(typeof module!=='undefined')module.exports=api;else root.Collatz=api;
})(globalThis);
