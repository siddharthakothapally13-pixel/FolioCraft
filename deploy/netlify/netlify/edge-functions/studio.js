export const config = {path:"/*"}
export default async function studio(request) {
  const target = new URL(Netlify.env.get("FOLIO_ORIGIN"))
  const url = new URL(request.url)
  const reject = () => new Response("Forbidden",{status:403})
  if (target.protocol !== "https:" || target.origin === url.origin ||
      !["GET","HEAD","POST"].includes(request.method) ||
      /^\/(admin|auth\/legacy|signin-with-chatgpt|\.netlify)(\/|$)/i.test(url.pathname) ||
      /%|^\/\//.test(url.pathname)) return reject()
  const headers = new Headers()
  if(request.headers.has("x-account"))headers.set("x-account",request.headers.get("x-account"))
  const options = {method:request.method,redirect:"manual",headers}
  if(request.method==="POST"){
    if(request.headers.get("origin")!==url.origin ||
       ![null,"same-origin"].includes(request.headers.get("sec-fetch-site")) ||
       request.headers.get("content-type")!=="application/json" ||
       request.headers.get("x-folio")!=="1")return reject()
    headers.set("origin",target.origin)
    headers.set("content-type","application/json")
    headers.set("x-folio","1")
    options.body=await request.arrayBuffer()
  }
  const cookie=request.headers.get("cookie")?.split(/;\s*/).find(c=>/^__Host-folio=[A-Za-z0-9_.-]{1,3800}$/.test(c))
  if(cookie && cookie!=="__Host-folio=legacy") headers.set("cookie",cookie)
  target.pathname=url.pathname
  target.search=url.search
  const response=await fetch(target,options)
  const out=new Headers({"cache-control":"private, no-store","netlify-cdn-cache-control":"no-store"})
  for(const name of ["content-type","content-security-policy","content-disposition","referrer-policy","x-content-type-options","cross-origin-resource-policy","x-frame-options","x-folio-legacy","permissions-policy","retry-after"]){
    if(response.headers.has(name))out.set(name,response.headers.get(name))
  }
  const session=(response.headers.get("set-cookie")||"").split(/,\s*(?=[^=;,\s]+=)/).find(value=>value.startsWith("__Host-folio="))
  if(session?.startsWith("__Host-folio="))out.set("set-cookie",session)
  if(response.headers.has("location")){
    const dest=new URL(response.headers.get("location"),target)
    if(dest.origin!==target.origin || dest.pathname.startsWith("//"))return reject()
    out.set("location",url.origin+dest.pathname+dest.search+dest.hash)
  }
  // The gallery link must work while its modal script is loading.
  if(request.method==="GET" && response.ok && url.pathname==="/signin.js"){
    const script=(await response.text()).replace("trigger.onclick=()=>{", "trigger.onclick=event=>{event.preventDefault();")
    return new Response(script,{headers:out,status:response.status})
  }
  if(request.method==="GET" && response.ok && ["/","/index.html","/signin","/signup","/account"].includes(url.pathname) && out.get("content-type")?.includes("text/html")){
    const page=(await response.text()).replace("<details><summary>Already have a portfolio from the old sign-in?", "<details hidden><summary>Already have a portfolio from the old sign-in?")
      .replace(/<button type="button" class="authLink" id="authLink"([^>]*)>Sign in \/ Join<\/button>/,
        '<a href="/signin" class="authLink" id="authLink"$1>Sign in / Join</a>')
    return new Response(page,{headers:out,status:response.status})
  }
  return new Response(response.body,{headers:out,status:response.status})
}
