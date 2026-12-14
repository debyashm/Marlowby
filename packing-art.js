(() => {
document.body.insertAdjacentHTML('beforeend',defs.replace('paper.png','paper.png'))
function art(p){
const names=['CHICORY','PRALINES','CREOLE','HOT','OLIVE','NOLA'],n=names.indexOf(p.label)
if(n>=0)return rawProduct(n)
let c=p.color,a=p.accent,l=p.label,type=p.art
let badge=oval(0,10,48,37,milk)+txt(0,-1,'✦',17,navy)+txt(0,19,l,Math.min(20,127/l.length),navy)+txt(0,33,'LOCAL GOODS',7,navy,900,1)
let glass=rect(-55,-54,110,123,'url(#glint)',13)
if(type==='jar')return rect(-55,-58,110,127,c,17)+rect(-56,-71,112,24,a,5)+rep(22,i=>rect(i*5-53,-68,2,18,'#22160135'))+rect(-55,-29,110,80,a)+badge+glass+line('M-45-40V-28','#fff9',5)
if(type==='tin')return rect(-57,-53,114,110,c,7)+oval(0,56,57,10,navy)+oval(0,52,57,10,c)+oval(0,-51,57,10,navy)+oval(0,-51,52,7,milk)+oval(0,-51,42,4,'#a4aba8')+rect(-57,-21,114,60,a)+badge+glass
if(type==='coaster')return rep(18,j=>oval(0,0,72-4*j,68-4*j,[a,c,'#c38e52',milk][j%4]))+rep(28,j=>g(0,0,1,line('M-2-63L4-72',navy,2),j*360/28))+rect(-73,-14,146,28,navy)+txt(0,5,'HANDWOVEN',14,milk,800,1)
if(type==='towel')return rect(-58,-79,116,154,milk,4)+rep(9,i=>rect(-54+i*13,-79,4,155,c))+rep(4,i=>rect(-58,30+i*11,116,6,a))+rep(16,i=>rect(-57+i*7,76,4,12,milk))+g(0,-19,1,oval(0,0,37,37,navy)+txt(0,6,'DETROIT',15,milk),-12)
if(type==='beanie')return path('M-67 49Q-67-64 0-64Q67-64 67 49Z',c)+oval(0,-67,20,20,a)+rep(11,i=>line('M0-56Q'+(i-5)*12+'-33 '+(i-5)*12+' 39','#03163940',4))+rect(-71,20,142,45,a,10)+rect(-32,26,64,32,milk)+txt(0,48,'PNW',18)
if(type==='mug')return oval(46,3,36,44,c)+oval(46,3,23,30,'#fff6db')+rect(-69,-53,120,119,c,24)+rect(-69,-53,120,50,c)+oval(-9,-53,60,11,milk)+oval(-9,-52,52,7,'#412a21')+g(-9,4,.8,sun(0,0,.6))+rect(-69,-52,120,118,'url(#glint)',19)
if(type==='print')return rect(-60,-81,120,162,navy)+rep(8,j=>oval(0,20,51-j*6,51-j*6,j%2?red:gold))+txt(0,-45,'LIVE',38,milk)+txt(0,-28,'AUSTIN',13,milk,900,3)
if(type==='bottle')return rawProduct(3).replace('HOT','COLD').replace('SAUCE','BREW').replaceAll('#af230c','#522715').replace('M-14 53Q0 49 6 33Q25 55-14 53','M-12 45h24v5h-24Z')
if(type==='candybox')return rawProduct(1).replace('Pralines','Maple').replace('TANTE ROSE','MAINE').replaceAll('#fa856b','#d5a149')
if(type==='shaker')return rawProduct(2).replace('Creole','Pizza').replaceAll(teal,red)
return (type==='carton'?rect(-56,-80,112,160,c):path('M-47-77H47L42-51L59 70L46 78H-56L-42-51Z',c))+rect(-48,-77,96,17,a)+rect(-48,-56,96,4,a)+rect(-52,56,104,6,a)+badge+glass
}
window.ProductArt={svg:(p,cls='')=>svg(art(p),'-85 -94 170 188','class="product-art '+cls+'" aria-hidden="true"')}
document.querySelector('.bb-print')?.insertAdjacentHTML('beforeend',svg(stamp(),'-35 -43 70 86','class="bb-stamp"'))
document.querySelector('.bb-face--right')?.insertAdjacentHTML('beforeend',svg(rect(0,0,118,64,milk)+txt(59,21,'MARLOWBY',16)+barcode(11,30),'0 0 118 64','class="bb-code"'))
})()
