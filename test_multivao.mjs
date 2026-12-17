// Executar com node test_multivao.mjs. Unidades em kN e m.
// X vai da primeira à última base. Z é positivo para cima. A flecha é positiva para baixo.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const ler = nome => readFileSync(new URL(nome, import.meta.url), 'utf8')
const mecanica = ler('src/mecanica.js')
const multivao = ler('src/multivao.js')
const Multi = new Function(mecanica + '\n' + multivao + '\nreturn Multi')()

const soma = lista => lista.reduce((a, b) => a + b, 0)
const perto = (valor, alvo, onde, tolerancia = 1e-6) => {
  assert.ok(Number.isFinite(valor) && Math.abs(valor - alvo) <= tolerancia,
    `${onde} — esperado ${alvo}, obtido ${valor}, tolerância ${tolerancia}`)
}

const w = 0.0065
const padrao = {
  L: [8, 12, 6], h: 1.2, n: 3, EA: 64.8 * 64.18, P: 4, w,
  T0: Math.hypot(w * 12 / 0.16, w * 12 / 2)
}

// Referências externas ao código JS. Primitiva analítica após V = H senh(u),
// calculada no mpmath a 60 dígitos e conferida por quadratura adaptativa e
// solução simultânea no SciPy. Cada linha de vão contém H, Tesq, Tdir, f e x da flecha máxima.
// A última linha de cada configuração contém Fx nas bases B1 a B4.
const casos = [
  {
    nome: 'A · duas cargas coincidentes no meio de V2',
    pontos: [{ i: 1, pct: 50 }, { i: 1, pct: 50 }],
    free: [
      [24.327771158594, 24.327785052177, 24.327785052177, 0.002137474891, 4],
      [23.990156409347, 24.327785052177, 24.327785052177, 1.005287318202, 6],
      [24.327777237038, 24.327785052177, 24.327785052177, 0.001202329326, 3],
      [24.327771158594, -0.337614749247, 0.337620827691, -24.327777237038]
    ],
    fixed: [
      [0.488365897663, 0.489057511955, 0.489057511955, 0.106477541222, 4],
      [30.870976780621, 31.134076642638, 31.134076642638, 0.781219207004, 6],
      [0.488668599360, 0.489057511955, 0.489057511955, 0.059856516335, 3],
      [0.488365897663, 30.382610882959, -30.382308181262, -0.488668599360]
    ]
  },
  {
    nome: 'B · cargas separadas em V1, máximo entre as cargas',
    pontos: [{ i: 0, pct: 75 }, { i: 0, pct: 25 }],
    free: [
      [16.308684340078, 16.798269580653, 16.798269580653, 0.493724682635, 4],
      [16.798224308072, 16.798269580653, 16.798269580653, 0.006965021889, 6],
      [16.798258262520, 16.798269580653, 16.798269580653, 0.001741251953, 3],
      [16.308684340078, 0.489539967994, 0.000033954447, -16.798258262520]
    ],
    fixed: [
      [25.019269427230, 25.341123074409, 25.341123074409, 0.321831939315, 4],
      [0.487500000000, 0.489057511955, 0.489057511955, 0.240000000000, 6],
      [0.488668599360, 0.489057511955, 0.489057511955, 0.059856516335, 3],
      [25.019269427230, -24.531769427230, 0.001168599360, -0.488668599360]
    ]
  },
  {
    nome: 'C · cargas de ambos os lados da guia B2',
    pontos: [{ i: 0, pct: 90 }, { i: 1, pct: 10 }],
    free: [
      [12.427659554370, 12.434958705171, 12.945833229241, 0.233247458004, 7.2],
      [12.423859183012, 12.945833229241, 12.431612847870, 0.351108293787, 1.2],
      [12.431597554189, 12.431612847870, 12.431612847870, 0.002352875395, 3],
      [12.427659554370, -0.003800371358, 0.007738371177, -12.431597554189]
    ],
    fixed: [
      [13.911419119767, 13.917940146653, 14.376211528975, 0.208369827337, 7.2],
      [13.207213674033, 13.699372760516, 13.214507710527, 0.330283139780, 1.2],
      [0.488668599360, 0.489057511955, 0.489057511955, 0.059856516335, 3],
      [13.911419119767, -0.704205445734, -12.718545074674, -0.488668599360]
    ]
  },
  {
    nome: 'D · três cargas assimétricas',
    pontos: [{ i: 0, pct: 13 }, { i: 1, pct: 37 }, { i: 2, pct: 81 }],
    free: [
      [17.483237295492, 17.831310168647, 17.491760984260, 0.208355279885, 1.04],
      [17.303560943646, 17.491760984260, 17.370105996524, 0.652922877366, 4.44],
      [17.352606780553, 17.370105996524, 17.656084003269, 0.213893298392, 4.86],
      [17.483237295492, -0.179676351846, 0.049045836906, -17.352606780553]
    ],
    fixed: [
      [15.064407567249, 15.467010420641, 15.074299033527, 0.241810026962, 1.04],
      [18.633197137195, 18.808097100812, 18.695009937242, 0.606331308407, 4.44],
      [17.022372043147, 17.040210392636, 17.331632647425, 0.218042837425, 4.86],
      [15.064407567249, 3.568789569946, -1.610825094048, -17.022372043147]
    ]
  }
]

