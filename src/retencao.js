// Primeira parada em trajetória vertical monotônica. Unidades kN, m, kg, kJ.
// Sem inércia própria da linha. O mesmo P atua em cada conexão simétrica.
const Fall=(()=>{
 const g=9.80665
 const positive=(x,max)=>Number.isFinite(x)&&x>0&&x<=max
 const equal=(x,y,tol=1e-7)=>Math.abs(x-y)<=tol
 const yuLine=()=>({start:2000*.0044482216152605,end:2000*.0044482216152605,stroke:.127,side:'left',lock:true})
 const e4=()=>({length:1.2,curve:[[0,2.6],[1.2,2.6]],reserveP:4})
 function geometry(c,points,a){
  check(positive(a.length,5)&&positive(a.dorsal,3)&&positive(a.body,3)&&
   a.harness>=0&&a.harness<=1&&a.margin>=1&&a.margin<=10,'Confira o comprimento, as alturas corporais, o cinturão e a margem mínima de 1 m.')
  check(a.space===null||a.space>=0&&a.space<=1000,'Informe uma distância disponível não negativa ou deixe o campo vazio.')
  check(points.length>0&&points.length<=c.n,'Selecione um caso com pessoas em queda.')
  const rest=Multi.solve(c,[])
  const sags=points.map(p=>{
   check(Number.isInteger(p.i)&&c.L[p.i]&&p.pct>=.1&&p.pct<=99.9,'Use uma posição válida no interior do vão.')
   return Multi.ordinate(rest.spans[p.i],c.L[p.i]*p.pct/100)
  })
  const initial=sags[0]
  check(sags.every(f=>equal(f,initial)),'As alturas locais de conexão são diferentes. Analise os usuários separadamente ou use dinâmica acoplada para o conjunto.')
  const rawAnchor=a.free==null?c.h-initial:a.dorsal+a.length-a.free
  const anchor=equal(rawAnchor,0,1e-10)?0:rawAnchor
  const fall=a.free==null?a.length+a.dorsal-anchor:a.free
  check(Number.isFinite(anchor)&&anchor>=0&&Number.isFinite(fall)&&fall>=-1e-9&&fall<=2*a.length+1e-9,
   'Geometria incompatível com a ligação vertical. Confira altura do cabo, engate e comprimento fechado. A conexão deve estar ao alcance e sobre o piso.')
  return {initial,anchor,height:anchor+initial,fall:Math.max(0,fall),factor:Math.max(0,fall)/a.length,
   available:a.space==null?null:a.space+anchor}
 }
 function clearance(geo,a,base,movement){
  check(positive(base,50)&&Number.isFinite(movement)&&movement>=0,'Verifique a ZLQ de referência e o movimento adicional da linha.')
  const required=base+movement
  return {required,belowFeet:Math.max(0,required-geo.anchor),balance:geo.available===null?null:geo.available-required}
 }
 function validateCurve(curve){
  check(Array.isArray(curve)&&curve.length>=2&&curve.length<=24&&curve[0][0]===0,'Use de 2 a 24 pontos da curva do conjunto, começando em zero de extensão.')
  curve.forEach(([x,f],i)=>{
   check(Number.isFinite(x)&&x>=0&&x<=5&&Number.isFinite(f)&&f>=0&&f<=50&&
    (!i||x>curve[i-1][0]&&f>=curve[i-1][1]),'A extensão deve crescer e a força não pode diminuir. Confira metros e kN. Um ramo de descarga exige outro modelo.')
  })
  check(curve.at(-1)[1]>0,'A curva precisa resistir ao alongamento.')
 }
 // Quadratura adaptativa de deslocamento por força com refinamento em mudanças de regime.
 function integrate(f,a,b){
  if(b<=a)return 0
  function step(l,r,fl,fm,fr,S,tol,depth){
   const mid=(l+r)/2,fa=f((l+mid)/2),fb=f((mid+r)/2)
   const A=(mid-l)*(fl+4*fa+fm)/6,B=(r-mid)*(fm+4*fb+fr)/6
   const diff=A+B-S
   if(Math.abs(diff)<=15*tol)return A+B+diff/15
   check(depth<26,'Integração de energia sem convergência. Confira a curva e as unidades.')
   return step(l,mid,fl,fa,fm,A,tol/2,depth+1)+step(mid,r,fm,fb,fr,B,tol/2,depth+1)
  }
  const fa=f(a),fb=f(b),fm=f((a+b)/2)
  return step(a,b,fa,fm,fb,(b-a)*(fa+4*fm+fb)/6,1e-7,0)
 }
 function solve(c,points,a){
  const geo=geometry(c,points,a)
  check(positive(a.mass,500),'Informe a massa total positiva por pessoa, incluindo ferramentas e equipamentos.')
  validateCurve(a.curve)
  const config={...c,h:geo.height}
  const w=a.mass*g/1000,cache=new Map()
  // Resolver novamente o equilíbrio com o curso axial disponível a cada valor de P.
  function cable(P,screen=false){
   if(cache.has(P))return cache.get(P)
   const r=Multi.solve({...config,P},P===0?[]:points,a.line)
   const dy=points.map(pt=>Multi.ordinate(r.spans[pt.i],c.L[pt.i]*pt.pct/100)-geo.initial)
   const together=dy.every(d=>equal(d,dy[0]))
   if(screen&&!together)return null
   check(together,'A linha se desloca de forma diferente sob os usuários. O balanço simultâneo exige movimentos iguais. Use dinâmica acoplada para este caso.')
   const value={P,y:Math.max(0,dy[0]),r}
   check(dy[0]>=-1e-7,'A conexão subiu durante o carregamento. É necessária análise com mudança de trajetória.')
   cache.set(P,value)
   return value
  }
  const y=P=>cable(P).y
  // Trabalho do cabo por pessoa = P Δy − integral de Δy dP.
  // Inclui a resposta do absorvedor de linha. Somar T × abertura de novo seria duplicação.
  let stored=0,integral=0,prevP=0,prevE=0,stop=null,last
  for(const [endE,endP] of a.curve){
   if(endP===prevP&&endE===prevE)continue
   const state=t=>{
    const P=prevP+t*(endP-prevP),e=prevE+t*(endE-prevE)
    const s=cable(P)
    const area=integral+integrate(y,prevP,P)
    const workLine=P*s.y-area,workPpe=stored+(P+prevP)*(e-prevE)/2
    const gravity=w*(geo.fall+e+s.y)
    return {...s,e,workLine,workPpe,gravity,residual:gravity-workLine-workPpe,area}
   }
   last=state(1)
   if(last.P>w&&last.residual<=1e-9){
    let lo=0,hi=1
    if(endP===prevP){
     const t=1+last.residual/((endP-w)*(endE-prevE))
     stop=state(Math.min(1,Math.max(0,t)))
    }else{
     for(let k=0;k<36;k++){
      const mid=(lo+hi)/2,s=state(mid)
      if(s.P<=w||s.residual>0)lo=mid
      else hi=mid
     }
     stop=state(hi)
    }
    break
   }
   stored=last.workPpe
   integral=last.area
   prevP=endP
   prevE=endE
  }
  check(stop,'O curso ou a curva do talabarte terminou antes da parada. Energia residual por pessoa de '+last.residual.toFixed(3).replace('.',',')+' kJ. Falta o comportamento posterior. Não extrapolar a força.')
  check(stop.P>w&&Math.abs(stop.residual)<1e-6&&stop.workLine>=-1e-6,'Falha ao conferir a primeira parada por energia.')
  const exhausted=s=>a.line&&!a.line.lock&&s.r.terminalT>a.line.end+1e-7
  check(!exhausted(stop),'O absorvedor do cabo chegou ao fim do trecho documentado antes da parada. Faltam dados de fim de curso.')
  const trace=Array.from(cache.values()).filter(x=>x.P<=stop.P).sort((x,y)=>x.P-y.P)
  for(let i=1;i<trace.length;i++){
   check(trace[i].y>=trace[i-1].y-1e-7&&trace[i].r.travel>=trace[i-1].r.travel-1e-7,
    'A resposta exige descarga ou inversão de movimento. O modelo monotônico não representa este caso.')
  }
  const fixed=a.length+a.body+a.harness+a.margin
  const model=clearance(geo,a,fixed+stop.e,stop.y)
  const reserveP=a.reserveP??a.curve.at(-1)[1]
  check(positive(reserveP,50)&&reserveP>=stop.P-1e-7,'A força de referência é inferior à parada calculada.')
  const limit=cable(reserveP,true)
  const reserveIssue=!limit?'Na força de referência os usuários têm movimentos diferentes. A comparação de curso total requer análise acoplada.':
   exhausted(limit)?'A força de referência exige dados do absorvedor da linha após o fim do curso.':''
  const reserve=reserveIssue?null:clearance(geo,a,fixed+a.curve.at(-1)[0],limit.y)
  return {geo,w,stop,model,reserve,reserveIssue,limit:reserve?limit:null,
   speed:Math.sqrt(2*g*geo.fall),total:geo.fall+stop.e+stop.y}
 }
 return {solve,geometry,clearance,integrate,e4,yuLine,validateCurve}
})()
