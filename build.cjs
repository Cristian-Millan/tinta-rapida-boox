const manifest=require("./src/manifest.json");
require("node:assert/strict").deepEqual(manifest.requiredScopes,[{type:"FocusedSubtree",level:"Read"}],"Revisar los permisos de activación de Tinta rápida");
const fs=require('fs'),es=require('esbuild');
const result=require('@remnote/plugin-sdk/dist/lib').parseManifest(require('./src/manifest.json'));
console.log(result);if(!result.success)process.exit(1);
fs.mkdirSync('dist',{recursive:true});
for(const f of ['manifest.json','index.html'])fs.copyFileSync('src/'+f,'dist/'+f);
fs.copyFileSync('README.md','dist/README.md');
for(const f of ['index','hoja']){
 for(const suffix of ['','-sandbox'])es.buildSync({entryPoints:['src/'+f+'.js'],outfile:'dist/'+f+suffix+'.js',bundle:true,minify:true,format:'esm',target:'es2020',define:{'process.env.NODE_ENV':'"production"'},banner:{js:suffix?'':'const IMPORT_META=import.meta;'}});
}
fs.writeFileSync('Prueba.html',fs.readFileSync('src/index.html','utf8').split('<script')[0]+'<main></main><script type="module">'+fs.readFileSync('src/ink.js','utf8')+'\nwindow.mount=mount;mount(document.querySelector("main"));</script></body></html>');
fs.writeFileSync('dist/App.css','body{margin:0}');
