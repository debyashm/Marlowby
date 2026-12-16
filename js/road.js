// Let the browser navigate normally. Carry only the destination and departure
// time across the document boundary so the convoy can finish on the new page.
(() => {
  const key = 'mb-road-trip'
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const artwork = `<div class="convoy-lane"></div><div class="convoy"><div class="convoy-group"><svg class="convoy-drone" viewBox="0 0 140 84" aria-hidden="true" focusable="false"><rect class="convoy-prop" x="6" y="4" width="44" height="9" rx="4.5" fill="#FFC93C" stroke="#0E2A47" stroke-width="2"/><rect class="convoy-prop" x="90" y="4" width="44" height="9" rx="4.5" fill="#FFC93C" stroke="#0E2A47" stroke-width="2"/><rect x="25.5" y="10" width="5" height="16" rx="2.5" fill="#0E2A47"/><rect x="109.5" y="10" width="5" height="16" rx="2.5" fill="#0E2A47"/><rect x="18" y="22" width="20" height="12" rx="6" fill="#0E2A47"/><rect x="102" y="22" width="20" height="12" rx="6" fill="#0E2A47"/><path d="M36 29l14 10M104 29l-14 10" stroke="#0E2A47" stroke-width="6" stroke-linecap="round"/><path d="M46 34h48a14 14 0 0 1 14 14v2a12 12 0 0 1-12 12H44a12 12 0 0 1-12-12v-2a14 14 0 0 1 14-14z" fill="#fff" stroke="#0E2A47" stroke-width="3"/><path d="M47 36.5h46a12 12 0 0 1 11.5 9h-69A12 12 0 0 1 47 36.5z" fill="#1673C8"/><circle cx="70" cy="51" r="6" fill="#0E2A47"/><circle cx="70" cy="51" r="2.8" fill="#FFC93C"/><rect x="50" y="50" width="9" height="3" rx="1.5" fill="#8ED0FF"/><rect x="81" y="50" width="9" height="3" rx="1.5" fill="#8ED0FF"/><path d="M58 61q-10 8-6 20M82 61q10 8 6 20" stroke="#0E2A47" stroke-width="4" fill="none" stroke-linecap="round"/></svg><svg class="convoy-drone" viewBox="0 0 140 84" aria-hidden="true" focusable="false"><rect class="convoy-prop" x="6" y="4" width="44" height="9" rx="4.5" fill="#FFC93C" stroke="#0E2A47" stroke-width="2"/><rect class="convoy-prop" x="90" y="4" width="44" height="9" rx="4.5" fill="#FFC93C" stroke="#0E2A47" stroke-width="2"/><rect x="25.5" y="10" width="5" height="16" rx="2.5" fill="#0E2A47"/><rect x="109.5" y="10" width="5" height="16" rx="2.5" fill="#0E2A47"/><rect x="18" y="22" width="20" height="12" rx="6" fill="#0E2A47"/><rect x="102" y="22" width="20" height="12" rx="6" fill="#0E2A47"/><path d="M36 29l14 10M104 29l-14 10" stroke="#0E2A47" stroke-width="6" stroke-linecap="round"/><path d="M46 34h48a14 14 0 0 1 14 14v2a12 12 0 0 1-12 12H44a12 12 0 0 1-12-12v-2a14 14 0 0 1 14-14z" fill="#fff" stroke="#0E2A47" stroke-width="3"/><path d="M47 36.5h46a12 12 0 0 1 11.5 9h-69A12 12 0 0 1 47 36.5z" fill="#1673C8"/><circle cx="70" cy="51" r="6" fill="#0E2A47"/><circle cx="70" cy="51" r="2.8" fill="#FFC93C"/><rect x="50" y="50" width="9" height="3" rx="1.5" fill="#8ED0FF"/><rect x="81" y="50" width="9" height="3" rx="1.5" fill="#8ED0FF"/><path d="M58 61q-10 8-6 20M82 61q10 8 6 20" stroke="#0E2A47" stroke-width="4" fill="none" stroke-linecap="round"/></svg><svg xmlns="http://www.w3.org/2000/svg" viewBox="-156 -127 312 136" aria-hidden="true" focusable="false"><defs><radialGradient id="convoy-cast"><stop stop-color="#381c16" stop-opacity=".45"/><stop offset="1" stop-color="#3c2824" stop-opacity="0"/></radialGradient>
<pattern id="convoy-fiber" width="420" height="420" patternUnits="userSpaceOnUse"><image href="paper.png" width="420" height="420"/></pattern>
</defs><ellipse cx="0" cy="0" rx="156" ry="18" fill="url(#convoy-cast)"/><g class="convoy-body"><rect x="-131" y="-119" width="177" height="102" fill="#1458be" rx="9" /><rect x="-131" y="-32" width="176" height="9" fill="#093e94" rx="0" /><rect x="-125" y="-113" width="165" height="77" fill="url(#convoy-fiber)" rx="0" /><text x="-44" y="-64" text-anchor="middle" fill="#fff6da" font-family="Inter,Arial,sans-serif" font-weight="900" font-size="29" letter-spacing="-2">Marlowby</text><path d="M-85-51Q-46-40 0-54" stroke="#ffca39" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M49-97H97Q107-97 125-54L147-47V-14H49Z" fill="#ffca39"/><path d="M60-88H94L111-56H60Z" fill="#123554"/><path d="M65-86H93L69-58H65Z" fill="#70919b"/><rect x="136" y="-41" width="12" height="13" fill="#fff6da" rx="4" /><rect x="-137" y="-23" width="289" height="12" fill="#123554" rx="5" /><rect x="62" y="-48" width="13" height="4" fill="#123554" rx="2" /></g><g transform="translate(-88 -19) rotate(0) scale(1)" ><g class="convoy-wheel"><ellipse cx="0" cy="0" rx="24" ry="24" fill="#123554"/><ellipse cx="0" cy="0" rx="14" ry="14" fill="#fff6da"/><ellipse cx="0" cy="0" rx="9" ry="9" fill="#768397"/><path d="M-6 0H6" stroke="#fff6da" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g><g transform="translate(99 -19) rotate(0) scale(1)" ><g class="convoy-wheel"><ellipse cx="0" cy="0" rx="24" ry="24" fill="#123554"/><ellipse cx="0" cy="0" rx="14" ry="14" fill="#fff6da"/><ellipse cx="0" cy="0" rx="9" ry="9" fill="#768397"/><path d="M-6 0H6" stroke="#fff6da" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g></svg></div></div>`
  let scene, exitTimer, removeTimer
  function still(){
    if (reduce.matches || document.documentElement.classList.contains('is-still') ||
        document.body?.classList.contains('reduced')) return true
    try { return localStorage.getItem('mb-still') === '1' } catch { return false }
  }
  function remove(){
    clearTimeout(exitTimer)
    clearTimeout(removeTimer)
    scene?.remove()
    scene = null
  }
  function forget(){
    try { sessionStorage.removeItem(key) } catch {}
  }
  function stop(){
    remove()
    forget()
  }
  function show(start){
    remove()
    scene = document.createElement('div')
    scene.className = 'mb-road'
    scene.setAttribute('aria-hidden','true')
    scene.style.setProperty('--elapsed',-Math.max(0,Date.now()-start)+'ms')
    scene.innerHTML = artwork
    document.body.append(scene)
  }
  function arrive(){
    let trip
    try { trip = JSON.parse(sessionStorage.getItem(key)) } catch {}
    forget()
    // Native link activation and storage-restricted browsers may skip the departure.
    if(!trip && document.referrer && !/\/subscribe(\.html)?$/.test(location.pathname) &&
       performance.getEntriesByType('navigation')[0]?.type==='navigate'){
      try {
        const source = new URL(document.referrer)
        if(source.origin===location.origin && source.pathname!==location.pathname)
          trip = {to:location.href,start:Date.now()}
      } catch {}
    }
    if (!trip || trip.to !== location.href || Date.now()-trip.start > 60000 || still()) return
    show(trip.start)
    const arriving = scene
    function finish(){
      if (scene !== arriving) return
      clearTimeout(removeTimer)
      exitTimer = setTimeout(() => {
        arriving.classList.add('mb-leaving')
        removeTimer = setTimeout(remove,340)
      },Math.max(100,520-(Date.now()-trip.start)))
    }
    removeTimer = setTimeout(remove,12000)
    if(document.readyState==='complete') finish()
    else window.addEventListener('load',finish,{once:true})
  }
  // Explicit replay link only. Real page changes retain the normal timing.
  if(new URLSearchParams(location.search).get('preview')==='truck'){
    let timer
    function replay(){
      show(Date.now())
      scene.classList.add('mb-preview')
      exitTimer=setTimeout(()=>scene?.classList.add('mb-leaving'),3700)
      removeTimer=setTimeout(remove,4700)
    }
    function begin(){
      replay()
      timer=setInterval(replay,5200)
    }
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',begin,{once:true})
    else begin()
    function end(){clearInterval(timer);remove()}
    window.addEventListener('keydown',e=>{if(e.key==='Escape')end()})
    window.addEventListener('pagehide',end)
    window.addEventListener('click',e=>{if(e.target.closest('a[href]'))end()})
    return
  }
  if (document.body) arrive()
  else {
    const observer = new MutationObserver(()=>{
      if(document.body){observer.disconnect();arrive()}
    })
    observer.observe(document.documentElement,{childList:true})
  }
  window.addEventListener('click',event=>{
    if(event.defaultPrevented || event.button!==0 || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return
    const link = event.target.closest('a[href]')
    if(!(link instanceof HTMLAnchorElement) || link.hasAttribute('download') || (link.target && link.target!=='_self')) return
    if(link.origin!==location.origin || !/^(https?:|file:)$/.test(link.protocol) ||
       (/\.[a-z0-9]+$/i.test(link.pathname) && !/\.html$/i.test(link.pathname)) || /\/subscribe(\.html)?$/.test(link.pathname) ||
       (link.pathname===location.pathname && link.search===location.search) || still()) return
    const trip = {to:link.href,start:Date.now()}
    try { sessionStorage.setItem(key,JSON.stringify(trip)) } catch {}
    show(trip.start)
    removeTimer = setTimeout(stop,30000)
  })
  window.addEventListener('pagehide',remove)
  window.addEventListener('keydown',e=>{if(e.key==='Escape')stop()})
  document.addEventListener('marlowby:motion',e=>{if(e.detail.still)stop()})
  reduce.addEventListener('change',()=>{if(reduce.matches)stop()})
})()
