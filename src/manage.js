const node=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n}
let member=false,account='',identity='',origin=location.origin
const action=(text,fn,c='')=>{const b=node('button',text);b.className=c;b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){toast(e.message)}finally{b.disabled=false}};return b}
async function api(path,body){
 const response=await fetch('/api/'+path,body?{method:'POST',headers:{'Content-Type':'application/json','X-Folio':'1','X-Account':account},body:JSON.stringify(body)}:{cache:'no-store',headers:account?{'X-Account':account}:{}})
 if(!response.ok)throw Error(response.status===409?'A newer version exists. Reopen it in My portfolios.':response.status===413?'Portfolio too large. Keep files below 9 MB combined.':response.status===403?'Your session changed. Sign in again and reopen your portfolio.':(await response.text()).slice(0,170)||'Unable to load data.')
 return response.json()
}
function picture(parent,obj,key,title){
 const l=node('label',title),input=node('input');input.type='file';input.accept='image/jpeg,image/png,image/webp'
 const clear=action('Remove image',()=>{obj[key]='';input.value='';clear.hidden=true;changed()})
 clear.hidden=!obj[key];l.append(input);parent.append(l,clear)
 input.onchange=async()=>{const f=input.files[0],current=doc;if(!f)return
 try{if(!input.accept.split(',').includes(f.type)||f.size>3000000)throw Error()
 const img=await createImageBitmap(f);img.close();const data=await asData(f)
 if(current!==doc)return;obj[key]=data;clear.hidden=false;changed()
 }catch{input.value='';toast('Choose a JPEG, PNG or WebP under 3 MB.')}}
}
function section(aside,title){const d=node('details');d.append(node('summary',title));aside.insertBefore(d,aside.lastElementChild);return d}
function guestTools(box){
 box.append(action('Sign in to publish',async()=>{
  await saveDraft()
  if(!doc.id||dirty)return
  ask('Continue to sign in?', 'Your draft is saved on this device. Use the same browser to continue editing after sign-in.', 'Stay here',()=>{})
  const a=node('a','Continue to FolioCraft');a.className='manageLink';a.href='/signin'
  a.onclick=event=>{
   try{sessionStorage.setItem('fc-resume',doc.id)}catch{return}
   event.preventDefault()
   $('#dialog').close()
   $('#authLink').click()
  }
  $('#explain').append(node('br'),a);$('#confirm').hidden=true
  $('#dialog').addEventListener('close',()=>{$('#confirm').hidden=false},{once:true})
 },'primary'))
}
function extendEditor(aside){
 const box=node('div');box.id='panelPublish';aside.insertBefore(box,aside.querySelector('details'))
 if(member){
  box.append(action(doc.online?'Save & update site':'Publish website',()=>publish(),'primary'))
  if(doc.online)box.append(urlLink(doc.liveId))
 }else guestTools(box)
 aside.lastElementChild.textContent=member?'Save draft syncs privately across devices. Only published changes appear on your website.':'Guest drafts stay on this device. Sign in to save across devices and publish.'
 const cv=section(aside,'Skills & experience')
 field(cv,'Skills and technologies',doc,'skills','Python, React, SQL',2)
 cv.append(node('p','Use one entry per line. Add years to show dates in Time Machine.'))
 for(const [key,title] of Object.entries({education:'Education',experience:'Work experience',certs:'Certifications',awards:'Achievements'}))field(cv,title,doc,key,title,3)
 const media=section(aside,'Profile picture & social links')
 picture(media,doc,'avatar','Profile picture')
 field(media,'Additional links · one per line',doc,'links','https://github.com/…',4)
 const gh=section(aside,'Import from GitHub')
 const username=node('input');username.placeholder='GitHub username';username.setAttribute('aria-label','GitHub username')
 const results=node('div');gh.append(username,action('Find public repositories',async()=>{
 const id=username.value.trim();if(!/^[a-zA-Z0-9-]{1,39}$/.test(id))throw Error('Enter a GitHub username.')
 results.replaceChildren(node('p','Looking up repositories…'))
 try{
 let repos
 try{repos=await api('github/'+id)}catch{const r=await fetch('https://api.github.com/users/'+id+'/repos?sort=updated&per_page=30');if(!r.ok)throw Error();repos=await r.json()}
 results.replaceChildren(node('p',repos.length?'Choose a project to add.':'No public repositories found.'))
 repos.forEach(x=>{const b=action('+ '+x.name,()=>{if(doc.projects.some(p=>p.url===x.html_url))return toast('Already added.')
 doc.projects.push({title:x.name,desc:x.description||x.language||'',url:x.html_url});changed();controls();toast('Repository added to Projects.')});results.append(b)})
 }catch{results.replaceChildren(node('p','Unable to load repositories. Check the username or try later.'))}
 }),results)
 const options=section(aside,'Language, SEO & enquiries')
 function select(key,title,empty){
 const l=node('label',title),s=node('select');if(empty)s.add(new Option('None',''))
 Object.entries(languages).forEach(([k,v])=>s.add(new Option(v,k)));s.value=doc[key]||(empty?'':'en');s.onchange=()=>{doc[key]=s.value;changed()};l.append(s);options.append(l)
 }
 select('lang','Navigation and section headings');select('second','Additional bio language',true)
 field(options,'Translated bio',doc,'altBio','Write your bio in the additional language.',4)
 field(options,'Search and sharing description',doc,'description','Brief summary of your portfolio',3)
 for(const [key,t] of [['chat','Portfolio Q&A'],['inbox','Enquiry form on hosted website']]){
 const l=node('label'),c=node('input');c.type='checkbox';c.checked=doc[key]!==false;c.onchange=()=>{doc[key]=c.checked;changed()};l.append(c,t);options.append(l)}
 options.append(node('p','The assistant searches your own content. Uploaded files and links are public when published.'))
}
function publicUrl(id){return origin+'/p/'+id}
function urlLink(id){const a=node('a','View live site');a.className='manageLink';a.href=publicUrl(id);a.target='_blank';a.rel='noopener';return a}
function qr(id){
 const url=publicUrl(id),q=new QRCode(0,0);q.addData(url);q.make()
 const n=q.getModuleCount();let path=''
 for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))path+='M'+(c+4)+' '+(r+4)+'h1v1h-1Z'
 const svg='<svg class="qr" xmlns="http://www.w3.org/2000/svg" width="720" height="720" viewBox="0 0 '+(n+8)+' '+(n+8)+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="'+path+'"/></svg>'
 ask('Portfolio QR code',url,'Download SVG',()=>{const a=node('a');a.href='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);a.download='portfolio-qr.svg';a.click()})
 $('#explain').insertAdjacentHTML('afterbegin',svg)
}
async function cloudSave(){
 const original=doc
 $('#workspace').inert=true
 try{
  const result=await api('draft',structuredClone(doc))
  if(doc!==original)return
  Object.assign(doc,{liveId:result.id,rev:result.rev,online:result.online,published:result.published})
  dirty=false;$('#status').textContent='Saved privately';toast('Private draft saved to My portfolios.')
 }catch(e){toast(e.message)}finally{$('#workspace').inert=false}
}
function publish(){
 if(!doc.name.trim()||!doc.role.trim()||!emailOK(doc.email)||doc.email.endsWith('@example.com'))return toast('Enter your name, title and real contact email.')
 if([doc.social,...doc.projects.map(x=>x.url),...(doc.links||'').split('\n')].filter(x=>x?.trim()).some(x=>!validUrl(x.trim())))return toast('Check links. Use https:// for each one.')
 ask(doc.online?'Update live website?':'Publish this portfolio?', 'Anyone with the link will see this content, including contact details and uploaded files. Confirm you have permission and have replaced sample content.',doc.online?'Update website':'Publish',async()=>{
 const original=doc;const payload=structuredClone(doc)
 $('#workspace').inert=true
 try{
 const result=await api('publish',payload)
 if(doc!==original)return
 doc.liveId=result.id;doc.rev=result.rev
 doc.published=true;doc.online=true;dirty=false;$('#status').textContent='Published';controls()
 ask('Website published',publicUrl(result.id),'Copy link',async()=>{try{await navigator.clipboard.writeText(publicUrl(result.id));toast('Link copied')}catch{toast('Find the link in My portfolios.')}})
 $('#explain').append(node('br'),urlLink(result.id));$('#cancel').textContent='Close'
 }catch(e){toast(e.message)}finally{$('#workspace').inert=false}
 })
}
async function dashboard(){
 const main=$('#admin');main.replaceChildren(node('h1','My portfolios'))
 all('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#dashboard'))
 if(!member){
 main.append(node('p','Sign in to manage your portfolios.'))
 const a=node('a','Sign in to FolioCraft');a.href='/signin';a.target='_self';main.append(a);return}
 main.append(node('p',identity),node('p','Drafts are private. Publish when ready and share your link. Future updates keep the same address.'),action('Choose a template',()=>{location.hash='templates'},'primary'))
 try{
 const refreshButton=action('Refresh',()=>dashboard())
 main.append(refreshButton)
 const rows=await api('sites')
 if(!refreshButton.isConnected)return
 if(!rows.length)main.append(node('h2','Create your first portfolio'),node('p','Choose a template or start with New portfolio. Save a draft to continue on another device.'))
 for(const row of rows){
 const {id}=row,card=node('article'),actions=node('div');actions.className='row'
 card.append(node('h2',row.name),node('p',themes[row.theme][0]+' · '+new Date(row.time).toLocaleString()+' · '+(!row.published?'Private draft':(row.active?'Published':'Offline')+(row.pending?' · Unpublished edits':''))),actions);main.append(card)
 const load=async()=>api('site/'+id)
 if(row.active)actions.append(urlLink(id),action('Copy link',async()=>{await navigator.clipboard.writeText(publicUrl(id));toast('Link copied.')}),action('QR code',()=>qr(id)))
 actions.append(action('Edit',async()=>openPage(await load(),true),'primary'))
 if(!row.published)continue
 actions.append(action(row.active?'Unpublish':'Republish',()=>ask(row.active?'Take this website offline?':'Make this website public?',row.name,row.active?'Unpublish':'Publish',async()=>{try{await api('visibility/'+id,{active:!row.active,rev:row.rev});dashboard()}catch(e){toast(e.message)}})))
 const more=node('div');card.append(more)
 actions.append(action('Views, enquiries & history',async()=>{
 if(more.childElementCount)return more.replaceChildren()
 const info=await api('report/'+id)
 more.append(node('h2','Page views · '+info.views),node('p',info.days.map(([date,count])=>date+' · '+count).join('   /   ')||'No page views yet.'))
 more.append(node('h2','Enquiries · '+info.inbox.length))
 info.inbox.forEach(m=>{const box=node('div');box.className='item'
 box.append(node('strong',m.email),node('p',new Date(m.time).toLocaleString()),node('p',m.message))
 const a=node('a','Reply by email');a.href='mailto:'+encodeURIComponent(m.email).replace('%40','@')
 box.append(a,action(m.closed?'Reopen':'Mark resolved',async()=>{await api('resolve/'+id,{key:m.key,closed:!m.closed});m.closed=!m.closed;box.querySelector('button').textContent=m.closed?'Reopen':'Mark resolved'}));more.append(box)})
 more.append(node('h2','Version history'),node('p','Load a previous version in the editor and publish it to restore.'))
 info.versions.forEach(v=>more.append(action('Load '+new Date(+v.split('-')[0]).toLocaleString(),async()=>{const previous=await api('version/'+id+'/'+v);previous.rev=row.rev;previous.online=row.active;await openPage(previous,true);changed()})))
 }))
 }
 const domain=node('details');domain.append(node('summary','Domain settings'),node('p','Included address · '+origin),node('p','Hosted portfolio links use this site’s domain. For an independent domain, export index.html and upload it to your domain host. The exported copy uses email for contact and is separate from hosted analytics and updates.'));main.append(domain)
 }catch(e){main.append(node('p',e.message))}
}
async function start(){
 try{
  const session=await api('session')
  if(!session.signedIn)throw Error('Sign in again to manage portfolios.')
  member=true;account=session.account;identity=session.email||'Signed in'
  if(session.owner){
   const link=node('a','Platform overview');link.href='/admin';link.id='overview'
   $('#adminLink').after(link)
  }
  $('#adminLink').hidden=false;$('#localLink').hidden=true
  if(location.hash==='#portfolios'||(['/admin','/account'].includes(location.pathname)&&!location.hash))history.replaceState(null,'','#dashboard')
  list()
  if(location.pathname==='/account'){
   const id=sessionStorage.getItem('fc-resume')
   if(id){
    sessionStorage.removeItem('fc-resume')
    const guest=await run('get',id)
    if(guest){await openPage({...guest,id:null,rev:null,liveId:null,online:false,published:false},true);changed();toast('Draft opened. Save draft to sync it with your account.')}
   }
  }
 }catch(e){toast(e.message);list()}
}
function lockSession(){
 dirty=false;member=false;account='';doc=null;drafts=[];identity=''
 document.body.replaceChildren(node('p','Your session changed. Reopening FolioCraft…'))
 location.replace('/')
}
let checking=false
async function verifyAccount(){
 if(!member||checking||document.hidden)return
 checking=true
 try{
  const session=await api('session')
  if(!session.signedIn||session.account!==account){lockSession();return}
  if(!doc&&route()==='#dashboard'&&!$('#dialog').open&&!$('#admin .item')&&!$('#admin article h2 + p + .row + div:not(:empty)'))dashboard()
 }catch{toast('Connection interrupted. Check your connection before saving.')}
 finally{checking=false}
}
document.addEventListener('visibilitychange',verifyAccount)
start()

