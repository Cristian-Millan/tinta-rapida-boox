import c from '@sparticuz/chromium';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const b=await chromium.launch({args:c.args,executablePath:await c.executablePath()});
try{
const p=await b.newPage({hasTouch:true,viewport:{width:760,height:800}});
p.on('pageerror',console.error);
await p.goto(pathToFileURL('Prueba.html').href);
const canvas=p.locator('canvas');const {x,y}=await canvas.boundingBox();
const pixel=()=>canvas.evaluate(c=>c.getContext('2d').getImageData(320,200,1,1).data[0]);
await p.touchscreen.tap(x+152,y+95);assert.equal(await pixel(),255);
const client=await p.context().newCDPSession(p);
const pen=(type,x1)=>client.send('Input.dispatchMouseEvent',{type,x:x+x1,y:y+95,button:'left',buttons:type==='mouseReleased'?0:1,pointerType:'pen'});
await pen('mousePressed',90);await pen('mouseMoved',200);assert.equal(await pixel(),0);await pen('mouseReleased',200);
await p.click('#undo');console.log(await canvas.evaluate(c=>[1,320,400].map(x=>Array.from(c.getContext('2d').getImageData(x,200,1,1).data))));assert.equal(await pixel(),255);await p.click('#redo');assert.equal(await pixel(),0);
const download=p.waitForEvent('download');await p.click('#png');assert.match((await download).suggestedFilename(),/png$/);
await p.evaluate(()=>{window.openSheet=()=>mount(document.querySelector('main'),window.data,v=>window.data=structuredClone(v),()=>window.closedOK=true);window.openSheet()});
await pen('mousePressed',90);await pen('mouseMoved',200);await pen('mouseReleased',200);await p.click('#done');
assert(await p.evaluate(()=>window.closedOK&&window.data.length===1));await p.evaluate(()=>window.openSheet());assert.equal(await pixel(),0);
console.log('OK');
}finally{await b.close()}
