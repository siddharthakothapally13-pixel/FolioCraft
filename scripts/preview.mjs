import http from 'node:http'
import worker from '../worker/index.js'
const port = Number(process.env.PORT || 4173)
http.createServer(async (req,res)=>{
 try {
  if(!['GET','HEAD'].includes(req.method)) {res.writeHead(405);res.end('Preview only.');return}
  const response = await worker.fetch(new Request(new URL(req.url,'http://localhost:'+port),{method:req.method}),{})
  res.writeHead(response.status,Object.fromEntries(response.headers))
  res.end(Buffer.from(await response.arrayBuffer()))
 } catch {res.writeHead(500);res.end('Unable to load preview.')}
}).listen(port,'127.0.0.1',()=>console.log('FolioCraft preview at http://127.0.0.1:'+port))
