// A categoria da referência é determinante. Só há comparação de capacidade
// para uma terminação e uma carga pertencentes à mesma configuração documentada.
function avaliarReferencia(p,caso){
 const t=p.triagem
 const susp=(status,motivo)=>({status,motivo,capacidade:null,uso:null,regra:''})
 if(t.classe==='icamento')return susp('Içamento','Carga de trabalho de uma linga de içamento. Não aplicável à retenção de pessoas.')
 if(t.classe==='sistema')return susp('Sistema','A referência pertence ao sistema ou aos apoios. Falta a resistência da terminação.')
 if(t.classe==='estropo')return susp('Estropo','Não transferir o valor do estropo para o olhal de uma linha horizontal.')
 if(t.classe==='eficiencia')return susp('Condicional','Exige cabo, montagem e evidências de uso específicos. Uma eficiência não é um FS.')
 if(t.classe!=='cunha'||p.id!=='tr-193837')return susp('Pendente','Confirmar o tipo de resistência.')
 if(!caso?.semMajoracao||!caso.externo||!t.kits.includes(caso.kit))return susp('Outro sistema','Comparável apenas com a carga externa desta cunha no kit especificado.')
 if(!caso.confirmaKit)return susp('Pendente','Confirmar a montagem da cunha com o cabo do kit e a origem da força.')
 return compararFicha({tipo:'minima',valor:t.rupturaMinima_kN,unidade:'kN',modelo:p.modelo,documento:p.local,compativel:true,chave:caso.chave},caso)
}
function escopoBonier(v,ambiente,nAbs,limites) {
 const cobertura=ambiente==='telha'
 const maxVao=cobertura?limites.telha_m:limites.geral_m
 const maxUsuarios=cobertura?limites.usuarios_telha:limites.usuarios
 const maxCompr=nAbs===1?limites.um_abs_m:limites.dois_abs_m
 const total=v.L.reduce((a,l)=>a+Math.round(l*1000),0)/1000
 const restricoes=[]
 if(v.n>maxUsuarios)restricoes.push('O número de usuários excede '+maxUsuarios+'.')
 if(total>maxCompr)restricoes.push('Comprimento acima de '+maxCompr+' m com a quantidade de absorvedores informada.')
 v.L.forEach((l,i)=>{if(l>maxVao)restricoes.push('V'+String(i+1).padStart(2,'0')+' excede '+maxVao+' m.')})
 if(v.L.length===1&&nAbs!==1)restricoes.push('A configuração monovão com dois absorvedores requer consulta específica.')
 return {restricoes,maxVao,maxUsuarios,maxCompr,total}
}
function conferirBonier(){
 el('brandCheck').hidden=fixed||!data
 if(fixed||!data)return
 const p=item('bonier-loop'),lim=p.triagem.limites
 const v=escopoBonier(data,el('ambiente').value,Number(el('qAbs').value),lim)
 const sistemas=products.filter(x=>x.triagem?.classe==='sistema')
 const tabela=sistemas.map(marca=>{
    const nAbs=Number(el('qAbs').value)
    const lista=restricoesSistema(marca,data,el('ambiente').value,nAbs)
    const link='<a href="'+esc(marca.fonte)+'" target="_blank" rel="noopener noreferrer">'+esc(marca.marca)+' ↗</a>'
    const aviso=lista.length?lista.join(' '):'Conferir com o fabricante.'
    return '<tr><td>'+link+'</td><td>'+esc(marca.modelo.split(' · ')[0])+'</td><td>'+esc(marca.triagem.fator)+'</td><td>'+esc(aviso)+'</td></tr>'
 })
 el('lineList').innerHTML='<table><thead><tr><th>Fabricante</th><th>Família</th><th>FS e escopo</th><th>Resultado da consulta</th></tr></thead><tbody>'+tabela.join('')+'</tbody></table>'
 const status=el('brandResult')
 status.textContent=v.restricoes.length?v.restricoes.join(' '):'Dentro dos limites de comprimento, vão e lotação examinados. A configuração ainda precisa da análise da Bonier.'
 el('brandLimits').textContent='Nesta consulta, até '+v.maxUsuarios+' usuários previstos em projeto, vãos de até '+v.maxVao+' m e até '+v.maxCompr+' m de extensão. Linha reta sem emendas, inox 304 ou 316, 6×19 AACI, Ø 8 mm.'
 el('brandEvidence').innerHTML=source(p)+' · <a href="'+esc(lim.ficha)+'" target="_blank" rel="noopener noreferrer">Ficha LVHF e Roof ↗</a>'
}
function refsPara(caso){
 return products.filter(p=>p.triagem).map(p=>({p,r:avaliarReferencia(p,caso)}))
}
function mostrarPrecadastro(caso){
 const resultados=refsPara(caso)
 const grupo=el('refGroup').value
 const lista=resultados.filter(({p})=>grupo===''||p.triagem.classe===grupo)
 const auto=resultados.find(a=>a.r.capacidade!==null)
 const status=el('autoStatus')
 const nValidas=fichas.filter(f=>compararFicha(f,caso).status==='Candidata').length
 status.textContent=auto?'Cunha 193837 · '+auto.r.status+' por força. Limite de triagem '+fmt(auto.r.capacidade,3)+' kN. Utilização '+fmt(auto.r.uso*100,2)+'%. Conferir o terminal oposto e os demais requisitos da linha.':
 nValidas?'Candidatas entre as fichas adicionais · '+nValidas+'. Ver detalhes na área avançada.':(!caso?'Comparação suspensa. As fichas permanecem disponíveis para consulta.':'Nenhum olhal do catálogo tem resistência comprovada para este caso. Para a família Bonier, confira os limites do sistema em Vãos e esforços.')
 el('autoTable').innerHTML='<table><thead><tr><th>Fabricante e referência</th><th>Valor publicado</th><th>Tratamento do FS</th><th>Triagem</th></tr></thead><tbody>'+lista.map(({p,r})=>'<tr><td><button type="button" class="refButton" data-ref="'+esc(p.id)+'">'+esc(p.marca)+'</button><br><span>'+esc(p.modelo)+'</span></td><td>'+esc(p.triagem.declaracao)+'</td><td>'+esc(p.triagem.fator)+'</td><td>'+esc(r.status)+'</td></tr>').join('')+'</tbody></table>'
 const foco=lista.find(({r})=>r.capacidade!==null)||lista.find(({p})=>p.id===el('autoDetails').dataset.id)||lista[0]
 if(foco)detalharRef(foco)
}
function detalharRef({p,r}){
 const div=el('autoDetails')
 div.dataset.id=p.id
 for (const b of el('autoTable').querySelectorAll('[data-ref]')) b.closest('tr').classList.toggle('activeRef',b.dataset.ref===p.id)
 div.innerHTML='<h3>'+esc(p.marca)+' · '+esc(p.modelo)+'</h3><p>'+esc(p.dados)+'</p><p>'+esc(p.limite)+'</p><p><b>'+esc(r.status)+'</b> · '+esc(r.motivo)+'</p>'+source(p)+(p.triagem.site?' · <a href="'+esc(p.triagem.site)+'" target="_blank" rel="noopener noreferrer">Produto no Brasil ↗</a>':'')
}
function restricoesSistema(p,geometria,ambiente,nAbs){
 const regras=p.triagem.limites
 if(p.id==='bonier-loop')return escopoBonier(geometria,ambiente,nAbs,regras).restricoes
 if(!['3m-ms','xenon'].includes(p.id))return ['Conferência manual.']
 const erros=[]
 const total=geometria.L.reduce((a,v)=>a+Math.round(v*1000),0)/1000
 if(geometria.n>regras.usuarios)erros.push('Máximo de '+regras.usuarios+' pessoas.')
 if(geometria.L.length<regras.minVaos)erros.push('Este perfil é multivão.')
 if(geometria.L.some(v=>v>regras.vao_m))erros.push('Vão acima de '+fmt(regras.vao_m,1)+' m.')
 if(total>regras.comprimento_ft*.3048)erros.push('Extensão acima de '+regras.comprimento_ft+' pés.')
 if(p.id==='3m-ms'&&nAbs!==regras.abs)erros.push('Exige dois Zorbit.')
 if(p.id==='xenon'&&nAbs===1&&geometria.n>regras.usuarios1abs)erros.push('A configuração de um absorvedor admite até duas pessoas.')
 if(ambiente==='telha')erros.push('Verificar interface de cobertura.')
 return erros
}
