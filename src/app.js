const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const paths={
 plus:'M12 5v14M5 12h14',search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
 heart:'M20.5 5.5C18 3 14 3.6 12 6.6 10 3.6 6 3 3.5 5.5.7 8.3 2.3 12 4 14l8 7 8-7c1.7-2 3.3-5.7.5-8.5Z',
 close:'M5 5l14 14M5 19 19 5',desktop:'M3 3h18v14H3zM12 17v4M8 21h8',phone:'M6 2h12v20H6zM11 19h2',download:'M4 16v5h16v-5M12 2v13M7 10l5 5 5-5',
 trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7M14 10v7',copy:'M9 9h12v12H9zM5 16H3V3h13v2'}
const icon=n=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>'
all('[data-icon]').forEach(n=>n.outerHTML=icon(n.dataset.icon))
let css=''
const styles=Promise.all(['folio.css','effects.css'].map(x=>fetch(x).then(r=>r.text()))).then(a=>css=a.join('\n'))
let saved=new Set(JSON.parse(localStorage.getItem('fc-hearts')||'[]')),drafts=[],category='All templates',timer,doc=null,edit=false,phone=false,dirty=false,previewTimer
const db=new Promise((resolve,reject)=>{const r=indexedDB.open('FolioCraft',1);r.onupgradeneeded=()=>r.result.createObjectStore('drafts',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
async function run(method,value){
 const tx=(await db).transaction('drafts','readwrite'),s=tx.objectStore('drafts'),q=method==='getAll'?s.getAll():s[method](value)
 return new Promise((ok,fail)=>{tx.oncomplete=()=>ok(q.result);tx.onabort=()=>fail(tx.error)})
}
function toast(text){clearTimeout(timer);$('#toast').textContent=text;$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,3200)}
function ask(title,info,action,yes){
 $('#cancel').textContent='Cancel'
 $('#question').textContent=title;$('#explain').textContent=info;$('#confirm').textContent=action
 $('#confirm').onclick=()=>{$('#dialog').close();yes()};$('#cancel').onclick=()=>$('#dialog').close();$('#dialog').showModal()
}
function button(n,title,fn,cl='plain'){
 const b=document.createElement('button');b.className=cl;b.innerHTML=icon(n);b.title=title;b.setAttribute('aria-label',title);b.onclick=fn;return b
}
const route=()=>['#saved','#portfolios','#dashboard'].includes(location.hash)?location.hash:'#templates'
function list(){
 const r=member&&route()==='#portfolios'?'#dashboard':route();$('#admin').hidden=r!=='#dashboard';$('#gallery').hidden=r==='#dashboard';if(r==='#dashboard'){dashboard();return}const mine=r==='#portfolios',fav=r==='#saved',query=$('.search input').value.trim().toLowerCase()
 $('h1').innerHTML=(mine?'Device drafts':fav?'Saved templates':'Portfolio templates')+'<b>.</b>'
 $('#subtitle').textContent=mine?'Drafts are saved in this browser. Export a copy to keep it.':fav?'Your favourite designs, ready to personalise.':'Choose a design, personalise it and publish your own website.'
 $('#count').textContent=saved.size||''
 all('nav a').forEach(a=>a.classList.toggle('on',a.hash===r))
 $('#toolbar').hidden=mine
 $('#tags').replaceChildren()
 for(const cat of ['All templates',...families,'Originals']){
  const b=document.createElement('button');b.textContent=cat;b.classList.toggle('selected',cat===category);b.setAttribute('aria-pressed',cat===category);b.onclick=()=>{category=cat;list();$('.selected').scrollIntoView({inline:'nearest',block:'nearest'})};$('#tags').append(b)
 }
 const grid=$('#cards');grid.replaceChildren()
 const items=mine?drafts:themes.map((t,i)=>sample(i)).filter(d=>(!fav||saved.has(d.theme))&&(category==='All templates'||specs[d.theme].family===category)&&[themes[d.theme][0],themes[d.theme][1],d.name,d.role,specs[d.theme].family].join(' ').toLowerCase().includes(query))
 items.forEach(d=>{
  const i=d.theme,[title,type]=themes[i],name=mine?d.name||'Untitled portfolio':title
  const a=document.createElement('article');a.className='card'
  a.innerHTML='<div class="thumb" tabindex="0" role="button" aria-label="'+(mine?'Edit ':'Preview ')+esc(name)+'"><div class="'+themeClass(d)+'" inert>'+front(d,d.photo||art(i))+'</div><div class="shade"><button tabindex="-1">Preview</button><button class="primary use" tabindex="-1">'+(mine?'Edit portfolio':'Use template')+'</button></div></div><div class="meta"><div><h3>'+esc(name)+'</h3><p>'+esc(mine?title+' · '+new Date(d.time).toLocaleDateString():type)+'</p></div><div class="row"></div></div>'
  a.querySelectorAll('img').forEach(n=>n.loading='lazy');const openIt=()=>openPage(structuredClone(d),mine)
  const thumb=a.querySelector('.thumb');thumb.onclick=e=>{if(e.target.tagName==='BUTTON')openPage(structuredClone(d),e.target.classList.contains('use'));else openIt()}
  thumb.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();openIt()}};a.querySelector('h3').onclick=openIt
  const row=a.querySelector('.row')
  if(mine)row.append(button('copy','Duplicate '+name,()=>openPage({...structuredClone(d),id:null,liveId:null,rev:null},true)),button('trash','Delete '+name,()=>ask('Delete this draft?','This removes the saved copy from this browser.','Delete',async()=>{await run('delete',d.id);await refresh()})))
  else{
   const heart=button('heart',(saved.has(i)?'Unsave ':'Save ')+title,()=>{saved.has(i)?saved.delete(i):saved.add(i);localStorage.setItem('fc-hearts',JSON.stringify([...saved]));list()},'plain heart'+(saved.has(i)?' liked':''));heart.setAttribute('aria-pressed',saved.has(i));row.append(heart)
  }
  grid.append(a)
 })
 if(!items.length){
  grid.innerHTML='<div class="empty"><h2>'+(mine?'Start your first portfolio':fav&&!saved.size?'No saved templates yet':'No templates found')+'</h2><p>'+(mine?'Pick a design and save your first draft.':fav&&!saved.size?'Select the heart on a template to save it here.':'Try another category or search term.')+'</p><button class="primary">Browse templates</button></div>'
  grid.querySelector('button').onclick=()=>{location.hash='templates';reset()}
 }
}
function reset(){category='All templates';$('.search input').value='';list()}
async function refresh(){try{drafts=(await run('getAll')).sort((a,b)=>b.time-a.time)}catch{toast('Draft storage unavailable. You can still export your website.')}list()}
$('.search input').oninput=list
window.onhashchange=()=>{reset();scrollTo(0,0)}
$('#new').onclick=()=>openPage({theme:0,name:'',role:'',place:'',bio:'',email:'',photo:'',resume:'',social:'',projects:[{title:'',desc:'',url:''}]},true)
function asData(blob){return new Promise((ok,fail)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>fail(r.error);r.readAsDataURL(blob)})}
async function download(){
 const d=structuredClone(doc)
 if(!d.name.trim()||!d.role.trim()||!emailOK(d.email)){toast('Enter a name, role and valid email first.');$('aside details').open=true;$('#workspace').classList.remove('showpage');$('#switch').textContent='Preview';return}
 if([d.social,...d.projects.map(p=>p.url)].some(x=>x&&!validUrl(x))){toast('Use a full https:// address for each link.');return}
 const publish=async()=>{
 try{
 const src=d.photo||await cover(d.theme)
 let html=page(d,src)
 
 const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=UTF-8'})),a=document.createElement('a');a.href=url;a.download='index.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);toast('Export prepared. Open index.html to view your website.')
 }catch{toast('Export failed. Please retry with your connection active.')}
 }
 if(d.email.endsWith('@example.com')||themes.some(t=>t[3]===d.name||t[6]===d.bio||d.projects.some(p=>p.title===t[7]||p.title===t[9])))ask('Export sample content?','Some example details remain. Check the name, contact information and projects before sharing.','Export anyway',publish)
 else publish()
}
const artCache=new Map()
function cover(i){
 const file=art(i)
 if(!artCache.has(file))artCache.set(file,fetch(file).then(r=>{if(!r.ok)throw Error();return r.blob()}).then(asData))
 return artCache.get(file)
}
let generation=0
async function paint(){
 clearTimeout(previewTimer);if(!doc)return
 const current=++generation,iframe=$('#stage iframe')
 try{const src=doc.photo||await cover(doc.theme)
 if(doc&&current===generation)iframe.srcdoc=page(doc,src)
 }catch{artCache.delete(art(doc.theme));toast('Could not load artwork. Please reload.')}
}
function changed(){dirty=true;$('#status').textContent='Unsaved changes';clearTimeout(previewTimer);previewTimer=setTimeout(paint,190)}
function closePage(){
 const finish=()=>{doc=null;dirty=false;$('header').inert=false;$('#gallery').inert=false;$('#admin').inert=false;$('#workspace').hidden=true;$('#workspace').replaceChildren();document.body.style.overflow='';list()}
 if(dirty)ask('Leave without saving?','Edits since your last save will be lost.','Discard changes',finish)
 else finish()
}
async function saveDraft(){ if(member)return cloudSave()
 const current=doc;const d=structuredClone(doc);d.time=Date.now();d.id=d.id||crypto.randomUUID()
 try{await run('put',d);if(doc===current){doc.id=d.id;dirty=false;$('#status').textContent='Saved on this device'}await refresh();toast('Saved to Device drafts.')}catch{toast('Storage is full or disabled. Export an HTML copy instead.')}
}
function field(parent,label,obj,key,placeholder,rows=0){
 const l=document.createElement('label');l.textContent=label;const input=document.createElement(rows?'textarea':'input');input.placeholder=placeholder;input.value=obj[key]||'';if(rows)input.rows=rows
 input.maxLength=rows?3000:key==='name'?46:key==='role'||key==='place'?70:400
 input.oninput=()=>{obj[key]=input.value;changed()};l.append(input);parent.append(l)
}
function fileField(parent,resume){
 const k=resume?'resume':'photo',label=document.createElement('label'),input=document.createElement('input')
 label.textContent=resume?'Résumé · PDF up to 5 MB':'Cover image · JPG, PNG or WebP up to 5 MB';input.type='file';input.accept=resume?'application/pdf':'image/jpeg,image/png,image/webp';label.append(input);parent.append(label)
 const remove=document.createElement('button')
 function reflect(){remove.hidden=!doc[k];remove.textContent=resume?'Remove '+(doc.resumeName||'résumé'):'Restore theme artwork'}
 reflect();remove.onclick=()=>{doc[k]='';input.value='';reflect();changed()};parent.append(remove)
 input.onchange=async()=>{const f=input.files[0];if(!f)return;const target=doc
 if(f.size>5242880||!input.accept.split(',').includes(f.type)){toast('Choose a supported file under 5 MB.');input.value='';return}
 try{if(resume){if(!(await f.slice(0,5).text()).startsWith('%PDF-'))throw Error()}else{const b=await createImageBitmap(f);b.close()}
 const value=await asData(f);if(target!==doc)return;doc[k]=value;if(resume)doc.resumeName=f.name;reflect();changed()}catch{input.value='';toast('Unable to open this file.')}
 }
}
function controls(){
 const aside=$('aside')
 aside.innerHTML='<h2>Personalise</h2><label>Template<select id="template">'+themes.map(([t],i)=>'<option value="'+i+'">'+t+'</option>').join('')+'</select></label><details open><summary>Profile & contact</summary></details><details><summary>Projects</summary><div id="entries"></div><button id="add">+ Add project</button></details><details><summary>Cover image & résumé</summary></details><p>Drafts stay in this browser. The exported HTML includes your uploaded files and contact details.</p>'
 const [profile,work,media]=all('aside details')
 $('#template').value=doc.theme
 $('#template').onchange=e=>{doc.theme=Number(e.target.value);changed()}
 field(profile,'Full name',doc,'name','Your full name')
 field(profile,'Professional title',doc,'role','e.g. Software developer')
 field(profile,'Location',doc,'place','City, country')
 field(profile,'About me',doc,'bio','What do you build? Who do you work with?',4)
 field(profile,'Contact email',doc,'email','you@example.com')
 field(profile,'Social or website link',doc,'social','https://')
 fileField(media,false);fileField(media,true)
 function entries(){
  const entries=$('#entries');entries.replaceChildren()
  doc.projects.forEach((p,i)=>{
   const box=document.createElement('fieldset')
   field(box,'Project name',p,'title','Project name')
   field(box,'Description',p,'desc','What did you do?',3)
   field(box,'Link or MP4 / MP3 URL',p,'url','https://');picture(box,p,'image','Project image')
   if(i){const up=document.createElement('button');up.textContent='Move up';up.onclick=()=>{doc.projects.splice(i,1);doc.projects.splice(i-1,0,p);entriesList();changed()};box.append(up)}
   box.append(button('trash','Remove project '+(i+1),()=>ask('Remove project?','The change will apply to this draft.','Remove',()=>{doc.projects.splice(i,1);entriesList();changed()})));entries.append(box)
  })
 }
 const entriesList=entries;entries();extendEditor(aside)
 $('#add').onclick=()=>{doc.projects.push({title:'',desc:'',url:''});entries();$('#entries fieldset:last-child input').focus();changed()}
}
async function openPage(d,isEdit){
 await styles
 doc=d;edit=isEdit;dirty=false;phone=false;build()
}
function build(){
 const w=$('#workspace');$('header').inert=true;$('#gallery').inert=true;$('#admin').inert=true;w.hidden=false;document.body.style.overflow='hidden';w.className=edit?'editing':''
 w.innerHTML='<div class="bar"><div><button class="plain" id="exit" aria-label="Close">'+icon('close')+'</button><strong>'+esc(edit?'FolioCraft':themes[doc.theme][0])+'</strong><small id="status">'+(edit?(member?'Private editor':'Local draft'):themes[doc.theme][1]+' preview')+'</small></div><div class="device"><button class="active" aria-label="Desktop preview">'+icon('desktop')+'</button><button aria-label="Mobile preview">'+icon('phone')+'</button></div><div>'+(edit?'<button id="switch">Preview</button><button id="save">Save draft</button><button class="primary" id="export">'+icon('download')+'Export HTML</button>':'<button id="prev" aria-label="Previous template">Prev</button><button id="next">Next</button><button class="primary" id="use">Use template</button>')+'</div></div><div class="studio">'+(edit?'<aside></aside>':'')+'<div id="stage"><iframe title="Portfolio preview" sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads"></iframe></div></div>'
 $('#exit').onclick=closePage
 const setPhone=flag=>{phone=flag;$('#stage').classList.toggle('phone',flag);all('.device button').forEach((b,i)=>b.classList.toggle('active',flag===!!i))}
 all('.device button').forEach((b,i)=>b.onclick=()=>setPhone(!!i));setPhone(phone)
 if(edit){
 controls();$('#save').onclick=saveDraft;$('#export').onclick=download;$('#switch').onclick=()=>{$('#switch').textContent=w.classList.toggle('showpage')?'Edit':'Preview';paint()}
 }else{
 const jump=step=>{const pool=themes.map((_,i)=>i).filter(i=>category==='All templates'||specs[i].family===category);doc=sample(pool[(pool.indexOf(doc.theme)+step+pool.length)%pool.length]);build()}
 $('#prev').onclick=()=>jump(-1);$('#next').onclick=()=>jump(1)
 $('#use').onclick=()=>{edit=true;build()}
 }
 paint();$('#exit').focus()
}
window.addEventListener('keydown',e=>{if(!doc||$('#dialog').open)return;if(e.key==='Escape')closePage();if((e.ctrlKey||e.metaKey)&&e.key==='s'&&edit){e.preventDefault();saveDraft()}})
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}})
