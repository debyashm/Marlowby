(()=>{
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const cities=window.MARLOWBY.cities
$('#parcel-load')?.remove()
const logo='<a class="logo" href="index.html" aria-label="Marlowby home"><img src="img/logo-mark.svg" width="42" height="42" alt="">Marlowby</a>'
document.body.insertAdjacentHTML('afterbegin',defs+svg('<defs id="parts"></defs>','0 0 1 1','width="0" height="0" style="position:absolute"'))
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
try{reduced=reduced||localStorage.getItem('mb-still')==='1'}catch{}
const notes=['Dark roast and chicory root belong together. Try this one with warm milk.','Our pecan pralines are poured in small batches in copper pots.','A little Creole seasoning goes a long way in a pot of Sunday gumbo.','A splash of Louisiana heat for red beans and rice.','A little of that sweet olive scent from the courtyards of New Orleans.','A piece of the city to frame long after the last cup of coffee.']
const planNames=['Day Trip','Rail Pass','Grand Tour']
const plans=[['Monthly',39,1,'monthly'],['Every 3 months',36,3,'quarterly'],['Annual',32,12,'annual']]
document.body.insertAdjacentHTML('beforeend',`
<a class="skip-link" href="#inside">Skip to products</a><header>${logo}<nav id="home-nav" aria-label="Main"><a href="#inside">Inside the box</a><a href="build.html">Build your box</a><a href="cities.html">Cities</a><a href="makers.html">Makers</a><a href="plans.html">Plans</a><a href="about.html">About</a><a class="mobile-only" href="search.html">Search</a><a class="mobile-only" href="account.html">Account</a></nav><div class="utilities"><a aria-label="Search" href="search.html"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg></a><a aria-label="Account" href="account.html"><svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="4"/><path d="M3 21a9 8 0 0 1 18 0"/></svg></a></div><a class="cta" href="subscribe.html">Reserve a box <b>↗</b></a><button class="menu" type="button" aria-label="Menu" aria-controls="home-nav" aria-expanded="false">☰</button></header>
<main>
<section id="story"><div class="screen"><div id="stage" aria-hidden="true"></div>
<div class="headline"><h1>A whole city. <em>In one box.</em></h1><p id="sub">A monthly box of local goods from a different U.S. city.</p></div>
<div class="controls"><button id="motion" aria-label="Pause animation"></button><button id="next">Unbox now ↓</button><a href="#inside">Skip to items ↓</a></div><div class="progress"></div></div></section>
<section id="inside" tabindex="-1" class="pad">
<h2>Made in <em>New Orleans.</em></h2><p>Six local goods, a printed guide and stories from the people behind each product.</p>
<div class="items">${goods.map((v,i)=>`<button data-i="${i}" style="--bg:${['#c9e6fe','#ffcfbd','#ceedcd','#ffdc83','#ebd4fa','#bceae5'][i]}"><span class="serial">Nº 00${i+1} <b>＋</b></span>${svg(g(0,0,1,product(i),i%2?8:-9),'-130 -119 260 238')}<div class="goods-label"><strong>${v}</strong><p>${makers[i]}</p></div></button>`).join('')}</div>
<div class="enclosure"><div id="bonus" data-peel="A little extra from New Orleans" data-peel-style="note"><h3>A walk through jazz history</h3><p>Your box includes a recorded neighborhood walk with a local guide and a New Orleans brass band playlist.</p></div></div></section>
<section class="packing" id="how" style="overflow:clip"><div><h2>Ready to <em>pack?</em></h2><p>Choose a plan. Each month we pick a city and send its local goods to your door. Try packing the first box with our drones.</p><a class="cta" href="build.html">Build your box ↗</a></div><button class="scale" aria-label="Add another product to the scale"><div id="scaleArt"></div><span>＋ &nbsp; Add an item</span></button></section>
<section id="route" class="pad"><h2>Where to <em>next?</em></h2><div id="board"><button aria-label="Previous city">←</button><div></div><button aria-label="Next city">→</button></div><div class="post" data-flaps="Box No. 002"><div class="stamp" aria-hidden="true"></div><div><small id="number"></small><h3></h3><p></p><a class="link" href="cities.html">See all cities ↗</a></div></div></section>
<section class="pad" id="plans"><div><h2>Pick your <em>plan.</em></h2><p>A different U.S. city each month. Free U.S. shipping. Skip by the 25th for next month.</p><div class="choices">${plans.map(([v,n],i)=>`<button data-plan="${i}"><span>${planNames[i]}<small>${v}</small></span> <b>$${n} / box</b></button>`).join('')}</div><a class="cost-link" href="plans.html#receipts">See the box value and costs ↗</a></div><div class="printer"><div id="receipt"></div></div></section>
<section class="end"><div id="final"></div><h2>From their street <em>to yours.</em></h2><a class="cta" href="subscribe.html">Reserve your first box ↗</a></section>
</main><footer class="site-footer"><div class="footer-container"><div class="footer-grid"><div class="footer-brand"><a class="logo" href="index.html" aria-label="Marlowby home"><img src="img/logo-mark.svg" width="38" height="38" alt="">Marlowby</a><p>Explore your city, one box at a time. A monthly subscription box celebrating the small businesses of a different U.S. city.</p></div><nav aria-label="Explore"><h2 class="footer-title">Explore</h2><ul class="footer-links"><li><a href="#inside">Inside the box</a></li><li><a href="build.html">Build your box</a></li><li><a href="cities.html">Cities and boxes</a></li><li><a href="makers.html">Makers</a></li><li><a href="plans.html">Plans and pricing</a></li></ul></nav><nav aria-label="Company"><h2 class="footer-title">Company</h2><ul class="footer-links"><li><a href="about.html">About us</a></li><li><a href="about.html#mission">Our mission</a></li><li><a href="about.html#partner">Become a maker</a></li><li><a href="about.html#contact">Contact</a></li></ul></nav><nav aria-label="Help"><h2 class="footer-title">Help</h2><ul class="footer-links"><li><a href="plans.html#faq">FAQ</a></li><li><a href="plans.html#gift">Gift a box</a></li><li><a href="account.html">Your account</a></li><li><a href="search.html">Search</a></li><li><a href="accessibility.html">Accessibility</a></li></ul></nav></div><div class="footer-bottom"><p>&copy; 2026 Marlowby. Created for BPA 2026–27. This website is purely fictional.</p><p><a href="credits.html">Credits</a> · <a href="sitemap.xml">Sitemap</a> · <a href="#story">Back to top ↑</a></p></div></div></footer>
<dialog aria-label="Product details"><button id="close" aria-label="Close">×</button><div id="inspect"></div></dialog>`)
$('.menu').onclick=()=>{
 const open=$('nav').classList.toggle('open')
 $('.menu').setAttribute('aria-expanded',open)
 if(open)$('nav a').focus({preventScroll:true})
}
document.addEventListener('pointerdown',e=>{if($('nav').classList.contains('open')&&!e.target.closest('nav,.menu'))$('nav').onclick()})
document.addEventListener('focusin',e=>{if(!e.target.closest('nav,.menu')&&$('nav').classList.contains('open'))$('nav').onclick()})
$('nav').onclick=()=>{$('nav').classList.remove('open');$('.menu').setAttribute('aria-expanded','false')}
startJourney($,all,reduced)
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(modal.open){e.preventDefault();modal.close();return}if($('nav').classList.contains('open')){$('nav').onclick();$('.menu').focus()}}})
let modal=$('dialog')
function rememberHome(changes) {
 try { history.replaceState({...history.state,...changes},'') } catch {}
}
modal.addEventListener('close',()=>{
 document.documentElement.classList.remove('reading-postcard')
 const index=history.state?.product
 rememberHome({product:null})
 if(Number.isInteger(index))all('[data-i]')[index]?.focus({preventScroll:true})
})
addEventListener('pageshow',()=>{
 const index=history.state?.product
 if(!modal.open&&Number.isInteger(index)){
   const card=all('[data-i]')[index]
   card?.scrollIntoView({block:'center',behavior:'instant'})
   card?.click()
 }
})
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
all('[data-i]').forEach((b,i)=>b.onclick=()=>{
 $('#inspect').innerHTML=`<div class="turn" style="background:${b.style.getPropertyValue('--bg')}"><div class="object">${svg(product(i),'-130 -125 260 250')}<div class="reverse" aria-hidden="true"><small>PACKED IN LOUISIANA</small><h3>${makers[i]}</h3>${svg(barcode(0,0),'0 0 96 23')}</div></div>${i===3?'<div class="drops">'+rep(36,j=>'<i style="left:'+(39+j%6*4)+'%;top:'+(39+Math.floor(j/6)*7)+'%"></i>')+'</div>':''}</div><button id="flip">Turn over ↻</button><h3>${goods[i]}</h3><p>${makers[i]} · $${cities[0].products[i].retail} estimated retail</p><div class="note">${notes[i]}</div><a class="link" href="makers.html#story-${cities[0].products[i].id}">Read their story ↗</a><a class="cta" href="${$('header .cta').getAttribute('href')}">Reserve this box ↗</a>`
 document.documentElement.classList.add('reading-postcard')
 rememberHome({product:i})
 modal.showModal()
 modal.scrollTop=0
 $('#close').focus({preventScroll:true})
 $('#flip').onclick=()=>$('#flip').textContent=$('.object').classList.toggle('turned')?'Show front ↻':'Turn over ↻'
 $('.turn').onpointermove=e=>{let b=e.currentTarget.getBoundingClientRect();if(!reduced)e.currentTarget.style.setProperty('--tilt',(e.clientX-b.left-b.width/2)*.08+'deg');if(e.target.matches('.drops i'))e.target.style.opacity=0}
 $('.turn').onclick=()=>$('#flip').click()
})
let count=0, compression=0,frameId=0
const tray=$('.scale'),baseY=153
$('#scaleArt').innerHTML=svg(
 oval(0,218,174,20,'#102f4e55')+
 rect(-14,27,28,131,'#809fb8',6)+rect(-9,30,8,125,'#ecfcff',4)+
 rect(-22,106,44,54,navy,6)+rect(-16,112,32,43,'#496483',3)+
 '<g id="coil"></g>'+
 rect(-150,150,300,68,'#a03623',16)+rect(-150,144,300,68,red,16)+
 rect(-85,155,170,45,navy,8)+
 rep(2,i=>g(i?118:-118,178,1,oval(0,0,8,8,navy)+oval(0,0,5,5,'#b9cfdb')+line('M-3 0H3',navy,2),i?28:-20))+
 '<g id="readout"></g><g id="platter">'+rect(-84,16,168,14,navy,5)+rect(-190,0,380,24,navy,9)+rect(-190,-5,380,10,'#fff0c8',5)+
 '<g id="cargo"></g></g><g id="spill" pointer-events="none"></g>','-220 -166 440 420','aria-hidden="true" style="overflow:visible"')
