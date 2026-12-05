'use strict';
const C=globalThis.Collatz,$=id=>document.getElementById(id),fmt=x=>x.toString(),esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const metric=(name,val)=>`<div class="metric"><small>${esc(name)}</small><strong>${esc(val)}</strong></div>`;
const metrics=(...items)=>`<div class="metrics">${items.map(([a,b])=>metric(a,b)).join('')}</div>`;
function table(headers,rows){return `<div class="scroll"><table><thead><tr>${headers.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
function natural(v){v=v.trim();if(!/^\d{1,250}$/.test(v))throw Error('Ingresá un entero no negativo de hasta 250 cifras.');return BigInt(v)}
function inputN(type,value){const n=natural(value);if(type==='p'){if(n===0n)throw Error('La posición empieza en 1.');return n-1n}if(type==='x'){if(n%2n===0n)throw Error('Ingresá un impar positivo.');return (n-1n)/2n}return n}
function integer(v,min,max){const x=Number(v);if(!Number.isInteger(x)||x<min||x>max)throw Error(`Ingresá un entero entre ${min} y ${max}.`);return x}
function form(id,out,fn){$(id).addEventListener('submit',e=>{e.preventDefault();try{fn()}catch(err){$(out).innerHTML=`<p class="error">${esc(err.message)}</p>`}})}
const AREAS={
 explore:{title:'Explorar',description:'Estudiá un núcleo, su posición y su trayectoria.',tools:[['convert','Núcleo y posición'],['orbit','Órbitas'],['blocks','Bloques'],['levels','Distancia al cero']]},
 families:{title:'Familias',description:'Construí conjuntos infinitos y relaciones entre impares.',tools:[['inverse','Exploración inversa'],['exponents','Exponentes inversos'],['directwords','Palabras directas']]},
 structure:{title:'Estructura',description:'Descifrá los bits y explorá trayectorias 2-ádicas.',tools:[['binarylab','Binario'],['adiclab','2-ádicos']]},
 sieves:{title:'Cribas',description:'Descartá posibles contraejemplos mínimos con certificados exactos.',tools:[['modular','Familias modulares'],['tree','Árbol modular'],['resistance','Resistencia'],['minimumlab','Criba ternaria e inversa'],['mixedlab','Criba mixta']]},
 journal:{title:'Cuaderno',description:'Conservá tus observaciones, resultados e hipótesis.',tools:[['notes','Cuaderno de investigación']]}
};
const areaByTab=new Map(Object.entries(AREAS).flatMap(([area,v])=>v.tools.map(([tab])=>[tab,area])));
const lastTab={},initialized=new Set();
let activeArea=null;
function showTab(id){
 const area=areaByTab.get(id);if(!area)return;
 if(activeArea!==area){activeArea=area;const a=AREAS[area];$('areaTitle').textContent=a.title;$('areaDescription').textContent=a.description;
 $('nav').replaceChildren(...a.tools.map(([tab,label])=>{const b=document.createElement('button');b.type='button';b.dataset.tab=tab;b.textContent=label;return b}));
 document.querySelectorAll('#areaNav button').forEach(b=>{if(b.dataset.area===area)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});}
 lastTab[area]=id;
 document.querySelectorAll('.panel').forEach(p=>p.hidden=p.id!==id);
 document.querySelectorAll('#nav button').forEach(b=>{if(b.dataset.tab===id)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 if(!initialized.has(id)){try{initializeTab(id);initialized.add(id)}catch(e){console.error(e);const panel=$(id),p=document.createElement('p');p.className='error';p.textContent='No se pudo inicializar esta herramienta: '+e.message;panel.append(p)}}
}
$('areaNav').addEventListener('click',e=>{const b=e.target.closest('button[data-area]');if(b){const area=b.dataset.area;showTab(lastTab[area]||AREAS[area].tools[0][0])}});
$('nav').addEventListener('click',e=>{const b=e.target.closest('button[data-tab]');if(b)showTab(b.dataset.tab)});
function convert(){const n=inputN($('convertType').value,$('convertValue').value),p=n+1n,x=2n*n+1n;const count=n<=30n?Number(n):null;let graphic='';if(count!==null){graphic=`<div class="formula" aria-label="Representación de la suma"><span class="up">${'● '.repeat(count)}</span><br><span class="down">${'● '.repeat(count+1)}</span></div>`}$('convertOut').innerHTML=metrics(['Núcleo',n],['Posición',p],['Impar',x])+`<p class="formula">${n} + ${p} = ${x}</p>`+graphic}
function factor(){const x=natural($('factorValue').value);if(x===0n)throw Error('El cero no tiene esta descomposición.');const {a,q}=C.v2(x);$('factorOut').innerHTML=metrics(['Exponente de 2',a],['Factor impar (célula)',q],['Núcleo del factor',(q-1n)/2n])+`<p class="formula">${x} = 2^${a} × ${q}</p>`+(q===1n?'<p>Potencia de 2: converge a 1.</p>':'<p>Su convergencia depende de la del factor impar.</p>')}
function roots(){let x=1n,power=4n;const rows=[];for(let b=1;b<=integer($('rootCount').value,1,100);b++){rows.push([b,x,(x-1n)/2n,(x+1n)/2n,power]);x=4n*x+1n;power*=4n}$('rootsOut').innerHTML=table(['b','Impar terminal directo','Núcleo','Posición','3x+1'],rows)}
form('convertForm','convertOut',convert);form('factorForm','factorOut',factor);form('rootsForm','rootsOut',roots);
let current=null,classes=[],currentD=4;
function graph(rows){let max=rows.reduce((a,b)=>a>b.n?a:b.n,1n);const points=rows.map((r,i)=>[40+640*i/Math.max(1,rows.length-1),230-200*Number(r.n*1000000n/max)/1000000]);const stride=Math.max(1,Math.ceil(points.length/1000));const picked=points.filter((p,i)=>i%stride===0||i===points.length-1);return `<svg class="graph" viewBox="0 0 710 265" role="img" aria-label="Gráfico lineal del núcleo, máximo ${max}"><path d="M40 20V230H680" fill="none" stroke="currentColor" opacity=".5"/><path d="${picked.map((p,i)=>(i?'L':'M')+p.join(' ')).join(' ')}" stroke="#298cb2" stroke-width="2" fill="none"/><text x="40" y="252" font-size="12" fill="currentColor">0</text><text x="680" y="252" text-anchor="end" font-size="12" fill="currentColor">${rows.length-1} pasos</text><text x="45" y="18" font-size="11" fill="currentColor">Máx. ${esc(max.toString().length>24?max.toString().slice(0,12)+'… ('+max.toString().length+' cifras)':max)}</text></svg>`}
function renderOrbit(n,limit){current=C.orbit(n,limit);const {rows,status}=current,max=rows.reduce((m,r)=>m>r.n?m:r.n,0n),root=rows.find(r=>r.next===0n),first=rows.findIndex(r=>r.n<n);$('orbitOut').innerHTML=metrics(['Impar inicial',rows[0].x],['Máximo núcleo',max],['Transiciones',rows.length-1],['Estado',status==='cero'?'Llegó a cero':status==='repetición'?'Repetición':'Límite alcanzado'],['Primer impar terminal',root?root.x:'No observado'],['Primer descenso bajo el inicial',first<0?'No observado':first])+graph(rows)+`<p class="hint">Gráfico lineal${rows.length>1001?' (muestreado)':''}. La tabla y el CSV conservan todos los pasos. Un límite alcanzado no implica divergencia.</p>`+table(['Paso','Impar','Núcleo','Posición','Divisiones por 2 al siguiente'],rows.map((r,i)=>[i,r.x,r.n,r.p,i===rows.length-1?'—':r.divisions]));$('blockValue').value=n.toString();renderBlocks()}
function runOrbit(){renderOrbit(inputN($('orbitType').value,$('orbitValue').value),integer($('orbitLimit').value,1,10000))}
form('orbitForm','orbitOut',runOrbit);for(const n of [1,3,7,13,31,127,255,6171]){const b=document.createElement('button');b.className='secondary';b.textContent=n;b.addEventListener('click',()=>{$('orbitType').value='n';$('orbitValue').value=n;runOrbit()});$('presets').append(b)}
function renderBlocks(){if(!current)return;const bs=C.blocks(current.rows);$('blocksOut').innerHTML=metrics(['Bloques',bs.length],['Aumentos',bs.filter(b=>b.type==='Aumento').reduce((s,b)=>s+b.values.length-1,0)],['Disminuciones',bs.filter(b=>b.type==='Disminución').reduce((s,b)=>s+b.values.length-1,0)])+bs.map((b,i)=>`<details class="block" ${i<5?'open':''}><summary class="${b.type==='Aumento'?'up':'down'}">${i+1}. ${b.type} · ${b.values.length-1} pasos · Δ ${b.values.at(-1)-b.values[0]}</summary><p>${b.values.map(fmt).join(' → ')}</p></details>`).join('')+`<p class="hint">Estado: ${esc(current.status)}.</p>`}
form('blockForm','blocksOut',()=>{const n=natural($('blockValue').value);$('orbitType').value='n';$('orbitValue').value=n;renderOrbit(n,integer($('orbitLimit').value,1,10000))});$('goBlocks').onclick=()=>showTab('blocks');
function download(name,body,mime){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([body],{type:mime}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$('exportOrbit').onclick=()=>{if(current)download('collatz-orbita.csv','paso,impar,nucleo,posicion,divisiones_al_siguiente\n'+current.rows.map((r,i)=>[i,r.x,r.n,r.p,i===current.rows.length-1?'':r.divisions].join(',')).join('\n'),'text/csv;charset=utf-8')};
function runMod(){currentD=integer($('depth').value,1,12);classes=C.scan(currentD);const count=classes.filter(c=>c.ok).length,pct=count/classes.length*100;$('modStats').innerHTML=metrics(['Módulo',2**currentD],['Descartadas',count],['Sin certificado',classes.length-count],['Cobertura de clases',pct.toLocaleString('es-AR',{maximumFractionDigits:2})+' %'])+`<div class="progress" role="img" aria-label="${pct} por ciento de clases descartadas"><span style="width:${pct}%"></span></div>`;$('certificate').textContent='Elegí una familia de la tabla.';renderMod()}
function renderMod(){const f=$('modFilter').value,s=$('modSearch').value.trim(),filtered=classes.filter(c=>(f==='all'||(f==='ok'?c.ok:!c.ok))&&(!s||String(c.r)===s));$('modOut').innerHTML=`<p class="hint">${filtered.length} clases visibles.</p><div class="scroll"><table><thead><tr><th>Residuo r</th><th>Estado</th><th>Pasos T</th><th>Detalle</th></tr></thead><tbody>${filtered.map(c=>`<tr><td>${c.r}</td><td class="${c.ok?'down':''}">${c.ok?'Descartada':'Sin certificado'}</td><td>${c.ok?c.steps:'—'}</td><td><button class="secondary" data-residue="${c.r}">Ver</button></td></tr>`).join('')}</tbody></table></div>`}
function showCertificate(r){const c=classes[r];if(!c)return;const first=c.trace[0],last=c.trace.at(-1);$('certificate').innerHTML=`<p class="formula">n = ${2**currentD}k + ${r}; x = ${first.A}k + ${first.B}; k ≥ ${c.kmin}</p>`+table(['Paso T','Regla','Coeficiente A','Constante B'],c.trace.map((t,i)=>[i,t.rule,t.A,t.B]))+(c.ok?`<p class="down"><strong>Descenso certificado.</strong> A final ≤ A inicial y diferencia evaluada en k mínimo = ${(last.A-first.A)*c.kmin+last.B-first.B} &lt; 0. Por tanto x final &lt; x inicial para todo k ≥ ${c.kmin}. Si x final es par, dividir hasta el siguiente impar solo lo reduce más.</p>`:`<p>${esc(c.reason)}. No se concluye nada sobre la convergencia.</p>`);$('certificate').scrollIntoView({block:'nearest',behavior:'smooth'})}
form('modForm','modStats',runMod);$('modFilter').onchange=renderMod;$('modSearch').oninput=renderMod;$('modOut').onclick=e=>{if(e.target.dataset.residue!==undefined)showCertificate(Number(e.target.dataset.residue))};$('exportMod').onclick=()=>download(`collatz-mod-${2**currentD}.csv`,'modulo,residuo,descartada,pasos_T,A_final,B_final\n'+classes.map(c=>[2**currentD,c.r,c.ok,c.ok?c.steps:'',c.ok?c.A:'',c.ok?c.B:''].join(',')).join('\n'),'text/csv;charset=utf-8');
const KEY='collatzlab-notes-v1';let notes=[];const types=['Observación','Resultado experimental','Demostración algebraica','Conjetura auxiliar'];try{const stored=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(stored))notes=stored.filter(validNote)}catch(e){}
function validNote(n){return n&&typeof n.title==='string'&&typeof n.text==='string'&&types.includes(n.status)&&typeof n.date==='string'}
function store(){try{localStorage.setItem(KEY,JSON.stringify(notes));return true}catch(e){alert('No se pudo persistir el cuaderno. Exportá un respaldo JSON antes de cerrar.');return false}}
function renderNotes(){$('notesOut').innerHTML=notes.length?notes.map((n,i)=>`<article class="note"><strong>${esc(n.title)}</strong><div class="hint">${esc(n.status)} · ${esc(n.date.slice(0,10))}</div><p>${esc(n.text)}</p><button data-edit="${i}" class="secondary">Editar</button> <button data-delete="${i}" class="secondary">Eliminar</button></article>`).join(''):'<p class="hint">Todavía no guardaste notas.</p>'}
let editing=null;form('noteForm','notesOut',()=>{const note={title:$('noteTitle').value.trim(),text:$('noteText').value.trim(),status:$('noteStatus').value,date:new Date().toISOString()};if(!note.title||!note.text)throw Error('Completá el título y el contenido.');if(editing===null)notes.unshift(note);else notes[editing]=note;editing=null;$('noteForm').reset();store();renderNotes()});$('notesOut').onclick=e=>{if(e.target.dataset.delete!==undefined&&confirm('¿Eliminar esta nota?')){notes.splice(Number(e.target.dataset.delete),1);editing=null;$('noteForm').reset();store();renderNotes()}if(e.target.dataset.edit!==undefined){editing=Number(e.target.dataset.edit);const n=notes[editing];$('noteTitle').value=n.title;$('noteText').value=n.text;$('noteStatus').value=n.status;$('noteTitle').focus()}};
$('saveOrbit').onclick=()=>{if(!current)return;const r=current.rows;editing=null;$('noteTitle').value='Órbita del núcleo '+r[0].n;$('noteStatus').value='Resultado experimental';$('noteText').value='Estado: '+current.status+'\nTransiciones: '+(r.length-1)+'\nNúcleos: '+r.map(x=>x.n).join(' → ');showTab('notes')};$('exportNotes').onclick=()=>download('collatzlab-cuaderno.json',JSON.stringify(notes,null,2),'application/json');$('importNotes').onchange=async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>5000000)throw Error('El archivo supera 5 MB.');const data=JSON.parse(await file.text());if(!Array.isArray(data)||!data.every(validNote))throw Error('El archivo no tiene el formato del cuaderno.');const keys=new Set(notes.map(n=>JSON.stringify(n)));for(const n of data){const key=JSON.stringify(n);if(!keys.has(key)){notes.push(n);keys.add(key)}}editing=null;$('noteForm').reset();store();renderNotes()}catch(err){alert(err.message)}finally{e.target.value=''}};
function network(){$('network').textContent=navigator.onLine?'En línea':'Sin conexión'}window.addEventListener('online',network);window.addEventListener('offline',network);network();
if('serviceWorker'in navigator&&location.protocol!=='file:'){navigator.serviceWorker.register('./sw.js').then(reg=>{const ready=()=>{$('offlineStatus').textContent='· Disponible sin conexión'};const update=()=>{const b=document.createElement('button');b.className='secondary';b.textContent='Actualizar aplicación';b.onclick=()=>reg.waiting?.postMessage('SKIP_WAITING');$('offlineStatus').replaceChildren(b)};if(reg.waiting)update();reg.addEventListener('updatefound',()=>{const w=reg.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)update()})});navigator.serviceWorker.ready.then(()=>{if(!reg.waiting)ready()});let refreshing=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(refreshing)return;refreshing=true;location.reload()})}).catch(()=>{$('offlineStatus').textContent='· Caché offline no disponible'})}else $('offlineStatus').textContent='· Archivo local';

function inverse(){const m=natural($('inverseValue').value),count=integer($('inverseCount').value,1,100),offset=integer($('inverseOffset').value,0,1000),ps=C.predecessors(m,count,offset);$('inverseOut').innerHTML=ps.length?`<p class="formula">s ≡ ${ps[0].s%2} (mod 2); n siguiente de la familia = 4n + 2.</p>`+table(['s','Núcleo predecesor','Impar predecesor','Destino F(n)'],ps.map(p=>[p.s,p.n,2n*p.n+1n,m])):`<p class="formula">2m+1 = ${2n*m+1n} es múltiplo de 3. No existe predecesor.</p>`}
function inverseTree(){const m=natural($('inverseValue').value),depth=integer($('inverseDepth').value,1,8),branch=integer($('inverseBranch').value,1,12),{rows,truncated}=C.inverseTree(m,depth,branch);$('inverseTreeOut').innerHTML=metrics(['Nodos distintos',rows.length],['Profundidad alcanzada',rows.reduce((a,r)=>Math.max(a,r.depth),0)],['Sin predecesores',rows.filter(r=>r.n%3n===1n).length])+Array.from({length:depth+1},(_,d)=>{const level=rows.filter(r=>r.depth===d);return level.length?`<details ${d<3?'open':''}><summary>Nivel ${d} · ${level.length} núcleos</summary>${table(['Núcleo','Destino','s','Sin predecesores'],level.map(r=>[r.n,r.parent??'—',r.s??'—',r.n%3n===1n?'Sí':'No']))}</details>`:''}).join('')+(truncated?'<p class="hint">Límite de 2.000 nodos alcanzado.</p>':'')}
form('inverseForm','inverseOut',inverse);form('inverseTreeForm','inverseTreeOut',inverseTree);
function decrease(){const n=natural($('decreaseValue').value);if(n===0n)throw Error('El núcleo cero es fijo.');const {a,q,end}=C.exactDecrease(n);$('decreaseOut').innerHTML=metrics(['Reducciones exactas',a],['Factor restante q',q],['Núcleo final',end])+`<p class="formula">${n} = 4^${a} × ${q}; F^${a}(${n}) = 3^${a} × ${q} = ${end}</p><p class="hint">${end%2n===1n?'La siguiente transición aumenta.':'La siguiente disminución es más pronunciada que el 25 %.'}</p>`}
form('decreaseForm','decreaseOut',decrease);
let treeData=null,treePage=0;function runTree(){const d=integer($('treeStart').value,0,18),r=natural($('treeResidue').value),max=integer($('treeDepth').value,1,18);if(r>=(1n<<BigInt(d)))throw Error('Residuo fuera del módulo inicial.');treeData=C.refine(d,r,max);treePage=0;const {nodes,leaves,covered,total,truncated}=treeData,pct=Number(covered)*100/Number(total);$('treeStats').innerHTML=metrics(['Nodos analizados',nodes.length],['Hojas certificadas',leaves.filter(l=>l.ok).length],['Hojas pendientes',leaves.filter(l=>!l.ok).length],['Cobertura ponderada',pct.toLocaleString('es-AR',{maximumFractionDigits:4})+' %'])+`<div class="progress"><span style="width:${pct}%"></span></div>`+(truncated?'<p class="hint">Se alcanzó el límite de nodos; quedan ramas sin refinar.</p>':'');$('treeCertificate').textContent='Elegí una hoja para ver su certificado o seguir refinando.';renderTree()}
function renderTree(){if(!treeData)return;const f=$('treeFilter').value,ls=treeData.leaves.filter(l=>f==='all'||(f==='ok'?l.ok:!l.ok));treePage=Math.max(0,Math.min(treePage,Math.ceil(ls.length/100)-1));$('treePrev').disabled=treePage===0;$('treeNext').disabled=(treePage+1)*100>=ls.length;$('treeOut').innerHTML=`<p class="hint">${ls.length} hojas · página ${treePage+1} de ${Math.max(1,Math.ceil(ls.length/100))}</p><div class="scroll"><table><thead><tr><th>Módulo</th><th>Residuo</th><th>Estado</th><th>Acción</th></tr></thead><tbody>${ls.slice(treePage*100,treePage*100+100).map(l=>`<tr><td>${1n<<BigInt(l.d)}</td><td>${l.r}</td><td class="${l.ok?'down':''}">${l.ok?'Certificada':'Pendiente'}</td><td><button class="secondary" data-leaf="${l.d}:${l.r}">Ver</button>${!l.ok&&l.d<18?` <button class="secondary" data-refine="${l.d}:${l.r}">Refinar</button>`:''}</td></tr>`).join('')}</tbody></table></div>`}
form('treeForm','treeStats',runTree);$('treeFilter').onchange=()=>{treePage=0;renderTree()};$('treePrev').onclick=()=>{treePage--;renderTree()};$('treeNext').onclick=()=>{treePage++;renderTree()};$('treeOut').onclick=e=>{const key=e.target.dataset.leaf||e.target.dataset.refine;if(!key)return;const [d,r]=key.split(':');if(e.target.dataset.refine){$('treeStart').value=d;$('treeResidue').value=r;$('treeDepth').value=Math.min(18,Number(d)+4);runTree();return}const l=treeData.leaves.find(l=>l.d===Number(d)&&l.r===BigInt(r));if(!l)return;$('treeCertificate').innerHTML=`<h3>n = ${1n<<BigInt(l.d)}k + ${l.r}</h3>`+table(['Paso T','Regla','A','B'],l.trace.map((t,i)=>[i,t.rule,t.A,t.B]))+`<p>${l.ok?'Descenso certificado para todos los integrantes positivos.':esc(l.reason)}</p>`};$('treeExport').onclick=()=>{if(treeData)download('collatz-arbol-modular.csv','modulo,residuo,estado,pasos_T\n'+treeData.leaves.map(l=>[1n<<BigInt(l.d),l.r,l.ok?'certificada':'pendiente',l.ok?l.steps:''].join(',')).join('\n'),'text/csv;charset=utf-8')};

let levelData=null,levelPage=0;
function runLevels(){const max=integer($('levelMax').value,0,20000),limit=integer($('levelLimit').value,1,1000);levelData=C.distanceLevels(max,limit);levelPage=0;const {rows,counts,pending}=levelData;
 $('levelStats').innerHTML=metrics(['Núcleos estudiados',rows.length],['Con distancia conocida',rows.length-pending],['Pendientes',pending],['Distancia máxima observada',counts.at(-1)?.[0]??'—']);
 const peak=Math.max(1,...counts.map(p=>p[1]));
 $('levelHistogram').innerHTML='<details open><summary>Distribución por distancia</summary>'+counts.map(([d,c])=>'<div class="controls"><span>D = '+d+'</span><div class="progress" style="flex:1;min-width:70px"><span style="width:'+100*c/peak+'%"></span></div><button class="secondary" data-distance="'+d+'">'+c+'</button></div>').join('')+'</details>';
 $('levelFilter').innerHTML='<option value="all">Todas</option><option value="pending">Pendientes</option>'+counts.map(([d])=>'<option value="'+d+'">D = '+d+'</option>').join('');
 renderLevels();
}
function renderLevels(){if(!levelData)return;const f=$('levelFilter').value,s=$('levelSearch').value.trim();const rs=levelData.rows.filter(r=>(f==='all'||(f==='pending'?r.distance===null:r.distance===Number(f)))&&(!s||String(r.n)===s));levelPage=Math.max(0,Math.min(levelPage,Math.ceil(rs.length/100)-1));$('levelPrev').disabled=levelPage===0;$('levelNext').disabled=(levelPage+1)*100>=rs.length;$('levelRows').innerHTML='<p class="hint">'+rs.length+' resultados · página '+(levelPage+1)+' de '+Math.max(1,Math.ceil(rs.length/100))+'</p>'+table(['Núcleo','Impar','Posición','Distancia F'],rs.slice(levelPage*100,levelPage*100+100).map(r=>[r.n,2n*r.n+1n,r.n+1n,r.distance??'Pendiente']))}
form('levelForm','levelStats',runLevels);$('levelFilter').onchange=$('levelSearch').oninput=()=>{levelPage=0;renderLevels()};$('levelPrev').onclick=()=>{levelPage--;renderLevels()};$('levelNext').onclick=()=>{levelPage++;renderLevels()};$('levelHistogram').onclick=e=>{if(e.target.dataset.distance!==undefined){$('levelFilter').value=e.target.dataset.distance;levelPage=0;renderLevels()}};$('levelExport').onclick=()=>{if(levelData)download('collatz-distancias.csv','nucleo,impar,posicion,distancia,estado\n'+levelData.rows.map(r=>[r.n,2n*r.n+1n,r.n+1n,r.distance??'',r.distance===null?'pendiente':'observada'].join(',')).join('\n'),'text/csv;charset=utf-8')};

function parseExponents(value,empty=false){value=value.trim();if(empty&&!value)return [];const parts=value.split(/[\s,;]+/);if(parts.some(p=>!/^\d+$/.test(p)))throw Error('Ingresá exponentes enteros positivos separados por comas.');return parts.map(Number)}
function runFamily(){const tail=parseExponents($('familyTail').value,true),f=C.exponentFamily(tail),sum=tail.reduce((s,a)=>s+a,0),examples=[];for(let i=0n;i<5n;i++){const a=f.first+i*f.period;let n='No materializado',word='';if(a+BigInt(sum)<=10000n){const w=C.exponentWord([Number(a),...tail]);n=w.rows.at(-1).n.toString();word=[String(a),...tail].join(',')}examples.push([String(a),n,word])}
$('familyOut').innerHTML=metrics(['Distancia exacta',f.j],['Módulo 3^j',f.M],['Período de a₁',f.period])+ '<p class="formula">2^a₁ ≡ '+f.target+' (mod '+f.M+'); a₁ = '+f.first+' + '+f.period+'t, t ≥ 0.</p><p>Todos estos exponentes generan núcleos de distancia exacta '+f.j+'.</p>'+table(['a₁','Núcleo','Palabra'],examples);if(examples[0][2])$('wordValue').value=examples[0][2];}
function runWord(){const w=C.exponentWord(parseExponents($('wordValue').value));$('wordOut').innerHTML=metrics(['Entero final',w.integral?'Sí':'No'],['Distancia exacta',w.distance??'—'],['Primera etapa inválida',w.bad??'—'])+'<details><summary>Numerador B y denominador 3^j</summary><p style="overflow-wrap:anywhere">'+w.numerator+' / '+w.denominator+'</p></details>'+table(['Nivel inverso','Divisiones a','Impar','Núcleo'],w.rows.map((r,i)=>[i,r.a??'—',r.x,r.n]))+(w.integral&&w.distance!==w.rows.length-1?'<p class="hint">La palabra repite inicialmente el ciclo trivial del 1; la distancia mínima es menor que su longitud.</p>':'');}
form('familyForm','familyOut',runFamily);form('wordForm','wordOut',runWord);

function runDirect(){const w=parseExponents($('directValue').value),f=C.forwardWord(w),k=f.minK,n0=f.r+f.M*k;
 const rows=f.trace.map((p,i)=>{const den=1n<<BigInt(p.S);return [i+1,w[i],p.S,p.A,den,p.C,(p.atMin-1n)/2n,p.firstK===null?'Nunca en este prefijo':('k ≥ '+p.firstK),p.universal?'Sí':'No']});
 const result=f.universal?'Descenso de toda la clase positiva en el prefijo '+f.firstCertified:'No hay certificado universal dentro de la palabra';
 $('directOut').innerHTML=metrics(['Módulo',f.M],['Residuo',f.r],['Primer núcleo positivo',n0],['Certificado',f.universal?'Sí':'No'])+
 '<p class="formula" style="overflow-wrap:anywhere">n₀ = '+f.M+'k + '+f.r+', k ≥ '+k+'.</p><p class="'+(f.universal?'down':'hint')+'">'+result+'.</p>'+
 '<p>xⱼ = (3ʲx₀+Cⱼ)/2^S; hay descenso si (2^S−3ʲ)x₀ &gt; Cⱼ.</p>'+
 table(['Paso','a','S','3ʲ','2^S','C','Núcleo (primer k)','Descenso exacto','Toda la clase'],rows)+
 '<p class="hint">Los certificados se refieren a la clase de la palabra completa, incluso cuando el descenso se produce en un prefijo. El cero se excluye de la condición de descenso estricto.</p>';
}
form('directForm','directOut',runDirect);
for(const w of ['1','2','1,2','1,1,2','1,1,3','1,2,2','2,1,2']){const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=w;b.onclick=()=>{$('directValue').value=w;runDirect()};$('directPresets').append(b)}


let resistData=null,resistPage=0;
function runResistance(){
 const n=natural($('resistMin').value),depth=integer($('resistDepth').value,1,16);
 resistData=C.resistantTree(depth,n);resistPage=0;
 const {levels,visited,completed,truncated}=resistData,last=levels.at(-1);
 $('resistStats').innerHTML=metrics(['Nivel completo',completed],['Palabras examinadas',visited],['Familias resistentes',last?.families??'—'],['Densidad',last?(Number(last.weight)*100/Number(last.denominator)).toLocaleString('es-AR',{maximumFractionDigits:6})+' %':'—'])+(truncated?'<p class="hint">Límite alcanzado: se descarta el nivel incompleto y se conserva el anterior.</p>':'');
 $('resistLevels').innerHTML=table(['Transiciones','Máximo S','Familias','Infinitas','Núcleos en familias finitas','Densidad exacta','Porcentaje'],levels.map(l=>[l.j,l.bound,l.families,l.infinite,l.finiteCount,l.weight+'/'+l.denominator,(Number(l.weight)*100/Number(l.denominator)).toLocaleString('es-AR',{maximumFractionDigits:6})+' %']));
 renderResistance();
}
function renderResistance(){
 if(!resistData)return;
 const prefix=$('resistSearch').value.trim().replace(/\s+/g,'').replace(/;+/g,',');
 const rows=resistData.rows.filter(r=>!prefix||r.word.join(',')===prefix||r.word.join(',').startsWith(prefix+','));
 resistPage=Math.max(0,Math.min(resistPage,Math.ceil(rows.length/100)-1));
 $('resistPrev').disabled=resistPage===0;$('resistNext').disabled=(resistPage+1)*100>=rows.length;
 $('resistRows').innerHTML='<p class="hint">'+rows.length+' familias · página '+(resistPage+1)+' de '+Math.max(1,Math.ceil(rows.length/100))+'</p>'+table(['Palabra','Módulo M','Residuo r','k mínimo','k máximo','Primer núcleo'],rows.slice(resistPage*100,resistPage*100+100).map(r=>[r.word.join(','),r.M,r.r,r.lo,r.hi??'Sin límite',r.M*r.lo+r.r]));
}
form('resistForm','resistStats',runResistance);$('resistSearch').oninput=()=>{resistPage=0;renderResistance()};$('resistPrev').onclick=()=>{resistPage--;renderResistance()};$('resistNext').onclick=()=>{resistPage++;renderResistance()};$('resistExport').onclick=()=>{if(resistData)download('collatz-resistencia.csv','palabra;modulo;residuo;k_min;k_max\n'+resistData.rows.map(r=>[r.word.join(','),r.M,r.r,r.lo,r.hi??''].join(';')).join('\n'),'text/csv;charset=utf-8')};

function runBinary(){
 const bits=$('binaryValue').value.trim(),b=C.binarySuffix(bits);
 $('binaryOut').innerHTML=metrics(['Longitud',b.d],['Módulo',b.M],['Residuo',b.r],['Exponentes completos',b.word.length])+ '<p class="formula" style="overflow-wrap:anywhere">n = '+b.M+'k + '+b.r+'; paridades: '+b.parity+'</p>'+
 '<p>Palabra inicial determinada: '+(b.word.join(', ')||'Todavía ninguna transición entre impares completa')+'. Próximo exponente ≥ '+b.nextAtLeast+'.</p>'+
 '<p>Anteponer 0 añade paridad '+b.child0+'; anteponer 1 añade paridad '+b.child1+'.</p>'+
 '<p class="'+(b.firstDescent===null?'hint':'down')+'">'+(b.firstDescent===null?'Sin certificado universal en este sufijo':'Descenso de toda la clase positiva en el paso T número '+b.firstDescent)+'</p>'+
 '<details><summary>Transformaciones afines exactas</summary>'+table(['Paso T','A','B','Paridad','Descenso universal'],b.rows.map(r=>[r.t,r.A,r.B,r.odd?'Impar':'Par',r.universal?'Sí':'No']))+'</details>';
 $('binaryAdd0').disabled=$('binaryAdd1').disabled=bits.length>=512;
}
form('binaryForm','binaryOut',runBinary);
form('binaryDecimalForm','binaryOut',()=>{const bits=natural($('binaryDecimal').value).toString(2);if(bits.length>512)throw Error('El número supera los 512 bits.');$('binaryValue').value=bits;runBinary()});
for(const v of [0,1])$('binaryAdd'+v).onclick=()=>{try{$('binaryValue').value=String(v)+$('binaryValue').value.trim();runBinary()}catch(e){$('binaryOut').textContent=e.message}};
function runPeriodic(){const w=parseExponents($('periodicValue').value),p=C.periodicWord(w,integer($('periodicCount').value,1,100));const suffix=p.r.toString(2).padStart(p.bits,'0');
 $('periodicOut').innerHTML=metrics(['Bits determinados',p.bits],['Módulo',p.M],['Residuo',p.r])+ '<p class="formula" style="overflow-wrap:anywhere">x* = '+p.num+' / ('+p.den+')</p><p>Impar fijo entero: '+(p.fixed??'No existe')+'. '+(p.positiveCycle?(p.fixed===1n?'Corresponde al ciclo trivial del 1.':'Punto fijo positivo: verificar la órbita periódica.'):'Esta palabra no puede repetirse indefinidamente en una órbita de impares positivos.')+'</p><details open><summary>Sufijo binario exacto de las repeticiones finitas</summary><p style="overflow-wrap:anywhere;font-family:monospace">'+suffix+'</p></details>';
}
form('periodicForm','periodicOut',runPeriodic);

function runAdic(){const code=$('adicCode').value.trim(),p=C.decodeParity(code);$('adicOut').innerHTML=metrics(['Bits fijados',code.length-1],['Residuo mínimo',p.r],['Módulo',p.M])+ '<p class="formula" style="overflow-wrap:anywhere">n ≡ '+p.r+' (mod '+p.M+'); sufijo: '+(p.bits||'vacío')+'</p>'+table(['Posición cronológica','Paridad','Bit antepuesto','Residuo mínimo','Módulo'],p.rows.map(r=>[r.i,r.bit,r.added??'—',r.r,r.M]));}
function runGrowth(){const mode=$('growthMode').value,p=C.growthPaths(integer($('growthCount').value,1,100),mode),last=p.rows.at(-1);$('growthOut').innerHTML=metrics(['Transiciones',p.word.length],['Divisiones',last.S],['Residuo mínimo',last.r],['Aumentos de residuo',p.rows.filter(r=>r.increased).length])+ '<p class="formula" style="overflow-wrap:anywhere">n ≡ '+last.r+' (mod '+last.M+')</p><p>'+ (mode==='escape'?'En cada etapa completa hay una elección forzada que aumenta estrictamente el residuo. Infinitas etapas excluyen cualquier natural fijo.':'Cada prefijo es resistente; no se infiere la naturaleza del límite solo de esta muestra.')+'</p>'+table(['Bloque','Exponentes','Bits','Residuo mínimo','Elección de escape'],p.rows.map(r=>[r.block,r.b?'1,2':'1,1',r.S,r.r,r.forced?'Sí':'—']))+'<details><summary>Sufijo binario final</summary><p style="overflow-wrap:anywhere;font-family:monospace">'+last.bits+'</p></details>';}
form('adicForm','adicOut',runAdic);form('growthForm','growthOut',runGrowth);

function runMinWitness(){
 const n=natural($('minWitnessValue').value),w=C.minimumWitness(n,integer($('minForward').value,0,1000),integer($('minBackward').value,1,100));
 $('minWitnessOut').innerHTML=metrics(['Núcleo inicial',n],['Estado',w.ok?'No puede ser mínimo':'Sin testigo en esta búsqueda'],['Testigo menor',w.smaller??'—'])+
 '<p class="formula" style="overflow-wrap:anywhere">Trayecto directo: '+w.forward.join(' → ')+'</p>'+
 (w.ok?'<p class="formula" style="overflow-wrap:anywhere">Trayecto inverso: '+w.backward.join(' ← ')+'</p><p class="down">Ambas órbitas se encuentran. Si el núcleo inicial no converge, tampoco lo hace el testigo menor. Esto descarta la minimalidad, no demuestra por sí solo convergencia.</p>':'<p class="hint">No se concluye nada sobre la convergencia ni la minimalidad.</p>');
}
form('minWitnessForm','minWitnessOut',runMinWitness);
let ternaryData=[],ternaryPage=0,ternaryD=4;
function runTernary(){
 ternaryD=integer($('ternaryDepth').value,1,8);const M=3**ternaryD;
 ternaryData=Array.from({length:M},(_,r)=>C.inverseCertificate(ternaryD,r));ternaryPage=0;
 const count=ternaryData.filter(c=>c.ok).length,remaining=M-count;
 $('ternaryStats').innerHTML=metrics(['Módulo ternario',M],['Clases descartadas',count],['Clases pendientes',remaining],['Densidad pendiente combinada con H₃',(100*remaining/(4*M)).toLocaleString('es-AR',{maximumFractionDigits:6})+' %'])+'<p>Criba inversa: '+count+'/'+M+'. Fracción pendiente tras ambas cribas: '+remaining+'/'+(4*M)+'. No representa probabilidad de falsedad de Collatz.</p>';
 $('ternaryDetail').textContent='Elegí una clase para inspeccionar sus pasos inversos.';renderTernary();
}
function renderTernary(){const f=$('ternaryFilter').value,s=$('ternarySearch').value.trim(),rs=ternaryData.filter(c=>(f==='all'||(f==='ok'?c.ok:!c.ok))&&(!s||String(c.r)===s));ternaryPage=Math.max(0,Math.min(ternaryPage,Math.ceil(rs.length/100)-1));$('ternaryPrev').disabled=ternaryPage===0;$('ternaryNext').disabled=(ternaryPage+1)*100>=rs.length;$('ternaryOut').innerHTML='<p class="hint">'+rs.length+' resultados · página '+(ternaryPage+1)+'</p><div class="scroll"><table><thead><tr><th>Residuo decimal</th><th>Terminación ternaria</th><th>Estado</th><th>Detalle</th></tr></thead><tbody>'+rs.slice(ternaryPage*100,ternaryPage*100+100).map(c=>'<tr><td>'+c.r+'</td><td>'+c.r.toString(3).padStart(ternaryD,'0')+'</td><td>'+(c.ok?'Descartada':'Sin certificado')+'</td><td><button class="secondary" data-ternary="'+c.r+'">Ver</button></td></tr>').join('')+'</tbody></table></div>'}
form('ternaryForm','ternaryStats',runTernary);
$('ternaryFilter').onchange=$('ternarySearch').oninput=()=>{ternaryPage=0;renderTernary()};$('ternaryPrev').onclick=()=>{ternaryPage--;renderTernary()};$('ternaryNext').onclick=()=>{ternaryPage++;renderTernary()};$('ternaryOut').onclick=e=>{if(e.target.dataset.ternary===undefined)return;const c=ternaryData[Number(e.target.dataset.ternary)];$('ternaryDetail').innerHTML='<h3>n = '+c.M+'k + '+c.r+'; k ≥ '+c.kmin+'</h3>'+table(['Paso inverso','Regla','A','B'],c.trace.map((v,i)=>[i,v.rule,v.A,v.B]))+(c.ok?'<p class="down">El último valor Ak+B es estrictamente menor que el inicial para todo k admisible. Al aplicar F en sentido directo, desemboca en el núcleo inicial.</p>':'<p class="hint">'+esc(c.reason)+'</p>')};$('ternaryExport').onclick=()=>download('collatz-criba-ternaria.csv','modulo,residuo,certificado,pasos_G\n'+ternaryData.map(c=>[c.M,c.r,c.ok,c.trace.length-1].join(',')).join('\n'),'text/csv;charset=utf-8');

let mixedData=null,mixedPage=0;
function runMixed(){
 mixedData=null;$('mixedRows').textContent='';$('mixedDetail').textContent='';const j=integer($('mixedDepth').value,1,9),b=integer($('mixedTernary').value,0,5);
 mixedData=C.mixedSieve(j,b);mixedPage=0;const d=mixedData,pct=w=>(100*Number(w)/Number(d.denominator)).toLocaleString('es-AR',{maximumFractionDigits:6})+' %';
 $('mixedStats').innerHTML=metrics(['Clases resistentes subdivididas',d.rows.length],['Clases excluidas completamente',d.excluded],['Solo resistencia directa',pct(d.directWeight)],['Más criba inversa inicial',pct(d.initialWeight)],['Criba de toda la trayectoria',pct(d.mixedWeight)])+
 '<p>Fracción de densidad superviviente: '+d.mixedWeight+'/'+d.denominator+'. Las clases finitas tienen densidad cero.</p>';renderMixed();
}
function renderMixed(){if(!mixedData)return;const filter=$('mixedFilter').value,search=$('mixedSearch').value.trim();const rows=mixedData.rows.map((r,i)=>({r,i})).filter(({r})=>(filter==='all'||(filter==='pending'?r.ok:filter==='new'?r.initialSurvives&&!r.ok:!r.ok))&&(!search||String(r.r)===search));mixedPage=Math.max(0,Math.min(mixedPage,Math.ceil(rows.length/100)-1));$('mixedPrev').disabled=mixedPage===0;$('mixedNext').disabled=(mixedPage+1)*100>=rows.length;
 $('mixedRows').innerHTML='<p class="hint">'+rows.length+' clases · página '+(mixedPage+1)+'</p><div class="scroll"><table><thead><tr><th>Palabra</th><th>Módulo</th><th>Residuo</th><th>Intervalo de k superviviente</th><th>Detalle</th></tr></thead><tbody>'+rows.slice(mixedPage*100,mixedPage*100+100).map(({r,i})=>'<tr><td>'+r.word.join(',')+'</td><td>'+r.M+'</td><td>'+r.r+'</td><td>'+(r.ok?r.lo+' ≤ k ≤ '+(r.hi??'∞'):'Vacío')+'</td><td><button class="secondary" data-mixed="'+i+'">Ver</button></td></tr>').join('')+'</tbody></table></div>';
}
function showMixed(i){const r=mixedData.rows[i],k=r.startLo,n=r.M*k+r.r;
 const p=C.forwardWord(r.word),forward=[{i:0,A:r.M,B:r.r},...p.trace.map((t,i)=>({i:i+1,A:t.A*r.M/(1n<<BigInt(t.S)),B:(t.A*(2n*r.r+1n)+t.C-(1n<<BigInt(t.S)))/(2n*(1n<<BigInt(t.S)))}))];
 let out='<h3>n = '+r.M+'k + '+r.r+'</h3><p>Intervalo inicial de resistencia: '+r.startLo+' ≤ k ≤ '+(r.startHi??'∞')+'.</p>'+table(['Paso F','Coeficiente','Constante'],forward.map(t=>[t.i,t.A,t.B]));
 if(r.cert){const c=r.cert;out+='<p class="down">Última restricción excluyente: F^'+c.i+' seguido de G^'+c.g+' da '+c.A+'k + '+c.B+', inferior al núcleo inicial en todo el intervalo que seguía vigente: '+c.oldLo+' ≤ k ≤ '+(c.oldHi??'∞')+'. Las restricciones anteriores pueden haber reducido el intervalo original.</p>';}
 else out+='<p>Intervalo final: '+r.lo+' ≤ k ≤ '+(r.hi??'∞')+'. Sin exclusión completa.</p>';
 $('mixedDetail').innerHTML=out;
}
form('mixedForm','mixedStats',runMixed);$('mixedFilter').onchange=$('mixedSearch').oninput=()=>{mixedPage=0;renderMixed()};$('mixedPrev').onclick=()=>{mixedPage--;renderMixed()};$('mixedNext').onclick=()=>{mixedPage++;renderMixed()};$('mixedRows').onclick=e=>{if(e.target.dataset.mixed!==undefined&&mixedData)showMixed(Number(e.target.dataset.mixed))};$('mixedExport').onclick=()=>{if(mixedData)download('collatz-criba-mixta.csv','palabra;modulo;residuo;k_min_inicial;k_max_inicial;supervive;k_min_final;k_max_final;pasos_F_testigo;pasos_G_testigo\n'+mixedData.rows.map(r=>[r.word.join(','),r.M,r.r,r.startLo,r.startHi??'',r.ok,r.lo,r.hi??'',r.cert?.i??'',r.cert?.g??''].join(';')).join('\n'),'text/csv;charset=utf-8')};

function runBranch(){const n=natural($('branchValue').value),w=C.branchingWitness(n,integer($('branchForward').value,0,100),integer($('branchDepth').value,1,20));
 let out=metrics(['Estado',w.ok?'Testigo encontrado':w.complete?'Sin testigo en los límites':'Búsqueda incompleta'],['Predecesores examinados',w.visited]);
 if(w.ok){const smaller=w.backward.at(-1);out+='<p class="down">El núcleo '+smaller+' es menor que '+n+' y comparte su órbita.</p><p class="formula">Directa: '+w.forward.join(' → ')+'</p><p class="formula">Inversa: '+w.backward.join(' ← ')+'</p>'+table(['Paso inverso','Predecesor','Orden h (0 = menor)'],w.ranks.map((h,i)=>[i+1,w.backward[i+1],h]));
 try{const f=C.witnessFamily(n,w);out+='<h3>Certificado de familia</h3><p class="formula">n = '+f.M+'k + '+f.r+'; '+f.lo+' ≤ k ≤ '+(f.hi??'∞')+'</p><p>'+(f.universal?'Toda la clase positiva queda excluida como posible contraejemplo mínimo.':'El certificado vale para el intervalo indicado.')+'</p>'+table(['Paso directo','A','B'],f.forward.map((p,i)=>[i,p.A,p.B]))+table(['Paso inverso','A','B','Orden'],f.backward.map((p,i)=>[i,p.A,p.B,p.h??'—']));}catch(e){out+='<p class="hint">No se pudo generalizar dentro de los límites simbólicos: '+esc(e.message)+'</p>'}}
 else out+='<p class="hint">'+(w.complete?'No hay testigo con los límites de pasos elegidos.':'Se alcanzó el límite de predecesores; no hay conclusión exhaustiva.')+'</p>';
 $('branchOut').innerHTML=out;
}
form('branchForm','branchOut',runBranch);
$('branchDetails').addEventListener('toggle',()=>{if($('branchDetails').open&&!$('branchOut').textContent.trim())runBranch()});
function initializeTab(id){switch(id){
case 'convert':convert();factor();roots();break;
case 'orbit':if(!current)runOrbit();break;
case 'blocks':if(!current)runOrbit();else renderBlocks();decrease();break;
case 'levels':runLevels();break;
case 'inverse':inverse();inverseTree();break;
case 'exponents':runFamily();runWord();break;
case 'directwords':runDirect();break;
case 'binarylab':runBinary();runPeriodic();break;
case 'adiclab':runAdic();runGrowth();break;
case 'modular':runMod();break;
case 'tree':runTree();break;
case 'resistance':runResistance();break;
case 'minimumlab':runMinWitness();runTernary();break;
case 'mixedlab':runMixed();break;
case 'notes':renderNotes();break;
}}
function runClassCompare(){
 const n=natural($('classN').value),m=natural($('classM').value),limit=integer($('classLimit').value,1,10000),q=C.compareClasses(n,m,limit);
 const title=q.meet?'Misma clase demostrada':q.distinct?'Clases distintas (ciclos disjuntos)':'Sin encuentro observado';
 let out=metrics(['Resultado',title],['Representante de hermanos de n',q.a.rows[0].n],['Representante de hermanos de m',q.b.rows[0].n]);
 if(q.meet)out+='<p class="down">Encuentro en el núcleo reducido '+q.meet.n+' después de '+q.meet.i+' y '+q.meet.j+' pasos reducidos. Ambos núcleos tienen el mismo destino respecto del cero.</p>';
 else out+='<p class="hint">'+(q.distinct?'Los ciclos reducidos cerrados no se encuentran.':'El límite de búsqueda no permite concluir que sean clases distintas.')+'</p>';
 for(const [label,o] of [['Primer núcleo',q.a],['Segundo núcleo',q.b]])out+='<details><summary>'+label+' · '+o.status+' · '+(o.rows.length-1)+' pasos reducidos</summary>'+table(['Paso','Antes de reducir','Pares 10 retirados','Representante'],o.rows.map((r,i)=>[i,r.raw,r.h,r.n]))+'</details>';
 $('classOut').innerHTML=out;
}
function runLocalClass(){const n=natural($('localClassN').value),q=C.localClassReduce(n);$('localClassOut').innerHTML=metrics(['Núcleo inicial',n],['Resultado local',q.minimum])+table(['Paso','Transformación','Núcleo'],q.rows.map((r,i)=>[i,r.rule,r.n]))+(q.minimum===0n?'<p class="down">Convergencia certificada por equivalencias.</p>':'<p class="hint">No hay más reducciones de este procedimiento. No se afirma minimalidad global.</p>');}
form('classForm','classOut',runClassCompare);form('localClassForm','localClassOut',runLocalClass);
$('classDetails').addEventListener('toggle',()=>{if($('classDetails').open&&!$('classOut').textContent.trim()){runClassCompare();runLocalClass()}});
showTab('convert');
