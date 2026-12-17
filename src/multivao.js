// Cabo elástico no plano vertical. Unidades kN e m, flecha positiva para baixo.
// O peso é uniforme na projeção. As posições são abscissas na configuração carregada.
const Multi=(()=>{
 const grids=[[10,25,50,75,90],[10,50,90],[50]]
 const limit=25000
 const sum=a=>a.reduce((x,y)=>x+y,0)
 const valid=(v,lo,hi)=>Number.isFinite(v)&&v>=lo&&v<=hi
 const code=i=>'V'+String(i+1).padStart(2,'0')
 const name=points=>points.map(p=>code(p.i)+' a '+String(p.pct).replace('.',',')+'%').join(' + ')||'Montagem'
 const family=points=>!points.length?'M0':points.length===1?'Q':points.every(p=>p.i===points[0].i)?'S1':'S2'
 function loadSpan(L,w,points){
  // V é a componente vertical (positiva para baixo na saída esquerda).
  const a=w*L/2+sum(points.map(p=>p.F*(1-p.pct/100)))
  const b=w*L/2+sum(points.map(p=>p.F*p.pct/100))
  const parts=[]
  let x=0,V=a,Y=0,Ymax=0,xmax=0
  function add(end){
   const d=end-x
   if(d>0){
    const u=w>0?Math.max(0,Math.min(d,V/w)):V>0?d:0
    const y=Y+u*(V-w*u/2)
    if(y>Ymax){Ymax=y;xmax=x+u}
    parts.push({x,d,V,Y})
    Y+=d*(V-w*d/2)
    V-=w*d
   }
   x=end
  }
  for(const p of points){add(L*(p.pct/100));V-=p.F}
  add(L)
  check(Math.abs(Y)<1e-8*Math.max(1,L)&&Math.abs(V+b)<1e-8,'Falha no equilíbrio vertical do vão.')
  return {L,w,a,b,parts,Ymax,xmax}
 }
 // Integral do comprimento sem deformação axial. Gauss de três pontos por subintervalo.
 // A subdivisão controla a variação da inclinação inclusive na montagem.
 const node=Math.sqrt(3/5)/2
 function natural(s,H,EA){
  let S=0
  for(const part of s.parts){
   const n=Math.max(1,Math.ceil(s.w*part.d/(.06*H)))
   check(n<=2000,'Inclinação excessiva para a integração. Confira a montagem e as unidades.')
   const d=part.d/n,step=s.w*d
   for(let j=0;j<n;j++){
    const v=part.V-step*(j+.5),l=v-step*node,r=v+step*node
    const A=Math.sqrt(H*H+l*l),B=Math.sqrt(H*H+v*v),C=Math.sqrt(H*H+r*r)
    S+=d/(18*H)*(5*A/(1+A/EA)+8*B/(1+B/EA)+5*C/(1+C/EA))
   }
  }
  return S
 }
 function setup({L,h,n,guide,EA,w,T0,P}){
  check(Array.isArray(L)&&L.length>0&&L.length<=24&&L.every(x=>valid(x,.1,100)),'O cálculo admite de 1 a 24 vãos entre 0,1 e 100 m. Para outras medidas use apenas o desenho.')
  check(Number.isInteger(n)&&valid(n,1,12)&&valid(h,0,999.999),'Use de 1 a 12 usuários no estudo e uma altura de base válida.')
  check(guide==='free'||guide==='fixed','Defina o comportamento do cabo nas guias. Atrito e travamento parcial exigem modelo específico.')
  check(valid(EA,100,100000),'Informe EA entre 100 e 100.000 kN.')
  check(valid(w,0,.5),'Informe peso entre 0 e 500 N/m.')
  check(valid(P,.01,50),'Informe força equivalente entre 0,01 e 50 kN por pessoa.')
  check(valid(T0,.01,100),'Informe pré-tração entre 0,01 e 100 kN. Se usar o exemplo, verifique o comprimento do maior vão.')
  check(T0>Math.max(...L)*w/2,'A pré-tração no apoio deve superar metade do peso do maior vão.')
  const initial=L.map(length=>{
   const s=loadSpan(length,w,[]),H=Math.sqrt((T0-s.a)*(T0+s.a))
   const S=natural(s,H,EA)
   return {s,H,S,f:s.Ymax/H}
  })
  return {L:L.slice(),h,n,guide,EA,w,T0,P,initial,S0:sum(initial.map(t=>t.S))}
 }
 function pointList(c,points){
  check(Array.isArray(points)&&points.length<=c.n,'Há mais cargas que pessoas conectadas.')
  const lists=c.L.map(()=>[])
  for(const p of points){
   check(p&&Number.isInteger(p.i)&&valid(p.i,0,c.L.length-1)&&valid(p.pct,.1,99.9),'Informe um vão existente e uma posição de 0,1 a 99,9% do vão.')
   lists[p.i].push({pct:p.pct,F:c.P})
  }
  lists.forEach(ps=>ps.sort((a,b)=>a.pct-b.pct))
  return lists
 }
 // H² muda ao atravessar a guia. Desconhecida escalar = menor H do grupo.
 // T² na saída direita de um vão iguala T² na entrada esquerda do próximo.
 // Um absorvedor terminal atua pela tração local do ramo conectado.
 // A abertura acrescenta comprimento natural ao grupo de vãos comunicantes.
 function deviceTravel(device,T){
  if(!device||T<device.start)return 0
  if(T>=device.end)return device.stroke
  return device.stroke*(T-device.start)/(device.end-device.start)
 }
 function group(spans,S0,EA,T0,device){
  const D=[0]
  for(let i=1;i<spans.length;i++)D.push(D[i-1]+spans[i-1].b**2-spans[i].a**2)
  const minD=Math.min(...D)
  for(let i=0;i<D.length;i++)D[i]-=minD
  const H=(u,i)=>Math.sqrt(u*u+D[i])
  const terminal=u=>device?.side==='right'?Math.hypot(H(u,spans.length-1),spans.at(-1).b):Math.hypot(H(u,0),spans[0].a)
  function residual(u){
   let S=0
   for(let i=0;i<spans.length;i++)S+=natural(spans[i],H(u,i),EA)
   return S-S0-(device?deviceTravel(device,terminal(u)):0)
  }
  let lo=0,hi=Math.max(1,T0*2)
  while(residual(hi)>0){
   hi*=2
   check(hi<1e7,'Sem intervalo de equilíbrio. Confira rigidez e forças.')
  }
  for(let j=0;j<55;j++){
   const u=(lo+hi)/2,r=residual(u)
   if(r>0)lo=u
   else hi=u
   if(hi-lo<1e-11*Math.max(1,u))break
  }
  const u=(lo+hi)/2
  // No patamar horizontal a abertura é a incógnita. A compatibilidade determina
  // o curso entre zero e o limite quando a tração é igual à de ativação.
  const plateau=device&&device.start===device.end&&Math.abs(terminal(u)-device.start)<1e-8
  check(plateau||Math.abs(residual(u))<=1e-9*S0,'Não foi possível fechar o comprimento natural do cabo.')
  return D.map((_,i)=>H(u,i))
 }
 function solve(c,points,device=null){
  if(device){
   check(['left','right'].includes(device.side)&&valid(device.start,.01,500)&&
    valid(device.end,device.start,500)&&valid(device.stroke,.001,5),'Confira a extremidade, as forças e o curso do absorvedor de linha.')
   check(c.T0<device.start,'A pré-tração alcança a força de ativação do absorvedor de linha.')
  }
  const lists=pointList(c,points)
  const ss=lists.map((ps,i)=>ps.length?loadSpan(c.L[i],c.w,ps):c.initial[i].s)
  const H=!points.length?c.initial.map(t=>t.H):c.guide==='free'?
   group(ss,c.S0,c.EA,c.T0,device):ss.map((s,i)=>lists[i].length?
    group([s],c.initial[i].S,c.EA,c.T0,i===(device?.side==='right'?ss.length-1:0)?device:null)[0]:c.initial[i].H)
  let balance=0
  const spans=ss.map((s,i)=>{
   const h=H[i],left=Math.hypot(h,s.a),right=Math.hypot(h,s.b),S=natural(s,h,c.EA)
   const f=s.Ymax/h
   balance+=S-c.initial[i].S
   check(Number.isFinite(f)&&h>0&&S>0,'Estado de cabo inválido.')
   return {...s,H:h,left,right,T:Math.max(left,right),S,f,f0:c.initial[i].f,deltaS:S-c.initial[i].S}
  })
  const bases=[]
  for(let i=0;i<=ss.length;i++){
   const l=spans[i-1],r=spans[i]
   if(l&&r&&c.guide==='free')check(Math.abs(l.right-r.left)<1e-8,'Incompatibilidade de tração na guia.')
   const Fx=(r?.H||0)-(l?.H||0), Fz=-((l?.b||0)+(r?.a||0))
   bases.push({Fx,Fz,My:c.h*Fx,R:Math.hypot(Fx,Fz)})
  }
  const length=sum(c.L),down=c.w*length+points.length*c.P
  let arm=0,moment=0
  for(let i=0;i<ss.length;i++){
   moment-=arm*bases[i].Fz
   for(const p of lists[i])moment-=p.F*(arm+ss[i].L*p.pct/100)
   arm+=ss[i].L
  }
  moment-=arm*bases.at(-1).Fz+c.w*length*length/2
  check(Math.abs(moment)<1e-8*Math.max(1,down*length),'Resíduo do momento global fora da tolerância.')
  const terminalT=device?.side==='right'?spans.at(-1).right:spans[0].left
  let travel=deviceTravel(device,terminalT)
  if(device&&device.start===device.end&&Math.abs(terminalT-device.start)<1e-8)
   travel=Math.min(device.stroke,Math.max(0,balance))
  balance-=travel
  check(Math.abs(sum(bases.map(b=>b.Fx)))<1e-7&&Math.abs(sum(bases.map(b=>b.Fz))+down)<1e-7&&Math.abs(balance)<=1e-9*c.S0,'Resíduo de força ou comprimento fora da tolerância.')
  return {spans,bases,balance,terminalT,travel,T:Math.max(...spans.map(s=>s.T)),f:Math.max(...spans.map(s=>s.f)),R:Math.max(...bases.map(b=>b.R))}
 }
 // Número de multiconjuntos de 0 a n pessoas. C(m+n,n) inclui a montagem.
 function size(m,n,distinct){
  if(distinct){
   if(n>m)return Infinity
   let k=1,total=1
   for(let i=1;i<=n;i++){k=k*(m-i+1)/i;total+=k}
   return Math.round(total)
  }
  let k=1
  for(let i=1;i<=n;i++)k=k*(m+i)/i
  return Math.round(k)
 }
 // Para cada vão, contar os arranjos de k cargas e combinar por total de pessoas.
 // Só precisamos distinguir os planos viáveis dos que excedem o limite da busca.
 function cappedSize(m,n,distinct,caps){
  let ways=Array(n+1).fill(0)
  ways[0]=1
  for(const cap of caps){
   const next=ways.slice()
   let local=1
   for(let k=1;k<=Math.min(cap,distinct?m:n);k++){
    // Combinações simples ou com repetição entre os m postos deste vão.
    local=local*(distinct?m-k+1:m+k-1)/k
    for(let j=k;j<=n;j++)next[j]=Math.min(limit+1,next[j]+ways[j-k]*local)
   }
   ways=next
  }
  return ways[n]?sum(ways):Infinity
 }
 function plan(c,mode,manual,distinct=false,edge=10,caps=null){
  if(caps!==null){
   check(Array.isArray(caps)&&caps.length===c.L.length&&c.L.every((_,i)=>
    Number.isInteger(caps[i])&&valid(caps[i],1,c.n)),
    'Informe uma lotação por vão, em números inteiros de 1 até o total de usuários.')
   check(sum(caps)>=c.n,'A soma das lotações por vão é menor que o total de usuários.')
   caps=caps.slice()
  }
  if(mode==='manual'){
   check(manual?.length,'Defina ao menos uma carga no caso dirigido.')
   const groups=pointList(c,manual)
   if(caps)groups.forEach((ps,i)=>check(ps.length<=caps[i],'O caso dirigido excede a lotação de '+code(i)+'.'))
   return {manual,count:2,caps}
  }
  let grid,count
  for(const g of grids){
   if(mode!=='auto'&&String(g.length)!==mode)continue
   count=caps?cappedSize(g.length,c.n,distinct,caps):size(g.length*c.L.length,c.n,distinct)
   if(count<=limit){grid=g;break}
  }
  check(grid,'A malha excede 25.000 casos ou faltam postos distintos. Escolha a malha automática ou informe as posições no caso dirigido.')
  if(grid.length>1){
   check(valid(edge,.1,24.9),'A posição próxima ao apoio deve ficar entre 0,1% e 24,9% do vão.')
   grid=[edge,...grid.slice(1,-1),Number((100-edge).toFixed(3))]
  }
  const sites=c.L.flatMap((_,i)=>grid.map(pct=>({i,pct})))
  return {grid,sites,distinct,count,caps}
 }
 function* situations(c,plan){
  yield []
  if(plan.manual){yield plan.manual;return}
  const pts=[],remaining=plan.caps?.slice()
  function* choose(from,count){
   if(!count){yield pts.slice();return}
   for(let j=from;j<plan.sites.length;j++){
    const site=plan.sites[j]
    if(remaining){
     if(!remaining[site.i])continue
     remaining[site.i]--
    }
    pts.push(site)
    yield* choose(j+(plan.distinct?1:0),count-1)
    pts.pop()
    if(remaining)remaining[site.i]++
   }
  }
  for(let k=1;k<=c.n;k++)yield* choose(0,k)
 }
 function* scan(c,plan,observe=null){
  const cases=[],byFamily={},spanPeaks=c.L.map(()=>({})),basePeaks=c.initial.concat([null]).map(()=>({})),peaks={}
  const peak=(obj,k,v,id,idx)=>{
   if(!obj[k]||v>obj[k].value+1e-10)obj[k]={value:v,id,idx}
  }
  for(const pts of situations(c,plan)){
   const id=cases.length,kind=family(pts),r=solve(c,pts)
   // Consumir o equilíbrio deste caso sem reter todos os perfis da malha.
   if(observe)observe(pts,r,id)
   const rec={id,kind,pts,T:r.T,f:r.f,R:r.R,guide:r.bases.length>2?Math.max(...r.bases.slice(1,-1).map(b=>b.R)):null}
   cases.push(rec)
   const key=kind+'-'+pts.length
   const cat=byFamily[key]??={kind,n:pts.length,count:0}
   cat.count++
   r.spans.forEach((s,i)=>{
    for(const k of ['T','f']){
     peak(spanPeaks[i],k,s[k],id,i)
     peak(peaks,k,s[k],id,i)
     peak(cat,k,s[k],id,i)
    }
   })
   r.bases.forEach((b,i)=>{
    const e=basePeaks[i]
    peak(e,'pos',b.Fx,id,i)
    peak(e,'neg',-b.Fx,id,i)
    peak(e,'z',-b.Fz,id,i)
    peak(e,'R',b.R,id,i)
    peak(peaks,'R',b.R,id,i)
    peak(cat,'R',b.R,id,i)
    if(i>0&&i<r.bases.length-1){
     peak(peaks,'guide',b.R,id,i)
     peak(cat,'guide',b.R,id,i)
    }
   })
   yield cases.length
  }
  check(cases.length===plan.count,'A análise foi interrompida antes de completar a malha.')
  return {c,plan,cases,byFamily,peaks,spanPeaks,basePeaks}
 }
 function ordinate(s,x){
  const part=s.parts.find(p=>x<=p.x+p.d)||s.parts.at(-1)
  const d=x-part.x
  return (part.Y+d*(part.V-s.w*d/2))/s.H
 }
 return {setup,solve,plan,scan,code,name,family,ordinate}
})()