const coil=$('#coil'),platter=$('#platter')
function drawSpring(){
 const top=26+compression,pitch=(baseY-top)/6
 let back='',front=''
 for(let j=0;j<6;j++){
   const y=top+pitch*j
   back+='M-49 '+y+' Q-48 '+(y-6)+' 49 '+(y+pitch*.5)
   front+='M49 '+(y+pitch*.5)+' Q57 '+(y+pitch*.93)+' -49 '+(y+pitch)
 }
 coil.innerHTML=line(back,navy,10)+line(back,'#de8821',6)+line(front,navy,10)+line(front,gold,7)+g(0,-1,1,line(front,'#fff0aa',1.7))
 platter.setAttribute('transform','translate(0 '+compression+')')
}
function settle(){
 cancelAnimationFrame(frameId)
 const start=performance.now(),target=count*12,offset=compression-target
 // Exact damped spring response, independent of the display frame rate.
 const damping=9,omega=Math.sqrt(340-damping*damping)
 const impulse=((count?120:-95)+damping*offset)/omega
 function tick(now){
   const t=Math.max(0,(now-start)/1000)
   if(still()||t>=.85){
     compression=target
     frameId=0
   }else{
     compression=target+Math.exp(-damping*t)*(offset*Math.cos(omega*t)+impulse*Math.sin(omega*t))
     frameId=requestAnimationFrame(tick)
   }
   drawSpring()
 }
 tick(start)
}
function scale(){
 tray.setAttribute('aria-label',count===6?'All six products packed. Reset the scale':count+' of six products. Add '+goods[count])
 $('.scale span').textContent=count===6?'↺   Start again':'＋   Add an item'
 $('#readout').innerHTML=txt(0,187,count+' / 6',26,milk,850,1)
 const x=[-97,0,105,-146,-52,69],bottom=[-5,-5,-5,1,1,1],h=[80,58,63,88,63,83]
 $('#cargo').innerHTML=rep(count,i=>g(x[i],bottom[i]-h[i]*(i<3?.86:.64),i<3?.86:.64,product(i),[0,0,0,-6,0,6][i]))
}
// Move the actual artwork out of the spring's coordinate system on release.
// Keep each product's original tilt and size inside its moving group.
function spillProducts(){
 const spill=$('#spill'),start=performance.now(),height=compression
 const gravity=1550
 // Snapshot the live collection before reparenting its children.
 const bodies=Array.from($('#cargo').children).map((item,i)=>{
   const body=document.createElementNS('http://www.w3.org/2000/svg','g')
   const {e:x,f:y}=item.transform.baseVal.getItem(0).matrix
   const side=x<0?-1:1
   body.append(item)
   spill.append(body)
   // The back row clears the sides. The front row tumbles over the near lip.
   const vx=[-245,315,270,-135,-68,96][i]
   const lift=[510,610,455,320,395,355][i]
   const spin=side*[225,285,245,335,195,305][i]
   return {body,x,y,vx,lift,spin}
 })
 function fall(now){
   const t=Math.max(0,(now-start)/1000)
   if(still()||t>=1.25){
     bodies.forEach(({body})=>body.remove())
     return
   }
   for(const {body,x,y,vx,lift,spin} of bodies){
     const dy=height-lift*t+0.5*gravity*t*t
     body.setAttribute('transform',`translate(${vx*t} ${dy}) rotate(${spin*t} ${x} ${y})`)
     body.style.opacity=Math.min(1,Math.max(0,(345-y-dy)/100))
   }
   requestAnimationFrame(fall)
 }
 fall(start)
}
scale();drawSpring()
tray.onclick=()=>{
 if(count===6&&!still())spillProducts()
 count=(count+1)%7;scale()
 settle()
}
const still=()=>reduced||matchMedia('(prefers-reduced-motion: reduce)').matches
const board=$('#board div')
board.setAttribute('role','status')
let cityIndex=cities.findIndex(city=>city.id===history.state?.previewCity),boardReady=false
if(cityIndex<0)cityIndex=1
function flipBoard(name){
 const before=board.dataset.name||'',word=name.toUpperCase()
 board.dataset.name=word
 board.innerHTML='<span class="city-name">'+name+'</span>'
 Array.from(word,(letter,i)=>{
   const tile=document.createElement('i')
   tile.setAttribute('aria-hidden','true')
   board.append(tile)
   const face=(side,char)=>'<span class="'+side+'"><b>'+char+'</b></span>'
   const rest=()=>tile.innerHTML=face('upper',letter)+face('lower',letter)
   if(still()||!boardReady){rest();return}
   const code=letter.charCodeAt(0)
   const sequence=[before[i]||' ',String.fromCharCode(65+(code+9)%26),String.fromCharCode(65+(code+15)%26),letter]
   function step(j){
     if(!tile.isConnected)return
     if(j===sequence.length||still()){rest();return}
     const a=sequence[j-1],b=sequence[j]
     tile.innerHTML=face('upper',b)+face('lower',a)+face('upper closing',a)+face('lower opening',b)
     tile.lastChild.onanimationend=()=>step(j+1)
     tile.lastChild.onanimationcancel=rest
   }
   tile.innerHTML=face('upper',sequence[0])+face('lower',sequence[0])
   setTimeout(()=>step(1),i*39)
 })
}
const boardObserver=new IntersectionObserver(([entry])=>{
 if(!entry.isIntersecting)return
 boardObserver.disconnect()
 boardReady=true
 board.dataset.name=''
 flipBoard(cities[cityIndex].name)
})
boardObserver.observe(board)
function route(dir=0){
 cityIndex=(cityIndex+dir+cities.length)%cities.length
 let c=cities[cityIndex]
 if(dir)rememberHome({previewCity:c.id})
 $('.post').dataset.flaps='Box No. '+c.no
 flipBoard(c.name)
 $('.stamp').innerHTML=svg(rect(-110,-118,220,236,['#ffc284','#8dd3c8','#aad7ff','#ffb1bd'][cityIndex%4])+sun(42,-65,.51)+g(-65,66,.48,shop(cityIndex,221))+g(0,64,.37,trolley(),0,'class="tram"')+rect(-110,78,220,40,navy)+txt(0,105,c.name.toUpperCase(),21,milk)+g(-79,-76,.75,oval(0,0,50,50,'none').replace('/>',' stroke="#ad321b" stroke-width="4"/>')+txt(0,8,c.st,28,'#ad321b'),-17,'class="mark"'),'-125 -125 250 255')
 if(dir)document.dispatchEvent(new CustomEvent('marlowby:city',{detail:'Box No. '+c.no}))
 $('.post .link').href='cities.html#box-'+c.id
 $('.post .link').textContent='Explore '+c.name+' ↗'
 $('#number').textContent='BOX Nº '+c.no+'   /   '+c.st
 $('.post h3').textContent=c.theme;$('.post p').textContent=c.items.join(' · ')
}
route();all('#board button').forEach((b,i)=>b.onclick=()=>route(i?1:-1))
let selected=-1, cutting=false
const receipt=$('#receipt'),printer=$('.printer')
let feedFrame=0
function feed(){
 feedFrame=0
 if(cutting)return
 const slip=receipt.firstElementChild
 const travel=Math.min(innerHeight*.46,340)
 const fraction=still()||receipt.matches(':focus-within')?1:
   Math.max(0,Math.min(1,(innerHeight-printer.getBoundingClientRect().top-12)/travel))
 slip.style.transform='translateY('+((fraction-1)*101)+'%)'
}
function queueFeed(){if(!feedFrame)feedFrame=requestAnimationFrame(feed)}
const feedObserver=new IntersectionObserver(([entry])=>{
 if(entry.isIntersecting)addEventListener('scroll',queueFeed,{passive:true})
 else removeEventListener('scroll',queueFeed)
 queueFeed()
},{rootMargin:'600px 0px'})
feedObserver.observe(printer)
addEventListener('resize',queueFeed)
receipt.addEventListener('focusin',feed)
receipt.addEventListener('focusout',queueFeed)
receipt.setAttribute('aria-live','polite')
function plan(i){
 if(i===selected)return
 const first=selected<0
 selected=i
 if(!first)rememberHome({homePlan:plans[i][3]})
 if(history.state?.homePlan)$('header .cta').href='subscribe.html?plan='+plans[i][3]
 all('[data-plan]').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 $('.cost-link').href='plans.html?plan='+plans[i][3]+'#receipts'
 $('.end .cta').href='subscribe.html?plan='+plans[i][3]
 if(cutting)return
 if(first||still()){printReceipt();return}
 cutting=true
 const old=receipt.firstElementChild
 old.inert=true
 const bin=document.createElement('div')
 bin.className='cuttings'
 bin.setAttribute('aria-hidden','true')
 for(let j=0;j<18;j++){
   const strip=document.createElement('i')
   strip.style.setProperty('--delay',75+(j*37)%100+'ms')
   strip.style.setProperty('--turn',(j-8.5)*1.6+'deg')
   strip.style.setProperty('--length',48+(j*29)%32+'px')
   bin.append(strip)
 }
 printer.append(bin)
 old.animate([{transform:getComputedStyle(old).transform},{transform:'translateY(-102%)'}],
   {duration:530,easing:'cubic-bezier(.42,0,.75,1)',fill:'forwards'}).onfinish=()=>{
     cutting=false
     printReceipt()
     if(!still())receipt.firstElementChild.animate([{transform:'translateY(-101%)'},{}],
       {duration:460,easing:'ease-out'})
   }
 setTimeout(()=>bin.remove(),850)
}
function printReceipt(){
 const i=selected
 const [,price,n,key]=plans[i]
 $('#receipt').innerHTML=`<div class="slip" data-stock="${key}"><strong>Marlowby</strong><p>RESERVATION · ${planNames[i]}</p><hr><p>${n} × $${price} <b>$${n*price}</b></p><p>U.S. shipping <b>FREE</b></p><hr><p>Due today <b>$0</b></p><p>$${n*price} at launch, then ${['monthly','every 3 months','yearly'][i]}.</p>${svg(barcode(0,0),'0 0 96 23')}<a class="cta" href="subscribe.html?plan=${key}">Reserve my box ↗</a></div>`
 feed()
 $('.end .cta').href='subscribe.html?plan='+key
}
plan(Math.max(0,plans.findIndex(plan=>plan[3]===history.state?.homePlan)));all('[data-plan]').forEach((b,i)=>b.onclick=()=>plan(i))
})()
