// Brief pickup on navigation. Form submission uses the original full sequence.
(()=>{
 const markup=`<span class="drone-btn__circle" aria-hidden="true">
    <svg class="drone-btn__ring" viewBox="0 0 44 44" focusable="false"><circle cx="22" cy="22" r="19.5" pathLength="100"/></svg>
    <svg class="drone-btn__tick" viewBox="0 0 44 44" focusable="false"><path d="M14 22.5l5.5 5.5L30.5 17" pathLength="100"/></svg>
    <span class="drone-btn__pkg"></span>
  </span>
  <span class="drone-btn__drone" aria-hidden="true"><svg class="drone" viewBox="0 0 140 84" aria-hidden="true" focusable="false"><rect class="prop" x="6" y="4" width="44" height="9" rx="4.5" fill="#FFC93C" stroke="#0E2A47" stroke-width="2"/><rect class="prop" x="90" y="4" width="44" height="9" rx="4.5" fill="#FFC93C" stroke="#0E2A47" stroke-width="2"/><rect x="25.5" y="10" width="5" height="16" rx="2.5" fill="#0E2A47"/><rect x="109.5" y="10" width="5" height="16" rx="2.5" fill="#0E2A47"/><rect x="18" y="22" width="20" height="12" rx="6" fill="#0E2A47"/><rect x="102" y="22" width="20" height="12" rx="6" fill="#0E2A47"/><path d="M36 29l14 10M104 29l-14 10" stroke="#0E2A47" stroke-width="6" stroke-linecap="round"/><path d="M46 34h48a14 14 0 0 1 14 14v2a12 12 0 0 1-12 12H44a12 12 0 0 1-12-12v-2a14 14 0 0 1 14-14z" fill="#fff" stroke="#0E2A47" stroke-width="3"/><path d="M47 36.5h46a12 12 0 0 1 11.5 9h-69A12 12 0 0 1 47 36.5z" fill="#1673C8"/><circle cx="70" cy="51" r="6" fill="#0E2A47"/><circle cx="70" cy="51" r="2.8" fill="#FFC93C"/><rect x="50" y="50" width="9" height="3" rx="1.5" fill="#8ED0FF"/><rect x="81" y="50" width="9" height="3" rx="1.5" fill="#8ED0FF"/><path d="M58 61q-10 8-6 20M82 61q10 8 6 20" stroke="#0E2A47" stroke-width="4" fill="none" stroke-linecap="round"/></svg><span class="drone-btn__pkg"></span></span>
  `
 let pending=null
 function clear(){
   if(!pending)return
   clearTimeout(pending.timer)
   pending.flyer.remove()
   pending.link.removeAttribute('aria-busy')
   pending=null
 }
 addEventListener('pagehide',clear)
 addEventListener('keydown',e=>{if(e.key==='Escape')clear()})
 document.addEventListener('click',e=>{
   if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
   const a=e.target.closest('a[href]')
   if(!a||a.closest('dialog')||!/\/subscribe(\.html)?$/.test(a.pathname)||a.target||a.hasAttribute('download')){clear();return}
   if(matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('is-still')||document.body.classList.contains('reduced'))return
   e.preventDefault()
   if(pending?.link===a)return
   clear()
   const r=a.getBoundingClientRect(),flyer=document.createElement('div')
   flyer.className='dispatch drone-btn is-running'
   flyer.setAttribute('aria-hidden','true')
   flyer.innerHTML=markup
   const x=Math.max(6,Math.min(innerWidth-64,r.left+r.width*.5-30))
   const y=Math.max(6,Math.min(innerHeight-65,r.top+r.height*.5-30))
   flyer.style.left=x+'px';flyer.style.top=y+'px'
   flyer.style.setProperty('--dx',(x>innerWidth*.55?-1:1)*Math.min(innerWidth*.34,210)+'px')
   flyer.style.setProperty('--dy',y<125?'100px':'-92px')
   document.body.append(flyer)
   a.setAttribute('aria-busy','true')
   const dest=a.href
   pending={link:a,flyer,timer:setTimeout(()=>{clear();location.assign(dest)},520)}
 })
})()
