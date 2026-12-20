import {build} from 'esbuild';
await build({entryPoints:['odyssey.js'],bundle:true,minify:true,format:'iife',target:'es2020',outfile:'../ui/odyssey19.bundle.js',legalComments:'inline'});
