// Cotas em metros, desde o piso de trabalho. O perfil longitudinal e o
// corte no ponto de conexão têm escalas gráficas independentes.
const Corte=(()=>{
 const ink='#153449',muted='#496476',teal='#006b64',blue='#225884',amber='#a95010',red='#a12d20'
 const paper='#fff',grid='#d5e1e6',pale='#eef7f6'
 const near=(a,b)=>Math.abs(a-b)<1e-9
 // Conservar a ordem das cotas inclusive com milímetros de folga.
 // Distribuir o espaço livre proporcionalmente às distâncias físicas.
 function axis(values,zero,above,below){
  const positions=new Map([[0,zero]])
  for(const sign of [-1,1]){
   const levels=Array.from(new Set(values.filter(v=>sign*v>0))).sort((a,b)=>sign*(a-b))
   const stops=levels.filter((v,i)=>!near(v,i?levels[i-1]:0))
   const span=sign>0?above:below
   const step=Math.min(18,span/Math.max(1,stops.length))
   const scale=(span-step*stops.length)/Math.abs(levels.at(-1)||1)
   let n=0,prev=0
   for(const level of levels){
    if(!near(level,prev))n++
    positions.set(level,zero-sign*n*step-level*scale)
    prev=level
   }
  }
  return v=>positions.get(v)
 }
 function draw(v,z,compact=false){
  const {mode,dorsal}=v.equipment
  const {i,pointLevel:A,pointF0,need,pct,space,zlq,move}=z
  check(need!==null&&pct!==null,'Este vão não tem posição de queda analisada.')
  const doc=mode!=='estimate',H=v.height,L=v.L[i],x=L*pct/100
  const rec=doc?null:v.study.cases[z.id]
  const span=doc?null:Multi.solve(v.study.c,rec.pts).spans[i]
  const short=space!==null&&z.balance < -1e-12
  const obstacle=space!==null
  const mark=short?red:blue
  const W=compact?450:820,cut=compact?270:216,F=cut+186,foot=F+215,end=foot+(compact?102:76)
  const code=Multi.code(i),caseTitle=doc?mode==='move'?'Descida documentada':'ZLQ documentada':caseNo(z.id)+'  /  Estimativa estática'
  const m=n=>decimal(n)+' m',minimum=m(ceilMM(need))
  const desc=code+' entre '+tag(i)+' e '+tag(i+1)+'. Conexão a '+compactValue(pct)+'% do vão. Altura livre mínima '+minimum+
   ' abaixo do piso. ZLQ de '+m(ceilMM(zlq))+' desde a conexão em repouso.'+(obstacle?' Altura disponível '+m(space)+'.':'')
  let svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${end}" width="${W}" height="${end}" role="img" aria-label="${esc(desc)}" font-family="Arial, Helvetica, sans-serif" font-variant-numeric="tabular-nums">
  <title>${esc(desc)}</title><rect width="100%" height="100%" fill="#fff"/>`
  const path=(d,stroke=ink,w=1,fill='none',dash='')=>{
   svg+=`<path d="${d}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" fill="${fill}"${dash?' stroke-dasharray="'+dash+'"':''}/>`
  }
  const line=(x1,y1,x2,y2,color=muted,w=1,dash='')=>path(`M${x1} ${y1}L${x2} ${y2}`,color,w,'none',dash)
  const text=(x,y,s,size=14,color=ink,weight=500,anchor='middle')=>{
   svg+=`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="${anchor}">${esc(s)}</text>`
  }
  const rect=(x,y,w,h,fill,r=0,stroke='none')=>{
   svg+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" rx="${r}"/>`
  }
  const circle=(x,y,r,color,border=paper,w=1.5)=>{svg+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${border}" stroke-width="${w}"/>`}
  const hatch=(x,y,w,h,fill,stroke)=>{
   rect(x,y,w,h,fill)
   for(let dx=0;dx<w-h;dx+=10)line(x+dx,y+h,x+dx+h,y,stroke,.8)
  }
  const dimX=(l,r,y,color)=>{
   line(l,y,r,y,color,1.1)
   for(const xx of [l,r])line(xx-4,y+4,xx+4,y-4,color,1.6)
  }
  const dimY=(x,top,bottom,color)=>{
   const a=Math.min(top,bottom),b=Math.max(top,bottom)
   if(b-a<=.01){line(x-5,a,x+5,a,color,2);return}
   line(x,a,x,b,color,1.4)
   path(`M${x} ${a}l-3.2 9h6.4z M${x} ${b}l-3.2 -9h6.4z`,color,.5,color)
  }
  // Vista longitudinal. A parábola inicial e a curva por trechos passam
  // pelas coordenadas de cada carga, inclusive nos casos dirigidos.
  rect(0,0,W,43,ink)
  text(16,27,code+'   /   '+tag(i)+' — '+tag(i+1),compact?15:16,paper,700,'start')
  text(W-16,27,caseTitle,compact?13:15,'#c6eeea',600,'end')
  const x0=compact?39:51,x1=compact?411:491,y0=101,at=u=>x0+(x1-x0)*u/L
  const k=60/Math.max(.001,z.f0,span?.f||0,pointF0+(move||0))
  const rest=y0+pointF0*k,pin=at(x)
  line(x0,65,x0,y0,muted);line(x1,65,x1,y0,muted)
  dimX(x0,x1,71,muted)
  const cx=(x0+x1)/2
  rect(cx-70,57,140,24,paper)
  text(cx,76,'Vão de '+compactValue(L)+' m',15,ink,700)
  line(x0,y0,x1,y0,'#9cabb5',1,'4 5')
  path(`M${x0} ${y0}Q${cx} ${y0+2*z.f0*k} ${x1} ${y0}`,teal,2.8)
  if(span){
   const loaded=u=>y0+k*Multi.ordinate(span,u)
   for(const part of span.parts){
    const a=part.x,b=a+part.d,mid=(a+b)/2
    path(`M${at(a)} ${loaded(a)}Q${at(mid)} ${2*loaded(mid)-(loaded(a)+loaded(b))/2} ${at(b)} ${loaded(b)}`,amber,2.3)
   }
   for(const pt of rec.pts.filter(pt=>pt.i===i)){
    const u=L*pt.pct/100
    circle(at(u),loaded(u),4,amber)
   }
  }
  for(const [xx,j] of [[x0,i],[x1,i+1]]){
   rect(xx-6,y0-6,12,12,ink,2)
   text(xx===x0?xx-19:xx+19,124,tag(j),12,muted,700)
  }
  line(pin,88,pin,177,ink,1.1,'3 4')
  const bottom=rest+(move||0)*k
  if(move!==null&&bottom-rest>4){line(pin,rest,pin,bottom,amber,1.4);circle(pin,bottom,5,amber)}
  circle(pin,rest,5.5,teal)
  const side=pin>cx?-1:1
  path(`M${pin} 170v13h${side*14}`,ink,1.2)
  text(pin+side*20,188,compactValue(pct)+'%  ·  '+m(x)+' de '+tag(i),compact?12.5:14,ink,700,side===1?'start':'end')
  const localNames=['Flecha inicial local','Cota da conexão','Descida adicional']
  const localValues=[m(pointF0),m(A),move===null?'Não indicada':m(move)]
  if(!compact){
   rect(528,57,277,142,'#f0f6f7',9)
   text(544,81,'POSIÇÃO ANALISADA',12,muted,700,'start')
   for(let j=0;j<3;j++){
    const y=111+32*j
    circle(546,y-5,4,j===2?amber:teal,'none')
    text(557,y,localNames[j],14,ink,500,'start')
    text(790,y,localValues[j],14,ink,700,'end')
   }
  }else{
   rect(0,204,W,55,'#f0f6f7')
   for(let j=0;j<3;j++){
    text(75+150*j,222,localNames[j],13,muted,500)
    text(75+150*j,245,localValues[j],15,j===2?amber:teal,700)
   }
  }
  // Corte vertical no ponto. Cotas mínimas e reais têm traços próprios.
  line(0,cut,W,cut,grid)
  text(16,cut+23,'CORTE NO PONTO DE CONEXÃO',compact?12:13,teal,700,'start')
  text(W-16,cut+23,'Piso de trabalho = 0,000 m',compact?12:14,muted,600,'end')
  const minLevel=A-zlq
  const y=axis([H,A,dorsal,1.22*dorsal,0,minLevel,...(obstacle?[-space]:[])],F,144,174)
  const ya=y(A),yh=y(H),limit=y(minLevel),dy=obstacle?y(-space):null
  const [mh,ma,person,hook,md,mz]=compact?[48,143,222,258,310,405]:[76,218,338,422,551,741]
  const cliff=person+(compact?27:44)
  const obsEnd=compact?268:448
  rect(cliff,F,mz-50-cliff,Math.max(0,limit-F),pale)
  if(short)rect(cliff,dy,mz-50-cliff,Math.max(0,limit-dy),'#ffebe5')
  line(mh-12,yh,hook,yh,muted,1,'5 5')
  line(ma-10,ya,mz+10,ya,teal,1.4,'4 4')
  line(mh-15,F,mz+10,F,ink,1.2)
  // Corte da plataforma e figura humana esquemática com engate dorsal.
  const ledge=compact?188:268
  hatch(ledge,F,cliff-ledge,14,'#dce4e8','#91a6b0')
  line(ledge,F,cliff,F,ink,3)
  line(cliff,F,cliff,F+14,ink,2)
  const s=Math.min((F-y(dorsal))/100,compact?.89:1.16)
  svg+=`<g transform="translate(${person} ${F}) scale(${s})">`
  path('M-6 -58L-10 -34L-15 -7M6 -58L13 -34L15 -7',ink,12)
  path('M-21 -4H-9M11 -4H24',ink,7)
  path('M-14 -95Q-5 -104 9 -98L15 -59L-14 -59Z',ink,1,'#487288')
  path('M-12 -93L-22 -74L-10 -61',ink,8)
  path('M-12 -97L8 -68M10 -98L-10 -68M-14 -66H15M-10 -55L0 -47L12 -55','#f0ac3f',4)
  circle(0,-109,9,'#e4b58f',ink,1.1)
  path('M-11 -111Q-10 -124 0 -124Q11 -124 11 -111Z','#a76518',1,'#f5b942')
  line(-12,-111,15,-111,'#a76518',2.8)
  circle(11,-99,3.5,ink,'#ffcd6d',2)
  svg+='</g>'
  path(`M${person+11*s} ${F-99*s}Q${hook} ${ya<F?Math.min(F-5,Math.max(F-99*s,ya)+20):F-60} ${hook} ${ya}`,amber,2.1,'none','5 3')
  circle(hook,ya,5.5,teal)
  if(obstacle){
   hatch(30,dy,obsEnd-30,12,short?'#ffe5de':'#e1eaf3',mark)
   line(30,dy,obsEnd,dy,mark,2.3)
  }
  line(cliff,limit,mz+10,limit,teal,2.3,'9 4')
  line(cliff,limit-6,cliff,limit+6,teal,2.2)
  // Colunas reservadas para as cotas. O texto fica fora das setas curtas.
  function measure(xx,start,stop,label,value,col,fill=paper,strong=false){
   const w=compact?86:strong?148:133
   const mid=(start+stop)/2
   const shortDim=Math.abs(start-stop)<81
   const below=xx===md||label==='Disponível'||label==='Medido'
   let center=shortDim?mid+(below||xx===mz?55:-55):mid
   if(!below&&xx!==mz&&stop>=F)center=F-57
   center=Math.max(cut+63,Math.min(F+151,center))
   dimY(xx,start,stop,col)
   if(!near(mid,center))line(xx,mid,xx,center,col,1,'2 4')
   rect(xx-w/2,center-22,w,44,fill,6,fill===paper?grid:'none')
   text(xx,center-5,label,compact?11.5:13,strong?paper:col,600)
   text(xx,center+14,value,compact?13.5:17,strong?paper:col,700)
  }
  text(md,F-7,compact?'PISO  0,00':'PISO  ±0,00 m',compact?11:13,ink,700)
  measure(mh,F,yh,'Olhal',m(H),ink)
  measure(ma,F,ya,compact?'Conexão':'Cota inicial',m(A),teal)
  measure(mz,ya,limit,'ZLQ',m(ceilMM(zlq)),teal)
  measure(md,F,Math.max(F,limit),compact?'Mínimo':'Altura mínima',minimum,teal,teal,true)
  if(obstacle)measure(ma,F,dy,compact?'Medido':'Disponível',m(space),mark)
  if(!obstacle&&A>=0&&H>=0&&need>0){
   text(compact?100:162,F+85,'Manter livre',compact?14:17,teal,700)
   text(compact?100:162,F+105,'abaixo do piso',compact?13:15,muted)
  }
  const start=foot-9
  line(0,start-10,W,start-10,grid)
  const legend=(x,y,t,color,dash='')=>{
   line(x,y-5,x+22,y-5,color,2.6,dash)
   text(x+29,y,t,compact?13:14,ink,500,'start')
  }
  legend(17,start+14,'Conexão inicial',teal)
  if(move!==null)legend(compact?222:219,start+14,doc?'Descida informada':'Cabo sob carga',amber)
  legend(compact?17:412,start+(compact?38:14),'Limite requerido',teal,'6 4')
  if(obstacle)legend(compact?222:612,start+(compact?38:14),'Obstáculo informado',mark)
  text(17,end-(compact?32:18),'Sem escala. Prevalecem as cotas. '+(compact?'':'Medidas em metros.'),compact?12:13,muted,500,'start')
  text(W-17,end-13-(compact?0:5),'Estudo preliminar · Não executar',compact?12:13,muted,600,'end')
  return svg+'</svg>'
 }
 return {draw}
})()
