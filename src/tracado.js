'use strict'
const el=id=>document.getElementById(id), fmt=(x,n=2)=>x.toLocaleString('pt-BR',{minimumFractionDigits:n,maximumFractionDigits:n,useGrouping:false}),tag=i=>'B'+String(i+1).padStart(2,'0')
let fixed=false,data=null
function field(id){let s=el(id).value.trim();return /^\d+(?:[.,]\d{1,3})?$/.test(s)?Number(s.replace(',','.')):NaN}
// Caso histórico fechado. As medidas da tela livre nunca entram na reprodução.
function casoSESI(){
 const kgf=0.00980665, L=6, S0=L*(1+8*.03**2/3), EA=10000*.395*9.52**2*kgf, P=600*kgf
 let lo=0,hi=100
 for(let i=0;i<70;i++){
   const T=(lo+hi)/2,S=S0*(1+T/EA),f=Math.sqrt((S*S-L*L)/4)
   if(4*T*f/S>P)hi=T;else lo=T
 }
 const T=(lo+hi)/2,H=T*L/(S0*(1+T/EA)),V=-P/2
 if(Math.abs(Math.hypot(H,V)-T)>1e-7||Math.round(T/kgf)!==2279)throw Error('Falha na reprodução do exemplo.')
 return {L:[L],h:1.2,n:1,H,V}
}
function signedHeight(){
 const s=el('height').value.trim()
 return /^[-+]?\d+(?:[.,]\d{1,3})?$/.test(s)?Number(s.replace(',','.')):NaN
}
function read(){
 if(fixed)return casoSESI()
 let L
 if(el('distribution').value==='same'){
  const c=field('count');check(Number.isInteger(c)&&c>0&&c<=24,'Informe de 1 a 24 vãos para visualizar o desenho.');L=Array(c).fill(field('length'))
 }else L=el('spans').value.split(';').map(s=>/^\d+(?:[.,]\d{1,3})?$/.test(s.trim())?Number(s.trim().replace(',','.')):NaN)
 check(L.length<=24&&L.every(i=>i>0&&i<1000),'Informe até 24 vãos positivos menores que 1.000 m, separados por ponto e vírgula. Use até três casas decimais.')
 const height=signedHeight(),n=field('users')
 const h=el('arm').value.trim()?field('arm'):height
 check(Number.isSafeInteger(n)&&n>0&&n<1000,'Informe um número inteiro positivo de usuários com até três algarismos.')
 check(Math.abs(height)<1000,'Confira a altura do piso ao olhal. Use até três casas decimais em metros.')
 check(h>=0&&h<1000,'Confira o braço vertical em Engate, base e cabo. Para olhal abaixo do piso, informe a distância da base ao olhal, positiva ou zero.')
 return {L,h,n,height}
}
function makeDrawing({L,h,height,stations:X,total,lineSide,zoneReport,equipment}){
 const pick=fixed?null:data?.pick
 const px=[65];for(let v of L)px.push(px.at(-1)+Math.max(130,690*v/total))
 const end=px.at(-1),W=end+65,ink='#18384a',teal='#00756e',warm='#9c4814'
 let a='<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Plano e elevação das bases" style="min-width:'+Math.max(605,W*.8)+'px" viewBox="0 0 '+W+' 338" font-family="Arial,sans-serif" font-size="14" fill="'+ink+'"><rect width="100%" height="100%" fill="#f7fbfb"/>'
 const line=(x,y,b,c,col=ink,t=1,d='')=>a+='<line x1="'+x+'" y1="'+y+'" x2="'+b+'" y2="'+c+'" stroke="'+col+'" stroke-width="'+t+'" stroke-dasharray="'+d+'"/>'
 const text=(x,y,s,col=ink,anchor='middle',weight='normal',size=14)=>a+='<text x="'+x+'" y="'+y+'" fill="'+col+'" text-anchor="'+anchor+'" font-size="'+size+'" font-weight="'+weight+'">'+s+'</text>'
 text(21,24,'PLANTA  /  X, Y',teal,'start','bold',13);text(W-21,24,'+X →     +Y ↑    ·    metros',ink,'end','normal',13)
 if(zoneReport)text(W/2,24,'H mín. do piso ao obstáculo · '+(equipment.mode==='estimate'?'estimativa':'dados documentados'),teal,'middle','bold',13)
 line(65,68,end,68,'#8399a2');line(65,109,end,109,teal,3)
 text(21,181,'ELEVAÇÃO  /  X, Z',teal,'start','bold',13)
 text(W-21,181,'+X →   +Z ↑   ·   '+(fixed?'':'Piso ao olhal '+fmt(height,3)+' m   ·   ')+'Base ao olhal '+fmt(h,3)+' m',ink,'end','normal',13)
 const y=(h||pick)?213:274
 if(h)line(65,274,end,274,'#97a9ad',1.5)
 line(65,y,end,y,teal,2,'6 4')
 px.forEach((x,i)=>{
  line(x,60,x,98,'#93a6ad');line(x-4,72,x+4,64);text(x,49,tag(i),ink,'middle','bold')
  if(i)text((px[i-1]+x)/2,61,fmt(L[i-1],3)+' m')
  if(i&&zoneReport){
   const z=zoneReport.zones[i-1],critical=zoneReport.governing.includes(i-1)
   const label=z.need===null?'H mín. pendente':'H mín. '+meters(ceilMM(z.need))
   const center=(px[i-1]+x)/2
   a+='<rect x="'+(center-62)+'" y="145" rx="4" width="124" height="22" fill="'+(critical?teal:'#e2edee')+'"/>'
   text(center,160,label,critical?'#fff':ink,'middle','bold',12)
  }
  if(i&&pick){
   const ps=pick.rec.pts.filter(p=>p.i===i-1),x0=px[i-1],s=pick.result.spans[i-1]
   const xAt=u=>x0+(x-x0)*u/s.L
   const zAt=u=>y+41*Multi.ordinate(s,u)/(pick.result.f||1)
   if(ps.length){
    line(x0+10,109,x-10,109,warm,4)
    text((x0+x)/2,92,Multi.code(i-1)+' · '+ps.length+' × '+fmt(data.study.c.P,2)+' kN',warm,'middle','bold',12)
   }
   for(const part of s.parts){
    const u=part.x,v=u+part.d
    const mid=2*zAt((u+v)/2)-(zAt(u)+zAt(v))/2
    a+='<path d="M'+xAt(u)+' '+zAt(u)+' Q'+xAt((u+v)/2)+' '+mid+' '+xAt(v)+' '+zAt(v)+'" fill="none" stroke="'+warm+'" stroke-width="2"/>'
   }
   for(const pt of ps){
    const u=s.L*pt.pct/100
    a+='<circle cx="'+xAt(u)+'" cy="'+zAt(u)+'" r="4" fill="'+warm+'"/>'
   }
  }
  let mid=i>0&&i<L.length
  a+='<rect x="'+(x-8)+'" y="101" width="16" height="16" rx="'+(mid?8:1)+'" stroke="'+ink+'" stroke-width="2" fill="'+(mid?'#fff':ink)+'"/>'
  text(x,137,'X '+fmt(X[i],3),ink,'middle','normal',13)
  if(h){line(x,274,x,y,ink,4);line(x-13,274,x+13,274,ink,6)}
  const abs=lineSide&&(!i&&lineSide!=='right'||i===L.length&&lineSide!=='left')
  if(abs)text(x,90,'ABS',warm,'middle','bold',12)
  text(x,299,tag(i))
  a+='<circle cx="'+x+'" cy="'+y+'" r="5" fill="'+teal+'"/>'
 })
 if(fixed){let mid=(65+end)/2;line(65,y,mid,247,warm,2);line(end,y,mid,247,warm,2);line(mid,247,mid,268,warm,2);line(mid-5,261,mid,268,warm,2);line(mid+5,261,mid,268,warm,2);text(mid,y-11,'P = 5,884 kN',warm)}
 text(21,325,(fixed?'SESI 2017 + postes hipotéticos':pick?caseNo(pick.rec.id)+' · '+guideName(data.study.c.guide):'Geometria preliminar')+'   /   Sem escala   /   Não executar',warm,'start','bold',13)
 text(W-21,325,'Σ L = '+fmt(total,3)+' m',ink,'end','bold')
 return a+'</svg>'
}
function render(preferredZone){
 resetMultiView()
 if(!fixed)projectFields()
 const same=el('distribution').value==='same';el('sameFields').hidden=!same;el('differentFields').hidden=same
 el('historical').hidden=!fixed;el('form').hidden=fixed
 el('project').setAttribute('aria-pressed',!fixed);el('example').setAttribute('aria-pressed',fixed)
 el('warning').textContent='';el('result').hidden=false;el('print').disabled=false
 try{data=read()}catch(error){data=null;el('warning').textContent=error.message+' Limites de tela sem relação com capacidade de uso.';el('result').hidden=true;el('print').disabled=true;return}
 data.preferredZone=preferredZone
 let {L,h,n}=data,X=[0];L.forEach(v=>X.push(X.at(-1)+v));data.stations=X;data.total=X.at(-1)
 if(!fixed){
  el('guideFields').hidden=L.length===1||restraint()
  el('capsField').hidden=L.length===1||n===1||restraint()||lineAbs()
  if(lineAbs()&&!restraint())data.lineSide=el('absSide').value
 }
 el('modeLabel').textContent=fixed?'Conferência · SESI 2017':'Estudo geométrico · Sem escala'
 el('summary').innerHTML=[[fmt(data.total,3)+' m','Extensão em planta'],[L.length,'Vãos'],[X.length,'Bases'],[n,'Pessoas conectadas']].map(([a,b])=>'<div><strong>'+a+'</strong>'+b+'</div>').join('')
 el('legend').textContent='■ Terminal      ○ Intermediária     ·     Bases em Y = Z = 0 no sistema estrutural. Tracejado na cota dos olhais. '+(fixed?'O traço laranja representa o cabo sob carga.':'As cotas prevalecem sobre o desenho. A forma deformada depende do cálculo.')
 el('state').textContent=fixed?'EXEMPLO DIDÁTICO':'CÁLCULO PENDENTE'
 data.rows=X.map((x,i)=>[tag(i),!i||i===L.length?'Terminal':'Intermediária',fmt(x,3),...(fixed?[fmt(i?-data.H:data.H,3),'0,000',fmt(data.V,3),'0,000',fmt((i?-1:1)*data.H*h,3),'0,000']:Array(6).fill('—'))])
 data.cols=['Base','Função','X (m)','Fx','Fy','Fz','Mx','My','Mz']
 el('loads').innerHTML='<table><thead><tr>'+data.cols.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+data.rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 el('drawing').innerHTML=makeDrawing(data)
 el('message').textContent=fixed?'Reprodução bibliográfica. Carga vertical dividida igualmente entre os dois apoios. Os momentos foram calculados antes do arredondamento. Não há liberação de uso.':'Aguardando o cálculo dos casos.'
 if(fixed)el('loadCase').textContent='SESI · Carga central em V01'
 else analyzeLine(data)
 conferirBonier()
}
el('csv').onclick=()=>{
 if(!data)return
 if(!fixed)return exportMulti(false)
 const csv=[['Situação','Caso','Pessoas',...data.cols.slice(0,3),'Y (m)','Z (m)','h (m)','Fx (kN)','Fy (kN)','Fz (kN)','Mx (kN.m)','My (kN.m)','Mz (kN.m)'],...data.rows.map(r=>['Didático SESI + postes hipotéticos. Não executar','SESI · Carga central em V01',data.n,...r.slice(0,3),0,0,fmt(data.h,3),...r.slice(3)])]
 storeDownload('\ufeff'+csv.map(row=>row.join(';')).join('\r\n'),'text/csv;charset=utf-8','exemplo-sesi-didatico.csv')
}
el('svg').onclick=()=>{
 if(!data)return
 const base=fixed?'exemplo-sesi-didatico':data.pick?'bases-'+caseNo(data.pick.rec.id):'geometria-preliminar'
 storeDownload(makeDrawing(data),'image/svg+xml;charset=utf-8',base+'.svg')
}
el('ambiente').onchange=conferirBonier
el('qAbs').onchange=conferirBonier