// Integração independente por Simpson. Cada intervalo usa somente o esforço
// cortante do próprio trecho, inclusive nas laterais dos saltos de força.
function comprimentoNatural(L, H, cargas, { w, EA, P }) {
  const cortes = [...new Set([0, ...cargas, L])].sort((a, b) => a - b)
  const V0 = w * L / 2 + P * soma(cargas.map(x => 1 - x / L))
  let S = 0
  for (let j = 1; j < cortes.length; j++) {
    const a = cortes[j - 1], b = cortes[j]
    const c = V0 - P * cargas.filter(x => x <= a).length
    const passo = (b - a) / 64
    for (let k = 0; k <= 64; k++) {
      const V = c - w * (a + k * passo)
      const peso = k === 0 || k === 64 ? 1 : k % 2 ? 4 : 2
      S += peso * passo / 3 * Math.hypot(1, V / H) / (1 + Math.hypot(V, H) / EA)
    }
  }
  return S
}

function conferirFisica(c, pontos, r, nome) {
  const { L, w, h, P, T0 } = c
  const total = soma(L)
  const x = [0]
  for (const vao of L) x.push(x.at(-1) + vao)
  assert.equal(r.spans.length, L.length)
  assert.equal(r.bases.length, x.length)
  perto(soma(r.bases.map(b => b.Fx)), 0, nome + ' ΣFx', 1e-9)
  perto(soma(r.bases.map(b => b.Fz)), -w * total - P * pontos.length, nome + ' ΣFz', 1e-9)
  const momento = w * total ** 2 / 2 + P * soma(pontos.map(p => x[p.i] + L[p.i] * p.pct / 100))
  perto(soma(r.bases.map((b, i) => b.My - x[i] * b.Fz)), momento, nome + ' ΣMy', 1e-8)
  r.bases.forEach((b, i) => {
    perto(b.My, h * b.Fx, nome + ' My B' + (i + 1))
    perto(b.R, Math.hypot(b.Fx, b.Fz), nome + ' R B' + (i + 1))
  })

  let saldo = 0
  r.spans.forEach((s, i) => {
    const tag = nome + ' V' + (i + 1)
    const l = L[i]
    const cargas = pontos.filter(p => p.i === i).map(p => l * p.pct / 100)
    const H0 = Math.sqrt(T0 ** 2 - (w * l / 2) ** 2)
    const S0 = comprimentoNatural(l, H0, [], c)
    const S = comprimentoNatural(l, s.H, cargas, c)
    saldo += S - S0
    perto(s.f0, w * l ** 2 / (8 * H0), tag + ' flecha inicial')
    perto(c.initial[i].S, S0, tag + ' comprimento inicial', 1e-8)
    perto(s.S, S, tag + ' comprimento final', 1e-8)
    perto(s.deltaS, S - S0, tag + ' variação do comprimento', 1e-8)
    if (c.guide === 'fixed') perto(S, S0, tag + ' conservação local', 1e-8)
    if (c.guide === 'free' && i) perto(s.left, r.spans[i - 1].right, tag + ' continuidade de T', 1e-9)
    // O diagrama de momentos da viga simplesmente apoiada dá a ordenada multiplicada por H.
    for (const u of [0, ...cargas, l / 3, s.xmax, l]) {
      const M = w * u * (l - u) / 2 +
        P / l * soma(cargas.map(a => Math.min(a, u) * (l - Math.max(a, u))))
      perto(Multi.ordinate(s, u), M / s.H, tag + ' ordenada em ' + u)
    }
    perto(Multi.ordinate(s, s.xmax), s.f, tag + ' flecha máxima')
  })
  perto(saldo, 0, nome + ' conservação global', 1e-8)
  perto(r.balance, saldo, nome + ' resíduo', 1e-8)
  perto(r.T, Math.max(...r.spans.flatMap(s => [s.left, s.right])), nome + ' pico de tração')
  perto(r.f, Math.max(...r.spans.map(s => s.f)), nome + ' pico de flecha')
  perto(r.R, Math.max(...r.bases.map(b => b.R)), nome + ' pico de resultante')
}

