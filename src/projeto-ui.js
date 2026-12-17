// Entrada da V8. A estimativa de espaço e a análise de forças têm escopos próprios.
const restraint=()=>el('use').value==='restraint'
const lineAbs=()=>el('multiAbs').value!=='none'
const projectPpeName=()=>el('ppe').value==='r'?fallOption('ppe'):fallOption('projectPpe')
const ceilMM=n=>Math.ceil(n*1000-1e-9)/1000
const floorMM=n=>Math.floor(n*1000+1e-9)/1000
const lineName=()=>fallOption('multiAbs')+(lineAbs()?' · '+fallOption('absSide'):'')
function projectFields(){
 el('clear').removeAttribute('aria-invalid')
 const mode=restraint(),reel=el('ppe').value==='r',doc=lineAbs(),key=el('projectPpe').value
 const gear=item(key),absorber=item(el('multiAbs').value)
 for(const id of ['gear','massField','massNote','cableProps'])el(id).hidden=mode
 el('locations').hidden=mode||doc
 el('obstacleFields').hidden=el('dorsalField').hidden=mode||reel
 el('lanyard').hidden=reel
 el('customGear').hidden=key!=='custom'
 el('gearNote').innerHTML=gear?'Fechado '+compactValue(gear.queda.length)+' m · '+gear.queda.minKg+' a '+gear.queda.maxKg+' kg. '+source(gear):
  key==='custom'?'Informe os limites documentados para o conjunto com absorvedor integrado.':
  'Estudo didático · 1,20 m fechado, ZLQ pessoal de referência 5,10 m e 4 kN por pessoa.'
 el('absPosition').hidden=el('lineDocHint').hidden=!doc
 el('lineDocHint').innerHTML=doc?'O curso do absorvedor se dá ao longo do cabo. Mesmo com abertura total, a descida vertical depende da geometria. Use a descida ou a ZLQ documentada do sistema. Solicite as reações dos apoios ao fabricante. '+
  (absorber?esc(absorber.limite)+' '+source(absorber):''):''
 el('pointField').hidden=doc
 el('measurementCount').textContent=fallText('clear')?' · com dados':''
 el('clearMeasures').disabled=!fallText('clear')
 el('pointLoad').placeholder=reel?'Pico documentado':key==='e4'?'Referência · 4 kN':'Referência · 6 kN'
 const menu=el('zlqMode')
 menu.options[0].disabled=doc
 if(doc&&menu.value==='estimate')menu.value='move'
 const move=menu.value==='move'
 el('docFields').hidden=menu.value==='estimate'
 el('docLabel').textContent=move?'Descida máxima da conexão (m)':'ZLQ do sistema desde a conexão (m)'
 el('docHint').textContent=move?'Desde o repouso. Inclua cabo, carro, apoios e eventual absorvedor de linha. Não use a abertura axial como descida vertical.':
  'Desde a conexão em repouso. Já inclui EPI, linha, apoios e margens. A aplicação não soma outras parcelas.'
}
function projectContext(v){
 const m=field('mass')
 return v.n+(v.n===1?' usuário · ':' usuários · ')+(Number.isFinite(m)?compactValue(m)+' kg por pessoa':'massa a conferir')+
  ' · piso ao olhal '+meters(v.height)+' · braço '+meters(v.h)+' · '+lineName()
}
function showZoneIssue(message){
 el('clearance').hidden=false
 el('zoneOutput').replaceChildren()
 el('zoneStatus').hidden=false
 el('zoneStatus').className='note'
 el('zoneStatus').textContent=message
 el('zoneCsv').disabled=true
}
function spacesBySpan(L){
 const input=fallText('clear')
 const list=input?input.split(';').map(x=>x.trim()==='?'?null:fallNum(x)):[null]
 check(list.length===1||list.length===L.length,'Informe uma distância comum ou uma por vão, separadas por ponto e vírgula. Use ? para um vão sem medida.')
 return list.length===1?L.map(()=>list[0]):list
}
function prepareZones(v,c){
 const key=el('projectPpe').value,gear=item(key)
 const mass=field('mass'),dorsal=field('dorsal'),mode=el('zlqMode').value
 const doc=fallText('docSource'),value=field('docValue')
 el('zoneInputs').textContent=projectPpeName()+' · '+projectContext(v)
 try{
  check(el('ppe').value==='l','Trava-quedas retrátil. Confira a ZLQ a partir dos pés, a distância de bloqueio, a aresta e o uso em linha flexível no manual específico. O cálculo de queda livre do talabarte não se aplica.')
  check(!lineAbs()||mode!=='estimate','A presença de um absorvedor na linha requer dados do conjunto.')
  let ppe=gear?.queda,ref=gear?.local
  if(key==='custom'){
   ref=fallText('ppeSource')
   check(ref,'Identifique o modelo, a fonte e a revisão do talabarte com absorvedor.')
   ppe={length:field('ppeLength'),zlq:field('ppeClear'),minKg:field('ppeMin'),maxKg:field('ppeMax'),maxFactor:field('ppeFactor')}
  }else if(key==='e4'){
   check(mass>0&&mass<115,'O exemplo E4 requer massa total positiva e inferior a 115 kg.')
   ref='Exemplo IRSST R-971 · curso total e margem assumidos'
   const {lead,unfold,body,harness,margin}=reference
   ppe={length:lead,zlq:lead+unfold+body+harness+margin,minKg:.001,maxKg:115,maxFactor:1.5}
  }
  let spaces
  try{
   spaces=spacesBySpan(v.L)
   check(spaces.every(x=>x===null||Number.isFinite(x)&&x>=0&&x<=1000),'Confira as alturas disponíveis em metros. Use valores de 0 a 1.000, com até três casas decimais.')
  }catch(err){
   v.measureError=err.message
   spaces=v.L.map(()=>null)
  }
  const ctx=Projeto.setup(c,{height:v.height,mass,dorsal,ppe,spaces,mode,source:doc,move:value,total:value})
  v.equipment={key,gear,ref,ppe,mass,dorsal,mode,doc,spaces}
  return ctx
 }catch(error){
  const hint=gear&&Number.isFinite(dorsal)&&v.height<dorsal+Math.max(...c.initial.map(s=>s.f))-1e-9?
   ' Para fator de queda até 1, a geometria exige olhais a pelo menos '+meters(ceilMM(dorsal+Math.max(...c.initial.map(s=>s.f))))+' do piso. Verifique também o alcance e a altura exigida pelo fabricante.':''
  showZoneIssue(error.message+hint+' ZLQ pendente.'+(!lineAbs()?' Eventuais esforços abaixo são um estudo separado com força imposta.':''))
  return null
 }
}
// A necessidade de altura é determinada mesmo sem medição da obra.
let allCuts=false
function siteStatus(z){
 if(z.need===null)return 'Sem carga analisada'
 if(z.space===null)return 'Sem medição'
 if(z.balance < -1e-12)return 'Faltam '+meters(ceilMM(-z.balance))
 if(z.balance < .001-1e-12)return 'Sem folga ao milímetro'
 return 'Saldo de '+meters(floorMM(z.balance))
}
function zoneTable(v){
 const {zones,governing}=v.zoneReport
 const measured=zones.some(z=>z.space!==null)
 const th=['Vão','Extensão','Altura mínima','ZLQ','Posição','Caso']
 if(measured)th.push('Disponível','Saldo')
 const rows=zones.map(z=>{
  const ok=z.need!==null,code=Multi.code(z.i),critical=governing.includes(z.i)
  const jump=ok?`<button type="button" class="zonePick" data-zone="${z.i}" title="Ver corte de ${code}" aria-label="Ver corte de ${code}">${code}</button>`:code
  const values=[jump,meters(v.L[z.i]),ok?`<strong class="${critical?'zoneMax':''}">${meters(ceilMM(z.need))}</strong>`:'Sem carga',
   ok?meters(ceilMM(z.zlq)):'—',ok?compactValue(z.pct)+'%':'—',
   z.id!==null?`<button type="button" class="caseLink" data-case="${z.id}" title="Abrir esforços de ${caseNo(z.id)}">${caseNo(z.id)}</button>`:ok?'Doc.':'—']
  if(measured)values.push(z.space===null?'—':meters(z.space),z.balance===null?'—':`<b class="${z.balance < -1e-12?'shortage':''}">${meters(floorMM(z.balance))}</b>`)
  return values
 })
 return peakTable(th,rows,true)
}
function updateCut(v,i){
 const z=v.zoneReport.zones[i]
 if(!z||z.need===null)return
 const {mode,ppe,dorsal}=v.equipment
 const {pointLevel:A,pointF0,move,zlq,need}=z
 const pointFree=Math.max(0,ppe.length+dorsal-A)
 const absA=meters(Math.abs(A))
 const actual=mode==='total'?'ZLQ total do relatório, com o movimento da linha já incluído.':
  'ZLQ pessoal '+meters(ppe.zlq)+' + descida adicional '+meters(move)+'.'
 const row=el('zoneDraw')
 v.zoneIndex=i
 el('zoneSelect').value=String(i)
 for(const b of el('zoneOutput').querySelectorAll('[data-zone]'))b.setAttribute('aria-pressed',b.dataset.zone===String(i)?'true':'false')
 // As duas versões também funcionam no HTML offline e no PDF impresso.
 row.innerHTML='<div class="wideCut">'+Corte.draw(v,z)+'</div><div class="smallCut">'+Corte.draw(v,z,true)+'</div>'
 el('cutEquation').innerHTML=`<div><span>Conexão inicial</span><strong>${meters(A)}</strong>Piso ao olhal ${meters(v.height)} − flecha local ${meters(pointF0)}.</div>
  <div><span>ZLQ desde a conexão</span><strong>${meters(ceilMM(zlq))}</strong>${actual}</div>
  <div><span>Altura mínima abaixo do piso</span><strong>${meters(ceilMM(need))}</strong>${need>0?'ZLQ '+meters(ceilMM(zlq))+(A<0?' + ':' − ')+absA+(A<0?' (conexão abaixo do piso).':'.'):'Confira a ficha. O limite calculado está no piso ou acima dele.'}</div>`
 const bottom=el('cutNote')
 const shot=z.id===null?'Cota mínima em repouso, com o valor documentado para todo o percurso.':
  caseNo(z.id)+' · '+Multi.name(v.study.cases[z.id].pts)+'.'
 bottom.textContent=shot+' Queda livre local de '+meters(ceilMM(pointFree))+' e fator '+decimal(pointFree/ppe.length)+'. '+
  (z.space!==null?'Obra · '+siteStatus(z)+'. ':'')+'Cálculo antes dos arredondamentos. O corte segue a posição de maior exigência deste vão.'
 el('cutBalance').textContent=z.space===null?'':siteStatus(z)
 el('cutBalance').className=z.balance!==null&&z.balance<-1e-12?'shortage':''
}
function renderZones(v,p){
 const report=Projeto.finish(p),{zones,criticalNeed:high,criticalBalance:low,governing}=report
 const {gear,key,ref,ppe,dorsal,mode,doc}=v.equipment
 const geo=zones.reduce((a,b)=>b.free>a.free?b:a)
 const origin=mode==='estimate'?'Estimativa estática':mode==='move'?'Descida documentada':'ZLQ total documentada'
 const partial=zones.some(z=>z.space===null||z.need===null)
 const risk=gear&&geo.factor>=1-1e-9?' Fator 1. Prefira ancoragem mais alta e confirme as instruções do fabricante.':''
 const sampling=v.study?.plan.manual?'Somente no caso dirigido · '+Multi.name(v.study.plan.manual)+'. ':v.study?.plan.grid?.length===1?'Somente nos centros dos vãos. ':'Estimativa para as posições examinadas. '
 const scope=mode==='estimate'?sampling+'A flecha estática pode subestimar a descida real. Confirme os deslocamentos da linha e dos apoios.':
  'Confirme que o relatório cobre esta montagem, os usuários e todos os vãos.'
 const review=zones.some(z=>z.need===0)?' Há cota calculada no piso ou acima dele. Confira a ficha e a trajetória antes de interpretar o valor zero.':''
 const caption=governing.length===1?(zones.length===1?'Vão ':'Vão crítico ')+Multi.code(high.i):
  governing.length===zones.length?'Todos os vãos empatados':governing.length<=4?'Vãos críticos '+governing.map(Multi.code).join(', '):governing.length+' vãos com a mesma exigência máxima'
 const localized=zones.some(z=>z.need===null)
 const choice=zones.filter(z=>z.need!==null)
 const initial=choice.find(z=>z.i===v.preferredZone)||high
 const selection=choice.map(z=>'<option value="'+z.i+'">'+Multi.code(z.i)+' · '+tag(z.i)+' a '+tag(z.i+1)+' · '+compactValue(v.L[z.i])+' m</option>').join('')
 v.zoneReport=report
 el('clearance').hidden=false
 el('zoneCsv').disabled=false
 el('zoneStatus').hidden=true
 el('clear').setAttribute('aria-invalid',String(!!v.measureError))
 const comparison=v.measureError?'Medições desconsideradas. '+v.measureError:low?siteStatus(low)+' em '+Multi.code(low.i)+
  (partial?' entre os vãos com dados. Há vãos sem comparação.':'.'):''
 const alert=comparison?`<div id="zoneCompare" class="note ${v.measureError||low?.balance < -1e-12?'loss':'distance'}"><b>Obra · ${esc(comparison)}</b>${low?' A comparação de distâncias não libera o uso.':''}</div>`:''
 const label=mode==='estimate'?'Altura livre mínima estimada':'Altura livre mínima'
 const card=`<div class="zoneHero"><div><span>${label}</span><strong id="minimumHeight">${meters(ceilMM(high.need))}</strong></div>
 <div><b id="governingSpan">${caption}</b><p>Do piso de trabalho até o topo do obstáculo inferior mais próximo.</p>
 <p>${localized?'Maior valor entre as posições carregadas deste caso.':'Maior exigência entre os vãos analisados.'}</p></div></div>`
 el('zoneOutput').innerHTML=card+alert+`<p class="zoneCaution">${esc(scope+risk+review)}</p>
 <div class="zoneHeading"><h3>Altura mínima por vão</h3><span>${origin}</span></div>
 <div class="scroll" id="clearanceTable">${zoneTable(v)}</div>
 <p class="hint">A altura mínima parte do piso. A ZLQ parte da conexão em repouso. A posição é medida a partir da base esquerda. Mínimos arredondados para cima e saldos para baixo ao milímetro.</p>
 <section id="cutSheet"><div class="cutTools"><h3>Corte cotado</h3><select id="zoneSelect" aria-label="Vão do corte cotado">${selection}</select><span id="cutBalance"></span>
 <button type="button" id="cutSvg">Salvar corte SVG</button></div>
 <label class="printChoice" id="printChoice" hidden><input id="printAllZones" type="checkbox">Incluir os cortes de todos os vãos analisados no PDF</label>
 <div id="zoneDraw"></div><div id="cutEquation"></div><p class="hint" id="cutNote"></p></section>
 <div id="zoneDetails"><h3>Queda livre e hipóteses</h3>
 <div class="tiles">${fallTile('Queda máx. · '+Multi.code(geo.i),meters(ceilMM(geo.free)))+fallTile('Fator de queda máx.',decimal(geo.factor))+fallTile('Referência por pessoa',v.study?forceText(v.c.P):'Ver relatório')+fallTile('ZLQ do talabarte',meters(ppe.zlq))}</div>
 <p class="hint">A maior queda geométrica ocorre no meio de ${Multi.code(geo.i)}. Comprimento fechado ${meters(ppe.length)} + engate ${meters(dorsal)} − cota de repouso (${meters(geo.level)}). A posição de maior altura livre exigida pode ser outra.</p>
 <div class="scroll">${table(['Vão','Flecha inicial máx. (m)','Cota mínima (m)','Queda máx. (m)','Fator máx.'],zones.map(z=>[Multi.code(z.i),decimal(z.f0),decimal(z.level),decimal(ceilMM(z.free)),decimal(z.factor)]))}</div>
 <p class="hint">${mode==='estimate'?'Força vertical imposta para estudo. O pico real depende do sistema. ':''}${gear?source(gear):esc(ref)}${mode==='estimate'?'':' · '+esc(doc)}
 ${key==='ultra-usl005600108'?' · Confira a exigência do manual de ancoragem acima do usuário.':''} Verifique o alcance, o CA, a suspensão, o pêndulo e o resgate. Considera-se conexão direta, sem rebaixo do carro e queda alinhada.</p>
 <p class="hint">${v.n>1?'Verificar quedas simultâneas e sucessivas, inclusive o curso residual. ':''}Confirme a ZLQ com o fabricante ou pessoa competente autorizada por ele (NBR 16489, F.4). Estudo sem liberação de uso.</p></div>`
 el('zoneSelect').onchange=e=>updateCut(v,Number(e.target.value))
 el('cutSvg').onclick=()=>{
  if(v!==data||!v.zoneReport)return
  const z=zones[v.zoneIndex]
  storeDownload(Corte.draw(v,z),'image/svg+xml;charset=utf-8','corte-zlq-'+Multi.code(z.i)+'.svg')
 }
 const sheet=el('cutSheet')
 el('zoneOutput').append(sheet)
 if(choice.length>1){
  el('printChoice').hidden=false
  el('printAllZones').checked=allCuts
  el('printAllZones').onchange=e=>{allCuts=e.target.checked}
 }
 updateCut(v,initial.i)
}
el('zoneOutput').addEventListener('click',event=>{
 const button=event.target.closest('[data-zone]')
 if(!button||!data?.zoneReport)return
 updateCut(data,Number(button.dataset.zone))
 el('cutSheet').scrollIntoView({block:'start'})
})

