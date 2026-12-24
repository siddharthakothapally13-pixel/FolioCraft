import {createClient} from "npm:@supabase/supabase-js@2"
Deno.serve(async req=>{
 if(req.method!=='POST')return new Response(null,{status:405})
 const key=req.headers.get('x-folio-gate')||''
 if(key.length!==64)return new Response(null,{status:403})
 const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(key))
 if(Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')!==Deno.env.get('FC_AUTH_GATE_SHA256'))return new Response(null,{status:403})
 const {username,password}=await req.json()
 if(!/^[a-z][a-z0-9_]{3,29}$/.test(username)||typeof password!=='string'||password.length<15||new TextEncoder().encode(password).length>72)return new Response(null,{status:400})
 const client=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}})
 const {error}=await client.auth.admin.createUser({email:username+'@members.foliocraft.invalid',password,email_confirm:true,app_metadata:{folio_name:username}})
 return Response.json({created:!error},{status:error?(['email_exists','user_already_exists'].includes(error.code||'')?409:422):201})
})