for (const guide of ['free', 'fixed']) {
  const c = Multi.setup({ ...padrao, guide })
  const espelho = Multi.setup({ ...padrao, guide, L: [...padrao.L].reverse() })
  const inicial = Multi.solve(c, [])
  conferirFisica(c, [], inicial, 'Montagem ' + guide)
  for (const s of inicial.spans) {
    perto(s.left, padrao.T0, 'Pré-tração à esquerda')
    perto(s.right, padrao.T0, 'Pré-tração à direita')
  }

  for (const caso of casos) {
    const nome = caso.nome + (guide === 'free' ? ' passante' : ' travado')
    const r = Multi.solve(c, caso.pontos)
    conferirFisica(c, caso.pontos, r, nome)
    const invertidos = caso.pontos.map(p => ({ i: c.L.length - 1 - p.i, pct: 100 - p.pct }))
    const inv = Multi.solve(espelho, invertidos)
    conferirFisica(espelho, invertidos, inv, nome + ' espelhado')
    r.spans.forEach((s, i) => {
      const tag = nome + ' V' + (i + 1)
      const oposto = inv.spans.at(-1 - i)
      const campos = ['H', 'left', 'right', 'f', 'xmax']
      campos.forEach((campo, j) => perto(s[campo], caso[guide][i][j], tag + ' ' + campo))
      perto(s.left, oposto.right, tag + ' espelho Tesq')
      perto(s.right, oposto.left, tag + ' espelho Tdir')
      perto(s.H, oposto.H, tag + ' espelho H')
      perto(s.f, oposto.f, tag + ' espelho f')
      perto(s.xmax + oposto.xmax, s.L, tag + ' espelho x')
    })
    r.bases.forEach((b, i) => {
      const tag = nome + ' B' + (i + 1)
      const oposta = inv.bases.at(-1 - i)
      perto(b.Fx, caso[guide].at(-1)[i], tag + ' Fx')
      perto(b.Fx, -oposta.Fx, tag + ' espelho Fx')
      perto(b.Fz, oposta.Fz, tag + ' espelho Fz')
      perto(b.My, -oposta.My, tag + ' espelho My')
    })
  }
}

// Caso exato sem peso. Triângulo 7–24–25 no primeiro vão, segundo vão reto.
// Para T = 10, a carga é 2 T × 7/25. A pré-tração resulta de igualar comprimentos
// naturais do vão carregado (travado) ou dos dois em conjunto (passante).
for (const guide of ['free', 'fixed']) {
  const T0 = guide === 'free' ? 40 / 7 : 1.6
  const c = Multi.setup({ L: [12, 12], h: 1.2, n: 1, guide, EA: 200, w: 0, P: 5.6, T0 })
  const pontos = [{ i: 0, pct: 50 }]
  const r = Multi.solve(c, pontos)
  conferirFisica(c, pontos, r, 'Sem peso ' + guide)
  perto(r.spans[0].H, 9.6, 'H exato')
  perto(r.spans[0].T, 10, 'T exata')
  perto(r.spans[0].f, 1.75, 'Flecha exata')
  perto(r.spans[1].f, 0, 'Vão sem carga')
  perto(r.spans[1].H, guide === 'free' ? 10 : 1.6, 'Tração do segundo vão')
}

