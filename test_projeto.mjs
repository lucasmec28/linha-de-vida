// Executar com node test_projeto.mjs. Medições em m e kg.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=name=>readFileSync(new URL('src/'+name,import.meta.url),'utf8')
const sources=['mecanica','multivao','projeto'].map(name=>read(name+'.js'))
const {Multi,Projeto,reference}=new Function(sources.join('\n')+'\nreturn {Multi,Projeto,reference}')()
const catalog=JSON.parse(read('catalogo-br.json'))
const mgo=catalog.find(p=>p.id==='ultra-usl005600108').queda
const expand=catalog.find(p=>p.id==='ultra-usl0056ex150').queda
const {EA,w}=reference
const cable=(L=[10],n=1,h=1.7,guide='free')=>Multi.setup({L,n,EA,w,h,guide,P:6,
 T0:Math.hypot(w*Math.max(...L)/.16,w*Math.max(...L)/2)})
const base=cable()
const input={height:1.9,dorsal:1.5,mass:100,ppe:mgo,mode:'estimate',spaces:[4]}
const cfg=(opts={},c=base)=>Projeto.setup(c,{...input,...opts})
const close=(a,b)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<1e-9,
 'Esperado '+b+', obtido '+a)
function scan(c,opts={},manual=null){
 const p=cfg(opts,c)
 const plan=Multi.plan(c,manual?'manual':'auto',manual,false,5)
 Array.from(Multi.scan(c,plan,(pts,r,id)=>Projeto.observe(p,pts,r,id)))
 return Projeto.finish(p)
}
const point=(pct,i=0)=>({pct,i})

// Vão central, flecha de montagem 2%, altura do olhal desde o piso.
// f = (wL²/8 + PL/4) / H com peso incluso.
const one=scan(base).critical
close(one.f0,.2)
close(one.pointLevel,1.7)
close(one.level,1.7)
close(one.free,.88)
close(one.freeMin,.68)
close(one.factor,.88/1.08)
close(one.factorMin,.68/1.08)
close(one.move,.5966450921518347-.2)
close(one.zlq,4.13+one.move)
close(one.need,4.13+.5966450921518347-1.9)
close(one.available,5.7)
close(one.balance,4-one.need)
assert.equal(one.pct,50)
assert.equal(one.id,3)

// A cota do piso não determina o braço de momento. Aumentar somente a
// cota do piso ao olhal reduz a queda e o espaço necessário na mesma medida.
const tallPost=scan(cable([10],1,3.4)).critical
assert.deepEqual(one,tallPost)
const above=scan(base,{height:2.1}).critical
close(above.free,one.free-.2)
close(above.need,one.need-.2)
close(above.move,one.move)
close(above.balance,one.balance+.2)

// Um caso dirigido próximo à guia. A referência da ZLQ é a posição
// examinada, enquanto o alcance e o fator máximo valem para todo o vão.
const pts=[point(10)]
const edge=scan(base,{},pts).critical
const f=Multi.ordinate(Multi.solve(base,pts).spans[0],1)
close(edge.pointF0,.072)
close(edge.pointLevel,1.828)
close(edge.level,1.7)
close(edge.move,f-.072)
close(edge.zlq,4.13+f-.072)
close(edge.need,4.13+f-1.9)
close(edge.balance,4-edge.need)
assert.equal(edge.pct,10)
assert.equal(edge.id,1)

// Descidas e ZLQ integrais não dependem da simulação estática. A medida
// total NÃO recebe nem a descida nem a parcela individual novamente.
const move={mode:'move',move:.5,source:'Relatório de ensaio'}
const documented=Projeto.finish(cfg(move)).critical
close(documented.zlq,4.63)
close(documented.need,2.93)
assert.equal(documented.id,null)
assert.equal(documented.pct,50)
const complete=scan(base,{...move,mode:'total',total:4.63}).critical
close(complete.zlq,documented.zlq)
close(complete.need,documented.need)
close(complete.balance,documented.balance)
assert.equal(complete.move,null)
assert.equal(complete.id,null)
const exact=scan(base,{...move,ppe:expand,spaces:[3.57]}).critical
close(exact.zlq,5.27)
close(exact.balance,0)

