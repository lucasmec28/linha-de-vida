const item = id=>products.find(p=>p.id===id)
const clean = s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const esc = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const source = p=>'<a href="'+esc(p.fonte)+'" target="_blank" rel="noopener noreferrer">'+esc(p.local)+' ↗</a>'
function renderCatalog(){
 const query=clean(el('findItem').value.trim()),maker=el('maker').value,group=el('family').value
 const subset=products.filter(p=>(!maker||maker===p.marca)&&(!group||p.grupo===group)&&clean([p.marca,p.grupo,p.modelo,p.dados,p.local,p.notaNormativa,p.triagem?.declaracao,p.triagem?.fator].join(' ')).includes(query))
 el('countItems').textContent=subset.length+' de '+products.length+' itens de referência'
 el('records').innerHTML=subset.map(p=>'<article><small>'+esc(p.marca)+' · '+esc(p.grupo)+'</small><h3>'+esc(p.modelo)+'</h3>'+(p.triagem?'<div class="catalogMark">'+esc(p.triagem.declaracao)+' · '+esc(p.triagem.fator)+'</div>':'')+'<p>'+esc(p.dados)+'</p><p class="hint">'+esc(p.limite)+'</p>'+(p.notaNormativa?'<p class="hint">'+esc(p.notaNormativa)+'</p>':'')+source(p)+'</article>' ).join('')||'<p>Nenhum item encontrado. Revise os filtros.</p>'
}
for(const [id,key] of [['maker','marca'],['family','grupo']]){
 for(const v of [...new Set(products.map(p=>p[key]))].sort())el(id).add(new Option(v,v))
 el(id).onchange=renderCatalog
}
el('findItem').oninput=renderCatalog
function storeDownload(content,type,filename){
 const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a')
 a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
el('catalogData').onclick=()=>storeDownload(JSON.stringify(products,null,2),'application/json','catalogo-br-referencias.json')
const kText=k=>Number.isFinite(k)?fmt(k,Number.isInteger(k)?0:3):'Rígido'
function table(header,rows,hl=-1){return '<table><thead><tr>'+header.map(t=>'<th>'+esc(t)+'</th>').join('')+'</tr></thead><tbody>'+rows.map((arr,i)=>'<tr'+(i===hl?' class="rselected"':'')+'>'+arr.map(t=>'<td>'+esc(t)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}
function sketch(v){
 const {L,h,r,other}=v
 let a='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 256" role="img" aria-label="Plano e elevação do caso central IRSST" font-family="Arial,sans-serif"><rect width="800" height="256" fill="#f7fbfb"/>'
 const ink='#18384a',green='#006d66',warm='#aa490e',blue='#4e659b',muted='#5e7685'
 const line=(x,y,b,c,col=ink,t=1,d='')=>a+='<line x1="'+x+'" y1="'+y+'" x2="'+b+'" y2="'+c+'" stroke="'+col+'" stroke-width="'+t+'" stroke-dasharray="'+d+'"/>'
 const txt=(x,y,s,col=ink,align='middle',bold=false,sz=14)=>a+='<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" fill="'+col+'" font-size="'+sz+'" font-weight="'+(bold?'bold':'normal')+'">'+esc(s)+'</text>'
 txt(15,22,'PLANTA',green,'start',true,12);txt(785,22,'+X →   +Y ↑',muted,'end',false,13)
 line(95,46,705,46,green,3)
 txt(400,35,'L = '+fmt(L)+' m',ink,'middle',true)
 line(0,68,800,68,'#d4e1e2')
 txt(15,89,'ELEVAÇÃO',green,'start',true,12);txt(785,89,'+X →   +Z ↑',muted,'end',false,13)
 line(95,119,705,119,muted,1,'4 4');line(69,204,731,204,muted)
 for(const x of [95,705]){
  a+='<rect x="'+(x-6)+'" y="40" width="12" height="12" rx="1" fill="'+ink+'"/>'
  txt(x,33,x===95?'B01':'B02',ink,'middle',true)
  line(x,119,x,204,ink,4);line(x-15,204,x+15,204,ink,5)
 }
 txt(81,165,'h '+fmt(h)+' m',muted,'end',false,12)
 txt(400,106,'F = 4,00 kN',warm,'middle',true)
 line(400,110,400,144,warm,1.9);line(394,138,400,144,warm,2);line(406,138,400,144,warm,2)
 a+='<path d="M95 119 Q400 '+(119+2*40*r.f1/r.f)+' 705 119" stroke="'+muted+'" stroke-width="1.3" stroke-dasharray="6 5" fill="none"/>'
 const show=(v,col)=>{for(const x of [95,705])line(x,119,400,119+40*v.f/r.f,col,2.4)}
 if(other)show(other,blue)
 show(r,green)
 txt(258,107,'Rígido · '+fmt(r.f,3)+' m',green,'middle',true,13)
 if(other)txt(550,185,'Elástico · '+fmt(other.f,3)+' m',blue,'middle',true,13)
 txt(15,237,'IRSST  /  Hipótese central sem escala  /  Não executar',warm,'start',true,13)
 txt(785,237,'Y = Z = 0 nas bases   ·   Cotas em metros',ink,'end',false,13)
 return a+'</svg>'
}
let studyData=null
function updateStudy(){
 const L=Number(el('rL').value),f1=.02*L,h=1.5+f1,D=el('rD').value.trim()===''?null:field('rD'),K=el('rK').value.trim()===''?null:field('rK')
 const epi=el('rPPE').value,abs=el('rLine').value,person=item(epi),limiter=item(abs)
 const blocked=epi!=='E4'||abs!=='none'
 studyData=null
 for(const id of ['rLive','exportPanel','mathPanel','rBlocked','rWarning'])el(id).hidden=true
 for(const id of ['rTable','numbers','rMath','rCompare','figureStudy','target','figNote','rGeo','pending','zOrigin','rAnchor'])el(id).replaceChildren()
 el('mount').textContent='Flecha inicial de '+fmt(f1,3)+' m. Olhais a '+fmt(h)+' m sobre o piso para manter a conexão a 1,50 m no centro.'
 el('ppeInfo').textContent=person?person.dados:'Caso canadense com força imposta de 4 kN. Talabarte de 1,20 m e abertura adicional máxima de 1,20 m.'
 el('lineInfo').textContent=limiter?limiter.limite:abs==='none'?'Cabo B do relatório. O cabo armazena energia elasticamente.':'A resposta depende da combinação de cabo, terminais, absorvedor e apoios.'
 el('caseName').textContent='Vão de '+fmt(L,0)+' m · '+(blocked?'Documentação pendente':'Força equivalente no centro')
 el('rStatus').textContent=blocked?'SEM RESULTADO':'USO DIDÁTICO'
 el('print').disabled=false
 if(blocked){
  el('rBlocked').hidden=false
  el('pending').innerHTML='<p><b>'+esc(el('rPPE').selectedOptions[0].text)+' · '+esc(el('rLine').selectedOptions[0].text)+'</b></p>'
   +(person?'<p>'+esc(person.dados)+' '+esc(person.limite)+' '+source(person)+'</p><p>Obter a força de retenção representativa da massa e queda previstas e a compatibilidade com a linha flexível. Ao usar a ZLQ do manual, conferir a referência de medição e somar apenas os deslocamentos ainda não incluídos. O comprimento aberto já inclui a extensão do absorvedor.</p>':'')
   +(abs!=='none'?'<p>Para a versão com absorvedor de linha, obter forças e flecha do conjunto ensaiado ou modelo validado com ativação, curva força × abertura, curso máximo e fim de curso. A abertura axial modifica a geometria da linha. Evitar somá-la diretamente à flecha vertical.</p>'+(limiter?'<p>'+esc(limiter.limite)+' '+source(limiter)+'</p>':''):'')
   +'<p class="note">A NBR 16489:2017, itens 9.5.6 e F.4, orienta confirmar a configuração, o limite de usuários e a ZLQ com o fabricante do sistema. A seleção muda o sistema de referência. Tração, flecha, ZLQ e quadro de ações do E4 não se aplicam automaticamente. A presença de um absorvedor no cabo não dispensa o absorvedor integrado ao talabarte de retenção (NR-35, item 35.6.9.1.1).</p>'
  return
 }
 try{
  check([5,10,15].includes(L),'Selecione um vão do estudo.')
  check(D===null||(Number.isFinite(D)&&D>=0&&D<=999.999),'Verifique a altura ao obstáculo. Use uma medida não negativa em metros com até três decimais.')
  check(K===null||(Number.isFinite(K)&&K>=708&&K<=8262),'A comparação elástica nesta versão cobre de 708 a 8.262 kN/m por apoio, intervalo dos postes da tabela 7. Fora dele, o protótipo não extrapola. Deixe o campo vazio para o caso rígido.')
  const r=solveCase(L,Infinity), other=K===null?null:solveCase(L,K)
  const {lead,unfold,body,harness,margin,EA}=reference, base=lead+unfold+body+harness+margin,b=D===null?null:D+h-base
  const series=[r,...[4230,2388,708].map(k=>solveCase(L,k))]
  if(other&&!series.some(s=>s.K===K))series.push(other)
  series.sort((a,b)=>b.K-a.K)
  const fixedRows=other?[r,other]:[r]
  const rows=fixedRows.flatMap(v=>[1,-1].map(sign=>[kText(v.K),sign===1?'B01':'B02',fmt(sign===1?0:L),fmt(sign*v.H,3),'0,000',fmt(v.V,3),'0,000',fmt(sign*v.H*h,3),'0,000']))
  const head=['K (kN/m)','Base','X (m)','Fx','Fy','Fz','Mx','My','Mz']
  let explanation='', kCriterion=null, dxReference=null
  if(b===null)explanation='Informe a distância dos pés ao obstáculo para estimar a parcela de flecha disponível.'
  else if(b<=r.f)explanation='Não sobra folga para a flexibilidade dos apoios. O modelo rígido '+(b<r.f?'já excede o espaço disponível em '+fmt(r.f-b,4)+' m.':'atinge o limite geométrico.')+' Reveja o arranjo.'
  else if(b>series.at(-1).f)explanation='A folga disponível supera a flecha dos apoios comparados. A menor rigidez avaliada é 708 kN/m. A rigidez necessária fora desse intervalo não foi estimada.'
  else {
   const limit=targetK(L,b),approx=solveCase(L,limit)
   check(Number.isFinite(limit)&&Math.abs(approx.f-b)<1e-8,'Não foi possível conferir o limiar de rigidez.')
   kCriterion=limit
   dxReference=1000*r.H/limit
   explanation='Para limitar a flecha total a '+fmt(b,3)+' m, cada apoio precisa de K ≈ '+fmt(limit,1)+' kN/m ou mais. No modelo externo linear, aplique '+fmt(r.H,3)+' kN na horizontal em cada olhal, para dentro do vão. O limite de deslocamento sob essa carga de referência é de aproximadamente '+fmt(dxReference,2)+' mm por olhal.'
   if(limit>8262)explanation+=' Esse limiar teórico ultrapassa os exemplos elásticos da tabela 7 do IRSST.'

  }
  studyData={L,h,r,other,rows,head,D,base,kCriterion,dxReference}
  el('numbers').innerHTML=[[fmt(r.T)+' kN','Tração · rígido'],[fmt(r.f,3)+' m','Flecha · rígido'],[fmt(base+r.f,3)+' m','Requerido dos olhais'],[D===null?'A medir':fmt(D+h,3)+' m','Disponível dos olhais']].map(([num,label])=>'<div><strong>'+num+'</strong>'+label+'</div>').join('')
  if(other&&D!==null)explanation+=' Com K = '+kText(K)+' kN/m, '+(other.f>b?'faltam ':'sobram ')+fmt(1000*Math.abs(b-other.f),1)+' mm de altura.'
  el('target').textContent=explanation
  el('target').classList.toggle('positive',b!==null&&b>(other||r).f)
  el('figureStudy').innerHTML=sketch(studyData)
  el('figNote').textContent='Tracejado curvo para a montagem e verde para o modelo rígido. '+(other?'Azul para o apoio informado. ':'')+'Os valores de 4 kN e de abertura pertencem ao exemplo E4, sem absorvedor no cabo.'
  el('rCompare').innerHTML=table(['K por apoio (kN/m)','Tração (kN)','Flecha (m)','Desloc. horizontal (mm)','Saldo de altura (mm)'],series.map(v=>[kText(v.K),fmt(v.T),fmt(v.f,3),fmt(v.dx*1000),D===null?'—':fmt((b-v.f)*1000,1)]),series.findIndex(v=>v.K===K))
  el('zOrigin').textContent='Desde a conexão inicial no centro, o caso rígido exige '+fmt(base+r.f-f1,3)+' m'+(D===null?'':', com '+fmt(D+h-f1,3)+' m disponíveis')+'. Descida adicional da linha de '+fmt(r.f-f1,3)+' m. Inclui 0,20 m de acomodação do cinturão pelo IRSST. A ZLQ comercial exige confirmação do fabricante ou pessoa competente autorizada por ele.'
  el('rAnchor').textContent='B01 e B02 · No caso rígido, a resultante local em cada extremo é '+fmt(r.T,3)+' kN. A recomendação de ruptura mínima de 2 vezes essa ação equivale a '+fmt(r.T*2,3)+' kN por ponto na direção de serviço (NBR 16489, item 16.4.4). Não aplicar esse valor como carga no poste.'
  el('rGeo').textContent='B01 em X = 0 e B02 em X = '+fmt(L)+' m. Centros em Y = Z = 0. Olhais a '+fmt(h)+' m. Casos alternativos do mesmo vão, sem excentricidade. Válidos só para conferir o modelo.'
  el('rTable').innerHTML=table(head,rows)
  el('rMath').textContent='L = '+fmt(L)+' m · f₁ = '+fmt(f1,3)+' m · EA = '+fmt(EA,3)+' kN · w adotado = 6,50 N/m · T₁ ≈ '+fmt(r.T1,3)+' kN · distância abaixo da reta dos olhais = 5,10 m + f₂. Rígido como referência para forças. A folga precisa da resposta real dos apoios.'
  for(const id of ['rLive','exportPanel','mathPanel'])el(id).hidden=false
 }catch(err){el('rWarning').hidden=false;el('rWarning').textContent=err.message;el('print').disabled=true;studyData=null}
}
el('bench').innerHTML=table(['Caso de 10 m','T guia (kN)','T app (kN)','f₂ guia (m)','f₂ app (m)'],[[Infinity,18.94,.532],[4230,17.98,.561],[2388,17.36,.581],[708,15.05,.670]].map(([k,t,f])=>{const v=solveCase(10,k);return [kText(k),fmt(t),fmt(v.T),fmt(f,3),fmt(v.f,3)]}))
el('rCsv').onclick=()=>{
 if(!studyData)return
 const {L,h,head,rows,D,kCriterion,dxReference}=studyData
 const csv=[['Finalidade','L (m)','h (m)','D (m)','F (kN)','EA (kN)','w (N/m)','f1 (m)',...head.slice(0,3),'Y (m)','Z (m)','Fx (kN)','Fy (kN)','Fz (kN)','Mx (kN.m)','My (kN.m)','Mz (kN.m)','T (kN)','f2 (m)','Deslocamento topo no caso (mm)','Saldo de altura (mm)','K limite por apoio (kN/m)','H de referência em módulo (kN)','Deslocamento limite sob H de referência (mm)','Fator aplicado às ações','Ação local no ponto (kN)','Referência de ruptura mínima do ponto (kN) NBR 16489 16.4.4 - não aplicar ao poste'],...rows.map(r=>{
 const v=r[0]==='Rígido'?studyData.r:studyData.other
 return ['Exemplo IRSST E4 central sem ABS de linha. Sem peso distribuído nas ações. Não executar',fmt(L),fmt(h),D===null?'':fmt(D,3),'4,00',fmt(reference.EA,3),'6,50',fmt(v.f1,3),...r.slice(0,3),0,0,...r.slice(3),fmt(v.T,3),fmt(v.f,4),fmt(1000*v.dx,3),D===null?'':fmt((D+h-studyData.base-v.f)*1000,3),kCriterion===null?'':fmt(kCriterion,3),fmt(studyData.r.H,3),dxReference===null?'':fmt(dxReference,3),'1,00',fmt(v.T,6),fmt(2*v.T,6)]})]
 storeDownload('\ufeff'+csv.map(row=>row.join(';')).join('\r\n'),'text/csv;charset=utf-8','acoes-irsst-didatico.csv')
}
el('rSvg').onclick=()=>{if(studyData)storeDownload(sketch(studyData),'image/svg+xml;charset=utf-8','bases-irsst-didatico.svg')}
el('study').oninput=updateStudy
el('resetStudy').onclick=()=>{for(const [id,val] of Object.entries({rL:'10',rK:'',rPPE:'E4',rLine:'none',rD:'4,00'}))el(id).value=val;el('advanced').open=false;updateStudy()}
const tabs=['fall','irsst','compare','project','example','catalog']
function view(id){
 const geom=id==='project'||id==='example'
 el('fallStudy').hidden=id!=='fall'
 el('study').hidden=id!=='irsst';el('library').hidden=id!=='catalog';el('geometry').hidden=!geom;el('selection').hidden=id!=='compare'
 el('print').disabled=false
 if(id==='fall')renderFall();else if(geom){fixed=id==='example';render()}else if(id==='irsst')updateStudy();else if(id==='compare'){
  if(!el('offerForm').hidden)el('offerMatch').checked=false
  renderSelection()
 }else renderCatalog()
 tabs.forEach(t=>el(t).setAttribute('aria-pressed',String(t===id)))
}
for(const t of tabs)el(t).onclick=()=>view(t)
el('pendingCatalog').onclick=()=>{
 const key=el('rLine').value==='dp-abs55c'?'ABS55C':el('rPPE').value==='E4'?'':item(el('rPPE').value).modelo
 el('findItem').value=key;el('maker').value='';el('family').value='';view('catalog');el('findItem').focus()
}
let printFlags=[]
window.addEventListener('beforeprint',()=>{
 if(el('study').hidden||!studyData||printFlags.length)return
 printFlags=Array.from(document.querySelectorAll('#mathPanel details'),d=>[d,d.open])
 printFlags.forEach(([d])=>d.open=true)
})
window.addEventListener('afterprint',()=>{printFlags.forEach(([d,opened])=>d.open=opened);printFlags=[]})
el('print').onclick=()=>window.print()
// O exemplo IRSST também alimenta a seleção de catálogo antes da primeira visita à aba.
updateStudy()
view('project')

