// Executar com node test_retencao.mjs. Grandezas em kN, m, kg, s e kJ.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const fontes = ['mecanica', 'multivao', 'retencao'].map(nome =>
  readFileSync(new URL(`src/${nome}.js`, import.meta.url), 'utf8'))
const { Multi, Fall } = new Function(fontes.join('\n') + '\nreturn { Multi, Fall }')()

function perto(valor, alvo, onde, tolerancia = 1e-6) {
  assert.ok(Number.isFinite(valor) && Math.abs(valor - alvo) <= tolerancia,
    `${onde} — esperado ${alvo}, obtido ${valor}, tolerância ${tolerancia}`)
}

const w = 0.0065
const entrada = {
  L: [10], h: 1.7, n: 2, guide: 'free', EA: 4158.864, P: 4, w,
  T0: Math.hypot(w * 10 / 0.16, w * 10 / 2)
}
const cabo = Multi.setup(entrada)
const epi = { ...Fall.e4(), mass: 100, dorsal: 1.5, body: 1.5, harness: 0, margin: 1, space: 4 }
const ponto = (pct, i = 0) => ({ pct, i })
const um = [ponto(50)]
const dois = [ponto(50), ponto(50)]
const queda = (opcoes = {}, pontos = um, c = cabo) => Fall.solve(c, pontos, { ...epi, ...opcoes })
const yu = Fall.yuLine()
const rampa = { side: 'left', start: 8, end: 18, stroke: 0.2, lock: true }

perto(cabo.S0, 10.009677632564, 'Comprimento natural na montagem', 1e-9)
perto(yu.start, 8.896443230521, 'Conversão das 2.000 lbf em kN', 1e-10)
assert.equal(yu.start, yu.end)
assert.equal(yu.lock, true)

// Referência independente para carga central. Resolvida em Python com Brent em T,
// H² = T² − [(nP+wL)/2]², f = (wL²/8+nPL/4)/H. Integração de Gauss com 12
// pontos em meio vão e quadratura adaptativa do trabalho, dividida na ativação
// e no fim do curso terminal. O curso acrescenta comprimento natural ao cabo.
// Cada linha contém T, H, curso da linha, descida local, trabalho por pessoa,
// abertura individual, ZLQ da parada e ZLQ de referência desde a conexão inicial.
const referencias = [
  ['Sem absorvedor de linha', null, um,
    14.130104675281, 14.067135525202, 0, 0.267845780558, 0.233417821936,
    0.744779283135, 4.712625063693, 5.228957496003],
  ['Sem absorvedor de linha', null, dois,
    23.038271201206, 22.887373892395, 0, 0.371548752666, 0.314236883121,
    0.757672732580, 4.829221485246, 5.351384469111],
  ['Yu em abertura parcial', yu, um,
    8.896443230521, 8.796086965457, 0.080091580722, 0.548202015947, 0.793143008150,
    0.568911017065, 4.817113033012, 5.609609837828],
  ['Yu travado ao fim do curso', yu, dois,
    14.308679581208, 14.064432271076, 0.127, 0.730094421721, 0.679179667681,
    0.749441207901, 5.179535629622, 5.673779623948],
  ['Linha com resistência crescente', rampa, um,
    10.355130677855, 10.269039638908, 0.047102613557, 0.440882714588, 0.549832308445,
    0.654172199611, 4.795054914199, 5.513252847275],
  ['Linha com resistência crescente', rampa, dois,
    14.326297648666, 14.082355913276, 0.126525952973, 0.728910622666, 0.821156668694,
    0.661048187733, 5.089958810398, 5.834597431701]
]

for (const [nome, line, pontos, T, H, curso, dy, trabalho, e, zlq, reserva] of referencias) {
  const n = pontos.length
  const ver = (valor, alvo, grandeza) => perto(valor, alvo, `${nome} · ${n} × 100 kg · ${grandeza}`)
  const { stop: s, model, reserve, geo, speed, total } = queda({ line }, pontos)
  ver(geo.initial, 0.2, 'flecha inicial')
  ver(geo.anchor, 1.5, 'altura local')
  ver(geo.fall, 1.2, 'queda livre')
  ver(geo.factor, 1, 'fator de queda')
  ver(speed, Math.sqrt(2 * 9.80665 * 1.2), 'velocidade antes do tensionamento')
  ver(s.P, 2.6, 'força individual')
  ver(s.r.T, T, 'tração máxima')
  ver(s.r.travel, curso, 'abertura terminal')
  ver(s.r.spans[0].S, cabo.S0 + curso, 'compatibilidade')
  ver(s.r.f, 0.2 + dy, 'flecha final')
  ver(s.y, dy, 'descida local')
  ver(s.e, e, 'abertura individual')
  ver(total, 1.2 + dy + e, 'deslocamento até a parada')
  ver(s.workLine, trabalho, 'trabalho da linha por pessoa')
  ver(s.workPpe, 2.6 * e, 'trabalho do EPI por pessoa')
  ver(s.gravity, 0.980665 * total, 'trabalho do peso por pessoa')
  ver(s.gravity - s.workLine - s.workPpe, 0, 'balanço de energia')
  for (const [j, base] of s.r.bases.entries()) {
    const fx = j === 0 ? H : -H
    ver(base.Fx, fx, 'ação horizontal')
    ver(base.Fz, -(2.6 * n + 10 * w) / 2, 'ação vertical')
    ver(base.My, 1.7 * fx, 'momento no pé do poste')
    ver(base.R, T, 'resultante na extremidade')
  }
  ver(model.required, zlq, 'ZLQ na conexão')
  ver(model.belowFeet, zlq - 1.5, 'ZLQ abaixo dos pés')
  ver(model.balance, 5.5 - zlq, 'saldo da parada')
  ver(reserve.required, reserva, 'ZLQ de referência no curso máximo')
  ver(reserve.balance, 5.5 - reserva, 'saldo de referência com sinal')
}

