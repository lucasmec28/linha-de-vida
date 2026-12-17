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
function read(){
 if(fixed)return casoSESI()
 let L
 if(el('distribution').value==='same'){
  const c=field('count');check(Number.isInteger(c)&&c>0&&c<=24,'Informe de 1 a 24 vãos para visualizar o desenho.');L=Array(c).fill(field('length'))
 }else L=el('spans').value.split(';').map(s=>/^\d+(?:[.,]\d{1,3})?$/.test(s.trim())?Number(s.trim().replace(',','.')):NaN)
 check(L.length<=24&&L.every(i=>i>0&&i<1000),'Informe até 24 vãos positivos menores que 1.000 m, separados por ponto e vírgula. Use até três casas decimais.')
 const h=field('height'),n=field('users'),q=el('clear').value.trim()===''?null:field('clear')
 check(Number.isSafeInteger(n)&&n>0&&n<1000,'Informe um número inteiro positivo de usuários com até três algarismos.')
 check(h>=0&&h<1000,'Verifique a cota dos olhais. Use de 0 a 999,999 m.')
 check(q===null||q>=0&&q<1000,'Use uma distância positiva ou zero para o obstáculo, com até três casas decimais.')
 return {L,h,n,q}
}
function makeDrawing({L,h,stations:X,total}){
 const caseID=el('scenario').value.split(' ')[0]
 const highlight=(!fixed&&caseID.startsWith('Q'))?Number(caseID.slice(1)):-1
 const px=[65];for(let v of L)px.push(px.at(-1)+Math.max(130,690*v/total))
 const end=px.at(-1),W=end+65,ink='#18384a',teal='#00756e',warm='#9c4814'
 let a='<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Plano e elevação das bases" style="min-width:'+Math.max(605,W*.8)+'px" viewBox="0 0 '+W+' 338" font-family="Arial,sans-serif" font-size="14" fill="'+ink+'"><rect width="100%" height="100%" fill="#f7fbfb"/>'
 const line=(x,y,b,c,col=ink,t=1,d='')=>a+='<line x1="'+x+'" y1="'+y+'" x2="'+b+'" y2="'+c+'" stroke="'+col+'" stroke-width="'+t+'" stroke-dasharray="'+d+'"/>'
 const text=(x,y,s,col=ink,anchor='middle',weight='normal',size=14)=>a+='<text x="'+x+'" y="'+y+'" fill="'+col+'" text-anchor="'+anchor+'" font-size="'+size+'" font-weight="'+weight+'">'+s+'</text>'
 text(21,24,'PLANTA  /  X, Y',teal,'start','bold',13);text(W-21,24,'+X →     +Y ↑    ·    metros',ink,'end','normal',13)
 line(65,68,end,68,'#8399a2');line(65,109,end,109,teal,3)
 text(21,181,'ELEVAÇÃO  /  X, Z',teal,'start','bold',13)
 text(W-21,181,'+X →     +Z ↑    ·    h = '+fmt(h,3)+' m',ink,'end','normal',13)
 const y=h?218:274
 line(65,274,end,274,'#97a9ad',1.5);line(65,y,end,y,teal,2,'6 4')
 px.forEach((x,i)=>{
  line(x,60,x,98,'#93a6ad');line(x-4,72,x+4,64);text(x,49,tag(i),ink,'middle','bold')
  if(i)text((px[i-1]+x)/2,61,fmt(L[i-1],3)+' m')
  if(i===highlight){const middle=(px[i-1]+x)/2;line(px[i-1]+10,109,x-10,109,warm,4);text(middle,99,'V'+caseID.slice(1)+' em análise',warm,'middle','bold',12)}
  let mid=i>0&&i<L.length
  a+='<rect x="'+(x-8)+'" y="101" width="16" height="16" rx="'+(mid?8:1)+'" stroke="'+ink+'" stroke-width="2" fill="'+(mid?'#fff':ink)+'"/>'
  text(x,137,'X '+fmt(X[i],3),ink,'middle','normal',13)
  line(x,274,x,y,ink,4);line(x-13,274,x+13,274,ink,6);text(x,299,tag(i))
  a+='<circle cx="'+x+'" cy="'+y+'" r="5" fill="'+teal+'"/>'
 })
 if(fixed){let mid=(65+end)/2;line(65,y,mid,247,warm,2);line(end,y,mid,247,warm,2);line(mid,247,mid,268,warm,2);line(mid-5,261,mid,268,warm,2);line(mid+5,261,mid,268,warm,2);text(mid,y-11,'P = 5,884 kN',warm)}
 text(21,325,(fixed?'SESI 2017 + postes hipotéticos':'Traçado livre · Geometria preliminar')+'   /   Sem escala   /   Não executar',warm,'start','bold',13)
 text(W-21,325,'Σ L = '+fmt(total,3)+' m',ink,'end','bold')
 return a+'</svg>'
}
function render(){
 const same=el('distribution').value==='same';el('sameFields').hidden=!same;el('differentFields').hidden=same
 el('historical').hidden=!fixed;el('form').hidden=fixed
 el('project').setAttribute('aria-pressed',!fixed);el('example').setAttribute('aria-pressed',fixed)
 el('warning').textContent='';el('result').hidden=false;el('print').disabled=false;el('reference').hidden=true
 try{data=read()}catch(error){data=null;el('warning').textContent=error.message+' Limites de tela sem relação com capacidade de uso.';el('result').hidden=true;el('print').disabled=true;return}
 let {L,h,n,q}=data,X=[0];L.forEach(v=>X.push(X.at(-1)+v));data.stations=X;data.total=X.at(-1)
 if(!fixed){
  let t=el('ppe').value==='l'
  el('reference').hidden=false
  el('reference').textContent=(t?'Talabarte com absorvedor integrado. ZLQ medida a partir do ponto de ancoragem. ':'ZLQ medida a partir dos pés. ')+(q===null?'Informe a distância ao obstáculo para ver a geometria disponível.':t?'Do nível dos olhais ao obstáculo há '+fmt(q+h,3)+' m, antes de descontar a flecha inicial local.':'Dos pés ao obstáculo há '+fmt(q,3)+' m.')+' ZLQ necessária pendente.'
 }
 el('modeLabel').textContent=fixed?'Conferência · SESI 2017':'Estudo geométrico · Sem escala'
 el('summary').innerHTML=[[fmt(data.total,3)+' m','Extensão em planta'],[L.length,'Vãos'],[X.length,'Bases'],[n,'Pessoas conectadas']].map(([a,b])=>'<div><strong>'+a+'</strong>'+b+'</div>').join('')
 el('legend').textContent='■ Terminal      ○ Intermediária     ·     Todas as bases em Y = Z = 0. Tracejado na cota dos olhais. '+(fixed?'O traço laranja representa o cabo sob carga.':'As cotas prevalecem sobre o desenho. A forma deformada depende do cálculo.')
 el('state').textContent=fixed?'EXEMPLO DIDÁTICO':'CÁLCULO PENDENTE'
 const sel=el('scenario'),prior=sel.value
 let cases=fixed?['SESI · Carga central em V01']:['M0 · Montagem',...L.map((_,i)=>'Q'+String(i+1).padStart(2,'0')+' · Queda individual em V'+String(i+1).padStart(2,'0'))]
 if(!fixed&&n>1){cases.push('S1 · Simultâneas no mesmo vão');if(L.length>1)cases.push('S2 · Simultâneas em vãos diferentes');cases.push('D1 · Quedas sequenciais')}
 sel.replaceChildren(...cases.map(v=>new Option(v,v)));if(cases.includes(prior))sel.value=prior
 data.rows=X.map((x,i)=>[tag(i),!i||i===L.length?'Terminal':'Intermediária',fmt(x,3),...(fixed?[fmt(i?-data.H:data.H,3),'0,000',fmt(data.V,3),'0,000',fmt((i?-1:1)*data.H*h,3),'0,000']:Array(6).fill('—'))])
 data.cols=['Base','Função','X (m)','Fx','Fy','Fz','Mx','My','Mz']
 el('loads').innerHTML='<table><thead><tr>'+data.cols.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+data.rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 showCase()
 conferirBonier()
}
function showCase(){
 if(!data)return
 el('drawing').innerHTML=makeDrawing(data)
 const k=el('scenario').value.split(' ')[0]
 el('message').textContent=fixed?'Somente reprodução bibliográfica. Carga vertical dividida igualmente entre os dois apoios. Os momentos foram calculados antes do arredondamento. Não há liberação de uso.':(k==='M0'?'Montagem exige pré-tensão ou flecha, rigidez, temperatura e peso do cabo.':k==='D1'?'A segunda queda depende do estado deixado pela primeira, inclusive do curso restante de cada absorvedor.':k[0]==='S'?'Verificar as posições, massas, limites por vão e tempo entre impactos.':'Variar a posição da queda no vão e verificar todos os apoios.')+' Os traços indicam esforços desconhecidos. Para calculá-los faltam o conjunto de catálogo, os dados de apoio e um modelo validado.'
}
function save(content,type,extension){
 const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a')
 a.href=url;a.download=(fixed?'exemplo-sesi-didatico':'tracado-sem-calculo')+'.'+extension;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
el('csv').onclick=()=>{if(!data)return;const csv=[['Situação','Caso','Pessoas',...data.cols.slice(0,3),'Y (m)','Z (m)','h (m)','Fx (kN)','Fy (kN)','Fz (kN)','Mx (kN.m)','My (kN.m)','Mz (kN.m)'],...data.rows.map(r=>[fixed?'Didático SESI + postes hipotéticos. Não executar':'Sem cálculo. Não executar',el('scenario').value,data.n,...r.slice(0,3),0,0,fmt(data.h,3),...r.slice(3)])];save('\ufeff'+csv.map(row=>row.join(';')).join('\r\n'),'text/csv;charset=utf-8','csv')}
el('svg').onclick=()=>{if(data)save(makeDrawing(data),'image/svg+xml;charset=utf-8','svg')}

el('ambiente').onchange=conferirBonier;el('qAbs').onchange=conferirBonier;el('form').oninput=render;el('scenario').onchange=showCase
