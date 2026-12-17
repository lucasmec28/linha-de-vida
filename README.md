# Linha de vida horizontal

Aplicativo em português para estudar esforços numa linha horizontal flexível de cabo de aço, consultar 31 fichas com fontes e comparar terminações comerciais. A V4 roda no Streamlit e permite baixar uma cópia HTML para uso offline.

**Uso preliminar.** A indicação “Candidata” significa que a peça atende à comparação de força para as hipóteses confirmadas. A validação do sistema e a liberação para uso exigem documentação do fabricante, verificação do projeto e responsabilidade de profissional legalmente habilitado. Consulte a [nota de cálculo](METODOLOGIA.md) e o [levantamento de catálogos](CATALOGOS.md).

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
| Estudo IRSST | Comparar apoios rígidos e elásticos no caso de referência, com um vão nivelado e uma força equivalente no centro. Conferir o quadro de ações, obter o CSV e o desenho em SVG e imprimir a memória. |
| Seleção por catálogo | Usar tração local do estudo ou de uma memória externa. Conferir as restrições das fichas, gerar o pedido técnico ao fornecedor e exportar a triagem em CSV. |
| Traçado livre | Definir vãos iguais ou diferentes, usuários e posições das bases. Conferir limites publicados de três famílias. As ações de cabo contínuo multivão e de quedas de vários usuários ficam pendentes. |
| Exemplo SESI | Consultar um exemplo histórico com hipóteses fixas. |
| Catálogos BR | Pesquisar referências, abrir fontes e baixar o catálogo em JSON. Há uma cunha internacional identificada separadamente. |

A referência numérica emprega um talabarte com absorvedor E4 e cabo sem absorvedor de linha. Alterar o equipamento exige dados compatíveis. O app suspende os resultados quando esses dados faltam. A estrutura, os postes, as placas e suas fixações são dimensionados externamente.

## Incluir um olhal documentado

1. Em **Seleção por catálogo**, selecione o esforço. Para um projeto externo, indique a tração local sem majoração e a origem da memória. Confira o FS do caso.
2. Selecione uma referência para ler a aplicação. **Baixar pedido técnico da ficha** gera um arquivo de texto para solicitar os dados que faltam ao fornecedor. O app não envia o pedido.
3. Abra **Avançado · Fichas adicionais de fornecedor** e clique em **+ Ficha de fornecedor**. Informe o modelo exato, documento e revisão, grandeza, unidade e critério do fabricante. Confira o uso em retenção de pessoas, a direção e a montagem antes de confirmar compatibilidade.
4. Clique em **Comparar ficha**. Salve os dados em **Salvar fichas JSON** antes de fechar ou recarregar a sessão. Use **Importar fichas JSON** para reutilizá-los.
5. Para pré-cadastrar as fichas adicionais em todas as sessões, substitua `src/fichas-locais.json` pelo JSON salvo no passo 4 e atualize o repositório. Esse arquivo é diferente do catálogo da aba **Catálogos BR**. Cada caso pede nova confirmação de compatibilidade.

O servidor Python valida os arquivos do repositório e monta a página. Os cálculos e a importação de fichas ocorrem no navegador. Tudo que for incluído em `src/` pode ser entregue a quem tiver acesso ao app. Preserve documentos confidenciais fora do repositório e da biblioteca distribuída.

## Manutenção e testes

O arquivo `src/montagens.json` contém 14 referências de montagens e sistemas. As demais 17 estão em `src/catalogo-br.json`. Os critérios de força e as restrições comerciais estão em `src/criterios.js` e `src/triagem.js`. Os módulos `src/mecanica.js` e `src/tracado.js` implementam o estudo numérico e o traçado.

```sh
python -m unittest
python catalogo.py
node test.mjs
```

O último comando requer Node.js 18 ou posterior para os testes adicionais. A suíte compara quatro linhas da tabela 24 do IRSST e verifica relações numéricas em 3.780 combinações, aplicação do FS e bloqueios de seleção. Esses testes de software não validam o desempenho de uma instalação física.

Os documentos originais de terceiros ficam com seus respectivos titulares. Consulte a revisão vigente do manual e a documentação específica do fornecimento.