// Com a curva crescente, a força e o curso respondem à massa e à altura de queda.
const progressivo = { curve: [[0, 0], [0.03, 2.4], [1.2, 4]] }
const maior = queda(progressivo)
for (const alteracao of [{ mass: 60 }, { free: 0.5 }]) {
  const menor = queda({ ...progressivo, ...alteracao })
  assert.ok(menor.stop.P < maior.stop.P && menor.stop.e < maior.stop.e)
  assert.ok(menor.model.required < maior.model.required)
}
perto(queda({ free: 1.2 }).geo.height, 1.7, 'Equivalência das duas entradas de altura')
perto(queda({ harness: 0.2 }).reserve.balance, 0.071042504, 'Saldo ao obstáculo no exemplo')
perto(queda({ harness: 0.2, line: yu }).reserve.balance, -0.309609838, 'Falta de folga com dispositivo')
perto(Fall.clearance(maior.geo, epi, 4.13, 0.5).required, 4.63, 'ZLQ publicada mais descida')
assert.throws(() => Fall.clearance(maior.geo, epi, 4.13, -0.01), /movimento/)

// A abertura em patamar é determinada pelo comprimento. Os limites abaixo
// foram obtidos resolvendo S(P,T_ativação) = S0 e S(P,T_ativação) = S0 + curso.
const estado = (P, dispositivo = yu) => Multi.solve({ ...cabo, P }, um, dispositivo)
for (const [dispositivo, inicio, fim] of [
  [yu, 1.366883360918, 3.095871071952],
  [rampa, 1.181570629720, 7.926820804162]
]) {
  let anterior = -1
  for (const P of [inicio - 0.01, inicio, (inicio + fim) / 2, fim, fim + 0.01]) {
    const r = estado(P, dispositivo)
    assert.ok(r.travel >= anterior - 1e-8 && r.travel <= dispositivo.stroke + 1e-8)
    perto(r.balance, 0, 'Compatibilidade na mudança de regime', 1e-8)
    if (P <= inicio) perto(r.travel, 0, 'Antes da abertura')
    if (P >= fim) perto(r.travel, dispositivo.stroke, 'Abertura máxima')
    if (P > inicio && P < fim) {
      assert.ok(r.travel > 0 && r.travel < dispositivo.stroke)
      perto(r.terminalT, dispositivo.start + (dispositivo.end - dispositivo.start) *
        r.travel / dispositivo.stroke, 'Lei de abertura do absorvedor terminal')
    }
    if (P > fim) assert.ok(r.terminalT > dispositivo.end)
    anterior = r.travel
  }
}

// Sensibilidade ao curso total, com uma única força central imposta.
// Liberar 127 mm de comprimento natural independentemente da tração é
// uma hipótese geométrica. A montagem e a sua flecha inicial continuam iguais.
// Referências conferidas por integração independente (mpmath, 30 dígitos)
// de 2 ∫₀⁵ (T/H)/(1 + T/EA) dx = S₀ + u, T² = H² + [(P+10w)/2 − wx]².
function cursoImposto(P) {
  const S0 = cabo.S0 + yu.stroke
  return Multi.solve({ ...cabo, P, S0, initial: [{ ...cabo.initial[0], S: S0 }] }, um)
}
const semAbertura = estado(6, null)
const aberto = cursoImposto(6)
const travado = estado(6)
perto(semAbertura.f, 0.596645092164, 'Flecha sem abertura a 6 kN')
perto(semAbertura.T, 25.458009459928, 'Tração sem abertura a 6 kN')
perto(aberto.spans[0].S - cabo.S0, 0.127, 'Comprimento liberado a 100%')
perto(aberto.f - semAbertura.f, 0.346471243853, 'Acréscimo vertical sob 6 kN')
perto(aberto.T, 16.275870331616, 'Tração a 6 kN com curso imposto')
perto(travado.travel, yu.stroke, 'Curso esgotado pela lei de Yu a 6 kN')
perto(travado.T, aberto.T, 'Compatibilidade após esgotar o curso')
assert.ok(travado.T > yu.end && travado.T < semAbertura.T)