// IRSST R-971 (Galy e Lan, 2017), tabela 26, p. 58, E-R-10-B, quatro vãos.
// DOI 10.70010/XOZR8078. Comparação numérica na resolução da coluna SAP2000.
// A meia unidade da última casa publicada se aplica apenas a este confronto.
const irsst = Multi.setup({
  ...padrao, guide: 'free', n: 1, L: [10, 10, 10, 10], T0: Math.hypot(w * 10 / 0.16, w * 10 / 2)
})
const carga = [{ i: 0, pct: 50 }]
const referencia = Multi.solve(irsst, carga)
conferirFisica(irsst, carga, referencia, 'IRSST')
perto(referencia.T, 11.7, 'IRSST tração SAP2000', 0.05)
perto(referencia.f, 0.87, 'IRSST flecha SAP2000', 0.005)

console.log('Quatro casos de três vãos e seus espelhos, montagem e solução exata sem peso verificados nos dois regimes.')
console.log(`IRSST R-971, tabela 26. Tração de ${referencia.T.toFixed(6)} kN e flecha de ${referencia.f.toFixed(6)} m. Comparação numérica, sem validação experimental.`)

// A busca usa combinações de posições, sem recontar permutações de usuários iguais.
function varrer(config, modo, distintos=false, borda=10, pontos=null){
  const plano=Multi.plan(config,modo,pontos,distintos,borda)
  const iter=Multi.scan(config,plano)
  let v=iter.next()
  while(!v.done)v=iter.next()
  return v.value
}
const dois=Multi.setup({...padrao,guide:'free',n:2})
const estudo=varrer(dois,'auto')
assert.equal(estudo.cases.length,136)
assert.equal(estudo.byFamily['S1-2'].count,45)
assert.equal(estudo.byFamily['S2-2'].count,75)
assert.equal(new Set(estudo.cases.map(v=>Multi.name(v.pts))).size,136)
perto(estudo.peaks.T.value,24.327785052177,'Máximo da malha')
perto(estudo.peaks.guide.value,7.510311,'Máximo em guia')
for(const [i,p] of estudo.basePeaks.entries()){
  const todos=estudo.cases.map(r=>Multi.solve(dois,r.pts).bases[i])
  perto(p.R.value,Math.max(...todos.map(b=>b.R)),'Envoltória de resultante')
  perto(p.pos.value,Math.max(...todos.map(b=>b.Fx)),'Envoltória Fx máx.')
  perto(-p.neg.value,Math.min(...todos.map(b=>b.Fx)),'Envoltória Fx mín.')
  perto(-p.z.value,Math.min(...todos.map(b=>b.Fz)),'Envoltória Fz mín.')
  perto(todos[p.R.id].R,p.R.value,'Caso crítico reproduzido')
}
const distintos=varrer(dois,'3',true)
assert.equal(distintos.cases.length,46)
assert.equal(distintos.byFamily['S1-2'].count,9)
assert.equal(distintos.byFamily['S2-2'].count,27)
const mesmoVao=distintos.cases.filter(a=>a.kind==='S1').map(a=>Multi.solve(dois,a.pts).bases[1].R)
perto(Math.max(...mesmoVao),5.750916,'Postos distintos no mesmo vão')
perto(distintos.basePeaks[1].R.value,7.265001,'Postos em vãos distintos')
assert.equal(distintos.cases[distintos.basePeaks[1].R.id].kind,'S2')
assert.equal(estudo.cases[estudo.basePeaks[1].R.id].kind,'S1')
const proximo=varrer(dois,'3',false,5)
perto(proximo.basePeaks[1].R.value,8.034376,'Mudança da posição junto à guia')
const tres=Multi.setup({...padrao,guide:'fixed'})
const dirigido=varrer(tres,'manual',false,10,casos[3].pontos)
assert.equal(dirigido.cases.length,2)
assert.equal(dirigido.cases[1].kind,'S2')
assert.equal(varrer(tres,'1').cases.length,20)
const grande=Multi.setup({...padrao,L:Array(24).fill(6),n:4,guide:'free'})
assert.equal(Multi.plan(grande,'auto').count,20475)
assert.throws(()=>Multi.plan(grande,'5'))
assert.throws(()=>Multi.plan(dois,'3',null,false,25))
assert.throws(()=>Multi.plan(dois,'manual',[]))
assert.throws(()=>Multi.solve(dois,[{i:0,pct:0}]))
assert.throws(()=>Multi.solve(dois,[{i:3,pct:50}]))
assert.throws(()=>Multi.solve(dois,casos[3].pontos))
for(const invalido of [{guide:'unknown'},{T0:.02},{w:-1},{P:0},{EA:NaN},{n:1.2},{L:[]}]){
  assert.throws(()=>Multi.setup({...padrao,guide:'free',...invalido}))
}
console.log('Malha de posições, cargas simultâneas, casos dirigidos, envoltórias por apoio e bloqueios verificados.')

