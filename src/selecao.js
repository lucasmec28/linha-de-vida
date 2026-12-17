const fichas=extrasLocais.fichas.length?lerFichas(JSON.stringify(extrasLocais)):[]
el('extraOffers').open=!!fichas.length
let registro=null
const siva=tabelaComercial(products)
const dadoExtra={admissivel:['FS incluído','fsIncluso'],dupla:['Limite na mesma unidade','limite'],eficiencia:['Eficiência (%)','eta']}
const explicacoes={
  minima:'Use a força mínima de ruptura que já inclui a terminação. O FS do estudo entra uma vez. Não acrescente eficiência.',
  admissivel:'Use somente um limite para retenção de quedas nas condições da ficha. O limite é comparado diretamente. Deixe o FS em branco se o fornecedor não o indicar. A ficha ficará pendente.',
  dupla:'Informe os dois dados para a mesma montagem e condição. O menor entre a carga admissível e a ruptura dividida pelo FS limita a comparação.',
  eficiencia:'A eficiência deve ser documentada para esse cabo e essa montagem. Sem comprovação, deixe a eficiência em branco. O app não assume um percentual padrão.',
  prova:'A peça foi submetida a ensaio. Este número não é a capacidade de uso da terminação.',
  incerta:'Peça ao fornecedor a definição da carga e os coeficientes utilizados. O app não presume que o fator esteja incluído.'
}
const formatos={minima:'Ruptura mínima',admissivel:'Carga admissível',dupla:'Ruptura mínima',eficiencia:'Ruptura mínima do cabo',prova:'Carga de prova',incerta:'Valor de catálogo'}
const fmtSel=x=>fmt(x,3)
const textoFS=x=>x==null?'A confirmar':fmt(x,3).replace(/0+$/,'').replace(/,$/,'')
function acaoDaLinha(){
  const p=window.terminaisProjeto
  check(p,'Sem esforços nos terminais. Confira o cálculo na aba Projeto ou informe uma memória externa.')
  const {left,right,key,reference}=p
  const valido=t=>Number.isFinite(t?.force)&&t.force>0&&Number.isSafeInteger(t.id)&&t.id>=0
  check(valido(left)&&valido(right)&&typeof key==='string'&&key&&typeof reference==='string'&&reference.trim(),
        'Os esforços e a origem dos dois terminais precisam estar disponíveis na aba Projeto.')
  const opcao=el('selEnd').value
  const maior=opcao==='max'
  const inicio=maior?left.force>=right.force:opcao==='left'
  const acao=(inicio?left:right).force
  const ponto=maior&&left.force===right.force?'Ambas as extremidades':inicio?'B01':'Última base'
  const dado=t=>fmtSel(t.force)+' kN ('+caseNo(t.id)+')'
  // A comparação de um modelo comum às duas pontas exige compatibilidade em ambas.
  // Usar os máximos locais sem arredondamento, inclusive se forem de casos diferentes.
  const resumo='Projeto · '+reference+' · '+(maior?'Maior tração · ':'')+ponto+
    ' · B01 '+dado(left)+' · Última base '+dado(right)+' · Sem majoração'
  const chave=JSON.stringify(['linha',key,opcao,left.id,left.force,right.id,right.force])
  return {acao,resumo,chave}
}
function entenderCaso(){
  const origem=el('selSource').value,externo=origem==='projeto'
  const fs=field('selFS')
  const kit=externo?el('selKit').value:''
  let acao,resumo,chave
  if(origem==='linha'){
    ({acao,resumo,chave}=acaoDaLinha())
  }else if(origem==='estudo'){
    check(studyData,'Estudo IRSST sem esforço disponível. Confira o EPI, o absorvedor da linha e as entradas, ou use uma memória externa independente.')
    acao=studyData.r.T
    resumo='IRSST E4 · '+fmt(studyData.L,0)+' m · um usuário · força central de 4 kN · B01 e B02 · apoio rígido · sem absorvedor na linha'
    chave=JSON.stringify(['irsst',studyData.L,acao])
  }else{
    check(el('selFactored').value==='raw','Use a tração local sem majoração. Com fator já aplicado ou desconhecido, a comparação fica suspensa.')
    acao=field('selForce')
    resumo=el('selRef').value.trim()
    check(resumo,'Identifique a memória de cálculo e a extremidade verificada.')
    chave=JSON.stringify(['externo',acao,resumo,kit])
    resumo='Projeto externo · '+resumo+(kit?' · Travsmart '+kit+' · cunha 193837':'')
  }
  const meta=metaDeRuptura(acao,fs)
  return {acao,fs,meta,resumo,chave,semMajoracao:true,externo,kit,confirmaKit:!!kit&&el('confirmKit').checked}
}
function verCaso(){
  try{return entenderCaso()}catch{return null}
}
function tipoFicha(limpar=true){
  const tipo=el('offerType').value,extra=dadoExtra[tipo]
  el('valueName').textContent=formatos[tipo]
  el('otherValue').hidden=!extra
  el('otherName').textContent=extra?.[0]||''
  el('offerOther').required=tipo==='dupla'
  if(limpar){el('offerOther').value='';el('offerMatch').checked=false}
  el('offerRule').textContent=explicacoes[tipo]
}
function fecharFicha(){
  registro=null
  el('offerForm').reset();el('offerForm').hidden=true;el('offerError').hidden=true
  el('addOffer').hidden=false
}
function abrirFicha(i=null){
  fecharFicha()
  const f=fichas[i]
  registro=i
  if(f){
    el('offerName').value=f.modelo;el('offerDoc').value=f.documento
    el('offerType').value=f.tipo;el('offerUnit').value=f.unidade
    el('offerValue').value=String(f.valor).replace('.',',')
    el('offerOther').value=String(f[dadoExtra[f.tipo]?.[1]]??'').replace('.',',')
    el('offerMatch').checked=f.compativel&&f.chave===verCaso()?.chave
  }
  tipoFicha(false)
  el('offerSave').textContent=f?'Atualizar comparação':'Comparar ficha'
  el('addOffer').hidden=true;el('offerForm').hidden=false;el('offerName').focus()
}
function descreverBase(f){
  if(f.tipo==='admissivel')return 'FS incluído · '+textoFS(f.fsIncluso)
  if(f.tipo==='eficiencia')return 'Eficiência · '+(f.eta?textoFS(f.eta)+'%':'a confirmar')
  if(f.tipo==='dupla')return 'Admissível · '+fmtSel(f.limite)+' '+f.unidade
  if(f.tipo==='minima')return 'Ruptura da montagem já terminada'
  return 'Sem conversão para uso'
}
function renderFichas(caso) {
  const out=el('offerResults')
  el('saveOffers').disabled=!fichas.length
  const aval=fichas.map((f,i)=>({f,i,r:compararFicha(f,caso)}))
  const n=aval.filter(x=>x.r.status==='Candidata').length
  out.innerHTML=aval.length?'<p class="hint"><strong>'+n+' de '+aval.length+' na pré-seleção por força</strong> · Edição e conferência individual abaixo.</p>':'<p class="emptyOffers">Ainda não há fichas de conjuntos montados. Adicione uma referência comercial para verificar o esforço, a resistência disponível e a utilização.</p>'
  for(const {f,i,r} of aval){
    const art=document.createElement('article')
    art.className='offerRow'
    const status=r.status==='Candidata'?'candidate':r.status==='Insuficiente'?'below':'waiting'
    const uso=r.uso===null?'—':fmt(r.uso*100,2)+'%'
    const cap=r.capacidade===null?'—':fmtSel(r.capacidade)+' kN'
    art.innerHTML='<div class="flex"><h3>'+esc(f.modelo)+'</h3><strong class="badge '+status+'">'+r.status+'</strong></div><p class="hint">'+esc(f.documento)+'</p>'+
      '<p class="kind">'+esc(basesFicha[f.tipo])+' · '+fmtSel(f.valor)+' '+esc(f.unidade)+' &nbsp;|&nbsp; '+esc(descreverBase(f))+'</p>'+
      '<div class="split"><div>Limite comparável <b>'+cap+'</b></div><div>Utilização <b>'+uso+'</b></div></div><p class="hint">'+esc(r.regra? r.regra+'. ':'')+esc(r.motivo)+'</p>'+
      '<div class="tools"><button type="button" data-edit="'+i+'">Revisar ficha</button><button type="button" data-remove="'+i+'">Remover</button></div>'
    out.append(art)
  }
}
function renderSelection(){
  const origem=el('selSource').value,ext=origem==='projeto',linha=origem==='linha'
  el('terminalChoice').hidden=!linha
  el('externalAction').hidden=!ext
  el('confirmKitWrap').hidden=!ext||!el('selKit').value
  el('fromStudy').textContent=linha?'Voltar ao projeto':'Voltar ao estudo IRSST'
  el('selHelp').textContent=linha?'Cada ponta usa sua maior tração local entre os casos calculados. Compare as duas juntas apenas se a mesma montagem for compatível com ambas.':
    ext?'Use a tração do caso crítico na terminação exata, incluindo efeitos dinâmicos. Esta análise é independente do estudo IRSST.':'Usa a tração do modelo rígido no centro do vão, mesmo ao comparar apoios elásticos. O resultado é didático.'
  let c=null
  el('selError').hidden=true
  try{ c=entenderCaso() }catch(err){
    el('selError').hidden=false;el('selError').textContent=err.message
  }
  el('caseSummary').textContent=c?c.resumo:'Comparação suspensa'
  el('selNumbers').hidden=!c
  el('selNumbers').innerHTML=c?[[fmtSel(c.acao)+' kN',c.kit?'Tração na cunha':'Tração por olhal'],[textoFS(c.fs),'FS exigido'],[fmtSel(c.meta)+' kN','Meta de ruptura']].map(([v,t])=>'<div><strong>'+v+'</strong>'+t+'</div>').join(''):''
  el('selMetricNote').hidden=!c;el('selCSV').disabled=!c
  const link=(p,label)=>'<a href="'+esc(p.fonte)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>'
  el('bareTable').innerHTML='<table><thead><tr><th>Bitola</th><th>Ruptura do cabo</th><th>Diferença</th><th>Sapatilho · prova</th><th>Grampo</th><th>Olhal</th></tr></thead><tbody>'+siva.map(s=>{
    const d=c?s.ruptura-c.meta:null
    const delta=c?((d>0?'+':'')+fmt(d,2)+' kN'):'—'
    return '<tr><td>'+link(s.cabo,s.bitola)+'</td><td>'+fmt(s.ruptura,2)+' kN</td><td class="'+(c&&d<0?'loss':'')+'">'+delta+'</td><td>'+link(s.sapatilho,s.sapatilho.modelo.split(' · ')[0])+' · '+fmt(s.prova,1)+' kN</td><td>'+link(s.grampo,s.grampo.modelo.split(' · ')[0])+'</td><td>Pendente</td></tr>'
  }).join('')+'</tbody></table>'
  mostrarPrecadastro(c)
  renderFichas(c)
}
el('offerType').onchange=()=>tipoFicha()
el('offerUnit').onchange=()=>{el('offerMatch').checked=false}
el('offerForm').onsubmit=e=>{
  e.preventDefault()
  try{
    const modelo=el('offerName').value.trim(),documento=el('offerDoc').value.trim()
    check(modelo&&documento,'Preencha o modelo e a referência da ficha.')
    const tipo=el('offerType').value,valor=field('offerValue'),unidade=el('offerUnit').value,c=verCaso()
    emKN(valor,unidade)
    const f={modelo,documento,tipo,valor,unidade,compativel:el('offerMatch').checked,chave:c?.chave??null}
    check(!f.compativel||c,'Confirme o caso de carga antes de atestar compatibilidade ou deixe a caixa desmarcada.')
    if(dadoExtra[tipo]&&el('offerOther').value.trim()){
      const num=field('offerOther')
      check(Number.isFinite(num)&&num>0,'O valor adicional deve ser positivo. Use até três casas decimais.')
      if(tipo==='eficiencia')check(num<=100,'Eficiência acima de 100%. Confira o certificado.')
      if(tipo==='dupla')check(num<=valor,'O limite admissível não pode superar a ruptura do conjunto.')
      f[dadoExtra[tipo][1]]=num
    }
    if(tipo==='dupla')check(f.limite,'Informe o limite admissível.')
    compararFicha(f,c)
    if(registro===null)fichas.push(f);else fichas[registro]=f
    fecharFicha();renderSelection()
  }catch(err){el('offerError').textContent=err.message;el('offerError').hidden=false}
}
el('offerResults').onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.edit!==undefined)abrirFicha(Number(b.dataset.edit))
  if(b.dataset.remove!==undefined){
    const i=Number(b.dataset.remove)
    if(registro===i)fecharFicha();else if(registro!==null&&registro>i)registro--
    fichas.splice(i,1);renderSelection()
  }
}
function csvCampo(v) {
  let s=String(v??'')
  if(typeof v==='string'&&/^[\s\u0000-\u001f]*[=+@-]/.test(s))s="'"+s
  return '"'+s.replaceAll('"','""')+'"'
}
function exportSelection(){
  const c=verCaso()
  if(!c)return
  const cols=['Escopo','Caso','Tração local (kN)','FS exigido','Meta de ruptura (kN)','Conjunto ou bitola','Fonte','Tipo de valor','Valor original','Unidade','Critério da ficha','Compatibilidade informada neste caso','Regra usada','Limite comparável (kN)','Utilização (%)','Resultado','Observação']
  const base=['Estudo preliminar sem autorização de uso',c.resumo,fmt(c.acao,6),textoFS(c.fs),fmt(c.meta,6)]
  const rows=[cols]
  for(const f of fichas){
    const r=compararFicha(f,c)
    rows.push([...base,f.modelo,f.documento,basesFicha[f.tipo],fmtSel(f.valor),f.unidade,descreverBase(f),f.chave===c.chave&&f.compativel?'Sim':'Pendente',r.regra||'',r.capacidade===null?'':fmt(r.capacidade,6),r.uso===null?'':fmt(r.uso*100,4),r.status,r.motivo])
  }
  for(const {p,r} of refsPara(c)){
    const t=p.triagem
    rows.push([...base,p.marca+' '+p.modelo,p.fonte,p.grupo,t.declaracao,'',t.fator,r.capacidade!==null?'Confirmada por quem informou a ação':'Sem confirmação',r.regra||'',r.capacidade===null?'':fmt(r.capacidade,6),r.uso===null?'':fmt(100*r.uso,4),r.status,r.motivo+' '+p.limite])
  }
  for(const s of siva){
    for(const [p,t,nota] of [[s.cabo,'Ruptura tabelada do cabo','Ruptura bruta menos meta = '+fmt(s.ruptura-c.meta,3)+' kN. Recalcular se mudar o cabo.'],[s.sapatilho,'Prova do sapatilho','Sem capacidade admissível demonstrada.'],[s.grampo,'Grampo avulso','Falta resistência da terminação montada.']]){
      rows.push([...base,p.marca+' '+p.modelo,p.fonte,t,p.comparacao.valor??'',p.comparacao.unidade??'','Somente referência','Pendente','','','','Pendente',nota])
    }
  }
  storeDownload('\ufeff'+rows.map(row=>row.map(csvCampo).join(';')).join('\r\n'),'text/csv;charset=utf-8','selecao-terminais.csv')
}
el('selCSV').onclick=exportSelection
el('addOffer').onclick=()=>abrirFicha()
el('offerCancel').onclick=fecharFicha
el('fromStudy').onclick=()=>{
  const destino=el('selSource').value==='linha'?'project':'irsst'
  view(destino);el(destino).focus()
}
function abrirSelecao(origem){
  el('selSource').value=origem
  el('selEnd').value='max'
  el('refGroup').value=''
  el('confirmKit').checked=el('offerMatch').checked=false
  view('compare');el('compare').focus()
}
el('toSelection').onclick=()=>abrirSelecao('estudo')
el('projectSelection').onclick=()=>abrirSelecao('linha')
el('selSiva').onclick=()=>{el('findItem').value='';el('maker').value='SIVA';el('family').value='';view('catalog');el('catalog').focus()}
for(const id of ['selSource','selEnd','selForce','selRef','selFactored','selFS','selKit','confirmKit'])el(id).oninput=()=>{
  if(id==='selSource')el('selEnd').value='max'
  if(id!=='selFS')el('offerMatch').checked=false
  if(!['confirmKit','selFS'].includes(id))el('confirmKit').checked=false
  if(id==='selKit'||id==='selSource')el('refGroup').value=el('selSource').value==='projeto'&&el('selKit').value?'cunha':''
  renderSelection()
}
el('saveOffers').onclick=()=>{
  if(!fichas.length)return
  const dados=fichas.map(({compativel,chave,...ficha})=>ficha)
  storeDownload(JSON.stringify({formato:'terminacoes-1',fichas:dados},null,2),'application/json','fichas-de-terminacoes.json')
}
el('openOffers').onclick=()=>el('offersFile').click()
el('offersFile').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  try{
    const lidas=lerFichas(await file.text())
    const assinatura=({chave,compativel,...campos})=>JSON.stringify(campos,Object.keys(campos).sort())
    const registros=new Set(fichas.map(assinatura))
    let n=0
    for(const f of lidas){
      const id=assinatura(f)
      if(!registros.has(id)){registros.add(id);fichas.push(f);n++}
    }
    el('importInfo').textContent=(n===1?'Uma ficha importada.':n+' fichas importadas.')+' Confirme a compatibilidade com o caso em Revisar ficha. Registros iguais foram ignorados.'
    renderSelection()
  }catch(err){el('importInfo').textContent=err instanceof SyntaxError?'JSON inválido. Confira o arquivo.':err.message}
  e.target.value=''
}
el('autoTable').onclick=e=>{
  const b=e.target.closest('[data-ref]')
  if(!b)return
  const entry=refsPara(verCaso()).find(({p})=>p.id===b.dataset.ref)
  if(entry){detalharRef(entry);el('autoDetails').scrollIntoView({block:'nearest'})}
}
el('refGroup').onchange=()=>mostrarPrecadastro(verCaso())
el('toLayout').onclick=()=>{view('project');el('brandCheck').scrollIntoView({block:'center'})}
el('askDoc').onclick=()=>{
 const p=item(el('autoDetails').dataset.id),c=verCaso()
 const txt=[
  'Consulta técnica sobre terminação de cabo de aço para retenção de quedas',
  '', 'Fabricante ou fornecedor de referência – '+p.marca,
  'Modelo em consulta – '+p.modelo, 'Fonte consultada – '+p.fonte,
  'Dado publicado – '+p.triagem.declaracao+' · '+p.triagem.fator,
  ...(c?.externo?['Memória de referência – '+c.resumo,'Tração axial sem majoração – '+fmt(c.acao,6)+' kN','FS de comparação proposto – '+textoFS(c.fs)]:[]),
  '', 'Solicito confirmar se há uma configuração documentada desta família para uso em linha horizontal flexível de retenção de quedas, tipo C. Caso não haja, favor indicar uma alternativa ensaiada, se disponível.',
  '', '1. Qual o código do conjunto completo e sua revisão? Indicar cabo, construção, alma, bitola, tratamento, terminal e acessórios exatos.',
  '2. Qual a resistência mínima de ruptura do olhal já montado na direção de serviço? Informar unidade, forma de aplicação da força e referência de ensaio ou certificado.',
  '3. Havendo carga admissível específica para retenção de queda, qual é o fator já incorporado? Informar a base de cálculo e se a perda de eficiência da terminação já está considerada.',
  '4. Quais as limitações de montagem, pré-tensão, vãos, absorvedores, EPI, massas, lotação e suportes de projeto próprio?',
  '5. Enviar, se disponíveis, instruções e resultados de forças por apoio, direções, flechas e ZLQ da configuração, indicando as margens e referências de cota.',
  '', 'A referência comercial ainda está em avaliação.'
 ].join('\r\n')
 storeDownload('\ufeff'+txt,'text/plain;charset=utf-8','consulta-'+p.id+'.txt')
}
