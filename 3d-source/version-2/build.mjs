import {build} from 'esbuild'; import fs from 'fs';
const r=await build({entryPoints:['main.js'],bundle:true,minify:true,format:'iife',write:false,loader:{'.jpg':'dataurl','.webp':'dataurl','.bin':'binary','.glb':'binary'}});
const js=r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
fs.writeFileSync('my-land-3d-version-2.html',fs.readFileSync('page.html','utf8').replace('/*APP*/',()=>js)); console.log('built',(js.length/1e6).toFixed(2)+' MB');