// Enumeração independente. Distribuir usuários identificados pelos postos e só
// depois eliminar permutações e aplicar as restrições de ocupação.
function enumerar(n,locais,limites,distintos){
  const esperados=new Set()
  for(let k=0;k<=n;k++){
    for(let chave=0;chave<locais.length**k;chave++){
      const indices=Array.from({length:k},(_,j)=>Math.floor(chave/locais.length**j)%locais.length)
      if(distintos&&new Set(indices).size!==k)continue
      const pts=indices.sort((a,b)=>a-b).map(j=>locais[j])
      if(limites.every((cap,i)=>pts.filter(p=>p.i===i).length<=cap))esperados.add(Multi.name(pts))
    }
  }
  return esperados
}
for(const distintos of [false,true]){
  const caps=[1,2,1]
  const plano=Multi.plan(tres,'3',null,distintos,5,caps)
  const esperado=enumerar(tres.n,plano.sites,caps,distintos)
  assert.equal(plano.count,esperado.size)
  caps[0]=3
  assert.deepEqual(plano.caps,[1,2,1])
  const vistos=new Set()
  const iter=Multi.scan(tres,plano,(pts,r,id)=>{
    assert.equal(id,vistos.size)
    assert.equal(pts.length===0,id===0)
    assert.equal(r.spans.length,tres.L.length)
    assert.equal(r.bases.length,tres.L.length+1)
    perto(r.T,Multi.solve(tres,pts).T,'Resultado entregue ao observador')
    vistos.add(Multi.name(pts))
  })
  let passo=iter.next()
  while(!passo.done)passo=iter.next()
  assert.deepEqual(vistos,esperado)
  assert.equal(passo.value.cases.length,esperado.size)
  assert.deepEqual(plano.caps,[1,2,1])
}
assert.equal(estudo.plan.caps,null)
const pontosManuais=[{i:0,pct:20},{i:0,pct:80},{i:1,pct:50}]
assert.throws(()=>Multi.plan(tres,'manual',pontosManuais,false,5,[1,2,1]),/V01/)
const manualLimitado=Multi.plan(tres,'manual',pontosManuais,false,5,[2,1,1])
assert.equal(manualLimitado.count,2)
assert.deepEqual(manualLimitado.caps,[2,1,1])
assert.deepEqual([...Multi.scan(tres,manualLimitado)],[1,2])
for(const caps of [[],[1,1],[1,1,1,1],[1,0,3],[1,2.5,1],[4,2,1],[1,'2',1],[1,,2],false]){
  assert.throws(()=>Multi.plan(tres,'auto',null,false,5,caps),/lotação/)
}
const seis=Multi.setup({...padrao,L:Array(6).fill(8),n:4,guide:'free'})
assert.equal(Multi.plan(seis,'auto').grid.length,3)
const restrito=Multi.plan(seis,'auto',null,false,5,[1,1,1,1,1,1])
assert.equal(restrito.grid.length,5)
assert.equal(restrito.count,1+6*5+15*25+20*125+15*625)
// Três postos por vão seriam seis ao todo, mas só quatro estão disponíveis
// quando um vão admite uma única pessoa. Não reduzir a lotação silenciosamente.
const cinco=Multi.setup({...padrao,L:[6,8],n:5,guide:'fixed'})
assert.throws(()=>Multi.plan(cinco,'3',null,true,5,[1,4]),/postos distintos/)
assert.throws(()=>Multi.plan(cinco,'auto',null,false,5,[1,3]),/soma/)
assert.equal(Multi.plan(cinco,'auto',null,true,5,[1,4]).grid.length,5)
console.log('Lotações por vão, contagem independente, posições dirigidas e observação de cada equilíbrio verificadas.')
