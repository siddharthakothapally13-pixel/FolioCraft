import worker from '../worker/index.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const ctx=vm.createContext({URL});const api=vm.runInContext(fs.readFileSync('src/common.js','utf8')+';({themes,specs,sample,art})',ctx)
const {themes,specs,sample,art}=api
assert.equal(themes.length,102)
assert.equal(new Set(themes.map(t=>t[0])).size,102)
const data=new Map()
const b={get:async k=>data.get(k),head:async k=>data.get(k),list:async({prefix})=>({objects:[...data.values()].filter(x=>x.key.startsWith(prefix))}),put:async(key,v,o={})=>{
 const old=data.get(key),m=o.onlyIf;if(m&&((m instanceof Headers&&old)||(!(m instanceof Headers)&&m.etagMatches!==old?.etag)))return null
 const obj={key,json:async()=>JSON.parse(v),etag:crypto.randomUUID(),customMetadata:o.customMetadata};data.set(key,obj);return obj
}}
const call=async (path,body,owner=true,extra={})=>worker.fetch(new Request('https://example.test'+path,{headers:{cookie:'__Host-folio=legacy','X-Folio':'1','X-Account':'abc',origin:'https://example.test','content-type':'application/json',...(owner?{'oai-authenticated-user-id':'abc','oai-authenticated-user-email':'owner@example.test'}:{}),...extra},method:body?'POST':'GET',body:body?JSON.stringify(body):undefined}),{FC_TRUST_PLATFORM_IDENTITY:"true",FC_OWNER_EMAIL:"owner@example.test",FC_AUTH_URL:"https://example.test",BUCKET:b})
assert.equal((await call("/admin")).status,200)
for(let i=0;i<102;i++){
 const doc=sample(i);doc.email='demo@folio.test';doc.bio='<script>alert(1)</script>'
 assert(fs.existsSync('src/'+art(i)))
 const r=await call('/api/publish',doc);assert.equal(r.status,200,'publish '+i)
 const {id,rev}=await r.json();const path='/p/'+id
 const live=await call(path,null,false);const html=await live.text()
 assert.equal(live.status,200)
 assert(html.includes('data-fx="'+specs[i].fx+'"')&&html.includes(doc.name)&&html.includes('&lt;script&gt;')&&!html.includes('alert(1)</script>')&&html.includes('data-live="yes"')&&!html.includes('owner@example.test'),i)
 new vm.Script(html.split(/<script nonce="[^"]+">/)[1].split('</script>')[0])
 if(i!==0)continue
 for(const route of ['sites','site/'+id,'report/'+id,'version/'+id+'/1'])assert.equal((await call('/api/'+route,null,false)).status,403)
 for(const route of ['publish','visibility/'+id,'resolve/'+id])assert.equal((await call('/api/'+route,doc,false)).status,403)
 assert.equal((await call('/api/publish',doc,true,{origin:'https://elsewhere.test'})).status,403)
 assert.equal((await call('/api/publish',doc,true,{'oai-authenticated-user-id':'guest','oai-authenticated-user-email':'guest@abc.com'})).status,403)
 assert.equal((await call(path+'/message',{email:'bad',message:'hi'},false)).status,400)
 assert.equal((await call(path+'/message',{email:'hello@demo.dev',message:'hi'},false)).status,200)
 await call(path+'/view',{},false)
 const update={...doc,liveId:id,rev,name:'Changed'}
 const version=await(await call('/api/publish',update)).json()
 assert.equal((await call('/api/publish',update)).status,409)
 assert((await(await call(path)).text()).includes('Changed'))
 const report=await(await call('/api/report/'+id)).json()
 assert.equal(report.views,1);assert.equal(report.inbox[0].message,'hi');assert.equal(report.versions.length,1)
 assert.equal((await call('/api/resolve/'+id,{key:report.inbox[0].key,closed:true})).status,200)
 const restore=await(await call('/api/version/'+id+'/'+report.versions[0])).json()
 assert.equal(restore.name,doc.name)
 restore.rev=version.rev
 const restored=await(await call('/api/publish',restore)).json()
 assert((await(await call(path)).text()).includes(doc.name))
 assert.equal((await call('/api/visibility/'+id,{active:false,rev:restored.rev})).status,200)
 assert.equal((await call(path,null,false)).status,404)
}
assert.equal((await(await call('/api/sites')).json()).length,102)
const q=vm.runInNewContext(fs.readFileSync('src/qr.js','utf8')+';new QRCode(0,0)');q.addData('https://example.test/p/'+crypto.randomUUID());q.make();assert(q.getModuleCount()>20)
console.log('Passed: 102 distinct catalogue entries, asset paths, hosted HTML & JS syntax, access control, input escaping, revisions, stale updates, restore, enquiries, analytics, unpublish, QR generation.')
const other={'oai-authenticated-user-id':'different'}
for(const path of ['/admin','/studio.js','/qr.js','/api/sites']){
 assert.equal((await call(path,null,true,other)).status,['/admin','/api/sites'].includes(path)?403:200)
 assert.equal((await call(path)).status,200)
}
for(const path of ['/studio.js','/qr.js','/api/sites'])assert.equal((await call(path,null,false)).status,403)
for(const path of ['/src/server.js','/worker/index.js','/app.js.map','/.openai/hosting.json','/.env'])assert.equal((await call(path,null,false)).status,404)
for(const path of ['/','/manage.js','/app.js','/common.js']){
 const r=await call(path,null,false)
 assert.equal(r.status,200)
 const publicText=await r.text()
 assert(!/owner@example|studio\.js|api\('publish'|api\('sites'|oai-authenticated|ownerMail|BEGIN PRIVATE KEY|github_pat_/.test(publicText))
 if(path.endsWith('.js'))new vm.Script(publicText)
}
assert.equal((await call('/api/publish',sample(0),true,other)).status,403)
assert.equal((await call('/api/publish',sample(0),true,{'sec-fetch-site':'same-site'})).status,403)
assert.equal((await call('/api/publish',sample(0),true,{'x-folio':''})).status,403)
assert.equal((await call('/api/publish',{...sample(0),email:'demo@test.dev',social:'javascript:bad'})).status,400)
const csp=(await call('/',null,false)).headers.get('Content-Security-Policy')
const script=(await(await call('/demo/terminal-os',null,false)).text()).split(/<script nonce="[^"]+">/)[1].split('</script>')[0]
assert(csp.includes('sha256-'+(await import('node:crypto')).createHash('sha256').update(script).digest('base64')))
console.log('Passed: owner ID binding, private scripts, public asset inspection, preview policy, cross-origin writes and validation.')
const as=(account,path,body)=>call('/api/'+path,body,true,{'oai-authenticated-user-id':account,'oai-authenticated-user-email':account+'@test.invalid','X-Account':account})
const alice=(...args)=>as('alice',...args),bob=(...args)=>as('bob',...args)
const fresh={...sample(1),name:'Author A',email:'alice@test.invalid',account:'bob',active:true}
const draft=await (await alice('draft',fresh)).json()
const url='/p/'+draft.id
assert.equal((await call(url,null,false)).status,404)
assert.equal((await bob('sites')).status,200)
assert.deepEqual(await (await bob('sites')).json(),[])
assert.equal((await (await alice('sites')).json()).length,1)
assert.equal((await alice('visibility/'+draft.id,{rev:draft.rev,active:true})).status,403)
const reopened=await (await alice('site/'+draft.id)).json()
assert.equal(reopened.name,'Author A')
assert(!reopened.account)
const published=await (await alice('publish',reopened)).json()
assert.equal(draft.id,published.id)
assert.equal((await call(url,null,false)).status,200)
const updated={...reopened,rev:published.rev,name:'Private edit'}
for(const path of ['report/','site/','version/'])assert.equal((await bob(path+draft.id)).status,403)
for(const path of ['draft','publish','visibility/'+draft.id,'resolve/'+draft.id])assert.equal((await bob(path,updated)).status,403)
const pending=await (await alice('draft',updated)).json()
assert.equal((await alice('draft',updated)).status,409)
const html=await(await call(url,null,false)).text()
assert(html.includes('Author A')&&!html.includes('Private edit'))
const again=await(await alice('site/'+draft.id)).json()
assert.equal(again.name,'Private edit')
const second=await(await alice('publish',again)).json()
assert.equal(second.id,draft.id)
assert((await(await call(url,null,false)).text()).includes('Private edit'))
assert.equal((await alice('visibility/'+second.id,{active:false,rev:second.rev})).status,200)
assert.equal((await call(url,null,false)).status,404)
const bsite=await(await bob('publish',{...fresh,name:'Author B'})).json()
assert(bsite.id&&bsite.id!==draft.id)
assert.equal((await alice('site/'+bsite.id)).status,403)
assert.equal((await call('/api/site/'+bsite.id)).status,403)
assert.equal((await call('/api/draft',fresh,false)).status,403)
console.log('Two-account checks passed: private drafts, reopen, publish, isolation, update, conflict and unpublish.')
const adminHTML=await(await call('/admin')).text()
assert(adminHTML.includes('Platform overview')&&!adminHTML.includes(bsite.id)&&!adminHTML.includes('Author B')&&!adminHTML.includes('alice@test.invalid'))
assert.equal((await call('/api/sites',null,true,{'X-Account':'bob'})).status,403)
assert.equal((await call('/api/site/'+bsite.id,null,true,{'X-Account':'bob'})).status,403)
const client=async device=>{
 const w=(await import('../worker/index.js?device='+device)).default
 return async (path,payload,who='device-user')=>{
  const headers={cookie:'__Host-folio=legacy','X-Account':'device-user','X-Folio':'1',origin:'https://example.test','content-type':'application/json'}
  if(who)headers['oai-authenticated-user-id']=who
  const request=new Request('https://example.test/api/'+path,{method:payload?'POST':'GET',body:payload?JSON.stringify(payload):undefined,headers})
  return w.fetch(request,{FC_TRUST_PLATFORM_IDENTITY:"true",FC_OWNER_EMAIL:"owner@example.test",FC_AUTH_URL:"https://example.test",BUCKET:b})
 }
}
const phone=await client('phone'),laptop=await client('laptop')
const mobileDraft=await(await phone('draft',{...fresh,name:'Private across devices'})).json()
const otherScreen=await(await laptop('site/'+mobileDraft.id)).json()
assert.equal(otherScreen.name,'Private across devices')
assert.equal((await laptop('site/'+mobileDraft.id,null,'')).status,403)
assert.equal((await laptop('site/'+mobileDraft.id,null,'bob')).status,403)
const revision=await(await laptop('draft',{...otherScreen,bio:'Latest edits'})).json()
assert.equal((await phone('publish',otherScreen)).status,409)
const newest=await(await phone('site/'+mobileDraft.id)).json()
assert.equal(newest.bio,'Latest edits')
assert.equal(newest.rev,revision.rev)
const publication=await(await phone('publish',newest)).json()
assert.equal((await laptop('visibility/'+publication.id,{active:false,rev:publication.rev})).status,200)
assert.equal((await call('/p/'+publication.id,null,false)).status,404)
assert.equal((await phone('site/'+publication.id)).headers.get('cache-control'),'private, no-store')
console.log('Independent simulated clients passed: sync, sign-out, account switch, conflict protection, unpublish, totals-only administration.')
const app=await (await call('/account')).text()
assert(app.includes('id="leave"')&&app.includes('/signout.js')&&!app.includes('id="authLink"'))
assert(adminHTML.includes('id="leave"')&&adminHTML.includes('/signout.js'))
const nativeExit=await call('/auth/logout',{})
assert.match(nativeExit.headers.get('set-cookie'),/Max-Age=0/)
assert.equal(nativeExit.headers.get('x-folio-legacy'),'yes')
assert.equal((await (await call('/api/session',null,true,{cookie:''})).json()).signedIn,false)
assert.equal((await call('/api/sites',null,true,{cookie:''})).status,403)
assert.equal((await call('/account',null,true,{cookie:''})).status,302)
assert.equal((await call('/auth/logout',{},true,{origin:'https://other.example'})).status,403)
const savedFetch=globalThis.fetch
const fictitious={id:crypto.randomUUID(),app_metadata:{folio_name:'tester'},email:'tester@members.foliocraft.invalid'}
globalThis.fetch=async url=>url.endsWith('/user')?Response.json(fictitious):Response.json({})
const clientReq=(path,method='GET')=>worker.fetch(new Request('https://example.test'+path,{method,headers:{cookie:'__Host-folio=sample-test-session','X-Folio':'1',origin:'https://example.test','content-type':'application/json'}}),{FC_AUTH_KEY:'test',BUCKET:b})
assert.equal((await (await clientReq('/api/session')).json()).signedIn,true)
assert.equal((await clientReq('/auth/logout','POST')).status,200)
assert.equal((await (await clientReq('/api/session')).json()).signedIn,false)
globalThis.fetch=savedFetch
const exitScript=fs.readFileSync('src/signout.js','utf8')
const makeTab=(error=false)=>{
 const button={},events={},calls=[],location={replace:path=>calls.push(path)}
 vm.runInNewContext(exitScript,{AbortSignal,crypto,window:{addEventListener:(key,fn)=>events[key]=fn},document:{body:{replaceChildren(){}},getElementById:key=>key==='leave'?button:{}},location,sessionStorage:{removeItem(){}},localStorage:{setItem:key=>calls.push(key)},fetch:async path=>{
 calls.push(path)
 return error?new Response(null,{status:503}):path==='/api/session'?Response.json({signedIn:false}):new Response('OK')
 }})
 return {button,events,calls}
}
const tab=makeTab(),retry=makeTab(true),secondTab=makeTab()
await tab.button.onclick()
assert.deepEqual(tab.calls,['/auth/logout','/api/session','fc-sign-out','/signin'])
secondTab.events.storage({key:'fc-sign-out',newValue:'done'})
assert.deepEqual(secondTab.calls,['/signin'])
await retry.button.onclick()
assert.equal(retry.button.disabled,false)
assert.deepEqual(retry.calls,['/auth/logout'])
console.log('Passed logout click, error recovery, cross-tab ordering, ended session, legacy identity isolation and dashboard redirect.')
const visitorHtml=await(await call('/',null,false)).text()
assert(visitorHtml.includes('id="authLink" aria-haspopup="dialog"')&&visitorHtml.includes('id="accessPanel"')&&visitorHtml.includes('id="username"'))
assert(!app.includes('id="accessPanel"'))
const ids=[...visitorHtml.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
assert.equal(ids.length,new Set(ids).size)
const editorCode=await(await call('/manage.js',null,false)).text()
assert(!editorCode.includes("target='_top'"))
for(const path of ['/signin','/signup']){
 const r=await call(path,null,false)
 assert.equal(r.status,200)
 const html=await r.text()
 assert(html.includes('id="direct" target="_blank"')&&html.includes('id="toggle"')&&html.includes('src="/signin.js"'))
}
const browserFetch=globalThis.fetch
globalThis.fetch=async()=>Response.json({access_token:'sample',expires_in:3600,user:{app_metadata:{folio_name:'tester'}}})
for(const framed of ['1','0']){
 const r=await worker.fetch(new Request('https://example.test/auth/login',{method:'POST',headers:{origin:'https://example.test','content-type':'application/json','X-Folio':'1','X-Folio-Frame':framed},body:JSON.stringify({username:'tester',password:crypto.randomUUID()})}),{FC_TRUST_PLATFORM_IDENTITY:"true",FC_OWNER_EMAIL:"owner@example.test",FC_AUTH_URL:"https://example.test",BUCKET:b,FC_AUTH_KEY:'test',FC_AUTH_GATE:'test'})
 assert.equal(r.status,200)
 const flag=framed==='1'?'SameSite=None; Partitioned':'SameSite=Lax'
 assert(r.headers.get('Set-Cookie').includes(flag))
 assert((await call('/auth/logout',{},false,{'X-Folio-Frame':framed})).headers.get('Set-Cookie').includes(flag))
}
globalThis.fetch=browserFetch
console.log('Passed guest navigation, sign-in, registration and standalone/embedded session cookie checks.')
