# Linha de vida horizontal

Aplicativo em português para estudar esforços numa linha horizontal flexível de cabo de aço, consultar 31 fichas com fontes e comparar terminações comerciais. A V8 roda no Streamlit e permite baixar uma cópia HTML para uso offline.

**Uso preliminar.** A indicação “Candidata” significa que a peça atende à comparação de força para as hipóteses confirmadas. A validação do sistema e a liberação para uso exigem documentação do fabricante, verificação do projeto e responsabilidade de profissional legalmente habilitado. Consulte a [nota de cálculo](METODOLOGIA.md) e o [levantamento de catálogos](CATALOGOS.md).

## Comece pela aba Projeto

Abra [Linha de Vida Horizontal](https://linha-de-vida.streamlit.app/). O exemplo inicial tem um vão de 10 m, uma pessoa de 100 kg, olhais a 2 m sobre o piso, um talabarte MGO56 e um cabo de referência. É uma combinação didática. Confira se a montagem, a posição de conexão, os documentos e a faixa de uso correspondem ao seu caso.

1. **Geometria.** Informe os comprimentos em metros, por exemplo `8; 12; 6`, e a altura vertical do piso onde a pessoa pisa até o centro do olhal do cabo. Não desconte a flecha. O app calcula a cota da conexão em repouso em cada posição. Piso e olhais precisam estar nivelados. Se a base do poste estiver em outra cota, informe também o braço em **Engate, base e cabo**.
2. **Ocupação.** Informe o total de usuários e a massa individual com ferramentas e EPI. Para limitar a ocupação por vão, use por exemplo `1; 2; 1`. Preencha apenas se esses limites forem garantidos na operação.
3. **Equipamentos.** Confira o modelo do talabarte com absorvedor e a existência de absorvedor no cabo. O modo inicial adota 6 kN como referência vertical individual de estudo. A massa verifica a faixa da ficha. O pico de uma queda real depende do conjunto. Em **Engate, base e cabo** é possível fornecer dados mecânicos documentados.
4. **Altura livre.** O app mostra a maior altura necessária entre o piso de trabalho e o topo do obstáculo inferior, além da altura mínima de cada vão. Na análise com absorvedor no cabo, a ZLQ depende da descida máxima ou da ZLQ total documentada do sistema. Confira os esforços com o fabricante. A seção [Energia avançada](#energia-avançada) explora a resposta de um dispositivo com dados de ativação e curso.

**Verificação opcional da obra.** Abra **Verificar altura disponível na obra** para comparar uma medida comum ou uma por vão, por exemplo `4; ?; 3,5`. O sinal de interrogação deixa apenas aquele vão sem comparação. Em caso de erro nas medidas, o app preserva as alturas necessárias e suspende a comparação. Use **Limpar medidas** para voltar ao estudo sem obstáculos informados.

Em **Reutilizar configuração**, salve ou abra as entradas em JSON. O arquivo inclui as referências digitadas, inclusive nos campos avançados. Revise os dados de obra antes de usar novamente. Esse arquivo é separado das fichas de terminais. As configurações de Projeto salvas na V7 continuam compatíveis.

### Conferência de um vão

No exemplo inicial, a conexão no meio do vão está a 1,80 m do piso após o desconto da flecha inicial de 0,20 m. A queda livre é 1,08 + 1,50 − 1,80 = 0,78 m. A tração estática máxima é 25,458 kN. A ZLQ estimada é de 4,527 m desde a conexão, equivalente a 2,727 m abaixo dos pés. Esses valores servem para conferir o cálculo. Verifique a exigência de ancoragem acima do usuário no manual do EPI. A flecha estática pode subestimar a descida real.

### Como conferir os resultados

- **Altura mínima por vão.** A ZLQ parte da conexão inicial do talabarte. A altura livre parte do piso. O painel destaca a maior necessidade e identifica separadamente o menor saldo entre os locais medidos. O CSV inclui as posições, as cotas e a origem dos dados. Uma margem positiva não libera uma instalação.
- **Corte cotado.** Selecione o código do vão na tabela ou na lista acima do desenho. A vista longitudinal localiza o ponto a partir da base esquerda. O corte mostra o piso, a conexão em repouso, a ZLQ e a altura livre mínima. Se houver uma medição, o desenho inclui o obstáculo informado. Clique em **Salvar corte SVG** para baixar a vista atual. Em linhas com vários vãos analisados, marque a opção para incluir todos os cortes antes de imprimir ou salvar o PDF.
- **Vãos consecutivos.** Confira se o cabo corre nas guias ou fica travado. Para três vãos e dois usuários sem restrição de lotação por vão, a busca inicial avalia 136 casos com cargas coincidentes e distribuídas. Confira também as posições reais e os pontos próximos às guias. O modelo não simula quedas sucessivas.
- **Plano e quadro de cargas.** Clique em um máximo para abrir o caso completo e baixar o desenho SVG ou a tabela CSV. Há também exportações da busca inteira e das ações simultâneas de cada caso crítico. Os esforços são sem majoração. O projeto dos postes, das placas e das fixações é externo.
- **Comparação de terminações.** A aba de seleção recebe a maior tração local de cada extremidade. Escolha uma ponta específica ou o maior valor entre as duas. Revise a origem da capacidade e o fator de segurança antes de comparar.

A [nota de cálculo](METODOLOGIA.md) registra o modelo, o domínio das fichas, as referências e as verificações que dependem do responsável técnico. Para restrição de movimentação, a V8 gera apenas o plano geométrico. Para retráteis, a força precisa ser documentada e a ZLQ depende do modelo.

## Energia avançada

A aba mantém o estudo por energia da V6. O exemplo E4 usa um patamar médio idealizado de 2,60 kN durante a abertura e uma força de referência de 4 kN para a comparação com o curso completo. Massa e altura afetam a abertura. A curva progressiva fictícia permite estudar a sensibilidade da força. Para um equipamento real, use dados aplicáveis e identifique a fonte. Um manual com a ZLQ pessoal pode não fornecer a curva necessária para calcular a primeira parada.

Em **Projeto**, selecione um caso com talabarte e bases no piso e use **Abrir caso em Energia avançada**. A transferência preserva a geometria, a massa, o modelo do EPI e as posições carregadas. Para obstáculos em vários vãos ocupados, a aba usa a menor distância conhecida se todos estiverem medidos. Confira as hipóteses e as curvas. A análise simultânea por energia exige massas, equipamentos e movimentos verticais iguais. As envoltórias de Projeto permanecem baseadas nas forças impostas.

## Publicar no Streamlit Community Cloud

1. Extraia o ZIP. Coloque o conteúdo na raiz do repositório GitHub, mantendo a pasta `src/` inteira. Confira se `app.py`, `catalogo.py` e `requirements.txt` estão no mesmo nível.
2. Em [Streamlit Community Cloud](https://share.streamlit.io/), clique em **Create app** e selecione a opção de implantação pelo GitHub.
3. Selecione repositório e branch. Em **Main file path** informe `app.py`. Em **Advanced settings** escolha **Python 3.12**.
4. Clique em **Deploy**. Veja também o [guia oficial](https://docs.streamlit.io/deploy/streamlit-community-cloud/deploy-your-app/deploy).

O servidor instala a dependência de `requirements.txt`. A publicação dispensa Node.js, banco de dados, chaves de API e compilação prévia.

## Executar localmente

Em um ambiente com Python 3.12, abra um terminal na pasta do projeto.

```sh
python -m pip install -r requirements.txt
python -m streamlit run app.py
```

Para gerar apenas a versão offline, execute `python catalogo.py` e abra `index.html`. Só os links externos exigem internet após o download.

## Usar o aplicativo

| Aba | O que é possível fazer |
|---|---|
| Energia avançada | Estimar a queda livre e a primeira parada, comparar a necessidade de espaço e obter as cargas nas bases do caso estudado. |
| Estudo IRSST | Comparar apoios rígidos e elásticos no caso de referência, com um vão nivelado e uma força equivalente no centro. Conferir o quadro de ações, obter o CSV e o desenho em SVG e imprimir a memória. |
| Seleção por catálogo | Usar tração local do Projeto, do estudo IRSST ou de uma memória externa. Conferir as restrições das fichas, gerar o pedido técnico ao fornecedor e exportar a triagem em CSV. |
| Projeto | Calcular a queda e a ZLQ por vão. Comparar configurações de um cabo contínuo, forças simultâneas em posições distintas ou coincidentes, quadros de carga e flechas. Consultar limites de três famílias de produtos. |
| Exemplo SESI | Consultar um exemplo histórico com hipóteses fixas. |
| Catálogos BR | Pesquisar referências, abrir fontes e baixar o catálogo em JSON. Há uma cunha internacional identificada separadamente. |

A referência da aba **Estudo IRSST** emprega um talabarte com absorvedor E4 e cabo sem absorvedor de linha. Alterar o equipamento exige dados compatíveis. O app suspende os resultados quando esses dados faltam. A estrutura, os postes, as placas e suas fixações são dimensionados externamente.

## Incluir um olhal documentado

1. Em **Seleção por catálogo**, selecione o esforço. Para um projeto externo, indique a tração local sem majoração e a origem da memória. Confira o FS do caso.
2. Selecione uma referência para ler a aplicação. **Baixar pedido técnico da ficha** gera um arquivo de texto para solicitar os dados que faltam ao fornecedor. O app não envia o pedido.
3. Abra **Avançado · Fichas adicionais de fornecedor** e clique em **+ Ficha de fornecedor**. Informe o modelo exato, documento e revisão, grandeza, unidade e critério do fabricante. Confira o uso em retenção de pessoas, a direção e a montagem antes de confirmar compatibilidade.
4. Clique em **Comparar ficha**. Salve os dados em **Salvar fichas JSON** antes de fechar ou recarregar a sessão. Use **Importar fichas JSON** para reutilizá-los.
5. Para pré-cadastrar as fichas adicionais em todas as sessões, substitua `src/fichas-locais.json` pelo JSON salvo no passo 4 e atualize o repositório. Esse arquivo é diferente do catálogo da aba **Catálogos BR**. Cada caso pede nova confirmação de compatibilidade.

O servidor Python valida os arquivos do repositório e monta a página. Os cálculos e a importação de fichas ocorrem no navegador. Tudo que for incluído em `src/` pode ser entregue a quem tiver acesso ao app. Preserve documentos confidenciais fora do repositório e da biblioteca distribuída.

## Manutenção e testes

O arquivo `src/montagens.json` contém 14 referências de montagens e sistemas. As demais 17 estão em `src/catalogo-br.json`. Os critérios de força e as restrições comerciais estão em `src/criterios.js` e `src/triagem.js`. Os módulos `src/mecanica.js` e `src/tracado.js` implementam o estudo IRSST e o traçado. O modelo multivão está em `src/multivao.js` e o painel interativo em `src/painel.js`. O cálculo de ZLQ por vão fica em `src/projeto.js`, com interface em `src/projeto-ui.js` e desenho vetorial em `src/corte.js`. O cálculo por energia fica em `src/retencao.js`, com interface em `src/retencao.html` e `src/retencao-ui.js`.

```sh
python -m unittest
python catalogo.py
node test.mjs
node test_multivao.mjs
node test_projeto.mjs
node test_retencao.mjs
```

Os quatro últimos comandos requerem Node.js 18 ou posterior para os testes adicionais. A suíte compara quatro linhas da tabela 24 do IRSST e verifica relações numéricas em 3.780 combinações, aplicação do FS e bloqueios de seleção. A verificação multivão inclui o caso E-R-10-B da tabela 26, cálculo independente, simetria, conservação de comprimento e equilíbrio de forças e momentos. Os testes de retenção verificam a energia, o acionamento e o esgotamento dos absorvedores, a ZLQ em dois referenciais, as reações nas bases, a simetria e a suspensão dos resultados sem dados suficientes. Esses testes de software não validam o desempenho de uma instalação física.

Os documentos originais de terceiros ficam com seus respectivos titulares. Consulte a revisão vigente do manual e a documentação específica do fornecimento.
