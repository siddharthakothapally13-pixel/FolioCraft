import {createHash} from 'node:crypto'
import fs from 'node:fs'
fs.mkdirSync('worker',{recursive:true})
const read=f=>fs.readFileSync(f,'utf8')
const mods=fs.readdirSync('scripts/QRCode').filter(n=>n.endsWith('.js')).map(n=>JSON.stringify('./'+n.slice(0,-3))+':function(module,require){\n'+read('scripts/QRCode/'+n)+'\n}').join(',\n')
const qr="const QRCode=(()=>{const modules={"+mods+"};const memo={};function require(key){if(memo[key])return memo[key].exports;const m=memo[key]={exports:{}};modules[key](m,require);return m.exports}return require('./index')})();"
fs.writeFileSync('src/qr.js',qr)
const files={}
for(const k of ['index.html','signin.js','signout.js','signin.css','common.js','app.js','manage.js','qr.js','style.css','folio.css','effects.css',...fs.readdirSync('src').filter(k=>k.endsWith('.webp'))]){
 const img=k.endsWith('.webp')
 files[k]=[img?'image/webp':k.endsWith('.css')?'text/css':k.endsWith('.js')?'text/javascript; charset=utf-8':'text/html; charset=utf-8',img?fs.readFileSync('src/'+k).toString('base64'):read('src/'+k)]
}
// Only authenticated members receive the dashboard and publication client.
const studio=files['manage.js'][1]
const publicEditor=studio.slice(0,studio.indexOf('function publicUrl')).replace(/if\(member\)\{[\s\S]*?\}else guestTools/,'guestTools')+
`function dashboard(){const a=node('a','Sign in to create your account');a.href='/signin';a.onclick=event=>{event.preventDefault();document.getElementById('authLink').click()};a.rel='noopener';$('#admin').replaceChildren(a)}
refresh()`
if(!studio.includes('function publicUrl') || /publish\(|api\('sites'/.test(publicEditor))throw Error('Check public editor split')
files['studio.js']=[files['manage.js'][0],studio]
files['manage.js'][1]=publicEditor
const form=read('src/signin.html').split('<div class="panel">')[1].split('<noscript>')[0].replace('<h1>','<h2 id="accessTitle">').replace('</h1>','</h2>')
const panel='<dialog id="accessPanel" aria-labelledby="accessTitle"><button id="closeAccess" aria-label="Close sign in" type="button">×</button>'+form+'</dialog><script src="/signin.js"></script>'
const previewHash=createHash('sha256').update('('+read('src/common.js').split('function page(')[0].slice(read('src/common.js').indexOf('function activate()')).trim()+')()').digest('base64')
const base='const accessPanel='+JSON.stringify(panel)+';\nconst signinPage='+JSON.stringify(read("src/signin.html"))+';\nconst previewHash='+JSON.stringify(previewHash)+';\n\nconst files='+JSON.stringify(files)+';\nconst css=files["folio.css"][1]+files["effects.css"][1];\n'
fs.writeFileSync('worker/index.js',base+read('src/common.js')+'\n'+read('src/identity.js')+'\n'+read('src/server.js'))
