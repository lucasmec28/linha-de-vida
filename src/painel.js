// As ações sempre pertencem a um caso completo. O painel nunca monta vetores
// com máximos de componentes obtidos em posições de queda diferentes.
const kindName={M0:'Montagem',Q:'Individual',S1:'Mesmo vão',S2:'Vãos diferentes'}
const caseNo=id=>'C'+String(id).padStart(3,'0')
const caseName=r=>caseNo(r.id)+' · '+r.kind+' · '+Multi.name(r.pts)
const decimal=(v,k=3)=>fmt(Math.abs(v)<.5*10**(-k)?0:v,k)
const guideName=g=>g==='free'?'Cabo passante livre':'Cabo travado nas guias'
function prepareMulti(v){
 const demo=el('props').value==='demo'
 const guide=el('guide').value
 const manual=el('mesh').value==='manual'
 check(el('multiAbs').value==='none','Absorvedor de linha selecionado. A abertura altera a compatibilidade do cabo. Obtenha a curva força × curso e os dados do sistema ensaiado. Esforços suspensos.')
 check(!demo||el('ppe').value==='l','O exemplo E4 requer talabarte com absorvedor. Para o retrátil informe a força equivalente documentada para este uso e confira a compatibilidade com a linha.')
 const origin=demo?'Exemplo E4 do IRSST · peso aproximado':el('multiSource').value.trim()
 const Lmax=Math.max(...v.L)
 const w=demo?reference.w:field('weight')/1000
 const T0=demo?Math.hypot(w*Lmax/.16,w*Lmax/2):field('preload')
 const EA=demo?reference.EA:field('stiffness')
 const P=demo?reference.F:field('pointLoad')
 check(origin,'Identifique a fonte e a revisão dos dados mecânicos.')
 const c=Multi.setup({...v,guide,T0,EA,w,P})
 c.origin=origin
 c.ppe=el('ppe').selectedOptions[0].text
 const points=manual?el('manual').value.split(';').map(s=>{
  const m=s.trim().match(/^(\d+)\s*@\s*(\d+(?:[.,]\d{1,3})?)$/)
  check(m,'Escreva uma posição por pessoa. Exemplo para dois usuários em vãos adjacentes — 1@90; 2@10.')
  return {i:Number(m[1])-1,pct:Number(m[2].replace(',','.'))}
 }):null
 const plan=Multi.plan(c,el('mesh').value,points,el('places').value==='distinct',field('edge'))
 plan.label=manual?'Caso dirigido e montagem. Sem busca de máximos em outras posições.':
  'Posições de '+plan.grid.map(g=>String(g).replace('.',',')).join('%, ')+'% em cada vão, desde a esquerda. '+(plan.distinct?'Uma pessoa por posição.':'Cargas coincidentes permitidas.')+(c.n===1?' Uma pessoa em queda.':' De 1 a '+c.n+' em queda.')
 return {c,plan}
}
function resetMultiView(){
 el('customProps').hidden=el('props').value==='demo'
 el('demoNote').hidden=!el('customProps').hidden
 el('manualWrap').hidden=el('mesh').value!=='manual'
 el('placesLabel').hidden=!el('manualWrap').hidden
 el('edgeLabel').hidden=['1','manual'].includes(el('mesh').value)
 for(const id of ['calculated','spanDetail','envelope','pickCase'])el(id).hidden=true
 el('multiSummary').hidden=fixed
 el('caseCount').textContent=''
 el('caseSelector').hidden=fixed
 el('scenario').replaceChildren()
 el('loadCase').textContent=''
 el('csv').disabled=!fixed
 el('csv').textContent=fixed?'Baixar tabela CSV':'Baixar caso CSV'
 el('savePeaks').disabled=true
 el('kind').value=''
 el('multiNotice').textContent=''
 el('caseId').value=''
 el('caseId').setCustomValidity('')
}
function analyzeLine(v){
 const fail=error=>{
  v.study=null;v.pick=null
  resetMultiView()
  el('multiNotice').textContent=error.message+' Somente geometria disponível.'
  el('state').textContent='SEM CÁLCULO'
  el('message').textContent='Sem esforços para esta configuração. Confira os dados e o domínio do modelo.'
  el('drawing').innerHTML=makeDrawing(v)
  el('loads').innerHTML=table(v.cols,v.rows)
 }
 try{
  const {c,plan}=prepareMulti(v)
  const iterator=Multi.scan(c,plan)
  el('multiNotice').textContent='Calculando '+plan.count+' casos…'
  function batch(){
   // Se a entrada ou a aba mudou, o trabalho antigo é descartado por inteiro.
   if(v!==data||el('geometry').hidden)return
   try{
    const start=performance.now()
    let step
    do{step=iterator.next()}while(!step.done&&performance.now()-start<32)
    if(!step.done){
     el('caseCount').textContent=step.value+' de '+plan.count
     setTimeout(batch,0)
     return
    }
    v.study=step.value
    summaryMulti(v.study)
    jumpCase(v.study.peaks.T.id)
   }catch(error){fail(error)}
  }
  batch()
 }catch(error){fail(error)}
}
function peakButton(peak,sign=1){
 if(!peak)return '—'
 return '<button type="button" class="caseLink" data-case="'+peak.id+'" title="Abrir '+caseNo(peak.id)+'">'+decimal(peak.value*sign)+' <span>'+caseNo(peak.id)+'</span></button>'
}
function peakTable(head,rows){
 return '<table><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
}
function summaryMulti(st){
 const {c,plan,peaks,cases}=st
 for(const id of ['calculated','spanDetail','pickCase','envelope'])el(id).hidden=false
 el('caseCount').textContent=cases.length+' casos · '+c.L.length+' '+(c.L.length===1?'vão':'vãos')
 const alert=plan.grid?.length===1?' Atenção, busca restrita aos centros. Reações perto dos apoios podem ser maiores.':''
 el('multiNotice').textContent='Estudo preliminar sem majoração. '+plan.label+alert+' A força por pessoa é imposta. Estude o caso individual em Retenção e ZLQ. Quedas sequenciais exigem outra análise.'
 const tied=st.spanPeaks.filter(p=>Math.abs(p.T.value-peaks.T.value)<1e-8&&p.T.id===peaks.T.id).length
 const tiles=[[peaks.T,'Tração no cabo','kN'],[peaks.f,'Flecha total','m'],[peaks.guide||peaks.R,peaks.guide?'Força em guia':'Força em base','kN']]
 el('peakTiles').innerHTML=tiles.map(([p,label,unit])=>'<button type="button" data-case="'+p.id+'">'+label+'<strong>'+decimal(p.value)+' '+unit+'</strong>'+caseNo(p.id)+' · '+(label.startsWith('Força')?tag(p.idx):p===peaks.T&&tied>1?tied+' vãos':Multi.code(p.idx))+'</button>').join('')
 el('modelText').textContent=guideName(c.guide)+' · apoios rígidos · '+c.ppe+' · sem absorvedor no cabo · '+fmt(c.P,3)+' kN por pessoa · EA '+fmt(c.EA,3)+' kN · peso '+fmt(c.w*1000,3)+' N/m · T inicial no apoio '+fmt(c.T0,6)+' kN · '+c.origin
 el('multiLimits').textContent='A busca é discreta. Confira também os locais reais de trabalho e posições junto às guias. Os resultados não autorizam a execução.'+(peaks.f.value>=c.h?' A flecha alcança ou ultrapassa a cota do piso. Confira a geometria e possíveis interferências.':'')+(peaks.T.value/c.EA>.01?' A deformação axial do modelo supera 1%. Verifique a validade do regime elástico adotado.':'')
 el('familyTable').innerHTML=peakTable(['Distribuição','Em queda','Casos','T máx. (kN)','f máx. (m)',peaks.guide?'R guia máx. (kN)':'R base máx. (kN)'],
  Object.values(st.byFamily).map(r=>[kindName[r.kind],r.n,r.count,peakButton(r.T),peakButton(r.f),peakButton(r.guide||r.R)]))
 el('basePeaks').innerHTML=peakTable(['Base','Fx mín. (kN)','Fx máx. (kN)','Fz mín. (kN)','R máx. (kN)'],
  st.basePeaks.map((b,i)=>[tag(i),peakButton(b.neg,-1),peakButton(b.pos),peakButton(b.z,-1),peakButton(b.R)]))
 el('spanPeaks').innerHTML=peakTable(['Vão','Comprimento (m)','T máx. (kN)','f máx. (m)'],
  st.spanPeaks.map((s,i)=>[Multi.code(i),decimal(c.L[i]),peakButton(s.T),peakButton(s.f)]))
 el('caseId').max=cases.length-1
 for(const op of el('kind').options)op.disabled=!!op.value&&!cases.some(r=>r.kind===op.value)
 el('csv').disabled=el('savePeaks').disabled=false
}
function filterCases(){
 const k=el('kind').value,all=data.study.cases
 return k?all.filter(r=>r.kind===k):all
}
function jumpCase(id){
 const st=data?.study
 if(!st||!Number.isInteger(id)||!st.cases[id])return
 const rec=st.cases[id]
 if(el('kind').value&&el('kind').value!==rec.kind)el('kind').value=''
 const list=filterCases(),pos=list.indexOf(rec)
 const sel=el('scenario')
 // Janela de opções para manter a navegação fluida nas malhas grandes.
 const start=Math.max(0,Math.min(pos-50,list.length-101))
 sel.replaceChildren(...list.slice(start,start+101).map(r=>new Option(caseName(r),r.id)))
 sel.value=String(id)
 el('caseId').value=id
 el('caseId').setCustomValidity('')
 el('prevCase').disabled=!pos
 el('nextCase').disabled=pos===list.length-1
 const result=Multi.solve(st.c,rec.pts)
 data.pick={rec,result}
 const {spans,bases}=result
 el('drawing').innerHTML=makeDrawing(data)
 el('state').textContent='ESTÁTICA EQUIVALENTE'
 const eligible=rec.pts.length>0&&el('ppe').value==='l'
 el('fromMulti').disabled=!eligible
 el('fromMultiHint').textContent=eligible?'Copia as posições, o cabo e as alturas. A força imposta fica nesta aba. Confira a massa e os absorvedores no estudo de retenção.':'Selecione um caso de queda com talabarte para estudar a retenção.'
 el('currentInfo').textContent=caseName(rec)+' · '+rec.pts.length+' em queda · Tração máxima '+decimal(result.T)+' kN · Flecha '+decimal(result.f)+' m.'
 el('loadCase').textContent=caseName(rec)+' · '+guideName(st.c.guide)+' · h = '+fmt(data.h,3)+' m · sem majoração'
 el('message').textContent='Ações simultâneas do caso '+caseNo(id)+', incluindo o peso do cabo. Os apoios recebem a soma vetorial das trações. O peso dos postes e as verificações de resistência cabem ao projetista.'
 el('loads').innerHTML=table([...data.cols,'R (kN)'],bases.map((b,i)=>[...data.rows[i].slice(0,3),decimal(b.Fx),0,decimal(b.Fz),0,decimal(b.My),0,decimal(b.R)]))
 el('spansTable').innerHTML=table(['Vão','H (kN)','T esq. (kN)','T dir. (kN)','f inicial (m)','f total (m)','x local (m)','ΔS₀ (mm)'],spans.map((s,i)=>[Multi.code(i),...[s.H,s.left,s.right,s.f0,s.f,s.xmax,s.deltaS*1000].map(x=>decimal(x))]))
 el('legend').textContent='■ Terminal   ○ Intermediária   ·   Y = Z = 0 nas bases. Laranja indica o perfil calculado, com flechas ampliadas sem escala. Os pontos marcam as cargas de '+decimal(st.c.P)+' kN.'
 el('modeLabel').textContent=caseNo(id)+' · '+kindName[rec.kind]+' · sem escala'
}
function stepCase(offset){
 const list=filterCases()
 const next=list[list.indexOf(data.pick.rec)+offset]
 if(next)jumpCase(next.id)
}
function exportMulti(critical){
 const st=data?.study
 if(!st||!data.pick)return
 const ids=new Set()
 if(critical){
  for(const group of [...st.basePeaks,...st.spanPeaks,...Object.values(st.byFamily)]){
   for(const item of Object.values(group))if(Number.isInteger(item?.id))ids.add(item.id)
  }
 }else ids.add(data.pick.rec.id)
 const {c,plan}=st
 const lines=[['Uso','Caso','Família','Posições desde a esquerda','Conectados','Em queda','Força por pessoa (kN)','Cabo','EA (kN)','Peso (N/m)','T inicial (kN)','Base','Função','X (m)','Y (m)','Z (m)','h (m)','Fx (kN)','Fy (kN)','Fz (kN)','Mx (kN.m)','My (kN.m)','Mz (kN.m)','R (kN)','T do ramo à esquerda (kN)','T do ramo à direita (kN)','Vão à direita','L (m)','f inicial (m)','f total (m)','x local da flecha (m)','Origem','EPI','Posições examinadas']]
 for(const id of Array.from(ids).sort((a,b)=>a-b)){
  const rec=st.cases[id],r=Multi.solve(c,rec.pts)
  r.bases.forEach((b,i)=>{
   const l=r.spans[i-1],s=r.spans[i]
   lines.push(['Preliminar sem majoração. Apoios rígidos sem ABS na linha. Não executar',caseNo(id),kindName[rec.kind],Multi.name(rec.pts),c.n,rec.pts.length,decimal(c.P),guideName(c.guide),decimal(c.EA),decimal(c.w*1000),decimal(c.T0,9),...data.rows[i].slice(0,3),0,0,decimal(c.h),decimal(b.Fx,6),0,decimal(b.Fz,6),0,decimal(b.My,6),0,decimal(b.R,6),l?decimal(l.right,6):'',s?decimal(s.left,6):'',...(s?[Multi.code(i),decimal(s.L),decimal(s.f0,6),decimal(s.f,6),decimal(s.xmax,6)]:Array(5).fill('')),c.origin,c.ppe,plan.label])
  })
 }
 // Os campos negativos das ações são numéricos. Proteger texto livre contra fórmulas.
 const quote=v=>'"'+String(v).replaceAll('"','""')+'"'
 const csv=lines.map((row,i)=>row.map((v,j)=>i&&j===31?csvCampo(v):quote(v)).join(';')).join('\r\n')
 storeDownload('\ufeff'+csv,'text/csv;charset=utf-8',critical?'casos-criticos-linha.csv':'cargas-'+caseNo(data.pick.rec.id)+'.csv')
}
el('caseListCsv').onclick=()=>{
 const st=data?.study
 if(!st)return
 const {c,plan}=st
 const rows=[['Caso','Família','Posições','Em queda','T máxima (kN)','Flecha máxima (m)','R máxima em guia (kN)','R máxima entre todas as bases (kN)','Vãos (m)','Vínculo','Força por pessoa (kN)','T inicial (kN)','EA (kN)','Peso (N/m)','Hipótese','Origem','Busca','Uso']]
 const vals=c.L.map(x=>decimal(x)).join(' + ')
 const base=[vals,guideName(c.guide),decimal(c.P),decimal(c.T0,9),decimal(c.EA),decimal(c.w*1000),c.ppe,c.origin,plan.label,'Estática equivalente sem majoração. Apoios rígidos. Sem absorvedor na linha. Não executar.']
 for(const r of st.cases)rows.push([caseNo(r.id),kindName[r.kind],Multi.name(r.pts),r.pts.length,decimal(r.T,6),decimal(r.f,6),r.guide==null?'':decimal(r.guide,6),decimal(r.R,6),...base])
 storeDownload('\ufeff'+rows.map(row=>row.map(csvCampo).join(';')).join('\r\n'),'text/csv;charset=utf-8','resumo-casos.csv')
}
el('caseId').onchange=()=>{
 const value=el('caseId')
 if(!value.value||!data?.study?.cases[value.valueAsNumber]){
  value.setCustomValidity('Informe um número de caso entre zero e '+value.max+'.')
  value.reportValidity()
  value.value=data.pick.rec.id
  return
 }
 jumpCase(value.valueAsNumber)
}
el('prevCase').onclick=()=>stepCase(-1)
el('nextCase').onclick=()=>stepCase(1)
el('kind').onchange=()=>jumpCase(filterCases()[0].id)
el('scenario').onchange=()=>jumpCase(Number(el('scenario').value))
el('savePeaks').onclick=()=>exportMulti(true)
el('result').addEventListener('click',e=>{
 const b=e.target.closest('[data-case]')
 if(!b||!data?.study)return
 jumpCase(Number(b.dataset.case))
 el('pickCase').scrollIntoView({block:'start'})
})
el('resetMulti').onclick=()=>{
 const defaults={distribution:'different',spans:'8; 12; 6',count:'3',length:'8',height:'1,20',users:'2',ppe:'l',clear:'',props:'demo',guide:'free',multiAbs:'none',mesh:'auto',edge:'10',places:'repeat',manual:'1@90; 2@10'}
 for(const [key,val] of Object.entries(defaults))el(key).value=val
 el('locations').open=false
 render()
}
