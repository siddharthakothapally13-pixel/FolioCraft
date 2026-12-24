const themes=[
['Muse','Designer','00','Maya Rao','Product Designer','Mumbai, India','I design mobile products that make everyday tasks easier, from splitting a dinner bill to planning the next trip.','Fare','A shared travel wallet with a single view of group expenses and balances.','Daybook','A calmer daily planner for people balancing work and study.'],
['Orbit','Developer','01','Alex Morgan','Full-stack Developer','London, UK','I build tools for engineering teams, with a focus on fast interfaces and reliable APIs.','Relay','An event viewer that lets developers inspect failed deliveries and retry them.','Atlas','A searchable map of services and their dependencies.'],
['Horizon','Photography','02','Elliot Hayes','Landscape Photographer','Cornwall, UK','My photographs follow the changing relationship between coastal communities and the sea.','Last light','A series of winter evenings along the Cornish coast.','Tidal marks','Rock pools and weathered harbour walls photographed at low tide.'],
['Forma','Architecture','03','Studio Ames','Architecture & Interiors','Lisbon, Portugal','We design homes around the path of daylight and the way people move through shared spaces.','Casa Sol','A courtyard house that frames a single olive tree.','Rua Apartment','A renovation opening up a narrow apartment to the river.'],
['Signal','Creative','10','Noah Ellis','Art Director','Brooklyn, NY','I direct campaigns at the intersection of streetwear, photography and music.','Flash','A fashion editorial built around saturated colour and hard light.','Side B','Sleeves and stage visuals for an independent record label.'],
['Meadow','Developer','11','Aiko Mori','Creative Coder','Kyoto, Japan','I build playful web experiments and small games with pixel art and JavaScript.','Cloud Garden','A tiny browser garden that changes with local weather.','Night Ride','A pixel-art cycling game with procedurally generated hills.'],
['Petal','Designer','12','Luna Park','Brand Designer','Seoul, Korea','I create identities, packaging and launch imagery for independent beauty brands.','Soft Form','A skincare identity built around soft geometry and expressive type.','Bloom','A colour system for seasonal gift sets.'],
['Canopy','Photography','13','Iris Vale','Nature Photographer','Kochi, India','I photograph quiet details of rainforests and the people protecting them.','Forest floor','An intimate study of new growth during the monsoon.','In the mist','A collection of morning walks through the Western Ghats.'],
['Keystone','Business','00','Nila Shah','Strategy Consultant','Bengaluru, India','I help small product teams find their first customers and test pricing.','Market entry','A field research programme for a regional logistics platform.','Customer studio','A workshop series for founders testing product ideas.'],
['Collage','Creative','10','Rio James','Visual Artist','Berlin, Germany','I combine poster art and portraiture to document independent music scenes.','Off Stage','A portrait series about the minutes before a performance.','After Hours','Limited edition prints for a community radio station.'],
['Terminal','Developer','01','Sam Patel','Backend Engineer','Hyderabad, India','I work on developer tools, data pipelines and infrastructure.','Queuewatch','A dashboard for delayed background tasks and delivery errors.','Logbook','A command-line tool for comparing logs across services.'],
['Ledger','Business','03','Ada Brooks','Real Estate Advisor','Melbourne, Australia','I help families evaluate homes with a focus on neighbourhood, layout and long-term costs.','House notes','A practical property inspection guide for first-time buyers.','Local brief','Monthly research on neighbourhood amenities and housing.']
]
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const validUrl=x=>{try{const u=new URL(x);return u.protocol==='https:'&&!u.username&&!u.password?esc(u.href):''}catch{return ''}}
const emailOK=e=>/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(e)
const art=i=>'art'+themes[i][2]+'.webp'
function sample(i){
 const [title,category,a,name,role,place,bio,p1,d1,p2,d2]=themes[i]
 return {skills:/Engineer|Developer|Coder/.test(role)?'JavaScript, Python, SQL, Git':subject(i),education:'2023–2026 · Undergraduate studies',experience:'2025 · Studio internship',certs:'2025 · Professional skills workshop',awards:'2026 · Portfolio showcase finalist',theme:i,name,role,place,bio,email:name.toLowerCase().replaceAll(' ','.')+'@example.com',photo:'',resume:'',resumeName:'',social:'',projects:[{title:p1,desc:d1,url:''},{title:p2,desc:d2,url:''}]}
}
const families=['Minimal','Nature','Tech','Futuristic','Creative','Gaming','Professions']
const catalog=[
`Arctic White|0|00|white|Consultant
Midnight Black|1|01|matte|Software Engineer
Nordic Minimal|6|03|nordic|Interior Designer
Monochrome|3|03|mono|Architect
Corporate Elite|8|00|navy|Business Analyst
Executive Gold|8|10|gold|Founder
Paperfolio|11|e1|paper|Writer
Swiss Grid|4|03|swiss|UX Designer
Ivory|11|00|ivory|Consultant
Slate|1|03|slate|Systems Engineer`,
`Alpine Dreams|5|a0|alpine|Software Developer
Ocean Breeze|2|a1|waves|Marine Photographer
Sakura|6|a2|petals|Illustrator
Forest Whisper|7|a3|leaves|Ecologist
Golden Hour|2|a4|sun|Photographer
Northern Lights|7|a5|aurora|Creative Coder
Moonlight|2|a6|stars|Writer
Desert Dusk|3|a7|dunes|Architect
Rainy Window|2|a8|rain|Music Producer
Cloud Nine|5|b0|clouds|Artist
Snowfall|7|b1|snow|Expedition Guide
Tropical Escape|6|b2|tropic|Travel Creator`,
`Terminal OS|10|01|shell|Developer
Code Studio|1|01|code|Frontend Engineer
Gitfolio|0|00|repos|Open Source Developer
Cyber Pulse|7|b3|neon|Game Developer
Matrix Flow|10|13|matrix|Systems Engineer
Dev Dashboard|9|01|dash|Full-stack Developer
Circuit Board|1|b4|circuit|Electronics Engineer
Hacker Minimal|10|13|hacker|Linux Engineer
Silicon Valley|0|01|startup|Product Engineer
Binary Space|1|b8|binary|Cloud Developer
Desktop OS|5|b0|desktop|Software Developer
Blueprint|8|03|blueprint|Mechanical Engineer`,
`Neural Nexus|1|b4|neural|ML Engineer
Quantum|7|b8|quantum|Research Engineer
Hologram|1|b5|holo|Interaction Designer
Orbital|1|b8|orbit|Data Scientist
AI Core|1|b6|core|AI Engineer
Liquid Chrome|1|01|chrome|3D Artist
Glass Sphere|6|b7|glass|Product Designer
Digital Twin|8|b5|twin|AI Developer
Infinity Grid|10|b3|infinity|Digital Artist
Space Station|1|b8|station|Robotics Engineer
Web3 Universe|1|b7|chain|Blockchain Developer
Cosmos|7|b8|cosmos|Astronomer`,
`Personal Museum|3|e0|museum|Curator
Journey Map|9|e8|map|Travel Writer
Storybook|11|e1|book|Author
Digital Magazine|4|10|magazine|Fashion Editor
Bento Studio|9|12|bento|Designer
Infinite Canvas|9|e2|canvas|Visual Designer
Polaroid Memories|9|02|polaroid|Photographer
Time Machine|1|b8|time|Creative Director
Digital Passport|11|e8|passport|Travel Photographer
Personal Newspaper|11|00|news|Journalist
Virtual Office|3|e2|office|Consultant
Floating Islands|5|e3|islands|Illustrator`,
`Pixel Adventure|5|e4|pixel|Game Designer
Low Poly World|5|e5|poly|3D Designer
Drivefolio|5|e5|drive|Creative Engineer
RPG Journey|7|e4|rpg|Game Artist
Personal City|5|e6|city|Urban Designer
Cosmic Explorer|7|b8|planets|Space Enthusiast
The Developer's Room|3|e7|room|Software Engineer
Retro Arcade|10|b3|arcade|Game Developer
Skill Tree|7|a3|tree|Game Programmer
Treasure Hunt|11|e8|treasure|Explorer`,
`CSE students|1|01|dash|Computer Science Student
ECE students|1|b4|circuit|Electronics Student
Mechanical engineers|8|03|machine|Mechanical Engineer
Civil engineers|3|03|blueprint|Civil Engineer
Medical students|0|00|medical|Medical Student
Dental students|6|00|aqua|Dental Student
CA students|8|e2|finance|CA Student
Law students|11|e1|law|Law Student
MBA students|8|00|navy|MBA Student
Architects|3|03|museum|Architect
Photographers|2|02|gallery|Photographer
Musicians|1|10|music|Musician
Singers|9|12|album|Singer
Video editors|7|02|reel|Film Editor
Graphic designers|4|10|bento|Graphic Designer
UI/UX designers|0|00|case|UX Designer
Content creators|6|12|social|Content Creator
Fashion designers|4|10|magazine|Fashion Designer
Fitness trainers|4|10|fitness|Fitness Coach
Entrepreneurs|8|e2|startup|Founder
Researchers|11|e1|library|Researcher
Freelancers|9|00|services|Freelancer`]
const specs=themes.map((t,i)=>({base:i,fx:'classic',family:'Originals'}))
const cases={
'Medical students':'Clinical skills log|A supervised practice journal covering patient communication and examination skills.|Public health poster|A visual guide to community health resources.',
'Dental students':'Restorative models|A preclinical collection of tooth models and reflections.|Community workshop|An illustrated oral hygiene workshop for school students.',
'CA students':'Practice accounts|A reconciliation exercise for a fictional retail company.|Budget tracker|A cash flow dashboard with projected and actual expenses.',
'Law students':'Moot court|A memorial and speaking notes from a practice appeal.|Case digest|A searchable reading list of landmark judgments.',
'MBA students':'Market study|Interviews with small business owners about online sales.|Product launch|A team case study on distribution strategy.',
'Musicians':'Late shift|A live band session recorded in a small rehearsal studio.|Open stage|A showcase of independent performers.',
'Singers':'Dawn|An acoustic EP of original songs.|Afterglow|A collection of live vocal sessions.',
'Video editors':'Motion reel|A selection of short commercial edits.|Frames|A short documentary cut around a single interview.',
'Fitness trainers':'Strength foundations|A small-group coaching programme.|Progress journal|A client-owned record of training milestones.',
'Researchers':'Field methods|A reproducible study design and accompanying notebook.|Working paper|An annotated literature review and research questions.',
'Freelancers':'Design sprint|A week of prototyping and feedback for an early-stage team.|Client launch|Naming and a responsive website for a local studio.',
'Mechanical engineers':'Gear housing|A parametric CAD study of a two-stage gearbox.|Prototype rig|A benchtop mechanism built for load testing.',
'ECE students':'Waveform viewer|A microcontroller-based signal display.|Sensor board|A low-power temperature logging circuit.',
'Civil engineers':'Bridge model|A scaled truss and a comparison of load paths.|Site plan|A drainage layout for a proposed campus courtyard.',
'Personal Newspaper':'Field report|Notes from a changing city centre.|Weekend edition|Interviews with independent booksellers.'
}
for(const [g,group] of catalog.entries())for(const row of group.split('\n')){
 const [label,b,art,fx,job]=row.split('|'),base=Number(b),idx=themes.length
 const variant=['Mira Das','Eli Park','Ada Roy','Theo Lee','Ava Rao','Omar Ali','Sam Ray','Lea Chen'][idx%8]
 const ref=themes[/Developer|Engineer|Student|Coder|Scientist|Programmer/.test(job)?1:/Art|Designer|Editor|Creator/.test(job)?0:/Photographer|Travel/.test(job)?2:/Architect|Urban/.test(job)?3:8]
 const projects=cases[label]?.split('|')||ref.slice(7)
 themes.push([label,families[g],art,base===3&&g!==6?'Studio '+variant.split(' ')[1]:variant,job,ref[5],g===6||cases[label]?'My work combines practical projects and ongoing learning. Below are two examples from my portfolio as a '+job.toLowerCase()+'.':ref[6],...projects])
 specs.push({base,fx,family:families[g]})
}
function subject(i){return ['photography','creative','designer'].some(word=>themes[i][1].toLowerCase()===word)?'Direction, Editorial, Photography':'Research, Design, Communication'}
const labels={
 en:['Work','About','Contact','Selected work','About me','Skills','Education','Experience','Certifications','Achievements','Get in touch','Download résumé','View project','View work','Ask me','Send enquiry'],
 hi:['काम','परिचय','संपर्क','चयनित काम','मेरे बारे में','कौशल','शिक्षा','अनुभव','प्रमाणपत्र','उपलब्धियाँ','संपर्क करें','रिज़्यूमे डाउनलोड करें','प्रोजेक्ट देखें','काम देखें','पूछें','संदेश भेजें'],
 te:['పని','పరిచయం','సంప్రదించండి','ప్రాజెక్టులు','నా గురించి','నైపుణ్యాలు','విద్య','అనుభవం','ధృవపత్రాలు','విజయాలు','సంప్రదించండి','రెజ్యూమే','ప్రాజెక్ట్ చూడండి','పని చూడండి','అడగండి','సందేశం పంపండి'],
 ta:['பணி','அறிமுகம்','தொடர்பு','திட்டங்கள்','என்னைப் பற்றி','திறன்கள்','கல்வி','அனுபவம்','சான்றிதழ்கள்','சாதனைகள்','தொடர்பு கொள்ள','சுயவிவரம்','திட்டம்','பணிகள்','கேளுங்கள்','அனுப்பவும்'],
 es:['Trabajo','Perfil','Contacto','Proyectos','Sobre mí','Habilidades','Educación','Experiencia','Certificados','Logros','Contacto','Descargar CV','Ver proyecto','Ver trabajo','Pregúntame','Enviar consulta']}