const parcialYu = estado(2.6)
const abertoForcado = cursoImposto(2.6)
perto(parcialYu.travel, 0.080091580722, 'Curso parcial pela lei de Yu a 2,60 kN')
perto(parcialYu.T, yu.start, 'Patamar durante a abertura parcial')
perto(abertoForcado.T, 7.562963324883, 'Tração com curso total imposto a 2,60 kN')
assert.ok(abertoForcado.T < parcialYu.T && abertoForcado.f > parcialYu.f)

// Sem lei após o fim do curso, a parada ou apenas a reserva pode ficar fora dos dados.
const semTrava = { ...yu, lock: false }
assert.throws(() => queda({ line: semTrava }, dois), /fim do trecho|fim de curso/i)
for (const [line, pontos] of [[semTrava, um], [{ ...rampa, lock: false }, dois]]) {
  const parcial = queda({ line }, pontos)
  assert.ok(parcial.stop.r.travel < line.stroke)
  assert.equal(parcial.reserve, null)
  assert.equal(parcial.limit, null)
}

// Sem queda livre, a primeira raiz não trivial pode preceder a abertura do EPI.
const leve = queda({ mass: 60, free: 0 })
perto(leve.stop.P, 1.732771238254, 'Parada antes da abertura')
perto(leve.stop.e, 0, 'Talabarte sem abertura')
perto(leve.stop.y, 0.219273081725, 'Descida sem queda livre')
perto(leve.stop.workLine, 0.129020062014, 'Energia sem queda livre')
perto(leve.stop.r.bases[0].My, 2.9 * leve.stop.r.bases[0].Fx, 'Altura recalculada pela queda livre')

// Rampa, patamar e nova rampa. O trabalho do EPI é a área de todos os trechos.
const curva = [[0, 0], [0.05, 1], [0.2, 1], [1.2, 5]]
const crescente = queda({ curve: curva, reserveP: 5 }).stop
perto(crescente.P, 3.939502753572, 'Força na segunda rampa do EPI')
perto(crescente.e, 0.934875688393, 'Abertura na segunda rampa do EPI')
perto(crescente.workLine, 0.423936300597, 'Trabalho da linha na segunda rampa')
perto(crescente.workPpe, 0.025 + 0.15 + (crescente.e - 0.2) * (1 + crescente.P) / 2,
  'Área da curva do EPI')
let abertura = -1
for (const free of [0, 0.1, 0.5, 1.2, 1.5]) {
  const s = queda({ free }).stop
  assert.ok(s.e > abertura)
  perto(s.e, (0.980665 * (free + 0.267845780558) - 0.233417821936) / (2.6 - 0.980665),
    'Aumento da abertura a força constante')
  abertura = s.e
}

// A posição da força define a altura e a descida locais, mesmo quando a
// flecha máxima do vão ocorre entre as conexões ou longe delas.
const separados = queda({}, [ponto(25), ponto(75)])
perto(separados.geo.initial, 0.15, 'Flecha inicial no quarto do vão')
perto(separados.geo.fall, 1.15, 'Queda livre no quarto do vão')
const vao = separados.stop.r.spans[0]
perto(separados.stop.y, (w * 2.5 * 7.5 / 2 + 2.6 * 2.5) / vao.H - 0.15, 'Descida no quarto do vão')
assert.ok(separados.stop.y + separados.geo.initial < vao.f)
const extra = queda({ harness: 0.2, margin: 1.3, space: null })
perto(extra.model.required, 4.712625063693 + 0.5, 'Cinturão e margem, uma vez cada')
perto(extra.reserve.required, 5.228957496003 + 0.5, 'Margens na reserva')
assert.equal(extra.model.balance, null)
assert.equal(extra.reserve.balance, null)

// Só a tração na extremidade escolhida ativa o dispositivo. Em 10% do vão,
// a tração na saída esquerda supera 9,8 kN enquanto a direita fica abaixo.
const local = { start: 9.8, end: 9.8, stroke: 0.15, side: 'right', lock: true }
const afastado = queda({ line: local }, [ponto(10)]).stop.r
assert.ok(afastado.T > local.start && afastado.terminalT < local.start)
perto(afastado.travel, 0, 'Extremidade mais distante sem ativação')
const esquerda = queda({ line: { ...local, side: 'left' } }, [ponto(10)]).stop
const direita = queda({ line: local }, [ponto(90)]).stop
assert.ok(esquerda.r.travel > 0)
perto(esquerda.r.travel, direita.r.travel, 'Espelhamento do curso')
perto(esquerda.r.bases[0].Fx, -direita.r.bases[1].Fx, 'Espelhamento de Fx')
perto(esquerda.workLine, direita.workLine, 'Espelhamento do trabalho')

