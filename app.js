const $=s=>document.querySelector(s), page=$('#page'), menu=$('#menu')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const logo='<svg viewBox="0 0 48 44" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 30 16 10 30 2 46 10V29L23 42 2 30 24 17 46 29M23 42V30L10 25M23 30 39 21M16 10 31 18 46 10"/></svg>'
const link=(to,label,c='')=>'<a class="'+c+'" href="#'+to+'">'+label+'</a>'
const paths=['desk','cover','phone'], labels=['Work','About','Contact']
const header=`<header>${link('home',logo+'House Studio','brand')}<nav>${link('projects','Work')}${link('about','About')}${link('experience','Experience')}${link('contact','Contact ↗')}</nav><button class="mobile" onclick="menu.showModal()">Menu ☰</button></header>`
const resume=profile.resume?`<a href="${profile.resume}" download>Resume ↓</a>`:link('resume','Resume ↗')
const topbar=(left=link('explore','← House'),right=resume)=>`<header>${left}${right}</header>`
let route='',slide=0
function render(){
 menu.close()
 let [id,num]=location.hash.slice(1).split('/')
 route=id||'home';slide=projects[+num]?+num:0
 if(['demo','lab'].includes(route))slide=3
 let p=projects[slide]
 let body='',css=route
 switch(route){
 case 'home':case 'explore':{
 const ex=route==='explore'
 body=header+`<section class="stage">${ex?'':`<article><strong>Hello, I’m ${profile.name}</strong><h1>Your <i>Role<span>.</span></i></h1><p>Write a short introduction to your work here.</p><div class="actions">${link('explore','Explore the house →','cta')}${link('projects','View work','under')}</div></article>`}

 <div class="model" tabindex="0" role="group" aria-label="House. Arrow keys rotate. Shift and arrows pan. Plus and minus zoom."></div>
 <button class="skip">Skip →</button>
 ${ex?paths.map((r,i)=>link(r,'<b>'+(i+1)+'</b><em>'+labels[i]+' ↗</em>','pin')).join(''):''}
 ${ex?`<div class="mobile directory">Drag to orbit · Pinch to zoom · Two fingers to pan${paths.map((r,i)=>link(r,'<b>'+(i+1)+'</b>'+labels[i]+'<small>↗</small>')).join('')}</div>`:''}</section>
 ${ex?`<footer>${link('home','← Intro')}<div>Drag to orbit · Shift-drag to pan · Scroll to zoom</div><aside><button id="farther" aria-label="Zoom out">−</button><button id="closer" aria-label="Zoom in">+</button><button id="reset">↺ Reset view</button></aside></footer>`:''}`
 break}
 case 'desk':case 'cover':case 'phone':{
 let i=paths.indexOf(route)
 body=topbar(undefined,i?resume:link('projects','View projects ↗'))+`<button class="skip">Skip →</button>`+link(['workspace','about','contact'][i],['Enter workspace →','Open book →','Contact options →'][i],'enter cta')
 break}
 case 'workspace':
 body=topbar(undefined,link('projects','View projects ↗'))+`<section class="center"><div><h1>Workspace</h1><div class="apps">${['projects','demo','terminal','resume'].map((r,i)=>link(r,`<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="${['M3 33V7H16L21 12H37V33ZM3 16H37','M16 4H24M18 4V16L6 34H34L22 16V4M12 25H28','M3 6H37V34H3ZM10 14L16 20L10 26M20 26H29','M8 3H24L33 12V37H8ZM23 3V13H33M14 20H27M14 26H27'][i]}"/></svg>${['Projects','AI Lab','Terminal','Resume'][i]}`)).join('')}</div></div></section>`;break
 case 'terminal':
 body=topbar(link('workspace','← Workspace'))+`<section class="center"><div class="term"><h2>Terminal</h2><p>Choose a command or type it below.</p>${['work','about','lab','resume','contact'].map((v,i)=>link(['projects','about','demo','resume','contact'][i],v,'under')).join(' ')}<form><label>&gt; <input autocomplete="off" aria-label="Command" autofocus></label><button>Enter ↵</button></form><output></output></div></section>`;break
 case 'projects':
 body=topbar(link('workspace','← Workspace'),link('explore','House ↗'))+`<section class="split"><article><h1>Selected work<span>.</span></h1>${projects.map((x,i)=>link('projects/'+i,'0'+(i+1)+'　'+x.name+(i===slide?' ↗':''),i===slide?'row active':'row')).join('')}</article><article class="preview">${art(p)}<small>${p.type}</small><p>${p.summary}</p>${link('overview/'+slide,'View case study ↗','cta')}</article></section>`;break
 case 'overview':case 'architecture':case 'demo':
 body=topbar(link('projects/'+slide,'← Selected work'),link('explore','House ↗'))+`<div class="tabs">${['overview','architecture',...(slide===3?['demo']:[])].map(r=>link(r+'/'+slide,r,r===route?'active':'')).join('')}</div>`
 if(route==='overview')body+=`<section class="split"><article><small>${p.type}</small><h1>${p.name}<span>.</span></h1><p>${p.summary}</p><p>${p.role}</p>${link('architecture/'+slide,'See architecture →','cta')} ${slide===3?link('demo','Try demo','under'):''}</article>${art(p)}</section>`
 else if(route==='architecture')body+=`<section class="chapter"><small>${p.name}</small><h1>How it works<span>.</span></h1><div class="steps">${p.steps.map(([title,txt],i)=>`<article><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="${['M12 18 32 8 52 18 32 28ZM12 28 32 38 52 28M12 38 32 48 52 38','M41 39 56 54M45 26A17 17 0 1 0 11 26A17 17 0 1 0 45 26M20 26H36','M9 10H55V45H30L18 55V45H9ZM20 27 28 34 44 19'][i]}"/></svg><h2><span>0${i+1}</span> ${title}</h2><p>${txt}</p></article>`).join('')}</div>${slide===3?link('demo','Try the demo →','cta'):link('overview/'+(slide+1),'Next project →','cta')}</section>`
 else body+=`<section class="split"><article><small>Local keyword demo · Sample guide</small><h1>Ask the manual<span>.</span></h1><form><input aria-label="Question" required value="Can I export a transparent logo?"><button aria-label="Search">↑</button></form><div id="answer" aria-live="polite"></div><button class="under" id="sample">Try a print question</button></article><article class="paper" id="guide"></article></section>`
 break
 case 'about':case 'experience':case 'resume':{
 const about=route==='about'
 body=topbar(undefined,route==='resume'?'<button onclick="print()">Print / Save PDF</button>':resume)+`<section class="reading"><div class="book">${about?`<article><img src="media/desk.webp" alt="My studio desk"><h2>My workspace</h2></article><article><h2>Hello, I’m ${profile.name}.</h2><p>Introduce yourself and the kind of work you enjoy.</p><p>Share a little about your background, your interests and how you approach a project.</p></article>`:`<article><h2>${route==='resume'?profile.name:'Experience'}</h2><strong>Your role · Company name</strong><p>Describe your responsibilities and a recent achievement.</p><strong>Previous role · Company name</strong><p>Summarize a previous position and what you learned.</p></article><article><h2>Toolkit</h2><strong>Skills</strong><p>List your main skills here.</p><strong>Tools</strong><p>Add the tools you use in your work.</p><strong>Education</strong><p>Degree or qualification · Institution name</p></article>`}</div>
 <div class="pager">${about?link('cover','← Cover'):link('about','← Intro')} ${about?'01 / 02':'02 / 02'} ${about?link('experience','Experience →'):link('projects','View work →')}</div></section>`;break}
 case 'contact':
 body=topbar()+`<section class="chapter"><h1>Get in touch<span>.</span></h1><p>Add a short message for people who want to work with you.</p>${profile.email?`<a class="cta" href="mailto:${profile.email}">Email me ↗</a><p>${profile.email} <button class="under" id="copy">Copy</button></p>`:'<p>your.name@example.com · Add your contact links here.</p>'}${['github','linkedin'].map((k,i)=>profile[k]?`<a class="under" href="${profile[k]}">${i?'LinkedIn':'GitHub'} ↗</a>`:'').join('')}${link('projects','View work →','under')}</section>`;break
 default:location.replace('#home');return
 }
 if(['home','explore',...paths].includes(route))body+='<div class="splash">'+logo+'House Studio<progress aria-label="Loading house"></progress></div>'
 page.className=css;page.innerHTML=body;scrollTo(0,0);page.focus({preventScroll:true})
 if($('.book')){
 let x=0
 $('.book').ontouchstart=e=>x=e.touches[0].clientX
 $('.book').ontouchend=e=>{let dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>85)$('.pager').querySelectorAll('a')[+(dx<0)].click()}
 }
 document.title=profile.name+' · '+(route==='home'?'Portfolio':route)
 display()
 if(route==='demo')demo()
 if(route==='terminal')$('form').onsubmit=e=>{e.preventDefault();let cmd=$('input').value.trim().toLowerCase(),match=[...document.querySelectorAll('.term a')].find(a=>a.textContent===cmd);if(match)match.click();else $('output').textContent='Try work, about, lab, resume or contact.'}
 if($('#copy'))$('#copy').onclick=async e=>{let b=e.currentTarget;try{await navigator.clipboard.writeText(profile.email);b.textContent='✓ Copied'}catch{b.textContent='Select the address to copy'}}
}
function art(p){return `<img class="art" alt="" src="media/${p.image}.webp">`}

function demo(){
 const docs=[['Transparent backgrounds',/transparent|transparency|png|background|alpha/,'Choose PNG and enable Transparent background.','For a transparent logo, select PNG and enable Transparent background.'],['Print exports',/print|pdf|press/,'Export a PDF with the fonts embedded.','For print, select PDF and embed the fonts.'],['Photo exports',/photo|jpeg|jpg/,'Use JPEG for photos with a solid background.','JPEG exports use a solid background.']]
 function ask(){
 let ix=docs.findIndex(d=>d[1].test($('input').value.toLowerCase())),d=docs[ix]
 $('#answer').innerHTML=d?`<small>Topic match · Page ${24+ix}</small><p>${d[2]}</p>`:'<p>No matching topic. Try transparency, print or JPEG.</p>'
 $('#guide').innerHTML=d?`Design Guide · ${24+ix}<h2>${d[0]}</h2>${logo}<p><mark>${d[3]}</mark></p>`:'Design Guide · No matching passage'
 }
 $('form').onsubmit=e=>{e.preventDefault();ask()};$('#sample').onclick=()=>{$('input').value='How do I export for print?';ask()};ask()
}