// A impressão normal mostra o corte escolhido. Os demais são construídos
// somente ao imprimir, sem alterar o caso de forças selecionado.
window.addEventListener('beforeprint',()=>{
 const v=data
 if(!allCuts||!v?.zoneReport||fixed||el('geometry').hidden||el('otherCuts'))return
 const other=document.createElement('div')
 other.id='otherCuts'
 for(const z of v.zoneReport.zones){
  if(z.need===null||z.i===v.zoneIndex)continue
  const section=document.createElement('section')
  section.className='printedCut'
  const note=document.createElement('p')
  note.textContent=projectPpeName()+' · '+projectContext(v)+'. '+(z.id!==null?Multi.name(v.study.cases[z.id].pts)+'. ':'')+siteStatus(z)+'.'
  section.innerHTML=Corte.draw(v,z)
  section.append(note)
  other.append(section)
 }
 el('zoneOutput').append(other)
})
window.addEventListener('afterprint',()=>el('otherCuts')?.remove())
function projectTerminals(v){
 const {study:st}=v,{c,plan,basePeaks}=st
 // Só há um ramo em cada terminal. Logo, a resultante local coincide com sua tração.
 const local=b=>({force:b.R.value,id:b.R.id})
 const left=local(basePeaks[0]),right=local(basePeaks.at(-1))
 const reference=c.L.map(compactValue).join(' + ')+' m · '+projectContext(v)+' · '+c.ppe+' · '+forceText(c.P)+' por pessoa · '+c.origin+' · '+plan.label
 const key=JSON.stringify([reference,c.guide,c.T0,c.EA,c.w,c.h,plan.manual,v.equipment])
 el('terminalInfo').textContent='Tração local sem majoração · B01 '+forceText(left.force)+' ('+caseNo(left.id)+') · '+
  tag(c.L.length)+' '+forceText(right.force)+' ('+caseNo(right.id)+').'
 if(v.equipment||el('ppe').value==='r'){
  window.terminaisProjeto={left,right,key,reference}
  el('projectSelection').disabled=false
 }else el('terminalInfo').textContent+=' Transferência suspensa. Confira os dados do conjunto.'
}
el('zoneCsv').onclick=()=>{
 if(!data?.zoneReport||fixed)return
 const v=data,{gear,ref,ppe,mass,dorsal,mode,doc}=v.equipment
 const rows=[['Uso','Projeto','Vão','Comprimento (m)','Olhal sobre piso (m)','Engate (m)','Massa individual (kg)','Talabarte','Comprimento fechado (m)','ZLQ EPI (m)','Origem EPI','Método','Documento','Flecha inicial máx. (m)','Cota mín. do cabo (m)','Queda livre máx. (m)','Fator máx.','Caso','Posição (%)','Cota local (m)','Descida (m)','ZLQ desde conexão (m)','Altura livre mínima do piso ao topo do obstáculo (m)','Disponível abaixo dos pés (m)','Saldo (m)','Força imposta por pessoa (kN)','Cabo','EA (kN)','Peso (N/m)','Pré-tração (kN)','Vínculo','Busca','Maior exigência entre os vãos analisados','Posição desde a base esquerda (m)','Base esquerda','Verificação da obra','Cenário usado para a ZLQ']]
 for(const z of v.zoneReport.zones)rows.push([
  'Estudo preliminar. Confirmar apoios, alcance, quedas sucessivas e sistema. Não executar.',projectContext(v),Multi.code(z.i),v.L[z.i],v.height,dorsal,mass,projectPpeName(),ppe.length,ppe.zlq,
  ref+(gear?' · '+gear.fonte:''),fallOption('zlqMode'),mode==='estimate'?'':doc,z.f0,z.level,z.free,z.factor,z.id===null?'':caseNo(z.id),z.pct,z.pointLevel,z.move,
  z.zlq===null?null:ceilMM(z.zlq),z.need===null?null:ceilMM(z.need),z.space,z.balance===null?null:floorMM(z.balance),v.study?v.c.P:null,v.c.origin,v.c.EA,v.c.w*1000,v.c.T0,guideName(v.c.guide),v.study?.plan.label||'Relatório do conjunto',
  z.need===null?'Sem carga':v.zoneReport.governing.includes(z.i)?'Sim':'Não',z.pct===null?null:z.pct*v.L[z.i]/100,tag(z.i),
  v.measureError||siteStatus(z),z.id===null?mode==='estimate'?'Sem carga':fallOption('zlqMode'):Multi.name(v.study.cases[z.id].pts)
 ])
 const cell=x=>typeof x==='number'?'"'+decimal(x,6)+'"':csvCampo(x)
 storeDownload('\ufeff'+rows.map(r=>r.map(cell).join(';')).join('\r\n'),'text/csv;charset=utf-8','zlq-por-vao.csv')
}
el('clearMeasures').onclick=()=>{
 el('clear').value=''
 el('clear').dispatchEvent(new Event('input',{bubbles:true}))
}
el('form').onsubmit=ev=>ev.preventDefault()
el('form').oninput=({target})=>{
 const preferred=target.id==='clear'?data?.zoneIndex:undefined
 if(!['docSource','docValue','clear'].includes(target.id)){
  el('docSource').value=''
  el('docValue').value=''
 }
 if(['use','ppe','projectPpe','multiAbs','props','mass','height','dorsal','ppeLength','ppeMin','ppeMax','ppeSource','ppeFactor','ppeClear','spans','length','count','distribution','users','guide','caps'].includes(target.id)){
  el('pointLoad').value=''
 }
 if(target.id==='multiAbs'&&!lineAbs())el('zlqMode').value='estimate'
 if(target.id==='ppe'&&target.value==='r'){
  el('props').value='given'
  el('projectOptions').open=true
 }
 render(preferred)
}

