// Export an offline page. All resources, including fonts and the fallback model
// views, are embedded; no fetch calls or network access are needed by the reader.
import fs from 'node:fs'
import path from 'node:path'
const file=name=>fs.readFileSync('site/'+name,'utf8')
const types={svg:'image/svg+xml',webp:'image/webp',woff:'font/woff',woff2:'font/woff2'}
const data=name=>'data:'+types[path.extname(name).slice(1)]+';base64,'+fs.readFileSync('site/'+name).toString('base64')
const css=file('style.css').replace(/url\((?:\.\/)?(assets\/[a-z0-9.\/-]+)\)/gi,(_,name)=>'url('+data(name)+')')
const js=file('chronicle.js').replaceAll('assets/title.svg',()=>data('assets/title.svg')).replace(/<\/script/gi,'<\\/script')
let html=file('index.html')
  .replace(/<link rel="preload".*?>/g,'')
  .replaceAll('assets/brand.svg',()=>data('assets/brand.svg'))
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace('<script defer src="chronicle.js"></script>','')
  .replace('</body>',()=>'<script>'+js+'</script></body>')
fs.writeFileSync('Berserk.html',html)
