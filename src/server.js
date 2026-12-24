const standard={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(), microphone=(), geolocation=()'}
function send(value,status=200,type='text/plain',headers={}){return new Response(value,{status,headers:{...standard,'Content-Type':type,...headers}})}
const json=v=>send(JSON.stringify(v),200,'application/json')
const fail=()=>send('Access denied.',403),missing=()=>send('Not found.',404)
async function get(bucket,key){const data=await bucket.get(key);return data?await data.json():null}
async function keys(bucket,prefix){
 const result=[];let cursor
 do{const list=await bucket.list({prefix,cursor,include:['customMetadata']});result.push(...list.objects);cursor=list.truncated?list.cursor:null}while(cursor)
 return result
}
async function put(b,k,v,old,meta={}){
 return b.put(k,JSON.stringify(v),{customMetadata:meta,onlyIf:old?{etagMatches:old.etag}:new Headers({'If-None-Match':'*'})})
}
function fileOK(x,kind){return !x||typeof x==='string'&&(kind==='pdf'?/^data:application\/pdf;base64,/.test(x):/^data:image\/(png|webp|jpeg);base64,/.test(x))}
function valid(d){
 return d&&Number.isInteger(d.theme)&&!!themes[d.theme]&&typeof d.name==='string'&&d.name.trim()&&typeof d.role==='string'&&d.role.trim()&&typeof d.email==='string'&&emailOK(d.email)&&!d.email.endsWith('@example.com')&&typeof d.bio==='string'&&fileOK(d.avatar)&&fileOK(d.photo)&&fileOK(d.resume,'pdf')&&Array.isArray(d.projects)&&d.projects.length<101&&d.projects.every(p=>p&&typeof p.title==='string'&&typeof p.desc==='string'&&fileOK(p.image)&&(!p.url||validUrl(p.url)))&&(!d.social||validUrl(d.social))&&['education','experience','certs','awards','lang','second','skills','links','description','place','social','altBio'].every(k=>!d[k]||typeof d[k]==='string')
}
const idOK=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id||'')
const versionOK=s=>typeof s==='string'&&/^\d{13}-[0-9a-f-]{36}$/.test(s||'')
function info(d){
 const item=d.working||d
 const name=item.name.trim()||'Untitled portfolio'
 return {account:d.account,encoded:encodeURIComponent(name.slice(0,80).replace(/[\uD800-\uDFFF]/g,'')),theme:String(item.theme),time:String(d.time),rev:d.rev,active:String(d.active),published:String(d.published!==false),pending:String(!!d.working)}
}
function draft(d){
 const {active,account,working,...v}=d
 return {...(working||v),liveId:d.liveId,rev:d.rev,published:d.published!==false,online:!!active}
}
function cleanInput(raw){
 const out={}
 for(const key of ['name','role','place','bio','email','social','photo','resume','resumeName','avatar','skills','links','description','altBio','education','experience','certs','awards','lang','second']){
  const value=raw[key]??''
  if(typeof value!=='string'||(!['avatar','photo','resume'].includes(key)&&value.length>5000))throw new SyntaxError()
  out[key]=value
 }
 if(!Array.isArray(raw.projects)||raw.projects.length>100||out.name.length>100||out.email.length>300)throw new SyntaxError()
 out.projects=raw.projects.map(p=>{
  const {title='',desc='',image='',url=''}=p||{}
  if(![title,desc,image,url].every(v=>typeof v==='string')||title.length>500||desc.length>5000||url.length>2050||!fileOK(image))throw new SyntaxError()
  return {title,desc,image,url}
 })
 if(!Number.isInteger(raw.theme)||!themes[raw.theme]||!fileOK(out.avatar)||!fileOK(out.photo)||!fileOK(out.resume,'pdf'))throw new SyntaxError()
 return {...out,theme:raw.theme,chat:raw.chat!==false,inbox:raw.inbox!==false}
}
// Identity headers are supplied by the hosting service. Bind once, atomically,
// to the first verified sign-in matching the configured owner email.
async function authorized(b,uid,email,enroll,ownerMail){
 if(!ownerMail||!uid||email?.toLowerCase()!==ownerMail)return false
 const key='private/owner-id'
 let bound=await get(b,key)
 if(!bound&&enroll){
  await put(b,key,uid)
  bound=await get(b,key)
 }
 return uid===bound
}
async function limitedJSON(req,limit){
 if(Number(req.headers.get('content-length'))>limit)throw new RangeError()
 if(!req.body)throw new SyntaxError()
 const reader=req.body.getReader(),decoder=new TextDecoder()
 let n=0,raw=''
 while(true){
  const {done,value}=await reader.read()
  if(done)break
  n+=value.length
  if(n>limit){await reader.cancel();throw new RangeError()}
  raw+=decoder.decode(value,{stream:true})
 }
 const obj=JSON.parse(raw+decoder.decode())
 if(!obj||typeof obj!=='object'||Array.isArray(obj))throw new SyntaxError()
 return obj
}
const studioPolicy="default-src 'none'; script-src 'self' 'sha256-"+previewHash+"'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src https:; connect-src 'self' https://api.github.com; frame-src 'self' about:; object-src 'none'; base-uri 'none'; form-action 'none'"
async function serve(req,env,ctx){
 const u=new URL(req.url),path=u.pathname,b=env.BUCKET,write=req.method==='POST'


 if(!write&&!['GET','HEAD'].includes(req.method))return fail()
 if(write&&(![u.origin,env.FC_PUBLIC_ORIGIN].filter(Boolean).includes(req.headers.get('origin'))||!['same-origin',null].includes(req.headers.get('sec-fetch-site'))||req.headers.get('x-folio')!=='1'||req.headers.get('content-type')!=='application/json'))return fail()
 if(path.startsWith('/auth/'))return write?sign(req,env,path,ctx):missing()
 if(!write&&['/signin','/signup'].includes(path))return send(signinPage,200,'text/html; charset=utf-8',{'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; form-action 'none'; frame-ancestors 'self' https://chatgpt.com https://*.chatgpt.com; base-uri 'none'"})
 const entry=['/','/account','/admin','/index.html','/api/session'].includes(path)
 const needsUser=entry||path.startsWith('/api/')||['/studio.js','/qr.js'].includes(path)
 const token=needsUser?getToken(req):null
 const legacy=env.FC_TRUST_PLATFORM_IDENTITY==='true'&&token==='legacy'
 const separate=token&&token!=='legacy'?await verifiedIdentity(env,token):null
 const uid=!legacy?separate?.id:req.headers.get('oai-authenticated-user-id'),email=!legacy?separate?.name:req.headers.get('oai-authenticated-user-email')
 const owner=legacy&&(entry||path.startsWith('/api/')||['/studio.js','/qr.js'].includes(path))&&await authorized(b,uid,email,!write&&entry,env.FC_OWNER_EMAIL)
 const account=uid?encodeURIComponent(uid):''
 const owns=m=>!!uid&&(m?.account?m.account===account:!!owner)
 if(!write){
 if(path==='/account'&&!uid)return Response.redirect(u.origin+'/signin',302)
 if(path==='/admin'&&!uid)return send('<!doctype html><title>Studio sign in</title><a target="_top" href="/signin#owner">Sign in to manage FolioCraft</a>',200,'text/html; charset=utf-8')
 if(path==='/admin'){
  if(!owner)return fail()
  const records=(await keys(b,'sites/')).map(x=>x.customMetadata)
  const active=records.filter(m=>m.active==='true').length
  const authors=new Set(records.map(m=>m.account||account)).size
  const drafts=records.filter(m=>m.published==='false').length
  const cards=[[authors,'Accounts with portfolios'],[active,'Live websites'],[drafts,'Private drafts'],[records.length-active-drafts,'Offline websites']]
  return send(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>FolioCraft · Platform overview</title><link rel="stylesheet" href="/style.css"><style>main{max-width:960px;margin:auto;padding:6vw 5vw}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:16px;margin:32px 0}article{padding:22px;border:1px solid #d8e0ec;border-radius:18px}strong{display:block;font-size:38px;color:#305afa}h1{font-size:clamp(2rem,5vw,3.3rem);letter-spacing:-.04em}a{color:#2544c5}p{margin:22px 0;color:#53617a}footer{display:flex;gap:22px;flex-wrap:wrap}</style></head><body><main><a href="/">FolioCraft</a><p>Owner access</p><h1>Platform overview</h1><section>${cards.map(([count,label])=>'<article><strong>'+count+'</strong>'+label+'</article>').join('')}</section><p>Only totals are shown. Each customer manages their own content, history and enquiries.</p><footer><a href="/account">My portfolios</a><a href="/admin">Refresh counts</a><button id="leave" type="button" class="authLink">Sign out</button><span id="exitStatus" role="alert" hidden></span><script src="/signout.js"></script></footer></main></body></html>`,200,'text/html; charset=utf-8',{'Content-Security-Policy':"default-src 'none'; script-src 'self'; connect-src 'self'; style-src 'self' 'unsafe-inline'; base-uri 'none'; frame-ancestors 'self' https://chatgpt.com https://*.chatgpt.com; form-action 'none'"})
 }
 if(['/studio.js','/qr.js'].includes(path)&&!uid)return fail()
 const k=path==='/'||path==='/account'||path==='/admin'?'index.html':path.slice(1)
 if(Object.hasOwn(files,k)){
 let [mime,txt]=files[k]
 if(k==='index.html'){
 txt=uid?txt.replace('/manage.js','/studio.js').replace(/<button type="button" class="authLink"[^>]*>[^<]*<\/button>/,'<button id="leave" type="button" class="authLink">Sign out</button><span id="exitStatus" role="alert" hidden></span>').replace('</body>','<script src="/signout.js"></script></body>'):txt.replace('<script src="/qr.js"></script>',accessPanel)
 }
 const policy=studioPolicy+(uid?"; frame-ancestors 'self' https://chatgpt.com https://*.chatgpt.com":'')
 return send(mime==='image/webp'?Uint8Array.from(atob(txt),c=>c.charCodeAt(0)):txt,200,mime,{'Content-Security-Policy':policy,'Cross-Origin-Resource-Policy':k==='index.html'||mime==='image/webp'?'cross-origin':'same-origin','Vary':'Cookie'})
 }
 if(path==='/api/session')return json({independent:!!separate,owner:!!owner,signedIn:!!uid,account,email:uid?email:''})
 if(/^\/api\/github\/[a-z0-9-]{1,39}$/i.test(path)){
 const resp=await fetch('https://api.github.com/users/'+path.split('/').pop()+'/repos?sort=updated&per_page=30',{headers:{'User-Agent':'FolioCraft-Portfolio-Studio'}})
 if(!resp.ok)return send('GitHub unavailable',502)
 return json((await resp.json()).map(({name,description,language,html_url})=>({name,description,language,html_url})))
 }
 }
 const parts=path.slice(1).split('/'),[kind,cmd,id,version]=parts
 if(kind==='demo'&&!write&&parts.length===2){
 const i=themes.findIndex(([name])=>name.toLowerCase().replace(/[^a-z0-9]+/g,'-')===cmd)
 if(i<0)return missing()
 const d=sample(i)
 const nonce=crypto.randomUUID()
 return send(page(d,d.photo||'/'+art(d.theme),false).replaceAll('<script>','<script nonce="'+nonce+'">'),200,'text/html; charset=utf-8',{'Content-Security-Policy':"default-src 'none'; script-src 'nonce-"+nonce+"'; img-src 'self' data:; style-src 'unsafe-inline'; media-src https:; connect-src 'self'; base-uri 'none'; form-action 'none'"})
 }
 if(kind==='p'&&idOK(cmd)){
 if(!write&&parts.length===2){
 const stored=await get(b,'sites/'+cmd);if(!stored?.active)return missing()
 const {working,account:privateId,rev,liveId,...d}=stored
 const nonce=crypto.randomUUID()
 return send(page(d,d.photo||'/'+art(d.theme),true).replaceAll('<script>','<script nonce="'+nonce+'">'),200,'text/html; charset=utf-8',{'Content-Security-Policy':"default-src 'none'; script-src 'nonce-"+nonce+"'; img-src 'self' data:; style-src 'unsafe-inline'; media-src https:; connect-src 'self'; base-uri 'none'; form-action 'none'"})
 }
 if(!write||!['view','message'].includes(id)||parts.length!==3)return missing()
 const meta=await b.head('sites/'+cmd);if(meta?.customMetadata?.active!=='true')return missing()
 const date=new Date().toISOString().slice(0,10),key='counts/'+cmd+'/'+date
 if(id==='view'){
 for(let retry=0;retry<4;retry++){const old=await b.get(key);const count=old?await old.json():0;if(await put(b,key,count+1,old,{count:String(count+1)}))return json(true)}
 return send('Retry',409)
 }
 if(Number(req.headers.get('content-length'))>12000)return fail()
 const data=await limitedJSON(req,12000)
 if(typeof data.email!=='string'||data.email.length>200||!emailOK(data.email)||typeof data.message!=='string'||!data.message.trim()||data.message.length>2000)return send('Invalid message',400)
 if((await get(b,'sites/'+cmd)).inbox===false)return fail()
 const item={key:Date.now()+'-'+crypto.randomUUID(),message:data.message,email:data.email,time:Date.now(),closed:false}
 await put(b,'mail/'+cmd+'/'+item.key,item);return json(true)
 }
 if(kind!=='api')return missing()
 if(!uid)return fail()
 if(req.headers.get('x-account')!==account)return fail()
 if(!write&&cmd==='sites'){
 const rows=(await keys(b,'sites/')).filter(x=>owns(x.customMetadata)).map(x=>{const m=x.customMetadata;return {id:x.key.split('/')[1],name:decodeURIComponent(m.encoded),time:+m.time,theme:+m.theme,active:m.active==='true',published:m.published!=='false',pending:m.pending==='true',rev:m.rev}})
 return json(rows.sort((a,c)=>c.time-a.time))
 }
 if(write&&['publish','draft'].includes(cmd)){
 const raw=await limitedJSON(req,13000000),data=cleanInput(raw)
 const publish=cmd==='publish'
 if(publish&&!valid(data))return send('Check your email, images and links.',400)
 const sid=raw.liveId||crypto.randomUUID()
 if(!idOK(sid))return fail()
 const k='sites/'+sid,old=await b.get(k)
 if(raw.liveId&&(!old||!owns(old.customMetadata)))return fail()
 if(!raw.liveId&&old)return send('Conflict',409)
 const prev=old?await old.json():null
 if(prev&&(!owns(prev)||prev.rev!==raw.rev))return send('Conflict',409)
 const identity={account,liveId:sid,time:Date.now(),rev:crypto.randomUUID()}
 const current=publish?{...data,...identity,active:true,published:true}:
 {...prev,...identity,active:!!prev?.active,published:!!prev&&prev.published!==false,working:data}
 if(publish&&prev&&prev.published!==false){
  const {working,...released}=prev
  await b.put('history/'+sid+'/'+prev.time+'-'+prev.rev,JSON.stringify(released))
 }
 if(!await put(b,k,current,old,info(current)))return send('Conflict',409)
 return json({id:sid,rev:current.rev,published:current.published,online:current.active})
 }
 if(!idOK(id))return missing()
 const key='sites/'+id,record=await b.head(key)
 if(!record||!record.customMetadata||!owns(record.customMetadata))return fail()
 if(!write&&cmd==='site'){const d=await get(b,key);return d&&owns(d)?json(draft(d)):missing()}
 if(!write&&cmd==='version'&&versionOK(version)){const d=await get(b,'history/'+id+'/'+version);return d&&owns(d)?json(draft(d)):missing()}
 if(!write&&cmd==='report'){
 const list=async prefix=>(await keys(b,prefix+'/'+id+'/')).reverse()
 const versions=(await list('history')).map(x=>x.key.split('/').pop())
 const days=(await list('counts')).map(x=>[x.key.split('/').pop(),Number(x.customMetadata.count)])
 const inbox=await Promise.all((await list('mail')).slice(0,100).map(x=>get(b,x.key)))
 return json({versions,views:days.reduce((s,x)=>s+x[1],0),days:days.slice(0,14),inbox})
 }
 if(write&&cmd==='visibility'){
 const old=await b.get(key);if(!old)return missing()
 const d=await old.json(),data=await limitedJSON(req,1024);if(!owns(d)||d.published===false)return fail();d.account=account;if(d.rev!==data.rev||typeof data.active!=='boolean')return send('Conflict',409)
 d.active=data.active;d.rev=crypto.randomUUID()
 return await put(b,key,d,old,info(d))?json(true):send('Conflict',409)
 }
 if(write&&cmd==='resolve'){
 const data=await limitedJSON(req,12000);if(!versionOK(data.key))return fail()
 const k='mail/'+id+'/'+data.key,old=await b.get(k);if(!old)return missing()
 return await put(b,k,{...await old.json(),closed:!!data.closed},old)?json(true):send('Conflict',409)
 }
 return missing()
}
export default {async fetch(request,env,ctx){try{return await serve(request,env,ctx)}catch(error){if(error instanceof RangeError)return send('Large file',413);return send(error instanceof SyntaxError?'Invalid input':'Unable to process this request.',error instanceof SyntaxError?400:503)}}}