// O menor saldo pode ocorrer em outro vão que o de maior necessidade.
// Em um caso dirigido sem carga, a zona não herda uma folga fictícia.
const many=cable([8,12,6],2)
const all=scan(many,{spaces:[4,5,.5]})
assert.equal(all.zones.length,3)
assert.equal(all.critical.i,2)
assert.ok(all.critical.balance<0)
assert.equal(all.criticalBalance.i,2)
assert.equal(all.criticalNeed.i,1)
close(all.criticalNeed.f0,.24)
close(all.criticalNeed.free,.92)
close(all.criticalNeed.need,4.13+1.143964617747437-1.9)
const blank=scan(many,{spaces:null})
assert.equal(blank.critical.i,1)
assert.equal(blank.criticalBalance,null)
assert.equal(blank.critical.balance,null)
const directed=scan(many,{spaces:[null,0,3]},[point(95),point(5,1)])
assert.equal(directed.critical.i,1)
assert.equal(directed.zones[0].balance,null)
assert.equal(directed.zones[1].space,0)
assert.equal(directed.zones[2].need,null)
assert.equal(directed.zones[2].balance,null)
assert.equal(Projeto.finish(cfg()).critical,null)

// Contraste de todas as posições examinadas com a flecha carregada,
// diretamente pela equação dos momentos de uma viga biapoiada.
for(const guide of ['free','fixed']){
 const c=cable([6,12],2,0,guide),plan=Multi.plan(c,'auto',null,false,5)
 const p=cfg({spaces:[4,null]},c)
 const max=c.L.map(()=>0)
 Array.from(Multi.scan(c,plan,(pts,result,id)=>{
  Projeto.observe(p,pts,result,id)
  for(const {i,pct} of pts){
   const L=c.L[i],x=L*pct/100
   let moment=w*x*(L-x)/2
   for(const other of pts.filter(q=>q.i===i)){
    const u=L*other.pct/100
    moment+=c.P*Math.min(u,x)*(L-Math.max(u,x))/L
   }
   max[i]=Math.max(max[i],moment/result.spans[i].H)
  }
 }))
 for(const z of Projeto.finish(p).zones)close(z.need,mgo.zlq+max[z.i]-input.height)
}

// O ponto mais alto, nos olhais, também precisa ser alcançável.
assert.throws(()=>cfg({height:2.6}),/alcança os olhais/)
assert.throws(()=>cfg({height:.5}),/não alcança esse ponto/)
assert.throws(()=>cfg({height:1.6}),/Queda livre de 1,18 m.*fator.*Acima de 1/)
assert.throws(()=>cfg({height:.2,ppe:expand}),/proíbe fator 2/)
close(scan(base,{height:1.7,mass:60}).critical.factor,1)
const custom={...expand,length:2,zlq:5.5,maxFactor:2}
const low=scan(base,{height:-.1,ppe:custom}).critical
close(low.level,-.3)
close(low.free,3.8)
close(low.factor,1.9)
close(low.need,5.5+.5966450921518347+.1)
assert.throws(()=>cfg({height:1.6,ppe:{...custom,maxFactor:1}}),/limite/)
for(const mass of [NaN,59.99,100.01])assert.throws(()=>cfg({mass}),/massa por pessoa/)
for(const spaces of [[],[4,5],[-1],[NaN],[Infinity],[undefined],Array(1)])
 assert.throws(()=>cfg({spaces}),/obstáculo/)
for(const x of [
 {height:NaN},{dorsal:0},{ppe:null},{ppe:{...mgo,length:0}},{ppe:{...mgo,zlq:1}},
 {ppe:{...mgo,minKg:101}},{ppe:{...mgo,maxFactor:3}},{mode:'outro'},
 {...move,source:' '},{...move,move:NaN},{...move,move:-1},{...move,move:0},{...move,mode:'total',total:mgo.zlq},{ppe:{...mgo,zlq:1.09}},
 {...move,mode:'total',total:4},{...move,mode:'total',total:Infinity}
])assert.throws(()=>cfg(x))
console.log('Projeto V7 · Geometria, alcance, referências, ZLQ e envoltórias por vão conferidos.')
