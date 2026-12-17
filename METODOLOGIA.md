# Linha de vida horizontal · Nota de cálculo 04

**Estudo de método para uma linha flexível de aço.** O exemplo ajuda a definir a interface com o projetista dos apoios. A instalação real exige verificação por profissional legalmente habilitado, especificação do sistema, evidências de desempenho e compatibilidade da montagem. O protótipo não libera uma instalação.

Nesta revisão, a [seleção comercial](#6-seleção-comercial-sem-repetir-o-fator-de-segurança) e as [recomendações da NBR 16489](#7-aplicação-da-abnt-nbr-164892017) complementam o estudo do IRSST.

## 1. Decisão sobre os postes

Adotar apoio rígido como referência inicial para a tração no exemplo do IRSST. Nenhum dado de perfil, chapa, chumbador ou fundação entra na tela principal. Para a zona livre de queda (ZLQ), verificar o quanto o conjunto pode se deslocar. Sob a mesma força central prescrita, um apoio mais flexível diminui a tração e aumenta a flecha. Por isso, usar a hipótese rígida também para liberar a ZLQ pode levar a uma conclusão insegura.

O exemplo de um vão do SESI, pp. 52–61, mantém a distância entre os extremos ao resolver a geometria do cabo. Isso equivale a desprezar o deslocamento dos apoios nessa etapa. A ABNT NBR 16325-2:2024, versão corrigida, item 4.2.1, caracteriza a rigidez da **estrutura de ensaio**. O limite daquele item não define a rigidez do poste instalado.

**Fluxo proposto**

1. A pessoa que estuda a linha seleciona o vão e informa a distância vertical dos pés até o primeiro obstáculo. O caso de referência já traz a altura dos olhais e o talabarte.
2. O app calcula a tração com apoios rígidos e quanto da altura disponível pode ser consumido pela flecha total. Se a referência rígida já excede a altura, rever o arranjo.
3. Havendo espaço e um limiar dentro do domínio avaliado, o app informa a rigidez mínima por apoio e uma verificação equivalente de deslocamento. O projetista confere esse deslocamento no modelo estrutural externo, na direção do cabo, incluindo poste, base, fixações e estrutura de suporte.
4. Se os apoios forem iguais, independentes e lineares, basta comparar o resultado externo ao limite para a parcela geométrica. Se desejar recalcular a tração e a flecha, abrir **Comparar apoio elástico** e informar um único valor de K por apoio. Sem dados de rigidez, a ZLQ continua pendente.

Em um modelo linear, K = ΔH/Δu, com a força horizontal em kN e o deslocamento do olhal em metros. O app usa kN/m. Para um balanço ideal perfeitamente engastado, o IRSST fornece 3EI/h³. Evitar essa simplificação quando a base e a estrutura contribuem para a deformação. Uma placa montada diretamente na estrutura também pode deslocar o olhal. Se os dois apoios compartilham uma estrutura deformável, verificar o acoplamento e o movimento relativo em modelo próprio.

## 2. Exemplo reproduzível

No app, escolher **Estudo IRSST → Restaurar caso de 10 m**. Usar uma pessoa, força estática equivalente de 4 kN aplicada no centro, cabo B do relatório, talabarte com absorvedor E4 e ausência de absorvedor no cabo. A tabela compara previsões da planilha publicada na tabela 24 do IRSST. A última coluna é um cálculo adicional do protótipo para o obstáculo escolhido.

| K de cada apoio (kN/m) | Tração (kN) | Flecha total (m) | Saldo vertical do exemplo (mm) |
|---:|---:|---:|---:|
| Rígido | 18,94 | 0,532 | +67,6 |
| 4.230 | 17,98 | 0,561 | +39,3 |
| 2.388 | 17,36 | 0,581 | +19,4 |
| 708 | 15,05 | 0,670 | −69,6 |

A tração cai cerca de 20,5% entre as duas extremidades da tabela e a flecha cresce cerca de 138 mm. Esses resultados dependem das hipóteses escolhidas. O ensaio físico e a previsão com força imposta são registros diferentes. Por exemplo, no caso E-2-10-B o IRSST mediu em média 3,12 kN no talabarte, 13,8 kN no cabo e 523 mm de flecha. Consultar também as tabelas 11 e 12.

### Referências de altura

- A flecha de montagem é 0,20 m. Os olhais ficam a 1,70 m acima do piso e o ponto inicial de conexão a 1,50 m, na mesma altura do engate dorsal idealizado. Essa geometria fixa a queda livre vertical idealizada em 1,20 m.
- O primeiro obstáculo fica 4,00 m abaixo dos pés. Há 5,70 m a partir da reta dos olhais ou 5,50 m a partir da conexão inicial. A medida de 4,00 m é a altura disponível abaixo dos pés, uma grandeza diferente da queda livre.
- A equação 20 do IRSST, com as escolhas deste estudo, soma 1,20 m de talabarte fechado, 1,20 m de abertura adicional máxima, 1,50 m de engate aos pés, 0,20 m de acomodação do cinturão e 1,00 m de margem. As parcelas totalizam 5,10 m. Sobram 0,600 m para a flecha total, ou 0,400 m para o movimento adicional a partir da conexão inicial.
- Com o apoio rígido, exigem-se cerca de 5,632 m desde a reta dos olhais ou 5,432 m desde a conexão inicial. Os dois referenciais produzem o mesmo saldo. Para usar a ZLQ pronta do fabricante, conferir de onde ela é medida e quais parcelas já inclui.

### O que passar ao projetista

O limite geométrico calculado é **K ≈ 1.640 kN/m por apoio**, equivalente a 1,64 kN/mm. A estimativa ignora incertezas e tolerâncias adicionais de montagem. O valor exato de fronteira consome todo o saldo do exemplo, preservando apenas a margem de 1,00 m já incluída.

| Finalidade | Força horizontal no olhal por apoio | Deslocamento horizontal por olhal |
|---|---:|---:|
| Conferir a rigidez no modelo externo linear sob a força de referência rígida | 18,830 kN | Limite aproximado de 11,48 mm |
| Entender o caso elástico na fronteira de 0,600 m de flecha | 16,683 kN | Movimento calculado de 10,17 mm |

Cada linha corresponde ao mesmo K sob forças diferentes. Usar sempre os pares da mesma linha. A primeira linha permite uma conferência no modelo externo sem iterar com o app. A segunda explica a resposta do cabo quando se permite a deformação. Nenhum dos deslocamentos é uma tolerância geral de execução.

### Quadro de cargas e plano de bases

Os eixos são destros, X da primeira base à segunda, Z para cima. B01 está na origem, B02 em (10, 0, 0) m. Os valores a seguir representam ações do cabo sobre os apoios, no caso central rígido, sem coeficientes ou combinações de projeto.

| Base | Fx (kN) | Fy (kN) | Fz (kN) | Mx (kN·m) | My (kN·m) | Mz (kN·m) |
|---|---:|---:|---:|---:|---:|---:|
| B01 | +18,830 | 0 | −2,000 | 0 | +32,011 | 0 |
| B02 | −18,830 | 0 | −2,000 | 0 | −32,011 | 0 |

Para modelar o poste, introduzir a força no olhal. Ao transferir diretamente para a base, usar a força e o momento equivalente r × F. Aplicar o carregamento uma única vez. O quadro omite o peso distribuído na reação vertical, como no equilíbrio simplificado da equação 5. Faltam as ações adicionais e combinações do projeto estrutural, incluindo pesos, montagem e excentricidades reais. As ações rígidas e elásticas são alternativas. O SVG é esquemático, sem detalhes de furação ou dimensionamento.

## 3. Formulação e inversão

O IRSST R-971, seção 2.2, representa a retenção por uma força estática equivalente F imposta no centro de um vão horizontal L. A formulação não determina o pico de impacto a partir da altura de queda. O protótipo aceita vãos de 5, 10 e 15 m. Os casos de sensibilidade combinam propriedades do relatório com escolhas explícitas de geometria.

Adotam-se f₁ = 0,02 L, diâmetro de 12,7 mm, E = 64,8 GPa, área metálica A = 64,18 mm² e EA = 4.158,864 kN. Para conferir a flecha, adotei peso linear aproximado w = 0,00650 kN/m. As tabelas 4 e 23 consultadas não fornecem esse peso. É uma hipótese de reprodução numérica, sem vínculo com um cabo comercial brasileiro. Com f₁ definida, o peso linear cancela no cálculo do semicomprimento aproximado e afeta a flecha pela equação 9.

Em kN e m, com c igual ao cosseno do ângulo do cabo deformado e K referente a cada apoio, as equações 2–13 dão a seguinte implementação.

```text
T₁ ≈ wL² / (8f₁)
Sₐ ≈ L/2 + 4f₁² / (3L)
c = L / {2 [Sₐ (1 + T/EA) + T/K]}
2T √(1 − c²) = F
H = T c
u = H/K
f₂ = (wL² + 2FL) / (8T)
```

O termo T/K se anula no limite rígido. A bisseção encontra a raiz positiva de equilíbrio. T já é a tração final do modelo. Não acrescentar T₁ a T. O deslocamento horizontal é H/K, embora o termo de compatibilidade geométrica dentro dos colchetes seja T/K.

**Inversão proposta para a interface.** Definir b como altura disponível desde a reta dos olhais menos as parcelas da equação 20 que independem da flecha. Impor f₂ = b e rearranjar as equações anteriores.

```text
T* = (wL² + 2FL) / (8b)
K* = T* / { L / [2 √(1 − (F / (2T*))²)] − Sₐ (1 + T*/EA) }
u de referência = H rígido / K*
```

A inversão é uma dedução para o protótipo. Para as hipóteses deste modelo, a flecha decresce com K. O app confere o limiar resolvendo novamente o problema direto. Se b não supera a flecha rígida, falta espaço para a deformação dos apoios. Se b supera a flecha do apoio de 708 kN/m, a tela informa que a comparação parou ali. A entrada manual fica entre 708 e 8.262 kN/m, faixa da tabela 7 escolhida para estudo. Um limiar teórico superior a 8.262 recebe aviso. Esses limites não são prescrições brasileiras.

## 4. Tratamento dos absorvedores

| Componente | O que o app precisa saber | Como usar |
|---|---|---|
| Talabarte integrado com absorvedor de energia | Modelo, versão, massa total admitida, comprimento com conectores, restrições de queda, resposta de retenção e ZLQ com referência definida | Verificar as condições do EPI, adotar a força correspondente à condição documentada e contar a abertura uma única vez. |
| Absorvedor opcional do cabo | Configuração validada, quantidade, posição, forças e flechas para vãos, apoios, pré-tensão e usuários abrangidos | Preferir tabelas ou resultados do conjunto ensaiado. Para cálculo mecânico, obter ativação, curva força × abertura, curso útil, esgotamento e resposta após abertura. Validar o modelo. |

A NR-35, item 35.6.9.1.1, requer absorvedor integrado quando o elemento de ligação para retenção é um talabarte. O limite de 6 kN do item 35.6.7 incide sobre a força transmitida à pessoa. Os 4 kN do E4 pertencem à referência canadense. Nenhum desses números fixa por si a tração do cabo.

A abertura do absorvedor da linha altera o comprimento disponível ao longo do cabo. É preciso resolver a geometria e o equilíbrio com a resposta do dispositivo. Somar milímetros de abertura axial diretamente à flecha vertical ou subtrair uma força constante da tração introduz erros. Se as tabelas do fabricante já incluem a abertura, preservar os valores do conjunto. Em quedas sequenciais, considerar o curso remanescente e as pessoas já suspensas.

## 5. Catálogos do Brasil e critérios de seleção

A aba **Catálogos BR** inclui 31 fichas, com 14 referências de montagens e sistemas detalhadas no [levantamento de catálogos](CATALOGOS.md). O levantamento distingue aplicações no Brasil e referências internacionais. Cada uma registra a fonte e os limites de aplicação. O arquivo JSON pode ser baixado no próprio app. Para um sistema real, o primeiro filtro deve identificar a família ensaiada e os componentes autorizados pelo fornecedor.

- **SIVA** — Cabos de uso geral da família 6×19 AF galvanizada, grampos pesados e sapatilhos de 5/16″, 3/8″ e 1/2″. Uma bitola coincidente não estabelece equivalência de rigidez. Confirmar construção, alma, categoria, massa, força mínima de ruptura, certificado e rigidez axial efetiva. As restrições de uso da ficha do grampo exigem confirmação da aplicação em retenção de pessoas.
- **Ultra Safe** — Talabartes MGO56 e Expand Duplo Y. Conferir no manual e etiqueta a massa do trabalhador com equipamentos, a limitação do fator de queda e as combinações com o cinturão. O app mostra os dados dos modelos sem transferir a força canadense de 4 kN.
- **Delta Plus Brasil** — Sistema BATILIGNE e cinco componentes, entre eles o absorvedor ABS55C. A ficha comercial consultada identifica a peça, mas omite a curva força × abertura e o curso. O código comercial não é uma força de cálculo. Selecionar o absorvedor ou trocar o EPI remove os resultados incompatíveis e indica a documentação necessária.

A ABNT NBR 16325-2, itens 4.3.7 e 4.3.8, remete à NBR ISO 2408 para cabo galvanizado e à NBR 11900-4 para clipes U pesados quando utilizados. Verificar raio do olhal, quantidade, espaçamento, torque e procedimento do conjunto. O sapatilho protege o olhal. A carga de prova do sapatilho não indica a capacidade da terminação. Para olhal prensado, verificar o certificado da montagem segundo a NBR 11900-3 e evitar descontar a eficiência duas vezes.

**Dados a obter do fornecedor antes de liberar um conjunto** — referência e revisão do sistema, combinações permitidas de componentes e apoios, limites de geometria e usuários, pré-tensão, valores e direções das ações nas ancoragens, flechas e deslocamentos por cenário, condições de queda e relatórios aplicáveis. Solicitar resultados com e sem o absorvedor da linha somente se ambas as versões forem autorizadas. O caminho mais simples é incorporar a tabela de desempenho de uma família documentada.

### Sapatilhos · Errata 1 de 08/05/2026

A ABNT NBR 11900-1:2013, na versão corrigida em 2026, substitui a Figura 1 b da página 2, referente ao sapatilho com reforço. A vista lateral corrigida elimina a cota vertical J. Permanecem as referências I e R. A Tabela 1 já não apresentava coluna J. A errata não modifica os valores dimensionais tabelados nem as cargas de prova.

Para os três sapatilhos cadastrados (5/16″, 3/8″ e 1/2″), a Tabela 1 não indica valores de referência I e R. Nenhuma dessas cotas é solicitada ao usuário. O registro da edição da norma nas fichas serve para rastrear a revisão consultada. Ele não certifica os produtos. A correção não modifica o cálculo de tração, flecha, ZLQ ou ações nas bases.

## 6. Seleção comercial sem repetir o fator de segurança

**Escopo.** O app compara o esforço com uma peça ou montagem comercial identificada. Não calcula a espessura do sapatilho, a geometria do grampo, as dimensões da presilha ou o perfil do poste. A quantidade e a instalação dos grampos seguem a especificação aplicável à terminação. Dividir a tração pelo número de grampos ou somar cargas de prova de ferragens não caracteriza a capacidade do olhal.

### Escolha da ação

Em **Seleção por catálogo**, o caso IRSST usa a tração rígida no ramo do cabo, em cada extremidade. No exemplo de 10 m, a resultante local é 18,936 kN, com componente horizontal de 18,830 kN e vertical de 2,000 kN em módulo. As duas extremidades recebem forças de mesmo módulo por simetria. Para usar um projeto externo, informar a tração axial local do cenário crítico, com efeito da retenção incluído e sem coeficiente de segurança já aplicado. Identificar a origem, a revisão e o terminal. O app suspende a comparação de ações já majoradas ou de origem incerta.

O item 16.4.4 da NBR 16489:2017 (p. 114) recomenda resistência mínima de ruptura de cada ponto da linha horizontal de pelo menos duas vezes a ação local na direção de serviço. Na referência rígida, isso dá aproximadamente **37,872 kN por ponto**. Esse valor serve à verificação de resistência. A força física do quadro de cargas permanece 18,936 kN. Os componentes do vetor e o momento na base seguem a mesma convenção. A estrutura, as fixações e o substrato exigem verificação própria, inclusive quando o projetista usa estados-limite. Ver itens 16.2.1 a 16.2.5.

Para o **olhal do cabo**, o critério de triagem da V4 segue o Anexo D informativo da NBR 16325-2, em especial D.2.4. A referência inicial de FS é 2, com possibilidade de aumentar conforme o projeto e o fornecedor. No extremo reto do exemplo, a tração no olhal e a resultante no ponto coincidem em módulo. Cada verificação tem o próprio objeto. Os dois fatores de 2 nunca são aplicados em sequência. No intermediário compartilhado, a ação no apoio resulta da soma vetorial das forças simultâneas. Ela pode diferir da tração em cada trecho.

### Como ler a resistência

A ABNT NBR 16489:2017, itens 3.9, 12.1, 12.2 e 12.9.2, distingue as grandezas de catálogo. Neste comparador, FS é o multiplicador de resistência exigida em relação à ação de serviço. É a convenção usada na desigualdade explícita do item 16.4.4. Antes de cadastrar o fator do fabricante, conferir sua definição, a unidade da grandeza, o sentido da força e a condição de uso. Uma capacidade para içamento não estabelece sozinha aptidão para retenção dinâmica de pessoas.

Definições para a tabela abaixo. S é a tração local sem majoração. R é a ruptura mínima da montagem completa. L é o limite admissível de serviço documentado para a aplicação exata. C é a capacidade comparável a S. A utilização percentual vale 100 × S / C.

| Informação efetivamente disponível | Como obter C | Decisão |
|---|---|---|
| Ruptura mínima do olhal montado | R / FS exigido | Aplicar o fator uma vez. A terminação já está em R. |
| Admissível L com fator incluído e identificado | L | Comparar diretamente se o fator incluído é pelo menos o exigido e se o limite vale para a aplicação. Não aumentar L quando o fator de fábrica for maior. |
| Admissível isolado sem indicação segura do fator ou com fator inferior | Pendente | Obter esclarecimento, novo limite ou ruptura mínima da montagem. Não reconstruir a ruptura supondo uma razão. |
| R e L declarados para a mesma montagem | Menor entre L e R / FS exigido | Respeitar as duas restrições. Não dividir L por FS. |
| Ruptura mínima do cabo sem terminal e eficiência documentada da montagem | Ruptura do cabo × eficiência / FS exigido | Aplicar a eficiência uma vez. Não multiplicar as eficiências de extremidades em série. |
| Prova, carga de ensaio isolada, valor sem definição ou massa nominal em kg | Pendente | Solicitar a grandeza comparável. A unidade kgf é de força. Um kgf corresponde a 0,00980665 kN. |

O fator de 2,5 citado em 12.2.2 é um valor usual em certas especificações de componentes de EPI. Não acrescentá-lo aos fatores acima. Os 6 kN referem-se ao impacto sobre a pessoa. Os 12 kN ou 18 kN de referências estáticas de dispositivos de ancoragem não substituem a avaliação da força no ponto. O ensaio do item 4.4.2.3 da NBR 16325-2 compara o pico medido na extremidade com metade da ruptura mínima declarada da linha. A V4 não reproduz esse ensaio.

### Exemplo numérico para conferir o app

As fichas a seguir são **fictícias**, para teste com S = 18,93611 kN e FS exigido de 2. Usar apenas a documentação real do fornecedor para cadastrar um componente. Os resultados usam valores sem arredondamento intermediário.

| Ficha hipotética | C | Utilização | Triagem por força |
|---|---:|---:|---|
| Ruptura mínima de 40 kN do olhal | 20 kN | 94,68% | Candidata |
| Admissível de 20 kN com FS 2 já incluído | 20 kN | 94,68% | Candidata |
| Ruptura mínima de 50 kN e admissível de 18 kN | 18 kN | 105,20% | Insuficiente |
| Ruptura mínima do cabo de 50 kN e eficiência comprovada de 80% | 20 kN | 94,68% | Candidata |
| Prova de 40 kN ou admissível com fator desconhecido | — | — | Pendente |

**Candidata** significa que a peça passou somente pela comparação escalar, com a aplicabilidade declarada por quem preencheu a ficha. **Insuficiente** indica S maior que C. **Pendente** indica informação insuficiente, incompatibilidade ainda não verificada ou mudança de caso. A triagem não aprova compra, montagem ou uso. As fichas guardam fabricante e modelo, documento e revisão, grandeza, unidade e fator ou eficiência, conforme o tipo. O CSV registra a decisão por caso. O JSON permite reutilizar os dados de catálogo e exige nova verificação de compatibilidade após a importação.

### Produtos já cadastrados

A triagem automática separa sistemas completos, estropos, lingas de içamento, terminais com eficiência documentada e uma cunha internacional. Nenhuma das fontes brasileiras consultadas sustenta a seleção automática de um olhal genérico para a linha estudada. A cunha Tractel 193837 exige carga de projeto externa, confirmação do kit e verificação independente da ponta oposta. O botão de pedido técnico gera um texto com a referência consultada.

As três linhas SIVA usam os valores de ruptura tabelados do cabo sem terminação. A diferença exibida é esse valor bruto menos a meta de ruptura do olhal, sob uma mesma força hipotética. Essa diferença não é uma margem de segurança do sistema. A resistência mínima certificada, a construção e a aplicabilidade devem ser verificadas. O material das fichas SP-P fornece prova do sapatilho. As fichas GP-PF fornecem características e montagem. Falta comprovação da capacidade do olhal completo para retenção de pessoas. Os três conjuntos ficam pendentes.

Substituir um cabo muda a rigidez axial e o peso linear. O valor do IRSST não é uma previsão para outras bitolas. Ao obter uma alternativa documentada, calcular novamente as ações com o produto e o sistema efetivos e conferir todos os cenários. Para uma terminação alternativa pronta, registrar a capacidade do produto terminado com seu certificado.

## 7. Aplicação da ABNT NBR 16489:2017

A revisão considerou a primeira edição, de 10/07/2017. Referências a páginas seguem a numeração impressa.

| Seção | Repercussão para a linha horizontal |
|---|---|
| 5 a 8, pp. 5–21 | Definir a finalidade na análise de risco. Em restrição, verificar se o trabalhador alcança a borda, inclusive sob deflexão lateral e extensão da ligação. A rotina atual é de retenção. |
| 9.1 a 9.4, pp. 22–56 | Conferir o engate, o fator de queda e a faixa de uso do EPI. Duas pernas com absorvedores independentes podem atuar simultaneamente. Para retrátil, verificar separadamente uso em linha flexível, inclinação e aresta. |
| 9.5.5 a 9.5.7, pp. 59–65 | Absorvedores adicionais podem estar no cabo ou nas ancoragens. A troca de EPI pode mudar o desempenho. Confirmar o ponto móvel admitido, a pré-tensão e autorização de uso múltiplo. Considerar pêndulo e o risco de uma queda desequilibrar outro usuário. |
| 9.6, 9.7 e F.4, pp. 65–68 e 143–144 | Conferir a massa com ferramentas e vestuário e comparar as alturas no mesmo referencial. Para validação comercial, solicitar o resultado da configuração específica. |
| 10 e 11, pp. 72–80 | Distinguir posicionamento de retenção. O resgate pode exigir duas pessoas suspensas ou ancoragens próprias. Planejar esse cenário separadamente. |
| 12.4 a 12.10, pp. 82–98 | Verificar corrosão, compatibilidade entre metais, conectores, direção de esforço, cabo, ponto móvel e terminação. Confirmar misturas de fabricantes. A norma não fornece eficiência universal para grampos. |
| 13 a 15 e Anexo C, tabela C.5 | Manter identificação e histórico de inspeção, requisitos de manutenção, treinamento e resposta à emergência. Inspecionar também ancoragens terminais e intermediárias. |
| 16, pp. 109–119 | Separar esforços locais, capacidade dos pontos e projeto da estrutura. Avaliar instalação, fixadores, direção de carga e pêndulo. |

### Zona livre de queda

O item 9.7.5 usa a posição inicial da linha como referência. Para a queda central do estudo, a descida adicional é a flecha final menos a inicial, aproximadamente 0,332 m. Contar o comprimento estendido do conjunto pessoal uma única vez, a descida da linha, a distância do engate aos pés e a margem de 1 m. Os 0,20 m de acomodação adicionais são hipótese do IRSST. Com essa hipótese, o caso rígido exige 5,432 m a partir da conexão inicial ou 5,632 m a partir dos olhais. O saldo é o mesmo. Os valores de abertura e de ensaio do absorvedor pessoal do item 12.8 não descrevem a curva do absorvedor do cabo.

**Limite de uso da simulação.** O Anexo F.4, informativo, recomenda que a ZLQ de linha horizontal flexível seja calculada pelo fabricante do sistema ou por pessoa competente autorizada por ele. Não transferir resultados do software de uma marca para validar outra. A Tabela F.4 ilustra cenários distintos com um usuário e ligação de 2 m. Não usar aqueles valores como regra de projeto. Confirmar fabricante, produto, revisão, EPI, número e massa dos usuários, posições de queda, pré-tensão, apoios, deflexões e obstáculos ao longo de todo o percurso.

## 8. Vários vãos e vários usuários

**Traçado livre** calcula as coordenadas das bases e organiza cenários. A triagem da Bonier LVHF Loop, 3M MultiSpan e Miller Xenon compara alguns limites publicados para as respectivas configurações. O enquadramento geométrico exige confirmação pelo fabricante. Os esforços multivão seguem pendentes. O item 4.3.14 da NBR 16325-2 trata o intermediário que impede o deslizamento do cabo como extremidade para ensaio dos vãos independentes. A base compartilhada ainda recebe a soma vetorial das ações simultâneas, inclusive de trechos pré-tensionados. A passagem do carro do usuário não comprova que o cabo desliza longitudinalmente.

Para um cabo passante, verificar transferência de tração, atrito, escorregamento, apoio intermediário e compatibilidade de comprimentos entre vãos. As posições críticas de queda para a reação, a tração e a flecha podem diferir. Considerar impactos simultâneos e sequenciais, conforme a NR-35, Anexo II, item 5.1.1. Evitar multiplicar a força individual pelo número de usuários ou usar o comprimento total como um vão universal. Apoios diferentes, comportamento plástico, acoplamento estrutural e deslocamentos verticais ou rotações significativos exigem outra representação.

## Fontes principais

1. Galy e Lan, 2017. [IRSST R-971, *Design of Horizontal Lifeline Systems for Fall Protection*](https://www.irsst.qc.ca/media/documents/PubIRSST/R-971.pdf). [DOI](https://doi.org/10.70010/XOZR8078). Seções 2.2 e 2.5, tabelas 4, 7, 11, 12, 23 e 24. Comparação na p. 55, coluna de cálculo em planilha.
2. Sampaio e Simon, SESI/DN, 2017. [Guia prático para cálculo de linha de vida e restrição para a indústria da construção](https://cbic.org.br/wp-content/uploads/2017/12/guia_pratico_para_calculo_de_linha_de_vida_e_restricao_para_industria_da_construcao.pdf), pp. 48–63.
3. Ministério do Trabalho e Emprego. [NR-35, Trabalho em Altura](https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-35-atualizada-2025-1.pdf). Itens 35.6.7, 35.6.9.1.1, glossário e Anexo II.
4. ABNT NBR 16325-2:2024, versão corrigida em 30/04/2024. Itens 3.16, 3.18, 4.2.1, 4.3, 4.4.2, 5.3 e seção 7. Conferir as configurações ensaiadas, forças, deflexões e instruções de instalação.
5. ABNT NBR ISO 2408:2019, versão corrigida em 2022. ABNT NBR 11900-1:2013, 11900-3:2022 e 11900-4:2020. A [Errata 1 de 2026 da Parte 1](https://www.abntcatalogo.com.br/pnm.aspx?Q=OG1md09nVVlTclRvK25WUEwwTEpFVEdZYTluaWI3TVFxVlo3UWtibExEdz0=) foi conferida.
6. ABNT NBR 16489:2017. Sistemas e equipamentos de proteção individual para trabalhos em altura — Recomendações e orientações para seleção, uso e manutenção. Primeira edição de 10/07/2017. Itens 3.9, 9.5 a 9.7, 12.1 a 12.2, 12.9, 16.2, 16.4.4 e Anexo F.4.
7. SIVA, [cabos](https://www.siva.com.br/produtos/cabos-de-aco/uso-geral/construcoes-6x19-6x25), [grampos](https://www.siva.com.br/produtos/acessorios/grampos/grampo-pesado-forjado-clips) e [sapatilhos](https://www.siva.com.br/produtos/acessorios/sapatilhos/sapatilho-pesado-abnt-nbr-11900-1). Ultra Safe, [MGO56](https://framerusercontent.com/assets/iBQVTIPz2KrYwiPwNSpbHItV8QA.pdf) e [Expand](https://framerusercontent.com/assets/qaMVz35opQhKtGPx1lPFCEhqM.pdf). Delta Plus, [BATILIGNE](https://media.deltaplus.eu/m/1995ebd852f67143/original/FC_BATILIGNE.pdf).
