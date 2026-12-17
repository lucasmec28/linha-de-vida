// Talabarte com absorvedor. Alturas em m, medidas a partir do piso de trabalho.
// "height" é uma cota com sinal. O braço das ações estruturais (c.h) é independente.
const Projeto=(()=>{
 const epsilon=1e-9
 const positive=(n,max)=>Number.isFinite(n)&&n>0&&n<=max
 const fmt=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:4,useGrouping:false})
 function setup(c,opts){
  const {height,dorsal,mass,ppe,mode,move,total,spaces,source}=opts
  const {length,zlq,minKg,maxKg,maxFactor}=ppe||{}
  check(Number.isFinite(height)&&positive(dorsal,3),'Confira a cota dos olhais a partir do piso e a altura do engate do cinturão (até 3 m).')
  check(positive(length,5)&&positive(zlq,50)&&zlq>=length+1,'Confira o comprimento fechado e a ZLQ do EPI desde a ancoragem. Inclua alcance aberto, suspensão e margem de pelo menos 1 m.')
  check(positive(minKg,500)&&positive(maxKg,500)&&minKg<=maxKg,'Confira as massas mínima e máxima admitidas pelo EPI.')
  check(Number.isFinite(mass)&&mass>=minKg&&mass<=maxKg,
   'A massa por pessoa com equipamentos e ferramentas deve estar entre '+fmt(minKg)+' e '+fmt(maxKg)+' kg para este EPI.')
  // Para as duas fichas Ultra Safe, manter a triagem da V6. Um intervalo
  // diferente pertence à ficha personalizada, com limite documentado.
  check(maxFactor===undefined||positive(maxFactor,2),'O fator limite da ficha deve ser positivo e no máximo 2 para esta geometria vertical.')
  check(spaces===null||Array.isArray(spaces)&&spaces.length===c.L.length&&
   c.L.every((_,i)=>spaces[i]===null||Number.isFinite(spaces[i])&&spaces[i]>=0&&spaces[i]<=1000),
   'Informe de 0 a 1.000 m dos pés ao obstáculo em cada vão ou deixe a distância em branco.')
  // O cabo em repouso tem a maior cota nos olhais e a menor no centro
  // de cada vão. Verificar o alcance também ao passar pelas guias.
  check(height-dorsal<=length+epsilon,
   'O talabarte não alcança os olhais. A cota máxima ao longo do percurso é '+fmt(dorsal+length)+' m para este engate e comprimento.')
  const zones=c.initial.map(({f:f0},i)=>{
   const level=height-f0
   const freeMin=Math.max(0,length+dorsal-height)
   const free=Math.max(0,length+dorsal-level)
   return {i,f0,level,free,factor:free/length,freeMin,factorMin:freeMin/length,
    space:spaces?.[i]??null,pointF0:null,pointLevel:null,move:null,zlq:null,need:null,
    available:null,balance:null,id:null,pct:null}
  })
  const worst=zones.reduce((a,b)=>b.free>a.free?b:a)
  const description=Multi.code(worst.i)+' · Queda livre de '+fmt(worst.free)+' m e fator '+fmt(worst.factor)+'. '
  check(dorsal-worst.level<=length+epsilon,
   Multi.code(worst.i)+' · Cabo em repouso a '+fmt(worst.level)+' m do piso no centro. O talabarte não alcança esse ponto a partir do engate.')
  if(maxFactor===undefined){
   check(worst.factor<2-epsilon,description+'O manual do talabarte proíbe fator 2.')
   check(worst.factor<=1+epsilon,description+'Acima de 1, confirme essa aplicação com o fabricante ou eleve a ancoragem.')
  }else{
   check(worst.factor<=maxFactor+epsilon,description+'O limite informado para o EPI é '+fmt(maxFactor)+'.')
  }
  check(['estimate','move','total'].includes(mode),'Escolha como calcular a ZLQ.')
  if(mode!=='estimate'){
   check(typeof source==='string'&&source.trim(),'Identifique a fonte do valor documentado para esta montagem e ocupação.')
   if(mode==='move')check(Number.isFinite(move)&&move>0,'Informe a descida vertical máxima positiva da conexão desde o repouso, em metros.')
   if(mode==='total')check(Number.isFinite(total)&&total>zlq,'A ZLQ total deve incluir o movimento da linha flexível além da ZLQ pessoal. Confira a origem da medida.')
   // Valor documentado uniforme, aplicável a todo o percurso. A pior
   // distância sob os pés ocorre na menor cota inicial de cada vão.
   for(const z of zones){
    assign(z,z.f0,height,mode==='move'?move:null,mode==='move'?zlq+move:total,null,50)
   }
  }
  return {c,zones,mode,height,zlq}
 }

 // Comparar sempre na mesma origem e na mesma posição. Não somar
 // novamente a queda livre, a flecha de montagem ou a abertura axial.
 function assign(z,pointF0,height,move,zlq,id,pct){
  const pointLevel=height-pointF0
  const need=Math.max(0,zlq-pointLevel)
  const available=z.space===null?null:pointLevel+z.space
  const balance=available===null?null:available-zlq
  Object.assign(z,{pointF0,pointLevel,move,zlq,id,pct,need,available,balance})
 }

 // Consumir somente os pontos carregados de cada caso da varredura de Multi.
 // O maior rebaixamento total, não necessariamente o maior Δy, governa a
 // distância sob os pés. Nunca descontar uma eventual subida inicial.
 function observe(p,pts,result,id){
  if(p.mode!=='estimate')return
  for(const {i,pct} of pts){
   const z=p.zones[i],t=pct/100,x=p.c.L[i]*t
   const pointF0=4*z.f0*t*(1-t) // peso uniforme na projeção em repouso
   const loaded=Multi.ordinate(result.spans[i],x)
   check(Number.isFinite(pointF0)&&Number.isFinite(loaded),'Não foi possível obter a posição da conexão no cabo.')
   const move=Math.max(0,loaded-pointF0)
   if(z.id===null||pointF0+move>z.pointF0+z.move+1e-12){
    assign(z,pointF0,p.height,move,p.zlq+move,id,pct)
   }
  }
 }
 function finish(p){
  const zones=p.zones.map(z=>({...z}))
  let criticalNeed=null,criticalBalance=null
  for(const z of zones){
   if(z.need!==null&&(!criticalNeed||z.need>criticalNeed.need))criticalNeed=z
   if(z.balance!==null&&(!criticalBalance||z.balance<criticalBalance.balance))criticalBalance=z
  }
  const governing=zones.filter(z=>z.need!==null&&Math.abs(z.need-criticalNeed.need)<epsilon).map(z=>z.i)
  return {zones,critical:criticalBalance??criticalNeed,criticalNeed,criticalBalance,governing}
 }
 return {setup,observe,finish}
})()
