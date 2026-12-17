// A geometria vem do caso. As forças desta aba nunca substituem a envoltória estática.
const fallText=id=>el(id).value.trim()
const fallOption=id=>el(id).selectedOptions[0].text
const fallNum=s=>/^\d+(?:[.,]\d{1,3})?$/.test(s.trim())?Number(s.replace(',','.')):NaN
const meters=x=>decimal(x)+' m'
const compactValue=x=>x.toLocaleString('pt-BR',{maximumFractionDigits:3,useGrouping:false})
const forceText=x=>decimal(x)+' kN'
const fallTile=(k,v)=>'<div>'+esc(k)+'<strong>'+esc(v)+'</strong></div>'
const fallTable=(keys,rows)=>'<div class="scroll">'+table(keys,rows)+'</div>'
let fallExport=null
function fallFields(){
 const ppe=fallText('fallPpe'),abs=fallText('fallAbs'),product=item(ppe)
 const direct=fallText('fallMode')==='given',doc=!!product?.queda
 el('fallAuto').hidden=direct
 el('fallDirect').hidden=!direct
 el('fallPpeFields').hidden=ppe!=='custom'
 el('fallBodyFields').hidden=doc
 el('fallDocFields').hidden=!doc
 el('fallAbs').querySelector('[value="yu"]').disabled=doc
 if(doc&&abs==='yu'){
  el('fallAbs').value='custom'
  return fallFields()
 }
 el('fallAbsFields').hidden=abs!=='custom'||doc
 el('fallSideField').hidden=doc||!['custom','yu'].includes(abs)
 el('fallPpeHint').innerHTML=doc?esc(product.dados)+' '+source(product):({
  e4:'1,20 m fechado. Patamar médio idealizado de 2,60 kN e curso de 1,20 m. Referência de classe de 4 kN.',
  ramp:'1,20 m fechado. Força de 0 a 2,40 kN em 30 mm, depois até 4 kN em 1,20 m de extensão. Apenas para estudar sensibilidade.',
  custom:'Use a curva de carregamento do conjunto com absorvedor, aplicável à massa e à queda informadas.'
 })[ppe]
 el('fallAbsHint').innerHTML=abs==='dp-abs55c'?esc(item(abs).limite)+' '+source(item(abs)):({
  none:'',yu:'Patamar ideal de 8,896 kN, seguido de travamento após 127 mm. Exemplo acadêmico, sem vínculo a um produto.',
  custom:doc?'Confirme os dados do conjunto completo na fonte do deslocamento.':'Variação linear da tração com a abertura. Para patamar constante, informe forças iguais.'
 })[abs]
 return {ppe,abs,product,doc,direct}
}
function readFall(){
 const ui=fallFields()
 const L=fallText('fallSpans').split(';').map(fallNum),max=Math.max(...L),n=field('fallUsers')
 const w=field('fallWeight')/1000,autoT=!fallText('fallPre')
 check(!autoT||w>0,'Para peso nulo informe a pré-tração no apoio.')
 const c=Multi.setup({L,n,guide:fallText('fallGuide'),EA:field('fallEA'),w,P:4,
  h:ui.direct?0:field('fallHeight'),T0:autoT?Math.hypot(w*max/.16,w*max/2):field('fallPre')})
 const pts=fallText('fallPoints')?fallText('fallPoints').split(';').map(s=>{
  const m=s.trim().match(/^(\d+)\s*@\s*(\d+(?:[.,]\d{1,3})?)$/)
  check(m,'Informe uma posição por pessoa, como 1@90 e 2@10, separadas por ponto e vírgula.')
  return {i:Number(m[1])-1,pct:fallNum(m[2])}
 }):Array.from({length:n},()=>({i:L.indexOf(max),pct:50}))
 check(pts.length===n,'A quantidade de posições deve coincidir com as pessoas em queda. Apague as posições para usar o centro do maior vão.')
 const a={mass:field('fallMass'),space:fallText('fallSpace')?field('fallSpace'):null,
  dorsal:field('fallDorsal'),body:ui.doc?1.5:field('fallBody'),margin:ui.doc?1:field('fallMargin'),
  harness:ui.doc?0:field('fallHarness'),free:ui.direct?field('fallFree'):null,line:null}
 check(a.mass>0&&a.mass<=500,'Confira a massa total por pessoa em kg.')
 if(ui.doc)a.length=ui.product.queda.length
 else if(ui.ppe==='e4')Object.assign(a,Fall.e4())
 else if(ui.ppe==='ramp')Object.assign(a,{length:1.2,curve:[[0,0],[.03,2.4],[1.2,4]]})
 else a.length=field('fallLength')
 const geo=Fall.geometry(c,pts,a)
 return {...ui,c,pts,a,geo,autoT}
}
function fallEquipment({a,ppe,abs,geo}){
 if(ppe==='e4'){
  check(a.mass<115,'O exemplo E4 do IRSST é para massa total inferior a 115 kg. Use dados específicos do seu EPI.')
  check(geo.fall<=1.8+1e-9,'A queda livre ultrapassa o recorte de 1,80 m adotado para este exemplo E4. Use uma curva aplicável ao caso.')
 }
 if(ppe==='custom'){
  check(fallText('fallPpeSource'),'Identifique o documento e as condições da curva do talabarte.')
  a.curve=fallText('fallCurve').split(';').map(s=>{
   const pair=s.split('@')
   check(pair.length===2,'Cada ponto da curva deve conter extensão em m e força em kN separadas por @.')
   return pair.map(fallNum)
  })
 }
 check(abs!=='dp-abs55c','O ABS55C não tem curva força × curso na ficha cadastrada. Solicite os dados da montagem. A força e a ZLQ ficam pendentes.')
 if(abs==='yu')a.line={...Fall.yuLine(),side:fallText('fallSide')}
 if(abs==='custom'){
  check(fallText('fallAbsSource'),'Identifique a fonte das forças e do curso do absorvedor de linha.')
  a.line={side:fallText('fallSide'),start:field('fallStart'),end:field('fallEnd'),stroke:field('fallStroke')/1000,lock:false}
 }
}
function fallBalance(v,geo){
 if(!v)return '<p class="note">ZLQ com curso total pendente. Não use a estimativa da primeira parada como folga disponível para execução.</p>'
 const measure=v.balance===null?'Informe a distância até o obstáculo para comparar.':
  'Disponível desde a conexão inicial <b>'+meters(geo.available)+'</b>. '+
  (v.balance<0?'Faltam <b>'+decimal(Math.ceil(-v.balance*1000),0)+' mm</b>.':
   'Saldo geométrico de <b>'+decimal(Math.floor(v.balance*1000),0)+' mm</b>.')
 return '<div class="note'+(v.balance!==null&&v.balance<0?' loss':' distance')+'"><b>'+meters(Math.ceil(v.belowFeet*1000-1e-9)/1000)+' necessários abaixo dos pés.</b> '+measure+' A comparação de distâncias não libera o uso.</div>'
}
function fallProduct({product,geo,a}){
 const d=product.queda
 check(a.mass>=d.minKg&&a.mass<=d.maxKg,'Massa fora da faixa de '+d.minKg+' a '+d.maxKg+' kg do manual. Confirme o conjunto com o fabricante.')
 check(geo.factor<=1+1e-9,geo.factor>=2-1e-9?'O manual proíbe fator 2.':'Fator acima de 1. A aplicação nesta posição exige confirmação do fabricante.')
 const given=fallText('fallDocMove')!==''
 check(!given||fallText('fallDocSource'),'Identifique o documento da descida máxima da linha para esta configuração.')
 const v=given?Fall.clearance(geo,a,d.zlq,field('fallDocMove')):null
 el('fallResult').innerHTML='<div class="tiles">'+fallTile('Queda livre',meters(geo.fall))+
  fallTile('ZLQ do EPI',meters(d.zlq))+fallTile('ZLQ do conjunto',v?meters(v.required):'Pendente')+
  fallTile('Força de retenção','Pendente')+'</div><p class="note">O manual não traz a curva do talabarte para estimar a força. '+
  (geo.factor>=1-1e-9?'Atenção ao fator 1. Prefira ancoragem mais alta. ':'')+
  'Confirme o CA e a compatibilidade. '+esc(product.limite)+'</p>'+
  (v?fallBalance(v,geo):'<p class="note">Falta a descida máxima da conexão no sistema completo, documentada para este caso. A ZLQ pessoal sozinha é insuficiente.</p>')+
  '<p class="hint">'+source(product)+' · A referência pessoal já inclui o conjunto aberto, a distância aos pés e a margem indicados no manual. '+
  (given?'Somou-se a descida de '+meters(field('fallDocMove'))+' informada em '+esc(fallText('fallDocSource'))+'.':'')+'</p>'
}
function fallResults(input,r){
 const {geo,stop:s,reserve:v,limit:l,model:m}=r,{ppe,a}=input
 const pieces=[['Talabarte fechado',a.length],['Extensão pessoal',s.e],['Descida da linha',s.y],
  ['Engate aos pés',a.body],['Cinturão',a.harness],['Margem',a.margin]]
 const top='<div class="tiles">'+fallTile('Retenção por pessoa¹',forceText(s.P))+
  fallTile('Tração no cabo¹',forceText(s.r.T))+fallTile('ZLQ na parada¹',meters(m.required))+fallTile('ZLQ com curso total',v?meters(v.required):'Pendente')+'</div>'
 const note=ppe==='e4'?'O patamar de 2,60 kN idealiza a força média de abertura. Quando atingido, a massa e a queda alteram principalmente o curso. Os 4 kN da classe E4 entram na comparação de curso total.':
  (ppe==='ramp'?'A curva progressiva é fictícia. ':'')+'A comparação de curso total usa a última força da curva.'
 const alert=s.P>6?'A retenção calculada excede 6 kN por pessoa. ':a.curve.at(-1)[1]>6?'A curva informada ultrapassa 6 kN. ':''
 const compare=[
  ['Força por pessoa',forceText(s.P),l?forceText(l.P):'—'],
  ['Tração máxima no cabo',forceText(s.r.T),l?forceText(l.r.T):'—'],
  ['Curso axial na linha¹',meters(s.r.travel),l?meters(l.r.travel):'—'],
  ...pieces.map(([text,x],i)=>[text,meters(x),l?meters(i===1?a.curve.at(-1)[0]:i===2?l.y:x):'—']),
  ['ZLQ desde a linha inicial',meters(m.required),v?meters(v.required):'—'],
  ['Distância abaixo dos pés',meters(m.belowFeet),v?meters(v.belowFeet):'—']
 ]
 if(a.space!==null)compare.push(['Saldo até o obstáculo',meters(m.balance),v?meters(v.balance):'—'])
 const strip=pieces.map(([text,x],i)=>'<span class="part'+i+'" style="flex-grow:'+x+'" title="'+text+' · '+meters(x)+'"></span>').join('')
 el('fallResult').innerHTML=top+'<p class="hint">¹ Valores na primeira parada do modelo. O pico real de impacto permanece desconhecido.</p>'+
  (alert?'<div class="note loss">'+alert+'Revise o sistema de proteção.</div>':'')+
  (v?'':'<p class="note">'+esc(r.reserveIssue)+'</p>')+fallBalance(v,geo)+
  (a.line&&s.r.travel>=a.line.stroke-1e-8?'<p class="note">Curso axial totalmente consumido na parada. '+(a.line.lock?'O exemplo pressupõe travamento ideal após a abertura.':'Foi atingido o limite dos dados.')+'</p>':'')+
  (geo.factor>1+1e-9?'<p class="note">Fator de queda superior a 1. Prefira conexão mais alta e confira os limites de uso do talabarte.</p>':'')+
  '<h3 class="fallSubtitle">Composição da ZLQ na primeira parada · '+meters(m.required)+'</h3>'+
  '<div class="fallStrip" aria-hidden="true">'+strip+'</div><div class="fallKey">'+
  pieces.map(([text,x],i)=>'<span><i class="part'+i+'"></i>'+text+' <b>'+meters(x)+'</b></span>').join('')+
  '</div><p class="hint">'+note+' O curso total é uma hipótese adicional de espaço, sem garantia de cobrir o pico real.</p>'+
  fallTable(['Grandeza','Primeira parada','Curso total'],compare)+
  '<p class="hint">¹ A abertura axial altera a descida vertical do cabo e já está contabilizada. A queda livre e a flecha inicial também não são somadas novamente.</p>'
 return compare
}
// A simulação sem o dispositivo é outra hipótese de estudo. Um limite
// de curso nessa hipótese não invalida o resultado do sistema selecionado.
function compareLineDevice({a,c,pts},r){
 if(!a.line)return ''
 const header='<h3 class="fallSubtitle">Efeito do absorvedor de linha</h3>'
 try{
  const bare=Fall.solve(c,pts,{...a,line:null})
  const row=(label,k)=>[label,forceText(k.stop.P),forceText(k.stop.r.T),meters(k.stop.y),meters(k.model.required)]
  return header+fallTable(['Primeira parada','Pessoa','Cabo','Descida da linha','ZLQ'],
   [row('Sem absorvedor de linha',bare),row('Com absorvedor de linha',r)])+
   '<p class="hint">Mesma geometria inicial e mesmo talabarte. Esta comparação teórica não autoriza retirar componentes de um sistema.</p>'
 }catch(error){
  return header+'<p class="hint">Comparação sem o absorvedor indisponível. '+esc(error.message)+'</p>'
 }
}
function fallMemory(input,r,compare){
 const {c,a,ppe,abs,autoT,geo,pts}=input,{stop:s,limit:l}=r
 const curve=a.curve.map(([x,f])=>decimal(x)+' m @ '+forceText(f)).join(' / ')
 const baseRows=[['Primeira parada',s],...(l?[['Curso total',l]]:[])].flatMap(([label,state])=>{
  let x=0
  return state.r.bases.map((b,i)=>{
   if(i)x+=c.L[i-1]
   return [label,tag(i),decimal(x),...[b.Fx,b.Fz,b.My,b.R].map(v=>decimal(v))]
  })
 })
 const baseKeys=['Caso','Base','X (m)','Fx (kN)','Fz (kN)','My (kN·m)','R (kN)']
 const info=[
  ['Vãos (m)',c.L.map(x=>decimal(x)).join(' + ')],['Conexões',Multi.name(pts)],
  ['Massa por pessoa (kg)',decimal(a.mass)],['Altura dos olhais (m)',decimal(geo.height)],
  ['Engate inicial (m)',decimal(a.dorsal)],['Flecha inicial local (m)',decimal(geo.initial)],
  ['Altura inicial da conexão (m)',decimal(geo.anchor)],['Queda livre (m)',decimal(geo.fall)+(input.direct?' informada':' calculada')],
  ['Fator de queda',decimal(geo.factor)],['Distância ao obstáculo sob os pés (m)',a.space===null?'A medir':decimal(a.space)],
  ['Cabo',guideName(c.guide)+' · EA '+forceText(c.EA)+' · '+decimal(c.w*1000)+' N/m · Pré-tração '+decimal(c.T0,6)+' kN'+(autoT?' automática':' informada')],
  ['Talabarte',fallOption('fallPpe')+(ppe==='custom'?' · '+fallText('fallPpeSource'):'')],['Curva de extensão',curve],
  ['Absorvedor de linha',fallOption('fallAbs')+(a.line?' · '+fallOption('fallSide')+' · '+forceText(a.line.start)+' a '+forceText(a.line.end)+' · '+meters(a.line.stroke):'')+(abs==='custom'?' · '+fallText('fallAbsSource'):'')],
  ['Velocidade no início da retenção (m/s)',decimal(r.speed)],['Descida da massa até a parada (m)',decimal(r.total)],
  ['Trabalho do peso (kJ/pessoa)',decimal(s.gravity,6)],['Trabalho no talabarte (kJ/pessoa)',decimal(s.workPpe,6)],
  ['Trabalho na linha (kJ/pessoa)',decimal(s.workLine,6)],['Resíduo (kJ/pessoa)',decimal(s.residual,8)]
 ]
 const paragraph='<p class="hint">'+info.slice(10,14).map(([k,x])=>'<b>'+k+'</b> '+esc(x)).join('<br>')+'</p>'
 el('fallMemory').innerHTML=paragraph+
  '<p class="formula">Trabalho do peso = trabalho no talabarte + trabalho na linha<br>'+
  decimal(s.gravity,5)+' kJ ≈ '+decimal(s.workPpe,5)+' kJ + '+decimal(s.workLine,5)+' kJ por pessoa</p>'+
  '<p class="hint">Início da retenção a '+decimal(r.speed)+' m/s. Descida da massa até a primeira parada de '+meters(r.total)+
  '. O trabalho na linha inclui a ação de seu absorvedor. A acomodação do cinto e a margem entram apenas na ZLQ.</p>'+
  compareLineDevice(input,r)+
  '<h3 class="fallSubtitle">Quadro de cargas nas bases</h3>'+fallTable(baseKeys,baseRows)+
  '<p class="hint">Ações simultâneas sem majoração, no plano XZ, com X no sentido do cabo e Z para cima. Demais componentes nulas. My = altura dos olhais × Fx. Aplique as forças no olhal ou o conjunto força e momento na base. A comparação de curso total usa força imposta e não representa uma segunda queda. Nenhum dos quadros é uma envoltória de projeto.</p>'
 fallExport=[['Estudo de primeira parada. Pico real desconhecido. Sem validade para execução.'],...info,
  ['Observações',Array.from(el('fallResult').querySelectorAll('.note'),e=>e.textContent).join(' ')],
  ['Limitações',r.reserveIssue||'Confirmar deslocamentos e forças com o fabricante.'],[],
  ['Grandeza','Primeira parada','Curso total'],...compare,[],baseKeys,...baseRows]
}
function renderFall(){
 fallExport=null
 el('fallDetails').hidden=true
 el('fallError').hidden=true
 for(const id of ['fallCase','fallResult','fallMemory','fallError'])el(id).replaceChildren()
 el('print').disabled=true
 try{
  const input=readFall(),{a,c,pts,geo}=input
  el('fallCase').textContent=c.L.map(compactValue).join(' + ')+' m · '+Multi.name(pts)+' · '+compactValue(a.mass)+' kg por pessoa · '+fallOption('fallPpe')+' · '+fallOption('fallAbs')+
   '. Olhais a '+meters(geo.height)+', flecha inicial de '+meters(geo.initial)+' e conexão a '+meters(geo.anchor)+
   ' do piso. Engate a '+meters(a.dorsal)+', talabarte de '+meters(a.length)+' e queda livre '+(input.direct?'informada':'calculada')+' de '+meters(geo.fall)+' (fator '+decimal(geo.factor)+').'
  if(input.doc)fallProduct(input)
  else{
   fallEquipment(input)
   const r=Fall.solve(c,pts,a)
   fallMemory(input,r,fallResults(input,r))
   el('fallDetails').hidden=false
  }
  el('print').disabled=false
 }catch(error){
  el('fallResult').replaceChildren()
  el('fallError').textContent=error.message
  el('fallError').hidden=false
 }
}
function clearFallDocument(){
 el('fallDocMove').value=''
 el('fallDocSource').value=''
}
el('fallInput').onsubmit=ev=>ev.preventDefault()
el('fallInput').oninput=ev=>{
 if(ev.target.id==='fallMode'){
  // Ao alternar o modo, preservar a geometria atual até o milímetro.
  const h=el('fallMode').value==='given'
  el('fallMode').value=h?'auto':'given'
  try{
   const {geo}=readFall()
   el(h?'fallFree':'fallHeight').value=decimal(h?geo.fall:geo.height)
  }catch{
   el(h?'fallFree':'fallHeight').value=''
  }finally{el('fallMode').value=h?'given':'auto'}
 }
 if(!['fallDocMove','fallDocSource','fallSpace'].includes(ev.target.id))clearFallDocument()
 renderFall()
}
el('fallReset').onclick=()=>{
 el('fallInput').reset()
 el('fallInput').querySelectorAll('details').forEach(d=>d.open=false)
 renderFall()
}
el('fallCsv').onclick=()=>{
 if(!fallExport)return
 // Preservar o sinal em valores calculados para que as ações sejam numéricas na planilha.
 const cell=x=>/^-?\d+(?:,\d+)?(?: m)?$/.test(x)?'"'+x+'"':csvCampo(x)
 storeDownload('\ufeff'+fallExport.map(row=>row.map(cell).join(';')).join('\r\n'),'text/csv;charset=utf-8','retencao-zlq-estudo.csv')
}
el('fromMulti').onclick=()=>{
 if(!data?.pick?.rec.pts.length||!data.study||!data.equipment||data.h!==data.height)return
 const {c}=data.study,{pts}=data.pick.rec
 const {key,ppe,mass,dorsal,spaces}=data.equipment
 const digits=x=>String(x).replace('.',',')
 const distances=pts.map(pt=>spaces[pt.i])
 const space=distances.includes(null)?'':digits(Math.min(...distances))
 el('fallInput').reset()
 const values={fallSpans:c.L.map(digits).join('; '),fallMode:'auto',fallHeight:digits(data.height),fallUsers:String(pts.length),
  fallMass:digits(mass),fallDorsal:digits(dorsal),fallSpace:space,fallGuide:c.guide,
  fallPoints:pts.map(p=>(p.i+1)+'@'+digits(p.pct)).join('; '),
  fallWeight:decimal(c.w*1000),fallEA:decimal(c.EA),fallPre:el('props').value==='demo'?'':decimal(c.T0),fallAbs:'none',
  fallPpe:key,fallPpeSource:'',fallCurve:'',fallLength:digits(ppe.length)}
 for(const [key,x] of Object.entries(values))el(key).value=x
 clearFallDocument()
 el('fallCable').open=true
 view('fall')
 el('fall').focus()
 el('fall').scrollIntoView({block:'start'})
}