// A configuração leva apenas valores de campos conhecidos. Uma importação
// nunca executa texto nem contém resultados ou confirmações de compatibilidade.
const projectInputs=Array.from(el('form').querySelectorAll('input,select'))
el('saveProject').onclick=()=>{
 const fields=Object.fromEntries(projectInputs.map(x=>[x.id,x.value]))
 storeDownload(JSON.stringify({formato:'linha-7',fields},null,2),'application/json','linha-de-vida-configuracao.json')
}
el('loadProject').onclick=()=>el('projectFile').click()
el('projectFile').onchange=async ev=>{
 const file=ev.target.files[0]
 if(!file)return
 ev.target.value=''
 try{
  check(file.size<=65536,'O arquivo de configuração ultrapassa 64 kB.')
  const {formato,fields}=JSON.parse(await file.text())
  check(formato==='linha-7'&&fields&&Object.keys(fields).length===projectInputs.length,'Selecione uma configuração salva no Projeto V7 ou V8.')
  for(const x of projectInputs){
   const value=fields[x.id]
   check(Object.hasOwn(fields,x.id)&&typeof value==='string'&&value.length<=(x.maxLength>0?x.maxLength:1024)&&
    !/[\u0000-\u001f]/.test(value)&&(!x.options||Array.from(x.options).some(o=>o.value===value)),'Valor inválido em '+x.id+'.')
  }
  check(!fixed&&!el('geometry').hidden,'Abra a configuração na aba Projeto.')
  for(const x of projectInputs)x.value=fields[x.id]
  el('clearCheck').open=!!fallText('clear')
  render()
  el('importNote').textContent='Entradas carregadas. Verifique a montagem, as hipóteses e os documentos antes de usar os resultados.'
 }catch(err){el('importNote').textContent=err instanceof SyntaxError?'Arquivo JSON inválido.':err.message}
}
