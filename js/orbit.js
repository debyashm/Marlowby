(() => {
  const title = document.getElementById('all-title')
  const grid = title.parentElement.nextElementSibling
  const cards = [...grid.querySelectorAll('.city-card')]
  if (!cards.length || !window.HTMLDialogElement) return
  const section = title.closest('section')
  section.classList.add('city-collection')
  title.textContent = 'Open a city box'
  const note = title.nextElementSibling
  note.textContent = 'Choose a parcel to see sample goods and meet the makers behind them.'
  const orbit = document.createElement('div')
  orbit.className = 'orbit'
  orbit.innerHTML = '<div class="orbit-track"></div><div class="orbit-center"><img src="favicon.svg" width="52" height="52" alt=""><button type="button" class="orbit-toggle">Pause rotation</button></div>'
  const dialog = document.createElement('dialog')
  dialog.className = 'city-unpack'
  dialog.innerHTML = '<button type="button" class="orbit-close" aria-label="Close city box" autofocus>×</button>'
  grid.before(orbit, dialog)
  const toggle = orbit.querySelector('button')
  const query = matchMedia('(prefers-reduced-motion: reduce)')
  const still = () => query.matches || document.documentElement.classList.contains('is-still')
  const codes = ['LA','SC','ME','MI','WA','NM','TX']
  const colors = ['#1557b0','#be422d','#116c60','#903761','#21598a','#b34d1a','#28604a']
  const buttons = cards.map((card,i) => {
    const name = card.querySelector('h3').textContent
    card.removeAttribute('data-flaps')
    card.hidden = true
    const back = document.createElement('button')
    back.type = 'button'
    back.className = 'return-cities'
    back.textContent = 'Back to all city boxes'
    back.onclick = () => dialog.close()
    card.querySelector('.city-card__body').append(back)
    dialog.append(card)
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'orbit-box'
    button.setAttribute('aria-label','Open '+name+' box')
    button.setAttribute('aria-haspopup','dialog')
    button.style.setProperty('--postmark',colors[i])
    button.innerHTML = '<span class="parcel-shell"><span class="parcel-top"></span><span class="parcel-face"><span class="parcel-label"><small>MARLOWBY &nbsp; / &nbsp; 00'+(i+1)+'</small><strong>'+name+'</strong><i></i></span><b>'+codes[i]+'</b></span></span>'
    button.onclick = () => openBox(card,button)
    orbit.append(button)
    return button
  })
  grid.remove()
  let phase = 0, last = 0, frame = 0, visible = false, paused = false, hover = false, touching = false
  let rx,ry
  function draw() {
    buttons.forEach((button,i) => {
      const angle = phase + i*2*Math.PI/buttons.length
      const depth = Math.cos(angle)
      button.style.transform = 'translate(-50%,-50%) translate3d('+rx*Math.sin(angle)+'px,'+ry*depth+'px,0) scale('+(1+.085*depth)+')'
      button.style.zIndex = Math.round(20+depth*10)
    })
  }
  function resize(){
    rx = orbit.clientWidth*(matchMedia("(max-width:600px)").matches ? .35 : .39)
    ry = orbit.clientHeight*.345
    draw()
  }
  function spin(now){
    if(last) phase += Math.min(now-last,60)*Math.PI/24000
    last = now
    draw()
    frame = requestAnimationFrame(spin)
  }
  function sync(){
    cancelAnimationFrame(frame)
    last = 0
    toggle.hidden = still()
    toggle.textContent = paused ? 'Play rotation' : 'Pause rotation'
    if(visible && !document.hidden && !still() && !paused && !hover && !touching && !dialog.open && !orbit.querySelector('.orbit-box:focus-visible')) frame = requestAnimationFrame(spin)
  }
  buttons.forEach(button => {
    button.onpointerenter = e => {if(e.pointerType==='mouse'){hover=true;sync()}}
    button.onpointerleave = () => {hover=false;sync()}
    button.onpointerdown = () => {touching=true;sync()}
  })
  function release(){if(touching){touching=false;sync()}}
  window.addEventListener('pointerup',release)
  window.addEventListener('pointercancel',release)
  orbit.onfocusin = sync
  orbit.onfocusout = () => queueMicrotask(sync)
  toggle.onclick = () => {paused=!paused;sync()}
  document.addEventListener('visibilitychange',sync)
  document.addEventListener('marlowby:motion',sync)
  query.addEventListener('change',sync)
  new ResizeObserver(resize).observe(orbit)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(orbit)
  resize()
  let active
  function openBox(card,source){
    if(dialog.open) return
    active = card
    rememberView({cityBox:card.id})
    card.hidden = false
    dialog.setAttribute('aria-labelledby',card.querySelector('h3').id)
    const scroll = window.scrollY
    dialog.showModal()
    // A fragment jump can clear native autofocus after the dialog opens.
    function ensureFocus(){
      if(dialog.open && active===card && !dialog.contains(document.activeElement)){
        dialog.querySelector('.orbit-close').focus({preventScroll:true})
      }
    }
    ensureFocus()
    if(!source) setTimeout(ensureFocus,100)
    if(window.scrollY !== scroll) window.scrollTo({top:scroll,behavior:"instant"})
    dialog.scrollTop = 0
    sync()
    if(still())return
    const lid = document.createElement('div')
    lid.className = 'flaps'
    lid.setAttribute('aria-hidden','true')
    lid.innerHTML = '<i class="flap flap--l"><b class="flap__tape"></b><span class="flap__print">Marlowby</span></i><i class="flap flap--r"><b class="flap__tape"></b><span class="flap__print">'+card.querySelector('h3').textContent+'</span></i><b class="flaps__cut"></b>'
    card.prepend(lid)
    if(source){
      const a=source.getBoundingClientRect(), b=dialog.getBoundingClientRect()
      const x=a.left+a.width/2-b.left-b.width/2, y=a.top+a.height/2-b.top-b.height/2
      dialog.animate([{transform:'translate('+x+'px,'+y+'px) scale('+a.width/b.width+','+a.height/b.height+')'},{transform:'none'}],{duration:360,easing:'cubic-bezier(.22,.75,.24,1)'})
    }
    void lid.offsetWidth
    card.classList.add('is-open')
    setTimeout(()=>lid.remove(),1400)
  }
  dialog.querySelector('button').onclick = () => dialog.close()
  dialog.onclick = e => {
    if(e.target!==dialog)return
    const r=dialog.getBoundingClientRect()
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)dialog.close()
  }
  dialog.onclose = () => {
    active.querySelector('.flaps')?.remove()
    active.classList.remove('is-open')
    active.hidden = true
    hover=false
    rememberView({cityBox:null},location.hash==='#'+active.id)
    const button=buttons[cards.indexOf(active)]
    button.focus({preventScroll:true})
    const bounds=button.getBoundingClientRect()
    if(bounds.top<70||bounds.bottom>innerHeight)button.scrollIntoView({block:'center',behavior:'instant'})
    sync()
  }
  function fromLink(){
    const card=cards.find(c=>'#'+c.id===location.hash)
    if(card)openBox(card)
  }
  window.addEventListener('hashchange',fromLink)
  window.addEventListener('pageshow',()=>{
    if(dialog.open)return
    const restored=cards.find(card=>card.id===history.state?.cityBox)
    if(restored)openBox(restored)
    else fromLink()
  })
})()
