import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {existsSync} from 'node:fs'
const mime={'.js':'text/javascript','.html':'text/html; charset=UTF-8','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff':'font/woff','.woff2':'font/woff2','.zip':'application/zip','.txt':'text/plain'}
const root=path.resolve('site')
createServer(async(req,res)=>{
  try {
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    const file=path.join(root,pathname==='/'?'index.html':pathname)
    if(!file.startsWith(root+path.sep)) throw Error()
    let data=await readFile(file)
    if (file===path.join(root,'index.html')&&existsSync(path.join(root,'berserk.zip'))){
      data=Buffer.from(data.toString().replace('<button class="motion', '<a class="micro download" href="berserk.zip" download>Скачать сайт</a><button class="motion'))
    }
    res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache','Content-Length':data.length})
    res.end(data)
  }catch{res.writeHead(404);res.end('404')}
}).listen(process.env.PORT||3000,'0.0.0.0')
