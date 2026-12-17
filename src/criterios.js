// Comparação escalar de uma terminação axial sob uma ação sem majoração.
// A origem do número é obrigatória. A função nunca converte carga de prova em capacidade.
const basesFicha = Object.freeze({
  minima:'Ruptura mínima do conjunto',
  admissivel:'Limite admissível com FS incluído',
  dupla:'Ruptura mínima e limite admissível',
  eficiencia:'Ruptura do cabo e eficiência do olhal',
  prova:'Carga de prova ou de ensaio',
  incerta:'Valor sem critério identificado'
})
function emKN(n,unidade){
  check(Number.isFinite(n)&&n>0,'Use um valor positivo e finito.')
  check(['kN','kgf','tf'].includes(unidade),'Use kN, kgf ou tf. Massa em kg não é força.')
  const k=n*({kN:1,kgf:.00980665,tf:9.80665})[unidade]
  check(Number.isFinite(k),'Valor de força fora do intervalo.')
  return k
}
function metaDeRuptura(acao,fs){
  check(Number.isFinite(acao)&&acao>0,'Informe um esforço positivo em kN.')
  check(Number.isFinite(fs)&&fs>=2,'Adote FS de pelo menos 2 para esta triagem de terminações.')
  check(Number.isFinite(acao*fs),'Verifique o esforço e o fator de segurança.')
  return acao*fs
}
function compararFicha(f,caso) {
  const pendencia=motivo=>({status:'Pendente',motivo,capacidade:null,uso:null})
  if(!caso?.semMajoracao)return pendencia('Confirmar ação local sem majoração.')
  const {acao,fs}=caso
  metaDeRuptura(acao,fs)
  if(f.tipo==='prova')return pendencia('Prova de ensaio não define força admissível.')
  if(!['minima','admissivel','dupla','eficiencia'].includes(f.tipo))return pendencia('Identificar a base da resistência e o FS.')
  if(!f.documento?.trim()||!f.modelo?.trim())return pendencia('Identificar o modelo e a fonte da ficha.')
  if(!f.compativel||!caso.chave||f.chave!==caso.chave)return pendencia('Confirmar montagem, direção e uso na configuração atual.')
  const carga=emKN(f.valor,f.unidade)
  let capacidade,regra,ruptura=null
  if(f.tipo==='admissivel'){
    if(!Number.isFinite(f.fsIncluso)||f.fsIncluso<=0)return pendencia('Fabricante precisa esclarecer o FS incluído.')
    if(f.fsIncluso<fs)return pendencia('FS incluído inferior ao exigido. Obter a ruptura ou novo limite documentado.')
    capacidade=carga
    regra='Limite direto, sem nova divisão'
  } else {
    if(f.tipo==='eficiencia' && !(Number.isFinite(f.eta)&&f.eta>0&&f.eta<=100))
      return pendencia('Falta a eficiência documentada da terminação exata.')
    ruptura=f.tipo==='eficiencia'?carga*(f.eta/100):carga
    capacidade=ruptura/fs
    regra=f.tipo==='eficiencia'?'R do cabo × eficiência / FS':'R do conjunto / FS'
    if(f.tipo==='dupla'){
      const limite=emKN(f.limite,f.unidade)
      if(limite>ruptura)return pendencia('O limite supera a ruptura informada. Conferir ficha e unidades.')
      capacidade=Math.min(capacidade,limite)
      regra='Menor entre o limite e R / FS'
    }
  }
  check(Number.isFinite(capacidade)&&capacidade>0,'Revisar capacidade calculada.')
  return {capacidade,ruptura,uso:acao/capacidade,regra,
          status:acao<=capacidade?'Candidata':'Insuficiente',
          motivo:acao<=capacidade?'Atende à comparação de força apenas.':'A ação excede o limite comparável.'}
}
function tabelaComercial(catalogo){
  const lista=catalogo.filter(p=>p.comparacao)
  return lista.filter(p=>p.comparacao.base==='rupturaTabelada').map(cabo=>{
    const {bitola}=cabo.comparacao
    const obter=base=>lista.find(p=>p.marca===cabo.marca&&p.comparacao.base===base&&p.comparacao.bitola===bitola)
    const sapatilho=obter('prova'),grampo=obter('semResistencia')
    check(sapatilho&&grampo,'Série de referências incompleta para '+bitola)
    const ruptura=emKN(cabo.comparacao.valor,cabo.comparacao.unidade)
    const prova=emKN(sapatilho.comparacao.valor,sapatilho.comparacao.unidade)
    return {bitola,cabo,sapatilho,grampo,ruptura,prova}
  }).sort((a,b)=>a.cabo.comparacao.diametro-b.cabo.comparacao.diametro)
}

// O arquivo de fichas não transporta a confirmação de compatibilidade de um caso para outro.
function lerFichas(texto) {
  const pacote=JSON.parse(texto)
  check(pacote?.formato==='terminacoes-1'&&Array.isArray(pacote.fichas)&&pacote.fichas.length>0,'Use o JSON salvo em Seleção por catálogo.')
  function n(x){return Number.isFinite(x)&&x>0&&Number(x.toFixed(3))===x}
  return pacote.fichas.map((x,i)=>{
    const erro='Confira a ficha '+(i+1)+' do JSON. Nenhum registro foi importado.'
    check(typeof x?.modelo==='string'&&x.modelo.trim()&&x.modelo.length<=100,erro)
    check(typeof x.documento==='string'&&x.documento.trim()&&x.documento.length<=160,erro)
    check(Object.hasOwn(basesFicha,x.tipo)&&typeof x.tipo==='string'&&n(x.valor)&&['tf','kgf','kN'].includes(x.unidade),erro)
    const f={modelo:x.modelo.trim(),documento:x.documento.trim(),tipo:x.tipo,valor:x.valor,unidade:x.unidade,chave:null,compativel:false}
    if(x.tipo==='admissivel'&&x.fsIncluso!=null){check(n(x.fsIncluso),erro);f.fsIncluso=x.fsIncluso}
    if(x.tipo==='dupla'){check(n(x.limite)&&x.limite<=x.valor,erro);f.limite=x.limite}
    if(x.tipo==='eficiencia'&&x.eta!=null){check(n(x.eta)&&x.eta<=100,erro);f.eta=x.eta}
    return f
  })
}
