;(()=>{
const panel=document.getElementById('accessPanel')
const el=id=>document.getElementById(id),pass=el('password'),submit=el('submit'),err=el('error'),form=pass.form
let join=false
function mode(create){
 join=create
 const title=join?'Create account':'Welcome back'
 if(!panel)document.title=join?'Create account · FolioCraft':'Sign in · FolioCraft'
 const heading=panel?el('accessTitle'):document.querySelector('h1')
 heading.innerHTML=title+'<span>.</span>'
 el('intro').textContent=join?'Save private drafts and publish your own website.':'Sign in to manage your portfolios.'
 el('repeat').hidden=el('hint').hidden=!join
 el('repeatPassword').required=join
 el('repeatPassword').disabled=!join
 el('repeatPassword').value=''
 pass.value='';pass.type='password';el('show').textContent='Show'
 pass.autocomplete=join?'new-password':'current-password';pass.minLength=join?15:1
 pass.placeholder=join?'At least 15 characters':'Your password'
 el('accessQuestion').textContent=join?'Already have an account?':'New to FolioCraft?'
 el('toggle').textContent=join?'Sign in':'Create account'
 el('toggle').href=join?'/signin':'/signup'
 submit.textContent=join?'Create account':'Sign in'
 el('direct').href=join?'/signup':'/signin'
 el('framed').hidden=!panel&&self===top
 err.hidden=true
}
mode(location.pathname==='/signup')
if(panel){
 const trigger=el('authLink')
 trigger.onclick=()=>{
  if(!panel.showModal){location.assign('/signin');return}
  if(!panel.open)panel.showModal()
  el('username').focus()
 }
 el('closeAccess').onclick=()=>panel.close()
 panel.onclose=()=>{if(!submit.disabled){form.reset();mode(false)}}
 el('toggle').onclick=e=>{e.preventDefault();if(!submit.disabled){mode(!join);el('username').focus()}}
}
el('show').onclick=()=>{pass.type=pass.type==='password'?'text':'password';el('show').textContent=pass.type==='password'?'Show':'Hide'}
form.onsubmit=async e=>{
 e.preventDefault();if(submit.disabled)return
 err.hidden=true;submit.disabled=true
 try{
  if(join&&pass.value!==el('repeatPassword').value)throw Error('Passwords do not match.')
  const res=await fetch('/auth/'+(join?'join':'login'),{method:'POST',headers:{'Content-Type':'application/json','X-Folio':'1','X-Folio-Frame':self===top?'0':'1'},body:JSON.stringify({username:el('username').value.toLowerCase(),password:pass.value})})
  if(!res.ok)throw Error(({409:'That username is unavailable. Try another.',400:'Check your username and password. Use 15–72 bytes for the password.',401:'Incorrect username or password.',429:'Too many attempts. Please try again later.',422:'Could not create this account. Try a different username or password.'})[res.status]||'Sign-in is temporarily unavailable. Please try again.')
  const check=await(await fetch('/api/session',{cache:'no-store'})).json()
  if(!check.independent)throw Error('Unable to start your session. Open FolioCraft in a new tab with cookies enabled.')
  location.replace('/account')
 }catch(e){err.textContent=e.message;err.hidden=false;submit.disabled=false}
}
submit.disabled=false
const earlier=el('earlier')
if(!panel&&location.hash==='#owner'){
 earlier.closest('details').open=true
 earlier.textContent='Continue to platform administration ↗'
 earlier.href='/signin-with-chatgpt?return_to=%2Fadmin'
}
earlier.onclick=async e=>{
 e.preventDefault()
 try{
  const r=await fetch('/auth/legacy',{method:'POST',headers:{'Content-Type':'application/json','X-Folio':'1'},body:'{}'})
  if(!r.ok)throw Error()
  window.top.location.href=earlier.href
 }catch{err.textContent='Open this page in a new tab and retry.';err.hidden=false}
}

})()
