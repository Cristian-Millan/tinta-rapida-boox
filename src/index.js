import {declareIndexPlugin,WidgetLocation} from '@remnote/plugin-sdk';
declareIndexPlugin(async p=>{
 await p.app.registerWidget('hoja',WidgetLocation.Popup,{dimensions:{width:'94vw',height:680}});
 await p.app.registerCommand({id:'abrir-tinta',name:'Tinta rápida',action:async()=>{
    await p.widget.openPopup('hoja',{},false);
 }});
},async()=>{});
