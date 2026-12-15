// Native scrolling and autoplay share one timeline. Visual layers are created once.
function startJourney($,all,reduced){
 const stage=$("#stage"),screen=$('.screen'),story=$('#story'),inside=$('#inside'),toggle=$('#motion'),next=$('#next')
 const layer=(id,body)=>'<g id="'+id+'">'+body+'</g>'
 const [floor,left,right,rear,front,tape,town,face]=rawCarton(-1,1)
 const road=rect(-3000,204,6000,48,'#fee1af')+rect(-3000,247,6000,10,'#c48258')+rect(-3000,257,6000,1300,'#647d91')
 const strip='M1250 100 C640 230 422 23 235 133 S-445 394 -340 182 S-620 204 -640 520'
 const street=rep(6,i=>'<image href="img/street-'+i+'.webp" x="'+(-1500+i*925)+'" y="-132" width="925.45" height="350" preserveAspectRatio="none"/>')
 const box=floor+layer('leftFold',left)+layer('rightFold',right)+layer('backFold',rear)+layer('town',town)+layer('frontFold',front)+layer('seal',tape)+face+layer('lip',front)
 stage.innerHTML=svg(layer('neighborhood',layer('weather',sky())+layer('blocks',rep(32,i=>rect(-1600+i*132,-13-i%5*15,134,250,'#94bdbe')))+road+layer('street',street)+layer('marks',rep(40,i=>rect(i*104-1960,341,56,5,milk)))+layer('evening',rect(-3000,-1300,6000,3000,'#52395e'))+layer('van',truck(0))+layer('pickup',rep(6,i=>layer('pick'+i,product(i))))+layer('greens',rep(15,i=>g(-1440+i*500,427,1,tree(0,0,.74)+leaves(0,-34,.98)))))+layer('golden',line(strip,'#ee9815',49)+g(0,-4,1,line(strip,gold,47))+spark(-431,-30,1.3,red)+spark(425,0,1.3,blue))+layer('shadow',oval(0,0,370,51,'url(#cast)'))+layer('parcel',box)+layer('confetti',curls(.41,0)))
 $('main').insertAdjacentHTML('afterbegin','<div id="trailing" aria-hidden="true">'+svg('<path d="M30 0C30 88 102 116 43 203S93 340 37 440S98 590 36 703S99 854 25 1000" pathLength="1" fill="none" stroke="#ffca32" stroke-width="27"/>','0 0 100 1000','preserveAspectRatio="none"')+'</div>')
 const trace=$('#trailing path')
 document.body.insertAdjacentHTML('beforeend','<div id="flight" aria-hidden="true">'+rep(6,i=>svg(product(i),'-130 -119 260 238'))+'</div>')
 const flightLayer=$('#flight'),shelf=$('.items'),finalArt=$('#final')
 const flights=all('#flight svg'),targets=all('.items button svg'),parts={}
 all('#stage [id]').forEach(el=>parts[el.id]=el)
 parts.van.addEventListener('click',()=>{
   const Audio=window.AudioContext||window.webkitAudioContext
   if(!Audio)return
   const ctx=new Audio(),gain=ctx.createGain()
   gain.connect(ctx.destination);gain.gain.value=.035
   gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.28)
   for(const hz of [370,466]){let osc=ctx.createOscillator();osc.frequency.value=hz;osc.connect(gain);osc.start();osc.stop(ctx.currentTime+.31)}
   setTimeout(()=>ctx.close(),600)
 })
 const trees=[...parts.greens.children]
 const visible=(el,on)=>attr(el,'display',on?'inline':'none')
 const wheels=[...parts.van.querySelectorAll(':scope > g')]
 const bar=$('.progress'),head=$('header'),caption=$('.headline'),end=$('.end')
 $('#final').innerHTML=svg(g(0,30,.94,carton()),'-380 -240 760 500')
 const attr=(e,k,v)=>{if(e.getAttribute(k)!==String(v))e.setAttribute(k,v)}
 const tx=(name,x,y,s=1,a=0)=>attr(parts[name],'transform','translate('+x+' '+y+') scale('+s+') rotate('+a+')')
 const opacity=(name,v)=>attr(parts[name],'opacity',v)
 const fold=(name,idx,angle,dir)=>{
   const pts=[[-170,0],[282,-44],[167,-163],[-285,-119]],a=pts[idx],b=pts[(idx+1)%4]
   let dx=(idx%2?111:57.5)*dir*Math.cos(angle),dy=(idx%2?-11:59.5)*dir*Math.cos(angle)-(idx%2?113:125)*Math.sin(angle)
   let d='M'+a+'L'+b+'L'+[b[0]+dx,b[1]+dy]+'L'+[a[0]+dx,a[1]+dy]+'Z'
   for(const child of parts[name].children)attr(child,'d',d)
 }
 let width,height,scale,origin,distance,landing,positions=[],tail,tailH,finish,endHeight
 let running=false,raf=0,elapsed=0,previous=0,dirty=true,autoEnd=0,from=0,ms=0
 function measure(){
   width=screen.clientWidth;height=screen.clientHeight
   scale=Math.min(height/900,width/886)
   origin=height*(width/height<.94?.578:.514)
   const edge=-width*.482/scale,base=(height-origin)/scale
   const arc='M'+width/scale+' 105 C640 230 422 23 235 133 S-445 394 -340 182 C-248 22 '+edge+' 194 '+edge+' '+(base+5)
   parts.golden.querySelectorAll('path[stroke]').forEach(path=>path.setAttribute('d',arc))
   stage.firstChild.setAttribute('viewBox',[-width/2/scale,-origin/scale,width/scale,height/scale].join(' '))
   distance=story.offsetHeight-height
   landing=inside.offsetTop-parseFloat(getComputedStyle(inside).scrollMarginTop||0)
   positions=targets.map(el=>{const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+scrollY+r.height/2,Math.min(r.width/260,r.height/238)]})
   tail=$('#trailing').getBoundingClientRect().top+scrollY;tailH=$('#trailing').offsetHeight
   finish=end.offsetTop;endHeight=end.offsetHeight
   dirty=false
 }
 let shown=false,lastOpen=-1
 function frame(){
   if(dirty)measure()
   const y=scrollY,p=reduced?1:clamp(y/distance),handoff=reduced?1:clamp((y-distance)/(landing-distance))
   head.classList.toggle('solid',y>25)
   trace.style.strokeDashoffset=reduced?0:1-clamp((y+height*.95-tail)/tailH)
   if(y+height>finish-100){
     const f=reduced?1:ramp(y+height,finish,finish+endHeight*.65)
     finalArt.style.transform='translateY('+(1-f)*45+'px) rotate('+(-6*(1-f))+'deg) scale('+(.8+.2*f)+')'
   }
   if(y>landing+1&&shown)return
   shown=y>=landing-1
   const trip=clamp((p-.026)/.466),d=trip*2478,drop=ramp(p,.48,.542),focus=ramp(p,.545,.67),open=ramp(p,.68,.805),pop=ramp(p,.779,.875),jump=ramp(p,.845,.98)
   caption.style.opacity=reduced?1:1-ramp(handoff,.01,.45)
   bar.style.transform='scaleX('+p+')'
   screen.style.setProperty('--cream',focus);next.style.opacity=1-ramp(p,.69,.78);next.style.visibility=p>.78?'hidden':'visible'
   if(next.dataset.open!==String(p>=.64)){next.dataset.open=String(p>=.64);next.textContent=p<.64?'Unbox now ↓':'See the items ↓'}
   opacity('neighborhood',1-focus)
   visible(parts.neighborhood,focus<1)
   visible(parts.parcel,drop>0)
   visible(parts.golden,focus>0)
   visible(parts.town,pop>0&&jump<1)
   visible(parts.confetti,open>0&&open<1)
   if(focus<1){
     const limit=width/(2*scale)+200
     trees.forEach((tree,i)=>visible(tree,Math.abs(-1440+i*500-d*1.29)<limit))
     tx('weather',-d*.02,37);tx('blocks',-d*.25,0);tx('street',-d,0);tx('marks',-d%104,0)
     tx('greens',-d*1.29,0)
     opacity('evening',.23*ramp(p,.33,.53))
     const vx=-34+42*Math.sin(trip*4)+ramp(p,.485,.57)*(width/scale*.6+380)
     tx('van',vx,312+1.5*Math.sin(d*.039),1.31)
     wheels.forEach((w,i)=>attr(w,'transform','translate('+(i?99:-88)+' -19) rotate('+(d*1.9+vx)+')'))
     for(let i=0;i<6;i++){
       const q=clamp((trip*6-i)/.92),s=Math.sin(q*Math.PI)
       visible(parts['pick'+i],q>0&&q<1)
       if(q===0||q===1)continue
       tx('pick'+i,(i*413-d+270*q)*(1-q)+q*(vx-52),98+102*q-148*s,.93*s,320*q)
     }
   }
   const k=drop*(.32+focus*.72+.13*pop-.47*jump),by=222-focus*138+pop*108+jump*17
   tx('parcel',0,by,k);tx('shadow',0,by+186*k,k)
   opacity('golden',focus);tx('golden',0,32*(1-focus),.72+focus*.28)
   const a=ramp(open,.19,.93)*2.85,b=ramp(open,.28,1)*2.88
   if(open!==lastOpen){
   lastOpen=open
   fold('leftFold',3,b,1);fold('rightFold',1,a,-1);fold('backFold',2,a,1);fold('frontFold',0,b,-1);fold('lip',0,b,-1)
   opacity('lip',b>2.68?1:0)
   const peel=ramp(open,0,.27)
   tx('seal',-peel*248,-peel*135,1-peel,-peel*15)
   }
   tx('town',0,0,Math.max(.0001,pop*(1-jump)))
   tx('confetti',0,50,Math.sin(open*Math.PI),open*25)
   const landingNow=y>=landing-1||reduced
   const flying=!landingNow&&p>.847
   flightLayer.style.display=!flying?'none':'block'
   shelf.classList.toggle('landed',landingNow)
   if(flying)flights.forEach((el,i)=>{
     const phi=(i-2.5)*.505,local=clamp((p-.847-i*.009)/.107),arc=Math.sin(local*Math.PI),v=ease(local)
     const cols=width>840?3:2,row=Math.floor(i/cols),lag=(Math.ceil(6/cols)-1-row)*.085
     const dest=positions[i],blend=ramp(handoff,lag+.012*(i%cols),.8+lag+.01*(i%cols))
     const x=width/2+scale*(350*Math.sin(phi)*v),top=origin+scale*(164-v*(58+182*Math.cos(phi))-arc*93)
     const xp=x+(dest[0]-x)*blend,yp=top+(dest[1]-y-top)*blend-(row?22:78)*Math.sin(blend*Math.PI)
     const rot=(phi*23*v+arc*13)*(1-blend)+(i%2?8:-9)*blend
     el.style.transform='translate3d('+(xp-130)+'px,'+(yp-119)+'px,0) rotate('+rot+'deg) scale('+(scale*v*1.08*(1-blend)+dest[2]*blend)+')'
   })
 }
 let lastControl
 function controls(){
   const state=running?'playing':scrollY>=landing-2?'finished':'paused'
   if(lastControl===state)return
   lastControl=state
   toggle.textContent=running?'Ⅱ':scrollY>=landing-2?'↻':'▶'
   toggle.setAttribute('aria-label',running?'Pause animation':scrollY>=landing-2?'Replay animation':'Play animation')
 }
 function tick(now){
   raf=0
   if(dirty)measure()
   if(running){
     if(previous)elapsed+=now-previous
     previous=now
     const t=clamp(elapsed/ms)
     const target=autoEnd===1?landing:distance*.671
     let pos
     if(autoEnd===1&&from<distance){
       const split=(distance-from)/(distance-from+.19*distance)
       pos=t<split?from+(distance-from)*t/split:distance+(landing-distance)*ease((t-split)/(1-split))
     }else pos=from+(target-from)*ease(t)
     window.scrollTo(0,pos)
     if(t===1){running=false;if(autoEnd!==1)play();else controls()}
   }
   frame()
   if(running)queue()
   else controls()
 }
 function queue(){if(!raf)raf=requestAnimationFrame(tick)}
 function stop(){if(running){running=false;previous=0;controls()}}
 function play(to=1){
   if(reduced){reduced=false;shown=false;document.body.classList.remove('reduced');dirty=true}
   if(dirty)measure()
   if(scrollY>=landing-2)window.scrollTo(0,0)
   from=scrollY;elapsed=0;previous=0;autoEnd=to
   ms=to===1?Math.max(500,7050*(1-from/distance)+1350):820
   running=true;controls();queue()
 }
 toggle.onclick=()=>running?stop():play()
 next.onclick=()=>{stop();if(reduced)inside.scrollIntoView();else play(scrollY/distance<.64?.67:1)}
 for(const name of ['wheel','touchstart','pointerdown','keydown']){
   addEventListener(name,e=>{if(e.target.closest?.('#motion,#next,#van')||name==='keydown'&&['Shift','Control','Alt','Meta'].includes(e.key))return;stop()},{passive:true})
 }
 addEventListener('scroll',()=>{if(!running)queue()},{passive:true})
 addEventListener('resize',()=>{dirty=true;queue()})
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',event=>{
   if(!event.matches)return
   stop()
   reduced=true
   shown=false
   dirty=true
   document.body.classList.add('reduced')
   queue()
 })
 document.addEventListener('visibilitychange',()=>previous=0)
 new ResizeObserver(()=>{dirty=true;queue()}).observe(document.querySelector('main'))
 document.fonts.ready.then(()=>{dirty=true;queue()})
 document.querySelectorAll('body>svg,.items svg').forEach(el=>el.setAttribute('aria-hidden','true'))
 if(reduced)document.body.classList.add('reduced')
 frame();controls()
 if(!reduced&&!location.hash&&scrollY<1&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward')play()
}
