const cookieKey='__Host-folio'
const getToken=req=>req.headers.get('cookie')?.split(';').map(v=>v.trim()).find(v=>v.startsWith(cookieKey+'='))?.slice(cookieKey.length+1)
async function revokedKey(token){
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))
 return 'ended/'+Array.from(new Uint8Array(digest)).join('-')
}
function sessionResult(token='',ttl=0,legacy=false,embedded=false){
 return send('OK',200,'text/plain',{'X-Folio-Legacy':legacy?'yes':'no','Set-Cookie':cookieKey+'='+token+'; Path=/; HttpOnly; Secure; '+(embedded?'SameSite=None; Partitioned':'SameSite=Lax')+'; Max-Age='+ttl})
}
async function provider(env,path,token,body){
 const headers={apikey:env.FC_AUTH_KEY,'Content-Type':'application/json'}
 if(token)headers.Authorization='Bearer '+token
 if(path==='/functions/v1/folio-register')headers['X-Folio-Gate']=env.FC_AUTH_GATE
 return fetch(env.FC_AUTH_URL+path,{headers,redirect:'error',method:body?'POST':'GET',body:body?JSON.stringify(body):undefined})
}
async function sign(req,env,path,ctx){
 const token=getToken(req),embedded=req.headers.get('x-folio-frame')==='1'
 if(path==='/auth/legacy'&&env.FC_TRUST_PLATFORM_IDENTITY==='true')return sessionResult('legacy',3600)
 if(path==='/auth/logout'){
  if(token&&token!=='legacy'&&token.length<3801){
   if(await verifiedIdentity(env,token).catch(()=>true)){
    await env.BUCKET.put(await revokedKey(token),JSON.stringify(Date.now()))
    const revoke=provider(env,'/auth/v1/logout?scope=local',token,{}).catch(()=>null)
    if(ctx?.waitUntil)ctx.waitUntil(revoke)
    else await revoke
   }
  }
  return sessionResult('',0,token==='legacy',embedded)
 }
 if(!env.FC_AUTH_GATE||!env.FC_AUTH_KEY)return send('Unavailable',503)
 if(!['/auth/login','/auth/join'].includes(path))return missing()
 const {username,password}=await limitedJSON(req,1500)
 if(typeof username!=='string'||!/^[a-z][a-z0-9_]{3,29}$/.test(username)||typeof password!=='string'||password.length<15||new TextEncoder().encode(password).length>72)return send('Invalid input',400)
 if(path==='/auth/join'){
  if(['admin','support','foliocraft','administrator','official','moderator'].includes(username))return send('Unavailable',409)
  const ip=req.headers.get('cf-connecting-ip')
  if(ip){
   const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(env.FC_AUTH_GATE+ip+Math.floor(Date.now()/3600000)))
   const k='signup-rate/'+Array.from(new Uint8Array(digest)).join('-')
   const old=await env.BUCKET.get(k),n=old?await old.json():0
   if(n>=10||!await put(env.BUCKET,k,n+1,old))return send('Try later',429)
  }
  const created=await provider(env,'/functions/v1/folio-register',null,{username,password})
  if(!created.ok)return send('Registration failed',[409,422,429].includes(created.status)?created.status:503)
 }
 const login=await provider(env,'/auth/v1/token?grant_type=password',null,{email:username+'@members.foliocraft.invalid',password})
 if(!login.ok)return send('Sign-in failed',login.status===429?429:login.status===400?401:503)
 const result=await login.json()
 if(!result.access_token||result.user?.app_metadata?.folio_name!==username)return fail()
 return sessionResult(result.access_token,Math.min(3600,Number(result.expires_in)||3600),false,embedded)
}
async function verifiedIdentity(env,token){
 if(!env.FC_AUTH_KEY||!token||token.length>3800)return null
 if(await env.BUCKET.head(await revokedKey(token)))return null
 const response=await provider(env,'/auth/v1/user',token)
 if(!response.ok){if(response.status>=500||response.status===429)throw Error();return null}
 const user=await response.json(),name=user.app_metadata?.folio_name
 return idOK(user.id)&&typeof name==='string'&&user.email===name+'@members.foliocraft.invalid'?{id:'supabase:'+user.id,name}:null
}
