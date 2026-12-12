import React from 'react';
import {renderWidget,usePlugin} from '@remnote/plugin-sdk';
import {mount} from './ink';
function Sheet(){
 const p=usePlugin(),root=React.useRef(null);
 React.useEffect(()=>{
   let disposed=false,cleanup;
   (async()=>{
     const ctx=await p.widget.getWidgetContext();
     const id=('contextData' in ctx && ctx.contextData?.id)||('focusedRemId' in ctx && ctx.focusedRemId);
     
     const key=id?'local-rem-'+id:'local-libre';
     const data=await p.storage.getLocal(key);
     if(!disposed) cleanup=mount(root.current,data,v=>p.storage.setLocal(key,v),()=>p.widget.closePopup(true),id?'Rem · local':'Hoja libre · local');
   })().catch(()=>{if(!disposed){root.current.textContent='No se pudo cargar la hoja. Cierra y vuelve a abrir el Rem. ';
    const b=document.createElement('button');b.textContent='Cerrar';b.onclick=()=>p.widget.closePopup(true);root.current.append(b)}});
   return ()=>{disposed=true;cleanup?.()};
 },[p]);
 return React.createElement('div',{ref:root},'Abriendo hoja…');
}
renderWidget(Sheet);