const languages={en:'English',hi:'हिन्दी',te:'తెలుగు',ta:'தமிழ்',es:'Español'}
function front(d,src){
 const i=specs[d.theme].base, name=esc(d.name||'Your name'),job=esc(d.role||'Your role'),size=Math.max(...(d.name||'').split(/\s+/).map(w=>w.length))
 const long=size>7||d.name.length>19
 const mark=i===0?'✳':'✹'
 return '<div class="front"><div class="fnav"><strong>'+name+'</strong><a href="#work">Work</a><a href="#about">About</a><a href="#contact">Contact</a></div><img class="visual" alt="" src="'+esc(src)+'"><div class="copy"><div class="name" role="heading" aria-level="1" '+(long?'style="font-size:'+Math.min(d.name.length>30?4.5:7,38/size)+'cqw"':'')+'>'+name+'</div><div class="job">'+job+'</div><a href="#work" class="cta">'+(i===2?'View gallery':i===1?'View projects':'View work')+'</a></div><div class="extra" aria-hidden="true">'+mark+'</div><div class="footnote"><span class="place">'+esc(d.place)+'</span><span>'+([2,7].includes(i)?'Selected photographs':i===1?'Portfolio':d.name.split(' ').map(x=>esc(x[0])).join(''))+'</span></div></div>'
}
const themeClass=d=>'folio t'+specs[d.theme].base+' '+specs[d.theme].fx+(d.photo?' personal':'')
const mobile='@media(max-width:640px){.folio .front{min-height:94cqw}.folio .fnav{font-size:3.3cqw}.folio .fnav strong{font-size:3.6cqw}.folio .job,.folio .cta,.folio .footnote{font-size:3.4cqw}.folio .block{padding:38px 6%}.folio.t0 .visual{height:70%}.folio.t0 .footnote{bottom:3cqw}.folio.t11 .copy{margin-top:13cqw}.folio.t11 .visual{bottom:15%}}'
function activate(){
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],root=$('.folio'),fx=root.dataset.fx,front=$('.front'),panel=$('.interact'),hosted=root.dataset.live==='yes',reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const projects=all('.project'),sections=all('section.block').filter(n=>n.id&&n.id!=='assistant')
const words=n=>n?.textContent.trim()||'',name=words($('.name')),role=words($('.job')),hero=$('.visual').src
const create=(tag,text,cl)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cl)n.className=cl;return n}
const add=(n,parent=panel)=>{parent.append(n);return n}
function btn(text,fn,parent=panel){const b=create('button',text);b.onclick=fn;return add(b,parent)}
const go=n=>n?.scrollIntoView({block:'start'})
const titles=sections.map(n=>words(n.querySelector('h2')))
const work=projects.length?projects:sections,projectNames=work.map(n=>words(n.querySelector('h3,h2')))
const choose=(i,list=sections)=>go(list[i%list.length])
const style=getComputedStyle(root)
root.style.setProperty('--heroBg',style.getPropertyValue('--paper'));root.style.setProperty('--heroInk',style.getPropertyValue('--ink'))
const dark=$('#mode')
let night=style.getPropertyValue('--paper').trim().match(/^#[01234]/)!=null
function switchMode(){night=!night;root.classList.toggle('darkmode',night);root.classList.toggle('lightmode',!night);dark.textContent=night?'Light mode':'Dark mode'}
dark.textContent=night?'Light mode':'Dark mode';dark.onclick=switchMode
const trans=JSON.parse($('#dictionary').textContent),lang=$('#lang')
function translate(){
 const id=lang.value
 document.documentElement.lang=id
 all('[data-word]').forEach(n=>n.textContent=trans[id][n.dataset.word])
 all('[data-alt]').forEach(n=>{if(!n.dataset.original)n.dataset.original=n.textContent;n.textContent=id===root.dataset.second?n.dataset.alt:n.dataset.original})
}
lang.onchange=translate;translate()
function animate(draw,node){
 let active=true
 const ob=new IntersectionObserver(([e])=>{active=e.isIntersecting;if(active&&!reduce)requestAnimationFrame(run)})
 ob.observe(node)
 let last=-1
 function run(t){if(!active||t===last||!node.isConnected)return;last=t;draw(t/1000);if(!reduce)requestAnimationFrame(run)}
 draw(0)
}
if('waves petals leaves aurora stars clouds rain snow matrix circuit binary neural quantum orbit core chain cosmos planets'.split(' ').includes(fx)){
 const c=add(create('canvas',null,'fx'),front),ctx=c.getContext('2d');c.width=1050;c.height=720
 let mx=740,my=360
 front.addEventListener('pointermove',e=>{let r=front.getBoundingClientRect();mx=(e.clientX-r.x)*1050/r.width;my=(e.clientY-r.y)*720/r.height})
 let nodes=Array.from({length:75},()=>[Math.random()*1050,Math.random()*720,Math.random()*6+1])
 animate(t=>{
 ctx.clearRect(0,0,1050,720)
 if(fx==='waves'||fx==='clouds'||fx==='aurora'){
 for(let j=0;j<4;j++){ctx.fillStyle=fx==='aurora'?'#47ffff0d':'#ffffff30';ctx.beginPath();for(let x=0;x<=1050;x+=3)ctx.lineTo(x,(fx==='waves'?630:fx==='clouds'?110:210)+j*20+Math.sin(x/85+t+j)*28+Math.cos(x/60+2*t)*12);ctx.lineTo(1050,720);ctx.lineTo(0,720);ctx.fill()}return}
 if(['neural','quantum','chain'].includes(fx)){
 const points=nodes.map(([x,y,v])=>[x+Math.cos(v+t)*35,y+Math.sin(v+t)*30]).concat([[mx,my]])
 points.forEach(([x,y],i)=>{ctx.fillStyle='#88eaff';ctx.fillRect(x,y,4,4);for(let j=0;j<i;j++){const [a,b]=points[j];if(Math.hypot(a-x,b-y)<(i===points.length-1?240:110)){ctx.strokeStyle=i===points.length-1?'#ffdf68':'#a3eaff55';ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(x,y);ctx.stroke()}}});return}
 if(['core','orbit','planets','cosmos'].includes(fx)){for(let j=1;j<=6;j++){ctx.beginPath();ctx.strokeStyle='#fafafa66';let x=755+(mx-740)*.11,y=360+(my-360)*.15;ctx.ellipse(x,y,j*42,j*29,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#ffe1ae';ctx.beginPath();ctx.arc(x+Math.cos(t/j*3+j)*42*j,y+Math.sin(t/j*3+j)*29*j,5+j,0,7);ctx.fill()}return}
 for(const [x,y,v] of nodes){
 let a=(x+Math.sin(t+v)*30),b=(y+t*(v+3)*(fx==='rain'?85:14))%750
 if(['matrix','binary'].includes(fx)){ctx.fillStyle=fx==='matrix'?'#69fb7855':'#7bcaff80';ctx.font='18px monospace';for(let j=0;j<8;j++)ctx.fillText(String((j+Math.floor(v*t))%2),x,b-j*21)}
 else if(fx==='circuit'){ctx.strokeStyle='#39ecff77';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+44,y);ctx.lineTo(x+80,y+36);ctx.stroke();ctx.fillStyle='#69ffff';ctx.fillRect(x+(t*34+v*6)%44,y,4,4)}
 else{ctx.fillStyle=fx==='leaves'?'#b6db86b0':fx==='petals'?'#ff83b9ae':'#ffffff9e';ctx.beginPath();ctx.ellipse(a,fx==='stars'?y:b,fx==='rain'?1:v*.7,fx==='rain'?13:v*(fx==='snow'?.65:1.2),v+t*.25,0,7);ctx.fill()}
 }
 },c)
}
const heading=t=>add(create('h2',t)),desc=t=>add(create('output',t))
const steps=(list=sections)=>list.forEach(n=>btn(words(n.querySelector('h2,h3')),()=>go(n)))
if(['shell','code','hacker'].includes(fx)){
 heading(fx==='code'?'Workspace':'Terminal')
 const dict={work:$('#work'),about:$('#about'),contact:$('#contact'),skills:$('#skills')}
 const output=desc('Try help, work, skills, about, contact or clear.')
 const field=add(create('input'));field.placeholder='$ type a command';field.setAttribute('aria-label','Portfolio command')
 function command(v){const k=v.trim().toLowerCase().replace(/^(cd |open )/,'');if(k==='clear')output.textContent='';else if(Object.hasOwn(dict,k)&&dict[k]){output.textContent=dict[k].innerText;go(dict[k])}else output.textContent=k==='help'?'work · skills · about · contact · clear':'Unknown command. Try help.';field.value=''}
 field.onkeydown=e=>{if(e.key==='Enter')command(field.value)}
 for(let k of Object.keys(dict))if(dict[k])btn(fx==='code'?k+'.js':k,()=>command(k))
}
if(['desktop','dash','finance','station','repos','social','services'].includes(fx)){
 heading(({desktop:'Desktop',repos:'Repositories',station:'Control panel',finance:'Portfolio summary',social:'Channels',services:'Services'})[fx]||'Overview')
 const box=add(create('div',null,'metrics'))
 for(const [key,num] of [['Projects',projects.length],['Skills',all('#skills .tag').length],['Credentials',all('#certs .record').length]])add(create('strong',num+' '+key),box)
 sections.forEach((n,i)=>btn((fx==='desktop'?'📁 ':'')+titles[i],()=>go(n)))
}
if(['museum','book','time','gallery','reel','album','music','fitness','case','magazine','news','polaroid'].includes(fx)){
 heading(({book:'Chapters',time:'Timeline',museum:'Exhibition',album:'Track list',music:'Sessions',reel:'Showreel',case:'Case studies',fitness:'Programmes'})[fx]||'Highlights')
 const cards=fx==='time'?[...all('#experience .record,#education .record,#awards .record'),...projects].sort((a,b)=>(words(a).match(/\d{4}/)?.[0]||'9999').localeCompare(words(b).match(/\d{4}/)?.[0]||'9999')):fx==='book'?sections:fx==='museum'?[...work,...all('#awards .record')]:work
 let i=0;const view=add(create('div',null,'spread'))
 function slide(n){i=(n+cards.length)%cards.length;const card=cards[i];view.replaceChildren();const img=card.querySelector('img');if(img)add(img.cloneNode(),view);add(create('h3',words(card.querySelector('h3,h2'))||words(card)),view);add(create('output',words(card.querySelector('p'))),view);view.classList.remove('turn');void view.offsetWidth;view.classList.add('turn')}
 if(cards.length){slide(0);btn('Previous',()=>slide(i-1));btn('Open',()=>go(cards[i]));btn('Next',()=>slide(i+1))}
}
if(['map','passport','tree','rpg','library','treasure'].includes(fx)){
 heading(({map:'Journey',passport:'Passport',tree:'Skill tree',rpg:'Skills & badges',library:'Find a publication',treasure:'Find the hidden projects'})[fx])
 if(fx==='library'){const q=add(create('input'));q.placeholder='Search by keyword';q.oninput=()=>projects.forEach(n=>n.hidden=!words(n).toLowerCase().includes(q.value.toLowerCase()))}
 else if(fx==='rpg'||fx==='tree'){
 const skills=all('#skills .tag')
 const details=desc('Select a skill to see related work.')
 for(const skill of skills)btn(words(skill),()=>{const matches=projects.filter(x=>words(x).toLowerCase().includes(words(skill).toLowerCase()));details.textContent=words(skill)+' · '+(matches.map(x=>words(x.querySelector('h3'))).join(' / ')||words($('#awards'))||role)})
 steps()
 }else{const message=desc('');const visited=new Set();work.forEach((n,i)=>{const b=btn(fx==='treasure'?'✦ '+(i+1):projectNames[i],()=>{visited.add(i);b.textContent='✓ '+projectNames[i];message.textContent=visited.size+' / '+work.length+' explored';go(n)});b.style.marginTop=12+i%3*20+'px'})}
}
if(['canvas','infinity'].includes(fx)){
 heading(fx==='canvas'?'Drag the canvas':'Project stream')
 const track=add(create('div',null,'sideways'))
 const extend=()=>work.forEach((n,i)=>btn(projectNames[i],()=>go(n),track))
 extend();extend();extend()
 if(fx==='infinity')track.onscroll=()=>{if(track.scrollWidth-track.clientWidth-track.scrollLeft<20)track.scrollLeft-=track.scrollWidth/3}
 else{let anchor;track.onpointerdown=e=>{anchor=[e.clientX,track.scrollLeft]};track.onpointermove=e=>{if(anchor&&e.buttons){track.style.scrollSnapType='none';track.scrollLeft=anchor[1]+anchor[0]-e.clientX}};track.onpointerup=()=>anchor=null}
}
if(['orbit','cosmos','planets','office','city','islands','room','poly','machine','chain','desktop','map','tree'].includes(fx)){
 const orbital=['orbit','cosmos','planets','city','chain'].includes(fx)
 heading(orbital?'Explore projects':'Explore sections')
 const box=add(create('div',null,'space')),bg=add(create('img'),box);bg.src=hero;bg.alt=''
 if(['room','poly','machine'].includes(fx)){
 const cube=add(create('div',null,'cube'),box)
 for(let j=0;j<6;j++){const b=btn(titles[j%titles.length],()=>choose(j),cube);b.style.transform=(j<4?'rotateY('+j*90+'deg)':'rotateX('+(j===4?90:-90)+'deg)')+' translateZ(54px)'}
 let angle=28
 const rotate=v=>cube.style.transform='rotateX(-22deg) rotateY('+(angle+=v)+'deg)'
 box.onpointermove=e=>{if(e.buttons)rotate(e.movementX)}
 btn('Rotate left',()=>rotate(-45));btn('Rotate right',()=>rotate(45));steps()
 }else{
 const list=orbital?work:sections;if(orbital)add(create('div',null,'orb'),box)
 const pins=list.slice(0,8).map((n,i)=>{const b=btn(words(n.querySelector('h2,h3')),()=>go(n),box);b.className='pin';return b})
 let pause=false;box.onpointerenter=()=>pause=true;box.onpointerleave=()=>pause=false
 let a=0;animate(t=>{if(orbital&&!pause)a+=.0016;pins.forEach((b,i)=>{const ang=a+i*2*Math.PI/pins.length;b.style.left=50+Math.cos(ang)*32+'%';b.style.top=50+Math.sin(ang)*33+'%'})},box)
 }
}
if(['pixel','drive','arcade'].includes(fx)){
 heading(fx==='drive'?'Drive to a section':'Explore the level')
 const c=add(create('canvas',null,'game'));c.width=820;c.height=310;c.tabIndex=0;c.setAttribute('aria-label','Move with left and right keys. Press Enter to visit.')
 c.style.backgroundImage='linear-gradient(#0002,#0005),url("'+hero+'")'
 const ctx=c.getContext('2d');let pos=0
 const draw=()=>{ctx.clearRect(0,0,820,310);ctx.fillStyle='#22263e';ctx.fillRect(0,206,820,80);ctx.fillStyle='white';for(let i=0;i<820;i+=48)ctx.fillRect(i,243,24,4)
 const x=58+pos*704/(sections.length-1);ctx.font='bold 21px monospace';ctx.textAlign='center';ctx.fillText(titles[pos],410,52)
 sections.forEach((n,i)=>{ctx.fillStyle=i===pos?'#ffdf41':'white';ctx.fillRect(51+i*704/(sections.length-1),170,14,35)})
 ctx.fillStyle='#ff583b';ctx.fillRect(x-22,222,44,22);ctx.fillStyle='#ffd17d';ctx.fillRect(x-13,205,26,18);ctx.fillStyle='#080819';ctx.fillRect(x-17,244,11,10);ctx.fillRect(x+6,244,11,10)}
 const move=n=>{pos=(pos+n+sections.length)%sections.length;draw()};draw();btn('Left',()=>move(-1));btn('Enter section',()=>choose(pos));btn('Right',()=>move(1))
 c.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Enter'].includes(e.key)){e.preventDefault();if(e.key==='Enter')choose(pos);else move(e.key==='ArrowLeft'?-1:1)}}
}
if(!panel.children.length)panel.hidden=true
const ask=$('#ask')
if(ask){
 const facts=[name+' · '+role,...all('.block:not(#assistant) p,.record,.tag,.project h3,#contact a').map(words)].filter(Boolean)
 const split=t=>t.toLowerCase().match(/[\p{L}\p{M}\p{N}+#]+/gu)?.filter(w=>!['the','what','who','is','do','you','your','tell','me','how','can','are','a','about','and','of','with','for'].includes(w))||[]
 const corpus=facts.map(split)
 ask.onsubmit=e=>{
 e.preventDefault();const q=ask.querySelector('input').value.toLowerCase()
 const shortcuts=[[/contact|email|hire|reach|social/,'contact'],[/skill|stack|tech/,'skills'],[/project|portfolio|work sample/,'work'],[/education|college|degree/,'education'],[/experience|career/,'experience'],[/certif/,'certs'],[/award|achievement/,'awards'],[/who|about|introduce/,'about']]
 const match=shortcuts.find(([r,id])=>r.test(q)&&$('#'+id))
 const terms=split(q)
 const scores=corpus.map((tokens,i)=>[terms.reduce((s,k)=>s+(tokens.includes(k)?Math.log(1+facts.length/corpus.filter(t=>t.includes(k)).length):0),0)/Math.sqrt(tokens.length||1),i]).sort((a,b)=>b[0]-a[0])
 ask.querySelector('output').textContent=match?$('#'+match[1]).innerText.slice(0,1250):scores[0]?.[0]?facts[scores[0][1]]:'I could not find that in this portfolio. Try asking about projects or skills.'
 }
}
if(hosted){
 const post=(route,body)=>fetch(location.pathname+'/'+route,{method:'POST',headers:{'Content-Type':'application/json','X-Folio':'1'},body:JSON.stringify(body)})
 if(!navigator.webdriver)post('view',{}).catch(()=>{})
 const form=$('#enquiry')
 if(form)form.onsubmit=async e=>{e.preventDefault();const b=form.querySelector('button'),out=form.querySelector('output');b.disabled=true
 try{const r=await post('message',Object.fromEntries(new FormData(form)));if(!r.ok)throw Error();form.reset();out.textContent='Message sent.'}catch{out.textContent='Could not send. Try the email link instead.'}finally{b.disabled=false}}
}
}
function page(d,src,live=false){
 const i=d.theme,fx=specs[i].fx,lang=Object.hasOwn(labels,d.lang)?d.lang:'en',label=labels[lang],alt=Object.hasOwn(labels,d.second)?d.second:''
 const word=(idx,tag='h2')=>'<'+tag+' data-word="'+idx+'">'+label[idx]+'</'+tag+'>'
 const section=(id,n,html)=>'<section class="block" id="'+id+'">'+word(n)+html+'</section>'
 const link=(url,text)=>validUrl(url)?'<a href="'+validUrl(url)+'" rel="noopener noreferrer" target="_blank">'+esc(text)+'</a>':''
 const lines=x=>String(x||'').split(/\n/).map(x=>x.trim()).filter(Boolean)
 const list=(key,n)=>!d[key]?'':section(key,n,lines(d[key]).map(x=>'<div class="record">'+esc(x)+'</div>').join(''))
 const projects=d.projects.filter(p=>p.title||p.desc||p.image||p.url).map(p=>{
 const video=validUrl(p.url)&&/\.mp4(\?|$)/i.test(p.url),audio=validUrl(p.url)&&/\.(mp3|wav)(\?|$)/i.test(p.url)
 return '<article class="project">'+(p.image?'<img loading="lazy" class="shot" alt="'+esc(p.title)+'" src="'+esc(p.image)+'">':'')+'<h3>'+esc(p.title)+'</h3><p>'+esc(p.desc)+'</p>'+(video||audio?'<'+(video?'video':'audio')+' preload="none" controls src="'+validUrl(p.url)+'"></'+(video?'video':'audio')+'>':'')+link(p.url,label[12])+'</article>'
 }).join('')
 let top=front(d,src).replace('>Work</a>',' data-word="0">'+label[0]+'</a>').replace('>About</a>',' data-word="1">'+label[1]+'</a>').replace('>Contact</a>',' data-word="2">'+label[2]+'</a>').replace(/class="cta">[^<]+/,'class="cta" data-word="13">'+label[13])
 if(!projects)top=top.replace(/<a href="#work".*?<\/a>/g,'')
 if(d.avatar)top=top.replace('<strong>',()=>'<img class="face" alt="" src="'+esc(d.avatar)+'"><strong>')
 const meta=esc((d.description||d.bio||d.role).slice(0,185)),title=esc(d.name+' • '+d.role)
 const chat=d.chat!==false?'<section class="block" id="assistant"><details class="bot" '+(fx==='twin'?'open':'')+'>'+word(14,'summary')+'<p>Search this portfolio for answers about my skills, experience or work.</p><form id="ask"><input aria-label="Question" placeholder="What projects have you worked on?" maxlength="300" required><button>Ask</button><output aria-live="polite"></output></form></details></section>':''
 const contact=section('contact',10,'<div class="links">'+(emailOK(d.email)?'<a href="mailto:'+esc(d.email)+'">'+esc(d.email)+'</a>':'')+[d.social,...lines(d.links)].filter(validUrl).map(x=>link(x,new URL(x).hostname.replace('www.',''))).join('')+'</div>'+(live&&d.inbox!==false?'<form id="enquiry"><input required type="email" name="email" placeholder="Your email" aria-label="Your email" maxlength="200"><textarea name="message" required placeholder="Message" aria-label="Message" maxlength="2000"></textarea>'+word(15,'button')+'<output aria-live="polite"></output></form>':''))
 const tools='<div class="tools"><button id="mode">Change mode</button><select id="lang" aria-label="Language">'+Object.entries(languages).map(([k,v])=>'<option value="'+k+'" '+(k===lang?'selected':'')+'>'+v+'</option>').join('')+'</select></div>'
 const body=top+tools+'<div class="interact"></div>'+(projects?section('work',3,'<div class="collection">'+projects+'</div>'):'')+section('about',4,'<p data-alt="'+esc(d.altBio||d.bio)+'">'+esc(d.bio)+'</p>'+(d.resume?'<a href="'+esc(d.resume)+'" download="Resume.pdf" data-word="11">'+label[11]+'</a>':''))+(d.skills?section('skills',5,'<div class="pills">'+d.skills.split(',').filter(x=>x.trim()).map(x=>'<span class="tag">'+esc(x.trim())+'</span>').join('')+'</div>'):'')+list('education',6)+list('experience',7)+list('certs',8)+list('awards',9)+chat+contact
 return '<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><meta name="description" content="'+meta+'"><meta property="og:title" content="'+title+'"><meta property="og:description" content="'+meta+'"><meta name="referrer" content="no-referrer"><style>html{scroll-behavior:smooth}body{margin:0}'+css+mobile+'</style></head><body><main class="'+themeClass(d)+'" data-live="'+(live?'yes':'no')+'" data-fx="'+fx+'" data-second="'+alt+'">'+body+'</main><script type="application/json" id="dictionary">'+JSON.stringify(labels)+'</script><script>('+activate.toString()+')()</script></body></html>'
}