// Sem comunicação de comprimentos, o absorvedor da primeira extremidade
// não atua no segundo vão. O passante distribui o curso total entre os dois.
const fixo = Multi.setup({ ...entrada, L: [10, 10], guide: 'fixed' })
const livre = Multi.setup({ ...entrada, L: [10, 10] })
const isolado = queda({ line: yu }, [ponto(50, 1)], fixo)
perto(isolado.stop.r.travel, 0, 'Guia fixa separando o absorvedor da carga')
perto(isolado.stop.r.T, 14.130104675281, 'Vão isolado')
const centros = [ponto(50), ponto(50, 1)]
const compartilhado = queda({ line: yu }, centros, livre)
for (const s of compartilhado.stop.r.spans) {
  perto(s.deltaS, yu.stroke / 2, 'Metade do curso em cada vão simétrico')
}
perto(compartilhado.stop.r.bases[1].Fx, 0, 'Simetria na guia')
perto(compartilhado.stop.r.bases[1].Fz, -(2.6 + 10 * w), 'Carga vertical na guia')

// Na reserva, o ABS pode ativar de um único lado sem alterar a primeira parada.
const assimetria = queda({ line: { ...yu, start: 16, end: 16 } }, centros, fixo)
perto(assimetria.stop.P, 2.6, 'Primeira parada simultânea ainda simétrica')
assert.equal(assimetria.reserve, null)
assert.equal(assimetria.limit, null)
assert.match(assimetria.reserveIssue, /movimentos diferentes/)

// Três vãos desiguais, queda no centro de V2. As referências de abertura e
// deslocamento foram conferidas também por integração temporal das massas.
const tresVaos = Multi.setup({
  ...entrada, L: [8, 12, 6], T0: Math.hypot(w * 12 / 0.16, w * 12 / 2)
})
for (const [n, T, y, e, trabalho] of [
  [1, 15.065566749, 0.571753340, 0.371862392, 0.694719355],
  [2, 24.327785052, 0.765287318, 0.362052416, 0.914130956]
]) {
  const pontos = Array.from({ length: n }, () => ponto(50, 1))
  const s = queda({ free: 1.2, curve: [[0, 0], [0.04, 4], [1.2, 4]] }, pontos, tresVaos).stop
  perto(s.r.T, T, 'Tração com três vãos')
  perto(s.y, y, 'Descida no centro de V2')
  perto(s.e, e, 'Abertura individual em V2')
  perto(s.workLine, trabalho, 'Trabalho por pessoa com três vãos')
}

// A coincidência das alturas iniciais sozinha não garante a mesma trajetória.
assert.throws(() => queda({}, [ponto(10), ponto(50)]), /alturas|simetria/i)
assert.throws(() => queda({}, [ponto(25), ponto(25, 1)], livre), /desloca|movimentos|simetria/i)
assert.throws(() => queda({ line: yu }, centros, fixo), /desloca|movimentos|simetria/i)

// Falhas de configuração ou de capacidade não devem produzir uma ZLQ numérica.
for (const opcoes of [
  { mass: 0 }, { mass: NaN }, { margin: 0.99 }, { harness: -0.1 }, { space: -1 },
  { free: -0.1 }, { free: 2.41 }, { reserveP: 2.5 },
  { line: { ...yu, side: 'middle' } }, { line: { ...yu, stroke: 0 } },
  { line: { ...yu, start: cabo.T0 } }, { line: { ...yu, end: 7 } }
]) assert.throws(() => queda(opcoes), Error)
for (const pontos of [[], [ponto(0)], [ponto(100)], [ponto(50, 1)], [...dois, ...um]]) {
  assert.throws(() => queda({}, pontos), Error)
}
for (const dados of [
  [], [[0, 1]], [[0.1, 1], [0.2, 2]], [[0, 1], [0, 2]],
  [[0, 2], [1, 1]], [[0, 0], [1, 0]], [[0, 1], [1, Infinity]]
]) assert.throws(() => Fall.validateCurve(dados), Error)
assert.throws(() => queda({ curve: [[0, 2.6], [0.2, 2.6]] }), /curso|energia residual/i)
assert.throws(() => queda({ free: 2.4 }), /curso|energia residual/i)

console.log('Retenção verificada em vãos simples e múltiplos, com energia, absorvedores, ações nas bases e ZLQ.')
