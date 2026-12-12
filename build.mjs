import { build } from 'esbuild'
import fs from 'node:fs'
const fonts=[['manrope',700],['manrope',500],['cormorant-garamond',600],['eb-garamond',400],['cinzel',700]]
const base='site/assets/fonts'
let css = ''
for (const [name,w] of fonts) {
  const loc='node_modules/@fontsource/'+name
  fs.copyFileSync(loc+'/LICENSE',base+'/license-'+name+'.txt')
  for(const subset of (name==='cinzel'?['latin']:['latin','cyrillic'])) {
    const file=name+'-'+subset+'-'+w+'-normal.woff2'
    fs.copyFileSync(loc+'/files/'+file,base+'/'+file)
    css+='@font-face{font-family:'+name+';font-weight:'+w+';font-display:swap;src:url(./assets/fonts/'+file+') format("woff2");'+(subset==='cyrillic'?'unicode-range:U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116;':'')+'}\n'
  }
}
fs.copyFileSync('node_modules/three/LICENSE','site/assets/three-license.txt')
fs.writeFileSync('site/style.css',css + fs.readFileSync('src/style.css','utf8'))
await build({entryPoints:['src/main.js'],minify:true,format:'iife',bundle:true,target:'es2020',outfile:'site/chronicle.js'})
