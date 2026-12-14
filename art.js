const navy='#123554',milk='#fff6da',gold='#ffca39',red='#ef5631',teal='#128276',blue='#1458be'
const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const rect=(x,y,w,h,c,r=0,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}" ${extra}/>`
const line=(d,c,w=2)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`
const oval=(x,y,r,h,c)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${c}"/>`
const g=(x,y,s,body,a=0,extra='')=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})" ${extra}>${body}</g>`
const txt=(x,y,v,size,c=navy,weight=850,ls=-.04*size)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-family="Inter,Arial,sans-serif" font-weight="${weight}" font-size="${size}" letter-spacing="${ls}">${v}</text>`
const svg=(body,v='-720 -450 1440 900',attrs='')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v}" ${attrs}>${body}</svg>`
const grad=(n,colors,axis='x')=>`<linearGradient id="${n}" x2="${axis==='x'?1:0}" y2="${axis==='y'?1:0}">${colors.map((c,i)=>`<stop stop-color="${c}" offset="${i/(colors.length-1)}"/>`).join('')}</linearGradient>`
const defs=svg(`<defs>${grad('kraft',['#ffce91','#edb577','#e5a66c'],'y')+grad('side',['#b57443','#d79254'])+grad('glint',['#2e15163b','#ffffff40','#fff0','#3e0d023b'])+grad('shade',['#061e4200','#03193499'],'y')+grad('tape',['#f5a718','#ffdb49','#ffbc16'],'y')}
<radialGradient id="cast"><stop stop-color="#381c16" stop-opacity=".45"/><stop offset="1" stop-color="#3c2824" stop-opacity="0"/></radialGradient>
<pattern id="fiber" width="420" height="420" patternUnits="userSpaceOnUse"><image href="paper.png" width="420" height="420"/></pattern>
</defs>`,'0 0 1 1','width="0" height="0" style="position:absolute"')
const spark=(x,y,k,c=milk)=>g(x,y,k,path('M0 -21 Q2 -2 16 0 Q2 2 0 21 Q-2 2 -16 0 Q-2 -2 0 -21',c))
function cloud(x,y,k,c=milk){return g(x,y,k,path('M-110 0q1-18 38-18C-71-62-26-65-8-55C15-111 80-72 74-33Q104-34 117 0Z',c)+path('M-90 0Q-66-20-41-10Q-12-49 24-21Q41-36 65-15L106 0Z','#fdbd9950'))}
const barcode=(x,y)=>g(x,y,1,rep(32,i=>rect(i*3,0,[1,2,1,2.6,1.5][i%5],23,navy)))
function stamp(color=red){return rect(-34,-42,68,84,milk,2)+rect(-29,-37,58,74,color)+oval(7,-10,14,14,gold)+path('M-26 19l14-25L-2 4L9-2L28 19Z',navy)+txt(0,30,'U.S.  ★  01',8,milk)}
const sun=(x,y,s)=>g(x,y,s,oval(0,0,57,57,gold)+rep(16,i=>g(0,0,1,line('M0 -68V-79',gold,5),i*22.5)))
function leaves(x,y,k){return g(x,y,k,rep(9,i=>g(0,0,1,path('M0 0 Q-8-40 32-48 Q36-12 0 0',i%2?'#196a5b':'#299466'),i*40)))}
function tree(x,y,s){return g(x,y,s,rect(-5,-98,10,98,'#87472c')+oval(0,-105,45,64,'#146558')+oval(-8,-120,38,46,'#219467')+oval(-17,-130,22,30,'#68af52')+line('M0-46V-116M0-72l20-24M0-86l-16-17','#784721',4))}
const goods=['Chicory coffee','Pecan pralines','Creole seasoning','Pepper sauce','Sweet olive candle','Letterpress print']
const makers=['Mid-City Chicory Co.','Tante Rose Pralines','Seventh Ward Spice Shop','Two Pepper Kitchen','Sweet Olive Candle Studio','Marigny Letterpress']
const colors=[blue,red,teal,'#c93623','#93509c','#147c99']
function rawProduct(i){
let c=colors[i],b='',label=['Chicory','Pralines','Creole','HOT','Olive','NOLA'][i]
if(i===0)b=path('M-46-81H46L41-59L53 73L40 80H-51L-41-59Z',c)+rect(-46,-80,92,12,navy)+path('M-46 -66L-22-49L-37-57L-49 71L-41-58Z','#649ae8')+rect(-34,-37,68,94,'#ffc342',35)+txt(0,-12,'★',19,navy)+txt(0,10,label,17)+txt(0,25,'COFFEE',8,navy,900,1)+oval(0,39,7,4,navy)
if(i===1)b=rect(-62,-58,124,120,c,6)+rect(-57,-52,114,108,'#ffb9ab',3)+rep(9,j=>rect(-52+12*j,-52,5,108,'#fa856b'))+oval(0,0,57,39,milk)+txt(0,-12,'TANTE ROSE',8,c,850,1)+txt(0,10,label,23,'#ae3026')+txt(0,24,'✦  ✦  ✦',10,c)
if(i===2||i===4)b=rect(-46,-56,92,119,i===2?'#af4322':'#f1c587',14)+rect(-47,-64,94,21,navy,5)+rep(24,j=>rect(-44+j*3.7,-60,1,14,'#ffffff36'))+rect(-45,-30,90,76,c)+txt(0,-4,'✿',24,milk)+txt(0,19,label,21,milk)+txt(0,34,i===2?'SEASONING':'SOY CANDLE',8,milk,850,1)
if(i===3)b=path('M-13-84H13V-41Q13-30 30-23V78Q30 88 19 88H-19Q-30 88-30 78V-23Q-13-30-13-41Z','#af230c')+rect(-16,-91,32,22,teal,3)+rect(-30,-17,60,84,gold)+txt(0,11,label,20,c)+txt(0,28,'SAUCE',10)+path('M-14 53Q0 49 6 33Q25 55-14 53',c)+line('M-7-63V-37L-20-22','#ffffff75',4)
if(i===5)b=rect(-62,-83,124,166,milk)+rect(-56,-77,112,154,'#8fd5de')+oval(12,-13,37,37,gold)+txt(0,-45,label,34)+rep(4,j=>g(-56+j*28,49,1,rect(0,-51+j%2*11,28,58,[teal,red,blue,'#d67c40'][j])+rect(5,-35,6,14,milk)+rect(16,-35,6,14,milk)+rect(6,-14,10,16,navy)))+rect(-56,50,112,27,navy)+txt(0,67,'NEW ORLEANS',10,milk,800,1)
let [w,h]=[[85,138],[124,120],[92,120],[60,110],[92,120],[124,166]][i]
return b+rect(-w/2,i===3?-23:-h/2,w,h,'url(#glint)',5)+rect(-w/2,i===3?-23:-h/2,w,h,'url(#fiber)',5)
}
function rawShop(i,h=235,night=false){
let c=['#f78864','#ffc25c','#61baaf','#fc9eac','#9c9adc','#f59a48','#73b8d4'][i%7],w=178
let window=(x,y)=>g(x,y,1,rect(-19,-2,38,64,'#38181335')+rect(-17,-6,34,63,milk)+rect(-13,-2,26,54,night?gold:navy)+line('M0-2V54M-12 18H12',milk,2)+rect(-25,53,50,6,milk)+rect(-29,-2,10,54,teal)+rect(19,-2,10,54,teal))
return rect(0,-h,w,h,c)+rect(0,-h,w,h,'url(#shade)',0,'opacity=".26"')+rect(-5,-h-8,w+10,12,navy)+rect(5,-h+5,w-10,6,milk)+rect(135,-h-37,21,28,'#a14c39')+rect(132,-h-40,27,6,navy)+rep(h>280?2:1,j=>g(0,-h+28+j*91,1,rep(3,a=>window(31+a*58,0))+rect(-6,63,190,7,navy)+line('M-4 36H182M-3 57H181',navy,3)+rep(23,a=>rect(a*8,36,2,30,navy))+rep(7,a=>oval(12+a*25,46,8,8,'none').replace('/>',' stroke="#123554" stroke-width="2"/>'))+leaves(23,57,.35)+leaves(136,57,.3)))+rect(8,-111,162,110,milk)+rect(15,-72,103,72,night?'#ffa039':navy)+rect(125,-72,39,72,teal)+rect(130,-66,29,42,night?gold:navy)+rect(16,-51,101,38,night?gold:'#609499')+rep(4,a=>rect(20+24*a,-65,4,61,milk))+rect(8,-119,162,29,navy)+txt(89,-99,['CHICORY','PRALINES','SPICE CO.','TWO PEPPER','SWEET OLIVE','LETTERPRESS','HOME','JAZZ CLUB','RECORDS','FLOWERS','BOOKS'][i],14,milk,850,1)+rep(12,j=>rect(1+j*14.7,-88,15,22,j%2?milk:red,4))+rect(0,-h,w,h,'url(#fiber)')
}
function trolley(){return rect(-77,-44,154,52,red,9)+rect(-81,-50,162,9,navy,4)+rect(-49,-57,98,7,teal)+rep(9,i=>rect(-71+i*16,-39,13,21,milk,3))+rect(-76,-15,152,3,gold)+txt(0,0,'NEW ORLEANS',9,milk,800,1)+oval(-51,9,8,8,navy)+oval(51,9,8,8,navy)+line('M-20-55L32-85',navy,3)}
function truck(p){
return oval(0,0,156,18,'url(#cast)')+rect(-131,-119,177,102,blue,9)+rect(-131,-32,176,9,'#093e94')+rect(-125,-113,165,77,'url(#fiber)')+txt(-44,-64,'Marlowby',29,milk,900,-2)+line('M-85-51Q-46-40 0-54',gold,5)+path('M49-97H97Q107-97 125-54L147-47V-14H49Z',gold)+path('M60-88H94L111-56H60Z',navy)+path('M65-86H93L69-58H65Z','#70919b')+rect(136,-41,12,13,milk,4)+rect(-137,-23,289,12,navy,5)+rect(62,-48,13,4,navy,2)+rep(2,i=>g(i?99:-88,-19,1,oval(0,0,24,24,navy)+oval(0,0,14,14,milk)+oval(0,0,9,9,'#768397')+line('M-6 0H6',milk,3),p*1450))}
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),ramp=(x,a,b)=>ease((x-a)/(b-a))
const poly=(p,c)=>path('M'+p.map(a=>a.join(' ')).join('L')+'Z',c)
function rawCarton(open=0,rise=0,night=false,dream=false,clock=0){
const u=ramp(open,0,.24),a=ramp(open,.19,.93)*2.85,b=ramp(open,.28,1)*2.88
let f=[[-170,0],[282,-44],[167,-163],[-285,-119]]
let panel=(ps,c)=>poly(ps,c)+poly(ps,'url(#fiber)')+line('M'+ps.map(pt=>pt.join(' ')).join('L')+'Z','#8a512938',2)
const move=(p,x,y)=>[p[0]+x,p[1]+y]
let flap=(i,j,ang,m,c)=>{let d=m*57.5*Math.cos(ang),y=m*59.5*Math.cos(ang)-125*Math.sin(ang)
return panel([f[i],f[j],move(f[j],d,y),move(f[i],d,y)],c)}
let back=flap(3,2,a,1,'#edb476')
let left=panel([f[3],f[0],move(f[0],111*Math.cos(b),-11*Math.cos(b)-113*Math.sin(b)),move(f[3],111*Math.cos(b),-11*Math.cos(b)-113*Math.sin(b))],'#bd7842')
let right=panel([f[1],f[2],move(f[2],-111*Math.cos(a),11*Math.cos(a)-113*Math.sin(a)),move(f[1],-111*Math.cos(a),11*Math.cos(a)-113*Math.sin(a))],'#d99655')
let town=g(0,-63,`1 ${Math.max(.0001,rise)}`,g(-39,0,.58,tree(-381,0,1.6)+rep(4,i=>g(-348+i*176,0,1,shop(i,[256,319,240,310][i],night)))+tree(345,0,1.6))+g(-45+Math.sin(clock*.6)*95,10,.96,trolley())+tree(-160,24,.68)+tree(185,-10,.64)+rep(3,i=>oval(-121+Math.sin(clock+i)*5,-234-(clock*18+i*15)%50,5+i,5+i,'#ffffff90')))
let front=flap(0,1,b,-1,'#ffce92')
let tape=g(0,-59,1,`<g transform="matrix(1 -.097 .966 1 -227 0)">${rect(0,-24,452*(1-u),48,'url(#tape)')}${rep(4,i=>(i+1)*108<452*(1-u)?txt(57+i*111,5,'✦  MARLOWBY',12,navy,900,1):'')}</g>`)
let loose=u>0&&u<1?line(`M${225-452*u} ${-103+44*u}q${95*u} -190 ${320*u} ${-240*u}`,gold,37*(1-u**3)):''
let label=rect(0,0,452,203,'url(#kraft)')+rect(0,0,452,203,'url(#fiber)')+rect(0,0,452,5,'#ffdeab')+rect(0,197,452,6,'#a358303d')+txt(224,121,'Marlowby',84,'#fff4ca',950,-6)+txt(224,118,'Marlowby',84,navy,950,-6)+line('M108 137Q209 156 329 132',navy,6)+txt(216,176,'LOCAL GOODS   ✦   NEW ORLEANS, LA',10,navy,850,2)+g(414,39,.72,stamp(),10)+txt(40,33,'↑↑',25)+txt(42,49,'THIS WAY UP',7)+rect(347,173,87,17,'none',2,'stroke="#123554"')+txt(390,185,'BOX  Nº 001',10,navy,800,1)
if(open===-1)return [
 panel(f,'#6f3c21'),
 left,right,back,front,tape,town,
 `<g transform="matrix(1 1.035 0 1 -285 -119)">${rect(0,0,115,203,'url(#side)')+rect(0,0,115,203,'url(#fiber)')+rect(34,0,47,45,gold)+rect(6,74,104,79,milk,2)+txt(58,90,'NEW ORLEANS',11)+line('M12 97H104M12 102H82',navy,2)+barcode(11,111)+txt(57,146,'LA  70116',9)+txt(60,184,'♻',25)}</g><g transform="matrix(1 -.097 0 1 -170 0)">${label}</g>`]
return panel(f,dream?'#211249':'#6f3c21')+left+right+back+(rise>0?town:'')+(b<2?front:'')+tape+loose+`<g transform="matrix(1 1.035 0 1 -285 -119)">${rect(0,0,115,203,'url(#side)')+rect(0,0,115,203,'url(#fiber)')+rect(34,0,47,45,gold)+rect(6,74,104,79,milk,2)+txt(58,90,'NEW ORLEANS',11)+line('M12 97H104M12 102H82',navy,2)+barcode(11,111)+txt(57,146,'LA  70116',9)+txt(60,184,'♻',25)}</g><g transform="matrix(1 -.097 0 1 -170 0)">${label}</g>`+(b>=2?front:'')
}
function sky(night=false){
return sun(423,-132,1.2)+cloud(-484,-103,1.35)+cloud(542,49,1.4)+cloud(-260,42,.59)+cloud(268,-58,.6)+rep(5,i=>g([-340,345,-391,378,480][i],[-137,-65,-161,-87,-221][i],i%2?.63:1,line('M-15 -4Q-4 -6 0 3Q4 -6 15 -4',night?milk:navy,3),-9))
}
const memo=new Map()
function cached(id,fn){
 if(typeof document==='undefined')return fn()
 if(!memo.has(id)){
  const html=fn()
  document.querySelector('#parts').insertAdjacentHTML('beforeend','<g id="'+id+'">'+html+'</g>')
  memo.set(id,true)
 }
 return '<use href="#'+id+'"/>'
}
const shop=(i,h,n=false)=>cached('sh'+i+'h'+h+'n'+Number(n),()=>rawShop(i,h,n)),product=i=>cached('item'+i,()=>rawProduct(i))
function carton(o=0,...a){return o===0?cached('closed',()=>rawCarton()):rawCarton(o,...a)}
function curls(p,t){
 const k=ramp(p,.25,.39)*(1-ramp(p,.43,.57))
 if(!k)return ''
 return rep(12,i=>g(Math.cos(2.4*i)*(280+k*149),40+Math.sin(2.4*i)*(80+k*120),k,line('M-9-4Q0 10 10-5','#fff9da',10),t*80+i*60))
}
