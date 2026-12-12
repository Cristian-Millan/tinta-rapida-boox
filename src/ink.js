export function mount(root,data,save,close,label='Hoja local'){
 let lines=data??[],redo=[],active=null,stroke,box,timer,revision=0,saved=0,pending;
 if(!Array.isArray(lines))throw Error();
 root.innerHTML=`<style>
 #ink,#ink *{box-sizing:border-box}body{margin:0;background:#eeeee9}
 #ink{font:16px system-ui,sans-serif;color:#111;background:white;max-width:1060px;margin:auto;user-select:none}
 #ink header,#ink footer{display:flex;align-items:center;gap:6px;padding:8px;flex-wrap:wrap}
 #ink header{border-bottom:2px solid}#ink footer{border-top:1px solid;font-size:14px}
 #ink strong{margin-right:auto;padding:4px}#ink button,#ink select{background:white;color:black;border:1px solid;border-radius:7px;min-height:42px;padding:6px 10px;font:inherit}
 #ink button:disabled{opacity:.38}#ink button[aria-pressed=true],#ink #done{background:black;color:white}
 #ink canvas{display:block;touch-action:none;width:100%;aspect-ratio:1.6;height:auto;cursor:crosshair}
 #ink output{margin-right:auto}#ink [hidden]{display:none}
 </style><section id="ink"><header><strong>Tinta rápida</strong>
 <select aria-label="Grosor"><option value="2">Fino</option><option value="4" selected>Medio</option><option value="7">Grueso</option></select>
 <button id="pen" aria-pressed="true">Solo lápiz</button><button id="undo">Deshacer</button><button id="redo">Rehacer</button></header>
 <canvas width="1600" height="1000" aria-label="Hoja de escritura"></canvas>
 <footer><output></output><button id="clear">Vaciar</button><button id="png">PNG</button><button id="done">Guardar y cerrar</button></footer></section>`;
 const $=s=>root.querySelector(s),c=$('canvas'),out=$('output'),g=c.getContext('2d',{alpha:false,desynchronized:true});
 g.lineJoin=g.lineCap='round';
 const hint=close?label:'Prueba local · sin guardado automático';
 out.textContent=hint;$('#done').hidden=!close;
 function segment(a,i){
   g.lineWidth=a[0];g.beginPath();
   if(i===1){g.arc(a[1],a[2],a[0]/2,0,2*Math.PI);g.fill()}
   else{g.moveTo(a[i-2],a[i-1]);g.lineTo(a[i],a[i+1]);g.stroke()}
 }
 function paint(){
   c.width=1600;g.lineJoin=g.lineCap="round";
   g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='black';
   for(const a of lines){segment(a,1);g.beginPath();g.moveTo(a[1],a[2]);for(let i=3;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.stroke()}
   controls();
 }
 function controls(){$('#undo').disabled=!lines.length;$('#redo').disabled=!redo.length;$('#clear').disabled=!lines.length}
 paint();
 async function flush(){
   clearTimeout(timer);
   if(!save)return;
   if(pending)await pending;
   if(saved===revision||active!==null)return;
   const r=revision;
   pending=Promise.resolve().then(()=>save(lines.slice())).then(()=>{saved=r;if(saved===revision)out.textContent=label+' · guardado'}).catch(()=>{out.textContent='Error de guardado · exporta PNG';throw Error()}).finally(()=>pending=null);
   return pending;
 }
 function changed(){
   revision++;controls();clearTimeout(timer);
   if(save)out.textContent='Pendiente de guardado';if(save)timer=setTimeout(()=>flush().catch(()=>{}),650);
 }
 function add(e){
   const x=Math.round((e.clientX-box.left)*1600/box.width),y=Math.round((e.clientY-box.top)*1000/box.height),i=stroke.length;
   if(i>1&&stroke[i-2]===x&&stroke[i-1]===y)return;
   stroke.push(x,y);segment(stroke,i);
 }
 const pen=$('#pen');
 pen.onclick=()=>{pen.setAttribute('aria-pressed',pen.getAttribute('aria-pressed')==='true'?'false':'true');out.textContent=hint};
 c.onpointerdown=e=>{
   if(active!==null||e.button!==0)return;
   if(e.pointerType==='touch'&&pen.getAttribute('aria-pressed')==='true'){out.textContent='Toque ignorado · desactiva Solo lápiz para permitirlo';return}
   active=e.pointerId;c.setPointerCapture(active);box=c.getBoundingClientRect();stroke=[Number($('select').value)];add(e);
 };
 c.onpointermove=e=>{
   if(e.pointerId!==active)return;
   const events=e.getCoalescedEvents?.();
   if(events?.length)for(const sample of events)add(sample);
   add(e);
 };
 c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{
   if(e.pointerId!==active)return;
   if(e.type==='pointerup')add(e);
   active=null;lines.push(stroke);redo=[];changed();
 };
 $('#undo').onclick=()=>{if(active===null&&lines.length){redo.push(lines.pop());paint();changed()}};
 $('#redo').onclick=()=>{if(active===null&&redo.length){lines.push(redo.pop());paint();changed()}};
 $('#clear').onclick=()=>{if(active===null&&confirm('¿Vaciar esta hoja?')){redo=lines.slice().reverse();lines=[];paint();changed()}};
 $('#png').onclick=()=>{const a=document.createElement('a');a.download='tinta-'+Date.now()+'.png';a.href=c.toDataURL();a.click()};
 $('#done').onclick=async()=>{if(active!==null)return;$('#ink').inert=true;try{await flush();if(saved===revision)await close()}catch{}finally{if($('#ink'))$('#ink').inert=false}};
 const leave=()=>flush().catch(()=>{});
 window.addEventListener('pagehide',leave);
 return ()=>{window.removeEventListener('pagehide',leave);leave()};
}
