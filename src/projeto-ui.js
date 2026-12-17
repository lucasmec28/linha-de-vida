// Entrada da V7. A estimativa de espaço e a análise de forças têm escopos próprios.
const restraint=()=>el('use').value==='restraint'
const lineAbs=()=>el('multiAbs').value!=='none'
const projectPpeName=()=>el('ppe').value==='r'?fallOption('ppe'):fallOption('projectPpe')
const ceilMM=n=>Math.ceil(n*1000-1e-9)/1000
const floorMM=n=>Math.floor(n*1000+1e-9)/1000
const lineName=()=>fallOption('multiAbs')+(lineAbs()?' · '+fallOption('absSide'):'')
function projectFields(){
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
 el('lineDocHint').innerHTML=doc?'Informe a descida ou ZLQ do conjunto. O quadro de forças depende do relatório do fabricante. '+
  (absorber?esc(absorber.limite)+' '+source(absorber):''):''
 el('pointField').hidden=doc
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
  const spaces=spacesBySpan(v.L)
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
// Croqui cotado da posição de maior queda geométrica. As cotas prevalecem sobre a ilustração.
function levelSketch(v,z){
 const {dorsal}=v.equipment,h=v.height,a=z.level
 const lo=Math.min(0,a),hi=Math.max(dorsal,h,.01),y=t=>Math.round(125-90*(t-lo)/(hi-lo))
 const ya=y(a),yh=y(h),yd=y(dorsal),floor=y(0)
 const f=n=>decimal(n)+' m'
 const path='M68 '+yh+' Q154 '+(2*ya-yh)+' 240 '+yh
 return '<svg viewBox="0 0 318 154" role="img" aria-label="Corte esquemático do vão com o piso e a linha em repouso">'+
  '<path d="M42 '+floor+' H282" stroke="#869ca3" stroke-width="2"/>'+
  '<path d="M68 '+yh+' H240 M68 '+yh+' V'+floor+' M240 '+yh+' V'+floor+'" fill="none" stroke="#91a6aa" stroke-dasharray="4 3"/>'+
  '<path d="'+path+'" stroke="#006962" stroke-width="3" fill="none"/>'+
  '<g fill="#006962"><circle cx="68" cy="'+yh+'" r="4"/><circle cx="240" cy="'+yh+'" r="4"/><circle cx="154" cy="'+ya+'" r="4"/></g>'+
  '<path d="M154 '+ya+' V'+yd+' H207" fill="none" stroke="#b35418" stroke-width="1.6" stroke-dasharray="3 2"/>'+
  '<circle cx="207" cy="'+yd+'" r="4" fill="#b35418"/>'+
  '<g text-anchor="middle" font-size="12" font-weight="600"><text x="154" y="17" fill="#006962">Olhais · '+f(h)+'</text>'+
  '<text x="234" y="'+Math.max(30,yd+16)+'" fill="#95420f">Engate · '+f(dorsal)+'</text>'+
  '<text x="154" y="144" fill="#496071">Piso de trabalho · 0,00 m</text></g></svg>'
}
function renderZones(v,p){
 const report=Projeto.finish(p),{zones,criticalNeed:high,criticalBalance:low}=report
 const {gear,key,ref,ppe,dorsal,mode,doc}=v.equipment
 const geo=zones.reduce((a,b)=>b.free>a.free?b:a)
 const origin=mode==='estimate'?'Estimativa estática':mode==='move'?'Descida documentada':'ZLQ total documentada'
 const partial=zones.some(z=>z.space===null||z.need===null)
 const deficit=low&&low.balance<-1e-9
 const n=x=>x===null?'—':decimal(x)
 const demand=x=>x===null?'—':decimal(ceilMM(x))
 const status=low?(deficit?'Faltam '+meters(ceilMM(-low.balance)):'Saldo de '+meters(floorMM(low.balance)))+' em '+Multi.code(low.i)+
  (partial?' entre os vãos com dados.':'.'):'Informe o espaço até o obstáculo para comparar.'
 const risk=gear&&geo.factor>=1-1e-9?' Fator 1. Prefira ancoragem mais alta e confirme as instruções do fabricante.':''
 const sampling=v.study?.plan.manual?'Somente no caso dirigido · '+Multi.name(v.study.plan.manual)+'. ':v.study?.plan.grid?.length===1?'Somente nos centros dos vãos. ':'Nas posições examinadas. '
 const scope=mode==='estimate'?sampling+'Confirme a descida máxima real da linha e dos apoios. A estimativa estática pode subestimá-la.':
  'Confirme a validade do relatório para esta montagem, usuários e geometria.'
 const offset=geo.level-dorsal
 const position=Math.abs(offset)<1e-9?'No nível do engate':meters(Math.abs(offset))+(offset>0?' acima do engate':' abaixo do engate')
 const info=mode==='estimate'?'No ponto carregado, a descida adicional é a diferença entre flecha sob carga e flecha local em repouso, sem crédito por subida.':
  mode==='move'?'A descida documentada substitui a estimativa estática e inclui todo o movimento da conexão.':
  'A ZLQ total do relatório já contém as parcelas pessoais e o movimento da linha.'
 v.zoneReport=report
 el('clearance').hidden=false
 el('zoneCsv').disabled=false
 el('zoneStatus').hidden=true
 const loading=v.study?forceText(v.c.P):'Ver relatório'
 el('zoneOutput').innerHTML='<div class="zoneTop"><div class="zoneFigure">'+levelSketch(v,geo)+'</div><div>'+
  '<small>'+Multi.code(geo.i)+' &nbsp; / &nbsp; Centro do vão</small><h3>Conexão em repouso a '+meters(geo.level)+' do piso</h3>'+
  '<p class="hint">Altura do olhal '+meters(v.height)+' − flecha inicial '+meters(geo.f0)+'. '+position+'.</p>'+
  '<p class="hint">Queda livre vertical = '+meters(ppe.length)+' + '+meters(dorsal)+' − '+meters(geo.level)+'. Fator = queda livre ÷ comprimento fechado.</p></div></div>'+
  '<div class="tiles">'+fallTile('Queda livre máx. · '+Multi.code(geo.i),meters(ceilMM(geo.free)))+
  fallTile('Fator de queda máx.',n(geo.factor))+
  fallTile('Referência por pessoa',loading)+
  fallTile('Sob os pés · '+Multi.code(high.i),meters(ceilMM(high.need)))+'</div>'+
  '<div class="note '+(deficit?'loss':'distance')+'"><b>'+status+'</b> '+(partial&&low?'Há vãos sem comparação. ':'')+scope+risk+'</div>'+
  '<h3 class="zoneTitle">ZLQ por vão · '+origin+'</h3><div class="scroll">'+
  peakTable(['Vão','Queda máx.','Fator máx.','Caso · posição','Descida','ZLQ¹','Sob os pés²','Disponível²','Saldo²'],zones.map(z=>[
   Multi.code(z.i),demand(z.free),n(z.factor),z.id!==null?'<button type="button" class="caseLink" data-case="'+z.id+'">'+caseNo(z.id)+' · '+compactValue(z.pct)+'%</button>':z.pct===null?'Sem carga':'Doc. · 50%',
   n(z.move),demand(z.zlq),demand(z.need),n(z.space),z.balance===null?'—':'<b class="'+(z.balance<-1e-9?'shortage':'')+'">'+decimal(floorMM(z.balance))+'</b>'
  ]))+'</div>'+
  '<p class="hint">Medidas em metros. ¹ Desde a conexão em repouso no ponto indicado. ² Abaixo dos pés. Necessidades arredondadas para cima e saldos para baixo ao milímetro. Confira também o pêndulo e o resgate.</p>'+
  '<p class="hint"><b>ZLQ pessoal de '+meters(ppe.zlq)+'.</b> '+info+' A queda máxima é geométrica, no meio de cada vão. A posição que exige mais espaço pode ser outra.</p>'+
  '<p class="hint">'+(mode==='estimate'?'Força vertical imposta para estudo. O pico real depende do sistema. ':'')+
  (gear?source(gear):esc(ref))+(mode==='estimate'?'':' · '+esc(doc))+
  (key==='ultra-usl005600108'?' · Verifique a exigência do manual de ancoragem acima do usuário.':'')+
  ' Confira o alcance, a altura em suspensão, o CA e a posição do carro. A análise admite conexão direta e queda alinhada, sem rebaixo do carro.</p>'+
  '<p class="hint">'+(v.n>1?'Verificar quedas simultâneas e sucessivas, incluindo o curso residual. ':'')+
  'A comparação geométrica não libera o uso. Confirme a ZLQ com o fabricante ou pessoa competente autorizada por ele (NBR 16489, F.4).</p>'
}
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
 const rows=[['Uso','Projeto','Vão','Comprimento (m)','Olhal sobre piso (m)','Engate (m)','Massa individual (kg)','Talabarte','Comprimento fechado (m)','ZLQ EPI (m)','Origem EPI','Método','Documento','Flecha inicial máx. (m)','Cota mín. do cabo (m)','Queda livre máx. (m)','Fator máx.','Caso','Posição (%)','Cota local (m)','Descida (m)','ZLQ desde conexão (m)','Necessário abaixo dos pés (m)','Disponível abaixo dos pés (m)','Saldo (m)','Força imposta por pessoa (kN)','Cabo','EA (kN)','Peso (N/m)','Pré-tração (kN)','Vínculo','Busca']]
 for(const z of v.zoneReport.zones)rows.push([
  'Estudo preliminar. Confirmar apoios, alcance, quedas sucessivas e sistema. Não executar.',projectContext(v),Multi.code(z.i),v.L[z.i],v.height,dorsal,mass,projectPpeName(),ppe.length,ppe.zlq,
  ref+(gear?' · '+gear.fonte:''),fallOption('zlqMode'),mode==='estimate'?'':doc,z.f0,z.level,z.free,z.factor,z.id===null?'':caseNo(z.id),z.pct,z.pointLevel,z.move,
  z.zlq===null?null:ceilMM(z.zlq),z.need===null?null:ceilMM(z.need),z.space,z.balance===null?null:floorMM(z.balance),v.study?v.c.P:null,v.c.origin,v.c.EA,v.c.w*1000,v.c.T0,guideName(v.c.guide),v.study?.plan.label||'Relatório do conjunto'
 ])
 const cell=x=>typeof x==='number'?'"'+decimal(x,6)+'"':csvCampo(x)
 storeDownload('\ufeff'+rows.map(r=>r.map(cell).join(';')).join('\r\n'),'text/csv;charset=utf-8','zlq-por-vao.csv')
}
el('form').onsubmit=ev=>ev.preventDefault()
el('form').oninput=({target})=>{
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
 render()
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
  check(formato==='linha-7'&&fields&&Object.keys(fields).length===projectInputs.length,'Selecione uma configuração salva no Projeto V7.')
  for(const x of projectInputs){
   const value=fields[x.id]
   check(Object.hasOwn(fields,x.id)&&typeof value==='string'&&value.length<=(x.maxLength>0?x.maxLength:1024)&&
    !/[\u0000-\u001f]/.test(value)&&(!x.options||Array.from(x.options).some(o=>o.value===value)),'Valor inválido em '+x.id+'.')
  }
  check(!fixed&&!el('geometry').hidden,'Abra a configuração na aba Projeto.')
  for(const x of projectInputs)x.value=fields[x.id]
  render()
  el('importNote').textContent='Entradas carregadas. Verifique a montagem, as hipóteses e os documentos antes de usar os resultados.'
 }catch(err){el('importNote').textContent=err instanceof SyntaxError?'Arquivo JSON inválido.':err.message}
}
