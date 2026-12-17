import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
const core = read('src/mecanica.js')
const ctx = vm.createContext({fmt: (n, digits) => n.toFixed(digits).replace(".",",")})
vm.runInContext(core, ctx)
const {solveCase, targetK} = ctx
const near = (a,b,tol) => assert.ok(Number.isFinite(a) && Math.abs(a-b) < tol, a+' vs '+b)
const built = read('index.html')
assert.ok(built.includes(core))
assert.ok(!built.includes('{{CSS}}') && !built.includes('{{JS}}'))
new vm.Script(built.split('<script>')[1].split('</script>')[0])
// R-971, tabela 24, coluna da planilha. w é uma aproximação explicitada no exemplo.
for (const [K,T,f] of [[Infinity,18.94,.532],[4230,17.98,.561],[2388,17.36,.581],[708,15.05,.670]]) {
  const r = solveCase(10,K)
  near(r.T,T,.005)
  near(r.f,f,.0005)
}
let count=0
for (const L of [5,10,15]) {
  let last = solveCase(L, Infinity)
  for (let K=8262; K>=708; K-=6) {
    const next = solveCase(L,K)
    assert.ok(next.T < last.T && next.f > last.f)
    near(next.V*2+4,0,1e-10)
    near(Math.hypot(next.H,next.V),next.T,1e-10)
    near(next.dx*K,next.H,1e-10)
    near(targetK(L,next.f),K,1e-7)
    last=next
    count++
  }
}
const K=targetK(10,.6)
near(K,1639.586,.001)
near(solveCase(10,K).f,.6,1e-10)
near(solveCase(10,Infinity).H/K*1000,11.485,.001)
console.log('4 casos da tabela 24 e '+count+' combinações internas conferidas. Sem validação experimental.')
// Valores fictícios para teste unitário, sem associação a marca comercial.
const criterios=read('src/criterios.js')
assert.ok(built.includes(criterios))
vm.runInContext(criterios,ctx)
const {emKN,metaDeRuptura,compararFicha,lerFichas,tabelaComercial}=ctx
const caso={acao:18,fs:2,chave:'caso-teste',semMajoracao:true}
const exemplo={tipo:'minima',modelo:'Teste',documento:'Dado fictício',valor:40,unidade:'kN',compativel:true,chave:caso.chave}
const comparar=(f={},c={})=>compararFicha({...exemplo,...f},{...caso,...c})
const adm={tipo:'admissivel',valor:20,fsIncluso:2}
const ambas={tipo:'dupla',valor:40,limite:19}
const olhal={tipo:'eficiencia',valor:50,eta:80}
near(emKN(1000,'kgf'),9.80665,1e-8)
near(emKN(1,'tf'),9.80665,1e-8)
assert.throws(()=>emKN(20,'kg'))
assert.throws(()=>metaDeRuptura(10,1.99))
assert.throws(()=>metaDeRuptura(-20,2))
assert.equal(comparar().capacidade,20)
assert.equal(comparar({eta:80}).capacidade,20)
assert.equal(comparar(adm).capacidade,20)
assert.equal(comparar({...adm,fsIncluso:4}).capacidade,20)
assert.equal(comparar(ambas).capacidade,19)
assert.equal(comparar({...ambas,limite:23}).capacidade,20)
assert.equal(comparar(olhal).capacidade,20)
assert.equal(comparar({}, {acao:20}).status,'Candidata')
assert.equal(comparar({}, {acao:20.000001}).status,'Insuficiente')
assert.equal(comparar({}, {acao:20.000001}).uso>1,true)
assert.equal(comparar({valor:38}, {fs:2.5}).status,'Insuficiente')
for(const invalida of [{tipo:'prova'},{tipo:'incerta'},{tipo:'admissivel'},{...adm,fsIncluso:1.9},{tipo:'eficiencia'},{...olhal,eta:101},{...ambas,limite:45},{compativel:false},{chave:'outro'},{documento:''}]){
  const result=comparar(invalida)
  assert.equal(result.status,'Pendente')
  assert.equal(result.uso,null)
  assert.equal(result.capacidade,null)
}
assert.equal(comparar({}, {semMajoracao:false}).status,'Pendente')
const banco=JSON.parse(read('src/catalogo-br.json'))
const lista=tabelaComercial(banco)
assert.equal(lista.length,3)
near(lista[0].ruptura,36.82397075,1e-7)
near(lista[1].prova,18.1,1e-7)
const receber=f=>lerFichas(JSON.stringify({formato:'terminacoes-1',fichas:[f]}))[0]
assert.equal(receber(exemplo).compativel,false)
assert.equal(receber(exemplo).chave,null)
assert.throws(()=>receber({...exemplo,unidade:'kg'}))
assert.throws(()=>receber({...exemplo,...olhal,eta:120}))
assert.throws(()=>receber({...exemplo,tipo:'outra'}))
assert.throws(()=>lerFichas(JSON.stringify(banco)))
console.log('Seleção verificada. Ruptura, limite incluído, eficiência, prova, unidade, origem, mudança de caso e importação.')
const triagem=read('src/triagem.js')
assert.ok(built.includes(triagem))
vm.runInContext(triagem,ctx)
const referencias=JSON.parse(read('src/montagens.json'))
const {avaliarReferencia,restricoesSistema}=ctx
const item=id=>referencias.find(p=>p.id===id)
assert.equal(referencias.length,14)
for (const p of referencias){
 for(const c of [null,caso,{...caso,externo:true,kit:'outro',confirmaKit:true}]){
  assert.equal(avaliarReferencia(p,c).capacidade,null)
 }
}
const testeCaso={...caso,acao:14,externo:true,confirmaKit:true,kit:'57252'}
for(const p of referencias.filter(p=>p.id!=='tr-193837')){
 assert.equal(avaliarReferencia(p,testeCaso).capacidade,null)
}
const t=item('tr-193837')
assert.equal(avaliarReferencia(t,testeCaso).capacidade,15)
assert.equal(avaliarReferencia(t,{...testeCaso,kit:'57262',fs:3}).capacidade,10)
assert.equal(avaliarReferencia(t,{...testeCaso,confirmaKit:false}).capacidade,null)
assert.equal(avaliarReferencia(t,{...testeCaso,semMajoracao:false}).capacidade,null)
assert.equal(avaliarReferencia(t,{...testeCaso,acao:15.0001}).status,'Insuficiente')
const consultas=(id,L,n,interfaceTipo='geral',abs=1)=>restricoesSistema(item(id),{L,n},interfaceTipo,abs)
assert.equal(consultas('bonier-loop',[15,15,15,5],4).length,0)
assert.equal(consultas('bonier-loop',[15,15,15,5.001],4).length,1)
assert.equal(consultas('bonier-loop',[15,15,15,5.001],4,'geral',2).length,0)
assert.equal(consultas('bonier-loop',[10,10],3,'telha').length,0)
assert.equal(consultas('bonier-loop',[10,10.001],4,'telha').length,2)
assert.equal(consultas('xenon',[9.1,9.1],3).length,1)
assert.equal(consultas('xenon',[9.1,9.1],3,'geral',2).length,0)
assert.equal(consultas('3m-ms',[9,9],2,'geral',2).length,0)
assert.equal(consultas('3m-ms',[9.5],3).length,4)
console.log('Filtros de catálogo, força sem majoração, FS e restrições por sistema conferidos.')
