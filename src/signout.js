(()=>{
 const clear=()=>{
  try{sessionStorage.removeItem('fc-resume')}catch{}
  document.body.replaceChildren()
  location.replace('/signin')
 }
 window.addEventListener('storage',e=>{if(e.key==='fc-sign-out'&&e.newValue)clear()})
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 const button=document.getElementById('leave')
 if(!button)return
 button.onclick=async()=>{
  if(button.disabled)return
  button.disabled=true;button.textContent='Signing out…'
  const status=document.getElementById('exitStatus')
  status.hidden=true
  try{
   const result=await fetch('/auth/logout',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Folio':'1','X-Folio-Frame':window.self===window.top?'0':'1'},body:'{}',signal:AbortSignal.timeout(18000)})
   if(!result.ok)throw Error()
   const check=await fetch('/api/session',{cache:'no-store',signal:AbortSignal.timeout(12000)})
   if(!check.ok||(await check.json()).signedIn!==false)throw Error()
   try{localStorage.setItem('fc-sign-out',crypto.randomUUID());sessionStorage.removeItem('fc-resume')}catch{}
   const legacy=result.headers.get('X-Folio-Legacy')==='yes'
   document.body.replaceChildren()
   location.replace(legacy?'/signout-with-chatgpt?return_to=%2Fsignin':'/signin')
  }catch{
   button.disabled=false;button.textContent='Retry sign out'
   status.textContent='Could not confirm sign-out. Check your connection and retry.'
   status.hidden=false
  }
 }
})()
