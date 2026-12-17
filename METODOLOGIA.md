# Linha de vida horizontal · Nota de cálculo 08

**Estudo de método para uma linha flexível de aço.** O exemplo ajuda a definir a interface com o projetista dos apoios. A instalação real exige verificação por profissional legalmente habilitado, especificação do sistema, evidências de desempenho e compatibilidade da montagem. O protótipo não libera uma instalação.

## Projeto · Como ler os resultados

A aba **Projeto** usa o [modelo estático de um ou vários vãos](#8-vários-vãos-e-vários-usuários). Para cada posição, o app calcula a geometria da queda, aplica uma força vertical de referência por pessoa e estima o espaço necessário. É possível substituir a estimativa de deslocamento por dados do sistema. A [seleção de terminações](#6-seleção-comercial-sem-repetir-o-fator-de-segurança) usa as trações locais. A aba [Energia avançada](#9-retenção-e-zlq) estuda a primeira parada em um caso escolhido. As seções 1 a 3 descrevem o exemplo específico da aba **Estudo IRSST**.

### Altura medida na obra

Meça **Hₒ do piso de trabalho ao centro do olhal**, na vertical. A referência é o piso onde a pessoa pisa. A linha deve ser reta em planta e os olhais devem estar nivelados sobre um piso de cota constante. O modelo supõe conexão direta, sem desnível do carro, e trajetória vertical alinhada. Para um talabarte de comprimento fechado ℓ com conectores e engate a uma altura E sobre o piso, use metros.

```
Cota inicial da conexão em x    A(x) = Hₒ − f₀(x)
Queda livre                     q(x) = ℓ + E − A(x)
Fator de queda                 FQ(x) = q(x) / ℓ
Braço até a base                   h = Hₒ − cota da base
Momento na base centrada          My = h · Fx
```

O app calcula f₀(x) com a pré-tração e o peso do cabo. O maior valor ocorre no meio de cada vão. O alcance vertical exige |A − E| ≤ ℓ em todo o trajeto, inclusive nos olhais. A maior queda livre no vão ocorre na menor cota de repouso. Confira a posição em relação à cabeça, o alcance horizontal, a postura, as arestas e o pêndulo na obra. O limite geométrico do fator de queda e o limite de uso da ficha são verificações independentes.

Com a base no piso, h = Hₒ. Se a base estiver em outra cota, informe **Da base ao olhal** em **Engate, base e cabo**. Para um olhal abaixo do piso, use Hₒ negativo e informe o braço h, que deve ser positivo ou nulo. Mantendo os olhais na mesma altura acima do piso, mudar só o braço altera os momentos transportados. A queda livre, a tração e a folga calculadas com apoios rígidos permanecem iguais. Os apoios reais precisam de verificação externa de resistência e deslocamento.

### Força aplicada e limites de uso

O [Manual Consolidado da NR-35, MTE, 2018, pp. 73–78](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/manuais-e-publicacoes/2020/manual_consolidado_da_nr_35.pdf#page=77) usa **6 kN como pico de referência para um trabalhador**. O manual é orientação técnica com numeração anterior à da NR vigente. O item 35.6.7 limita o impacto transmitido à pessoa. Para estudo preliminar de queda vertical, o app aplica essa referência à conexão e resolve o equilíbrio do cabo deformado. Confira a faixa de massa com equipamentos, a geometria, o EPI e a montagem. Uma força específica menor requer pico documentado para essas condições.

A massa e a altura permitem verificar o domínio da ficha. Se a ZLQ estiver pendente por incompatibilidade do EPI, eventuais ações calculadas servem apenas ao estudo isolado da força imposta. O pico real depende do sistema. Repetir a força por pessoa em posições simultâneas é uma hipótese da varredura. A confirmação para múltiplos usuários exige também evidência de quedas em sequência, inclusive com a linha já deslocada. A força média de abertura do absorvedor pessoal serve ao balanço de energia da seção 9.

- **Restrição de movimentação** gera apenas o plano. Comprove que a pessoa não alcança a borda mesmo com deflexão, deslocamento do carro e alongamento, e verifique as ações de restrição em separado. Havendo risco de queda de nível, avalie retenção.
- **Trava-quedas retrátil** exige força documentada. A ZLQ desde os pés fica pendente dos dados de bloqueio e parada do modelo na configuração prevista.
- **Absorvedor no cabo** suspende o cálculo estático de forças em Projeto. Para o talabarte, use dados documentados de deslocamento ou ZLQ total do conjunto. Solicite ao fornecedor as ações em cada apoio para a mesma configuração.

### Zona livre de queda por vão

O app compara distâncias a partir da conexão inicial do talabarte. A ZLQ pessoal de catálogo já inclui as parcelas indicadas no manual do EPI. Confira essa referência antes de inserir dados de outra ficha. A triagem rejeita ZLQ pessoal menor que o comprimento fechado mais 1 m, mas ainda é preciso verificar a abertura, a suspensão e a margem reais. Para esta linha flexível, a descida documentada deve ser positiva e a ZLQ total informada deve superar a pessoal.

| Dados usados | ZLQ requerida a partir da conexão |
|---|---|
| ZLQ total documentada | Usar diretamente o total do sistema, incluindo a resposta do EPI, da linha e dos apoios. |
| Descida máxima documentada | Somar à ZLQ pessoal somente a descida vertical adicional da conexão desde o repouso, incluindo eventual absorvedor do cabo. |
| Estimativa com a flecha calculada | Somar à ZLQ pessoal o maior entre zero e f(x) − f₀(x) na mesma posição de carga. A estimativa estática com apoios rígidos pode subestimar o deslocamento real. |

Para uma distância D dos pés ao primeiro obstáculo, o espaço disponível desde a conexão é **A + D**. A necessidade sob os pés é **máx(0, ZLQ − A)** e o saldo é **A + D − ZLQ**. A queda livre, a abertura axial do absorvedor e a flecha inicial já participaram das parcelas pertinentes. Evite contá-las novamente.

No modo estimado, a rotina conserva por vão a posição carregada e o caso de maior necessidade sob os pés. Um vão sem carga no caso dirigido fica sem essa estimativa. Nos modos documentados, o valor informado deve cobrir todo o percurso e todos os cenários previstos. O centro representa a menor cota inicial do vão para esse valor uniforme. Informe a menor distância D por vão ou uma única medida válida para todos. O vão com menor saldo entre os locais medidos pode diferir daquele que exige mais espaço. Onde faltar D, o saldo fica pendente.

### Altura livre mínima e leitura do corte

Para cada vão, o programa toma o maior valor de **máx(0, ZLQ(x) − A(x))** entre os pontos analisados. O destaque da linha usa o maior desses valores. O dado da obra é opcional. Quando disponível, a indicação de menor saldo vem dos vãos medidos com cálculo aplicável. Um obstáculo próximo pode fazer outro vão governar essa verificação. Em caso dirigido, os vãos sem carga ficam sem estimativa de altura livre. A tabela e o plano de bases indicam os empates. As alturas mínimas são arredondadas para cima ao milímetro e os saldos para baixo, após a comparação.

O desenho mostra o vão e o caso que governam a altura livre local. A distância ao longo do vão parte da base esquerda. O perfil inicial usa a parábola de montagem e a flecha local vale 4 f₀,máx · r · (1 − r), com r = x/L. A curva sob carga vem do mesmo equilíbrio que determinou a altura mínima. A medição da obra fica em uma cota separada do limite requerido. Com descida documentada, só se indica o deslocamento local fornecido. Com ZLQ total documentada, o deslocamento da linha permanece desconhecido. O croqui é esquemático, com espaçamento de cotas ajustado para legibilidade. Use os valores indicados, sem medir o desenho. O deslocamento lateral do trabalhador na ilustração é gráfico. O cálculo supõe queda alinhada.

O código de caso na tabela abre as ações simultâneas. No plano de bases, as alturas indicadas sobre cada vão pertencem à envoltória de ZLQ. O perfil do cabo e as cargas são do caso de forças selecionado, que pode ser diferente. Os arquivos CSV distinguem as duas origens.

### Conferência do exemplo inicial de Projeto

Restaure o exemplo de 10 m e informe 3,00 m sob os pés. Considere uma pessoa de 100 kg, MGO56 com ℓ = 1,08 m e ZLQ pessoal de 4,13 m, Hₒ = h = 2,00 m, E = 1,50 m e cabo B de referência sem absorvedor terminal. A combinação é didática. A compatibilidade comercial e a posição da ancoragem acima do usuário exigem conferência.

| Grandeza no centro do vão sob 6 kN | Resultado |
|---|---:|
| Flecha inicial e cota inicial da conexão | 0,200 m e 1,800 m |
| Queda livre e fator de queda | 0,780 m e 0,722 |
| Tração máxima e flecha total | 25,458 kN e 0,596645 m |
| Descida adicional e ZLQ estimada | 0,396645 m e 4,526645 m |
| Espaço necessário sob os pés e saldo | 2,726645 m e +0,273355 m |
| Fx, Fz e My em B01 | +25,276752 kN, −3,0325 kN e +50,553504 kN·m |

Em B02, Fx e My trocam de sinal. A soma vertical é −6,065 kN, já com o peso do cabo. Se um relatório do conjunto indicasse descida de 0,50 m, a ZLQ seria de 4,63 m e seriam necessários 2,83 m sob os pés. Informar diretamente 4,63 m como ZLQ total produz o mesmo resultado.

## 1. Decisão sobre os postes

Adotar apoio rígido como referência inicial para a tração no exemplo do IRSST. Nenhum dado de perfil, chapa, chumbador ou fundação entra na tela principal. Para a zona livre de queda (ZLQ), verificar o quanto o conjunto pode se deslocar. Sob a mesma força central prescrita, um apoio mais flexível diminui a tração e aumenta a flecha. Por isso, usar a hipótese rígida também para liberar a ZLQ pode levar a uma conclusão insegura.

O exemplo de um vão do SESI, pp. 52–61, mantém a distância entre os extremos ao resolver a geometria do cabo. Isso equivale a desprezar o deslocamento dos apoios nessa etapa. A ABNT NBR 16325-2:2024, versão corrigida, item 4.2.1, caracteriza a rigidez da **estrutura de ensaio**. O limite daquele item não define a rigidez do poste instalado.

**Fluxo da aba Estudo IRSST**

1. A pessoa que estuda a linha seleciona o vão e informa a distância vertical dos pés até o primeiro obstáculo. O caso de referência já traz a altura dos olhais e o talabarte.
2. O app calcula a tração com apoios rígidos e quanto da altura disponível pode ser consumido pela flecha total. Se a referência rígida já excede a altura, rever o arranjo.
3. Havendo espaço e um limiar dentro do domínio avaliado, o app informa a rigidez mínima por apoio e uma verificação equivalente de deslocamento. O projetista confere esse deslocamento no modelo estrutural externo, na direção do cabo, incluindo poste, base, fixações e estrutura de suporte.
4. Se os apoios forem iguais, independentes e lineares, basta comparar o resultado externo ao limite para a parcela geométrica. Se desejar recalcular a tração e a flecha, abrir **Comparar apoio elástico** e informar um único valor de K por apoio. A ZLQ calculada com apoios rígidos é uma estimativa. Para verificar a instalação, considerar também os deslocamentos reais dos apoios.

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

Em **Seleção por catálogo**, a origem **Projeto · linha atual** oferece a maior das duas trações terminais ou a de cada ponta separadamente. Cada máximo vem do ramo local e preserva o código do caso que o produziu. A tração máxima em outro trecho pode ser diferente, especialmente com guias travadas. Confira a compatibilidade nas duas pontas ao escolher um terminal comum.

A origem **IRSST · referência rígida** usa a tração rígida no ramo do cabo, em cada extremidade. No exemplo de 10 m, a resultante local é 18,936 kN, com componente horizontal de 18,830 kN e vertical de 2,000 kN em módulo. As duas extremidades recebem forças de mesmo módulo por simetria. Para usar um projeto externo, informar a tração axial local do cenário crítico, com efeito da retenção incluído e sem coeficiente de segurança já aplicado. Identificar a origem, a revisão e o terminal. O app suspende a comparação de ações já majoradas ou de origem incerta.

O item 16.4.4 da NBR 16489:2017 (p. 114) recomenda resistência mínima de ruptura de cada ponto da linha horizontal de pelo menos duas vezes a ação local na direção de serviço. Na referência rígida, isso dá aproximadamente **37,872 kN por ponto**. Esse valor serve à verificação de resistência. A força física do quadro de cargas permanece 18,936 kN. Os componentes do vetor e o momento na base seguem a mesma convenção. A estrutura, as fixações e o substrato exigem verificação própria, inclusive quando o projetista usa estados-limite. Ver itens 16.2.1 a 16.2.5.

Para o **olhal do cabo**, o critério de triagem do app segue o Anexo D informativo da NBR 16325-2, em especial D.2.4. A referência inicial de FS é 2, com possibilidade de aumentar conforme o projeto e o fornecedor. No extremo reto do exemplo, a tração no olhal e a resultante no ponto coincidem em módulo. Cada verificação tem o próprio objeto. Os dois fatores de 2 nunca são aplicados em sequência. No intermediário compartilhado, a ação no apoio resulta da soma vetorial das forças simultâneas. Ela pode diferir da tração em cada trecho.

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

O fator de 2,5 citado em 12.2.2 é um valor usual em certas especificações de componentes de EPI. Não acrescentá-lo aos fatores acima. Os 6 kN referem-se ao impacto sobre a pessoa. Os 12 kN ou 18 kN de referências estáticas de dispositivos de ancoragem não substituem a avaliação da força no ponto. O ensaio do item 4.4.2.3 da NBR 16325-2 compara o pico medido na extremidade com metade da ruptura mínima declarada da linha. O app não reproduz esse ensaio.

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
| 5 a 8, pp. 5–21 | Definir a finalidade na análise de risco. Em restrição, verificar se o trabalhador alcança a borda, inclusive sob deflexão lateral e extensão da ligação. Nesta versão, as simulações de impacto se aplicam à retenção. |
| 9.1 a 9.4, pp. 22–56 | Conferir o engate, o fator de queda e a faixa de uso do EPI. Duas pernas com absorvedores independentes podem atuar simultaneamente. Para retrátil, verificar separadamente uso em linha flexível, inclinação e aresta. |
| 9.5.5 a 9.5.7, pp. 59–65 | Absorvedores adicionais podem estar no cabo ou nas ancoragens. A troca de EPI pode mudar o desempenho. Confirmar o ponto móvel admitido, a pré-tensão e autorização de uso múltiplo. Considerar pêndulo e o risco de uma queda desequilibrar outro usuário. |
| 9.6, 9.7 e F.4, pp. 65–68 e 143–144 | Conferir a massa com ferramentas e vestuário e comparar as alturas no mesmo referencial. Para validação comercial, solicitar o resultado da configuração específica. |
| 10 e 11, pp. 72–80 | Distinguir posicionamento de retenção. O resgate pode exigir duas pessoas suspensas ou ancoragens próprias. Planejar esse cenário separadamente. |
| 12.4 a 12.10, pp. 82–98 | Verificar corrosão, compatibilidade entre metais, conectores, direção de esforço, cabo, ponto móvel e terminação. Confirmar misturas de fabricantes. A norma não fornece eficiência universal para grampos. |
| 13 a 15 e Anexo C, tabela C.5 | Manter identificação e histórico de inspeção, requisitos de manutenção, treinamento e resposta à emergência. Inspecionar também ancoragens terminais e intermediárias. |
| 16, pp. 109–119 | Separar esforços locais, capacidade dos pontos e projeto da estrutura. Avaliar instalação, fixadores, direção de carga e pêndulo. |

### Zona livre de queda

O item 9.7.5 usa a posição inicial da linha como referência. Para a queda central de **Estudo IRSST**, a descida adicional é a flecha final menos a inicial, aproximadamente 0,332 m. Contar o comprimento estendido do conjunto pessoal uma única vez, a descida da linha, a distância do engate aos pés e a margem de 1 m. Os 0,20 m de acomodação adicionais são hipótese do IRSST. Com essa hipótese, o caso rígido exige 5,432 m a partir da conexão inicial ou 5,632 m a partir dos olhais. O saldo é o mesmo. Os valores de abertura e de ensaio do absorvedor pessoal do item 12.8 não descrevem a curva do absorvedor do cabo.

**Limite de uso da simulação.** O Anexo F.4, informativo, recomenda que a ZLQ de linha horizontal flexível seja calculada pelo fabricante do sistema ou por pessoa competente autorizada por ele. Não transferir resultados do software de uma marca para validar outra. A Tabela F.4 ilustra cenários distintos com um usuário e ligação de 2 m. Não usar aqueles valores como regra de projeto. Confirmar fabricante, produto, revisão, EPI, número e massa dos usuários, posições de queda, pré-tensão, apoios, deflexões e obstáculos ao longo de todo o percurso.

## 8. Vários vãos e vários usuários

**Projeto** calcula a estática de um cabo elástico reto em planta entre apoios rígidos e nivelados. Considera peso próprio na projeção horizontal e forças verticais equivalentes simultâneas. O modelo é uma extensão própria. Ele mantém os comprimentos reais de cada vão, a direção de cada ramo e a força concomitante nas bases. A aba **Estudo IRSST** continua a reproduzir o exemplo de um vão com as simplificações próprias do relatório.

### Onde a concentração de usuários governa

A tabela 26 do [IRSST R-971, p. 58](https://www.irsst.qc.ca/media/documents/PubIRSST/R-971.pdf) indica, na coluna SAP2000 do caso E-2-10-B com dois vãos de 10 m, 23,6 kN com duas pessoas juntas e 18,5 kN com uma em cada vão. As flechas correspondentes são 0,85 e 0,55 m. Essa comparação favorece a concentração para a tração e a flecha daqueles casos. Os apoios desse exemplo têm rigidez finita. A tabela não demonstra uma regra para todos os apoios, posições e lotações.

Para reproduzir o exemplo anterior de três vãos, use 8 + 12 + 6 m, guia livre, referência E4 e dois usuários. Ajuste os pontos próximos aos apoios para 10% do vão e deixe livres os limites individuais por vão. Com 4 kN por pessoa, a busca de cinco posições avalia uma montagem, 15 casos individuais, 45 pares no mesmo vão e 75 em vãos diferentes. São 136 equilíbrios. Os resultados abaixo correspondem a casos específicos.

| Posições a partir da esquerda | T máx. no cabo (kN) | Flecha total máx. (m) | Resultante em B02 (kN) |
|---|---:|---:|---:|
| Ambas no centro de V02 | 24,328 | 1,005 | 4,079 |
| V01 a 90% e V02 a 10% | 12,946 | 0,351 | 7,265 |
| Ambas em V01 a 90% | 15,814 | 0,411 | 7,472 |

Nessa malha com coincidência permitida, a concentração governa os maiores valores de tração, flecha e resultante em B02, em posições diferentes. No segundo caso, a contribuição vertical na guia B02 vale 3,6 + 3,6 + 0,065 = 7,265 kN para baixo. O quadro mantém também a componente horizontal, de cerca de −0,0038 kN.

**Contraexemplo reproduzível com postos distintos.** Use as três posições 10%, 50% e 90% por vão e limite a ocupação a uma pessoa por posição. A comparação dos nove pares no mesmo vão dá no máximo 5,751 kN em B02. Um dos 27 pares em vãos diferentes atinge 7,265 kN nesse apoio, cerca de 26,3% acima. A condição de postos distintos é uma hipótese operacional opcional. Só a use quando a operação excluir posições coincidentes. Sem essa restrição, o mesmo par distribuído deixa de governar a resultante em B02.

### Modelo e compatibilidade

O peso por metro horizontal é w, a rigidez axial é EA e a tração inicial no apoio é T₀. Para o cabo B de referência adotam-se EA = 4.158,864 kN, w = 6,5 N/m e flecha inicial de 2% no maior vão. O exemplo E4 usa P = 4 kN por carga. Isso fixa H₀ do maior vão em w·Lmáx/0,16 e T₀ = √(H₀² + (w·Lmáx/2)²). Na opção de dados documentados, T₀ é a entrada. Adota-se o mesmo módulo T₀ em todas as saídas de apoio na montagem, inclusive na comparação com cabo travado.

Para cada vão de comprimento L, as posições xⱼ medem a projeção horizontal local **na geometria carregada**. Os módulos verticais transmitidos nas extremidades esquerda e direita são

- a = wL/2 + Σ Pⱼ(1 − xⱼ/L)
- b = wL/2 + Σ Pⱼ xⱼ/L

Dentro de cada trecho entre cargas, a componente horizontal H permanece constante e positiva. Com flecha positiva para baixo, valem

- V(x) = a − wx − Σ Pⱼ para as cargas já ultrapassadas
- T(x) = √(H² + V(x)²)
- f(x) = [ax − wx²/2 − Σ Pⱼ max(0, x − xⱼ)] / H

A flecha máxima é procurada nos pontos de carga, nos extremos e nas raízes internas de V. Uma carga pode ficar afastada do ponto de flecha máxima. A tração máxima em cada vão ocorre em uma das extremidades para as cargas verticais descendentes consideradas.

O comprimento de cabo sem alongamento em cada trecho é S₀ = ∫₀ᴸ (T/H) / (1 + T/EA) dx. O integrador divide o vão em cada ponto de carga e aplica Gauss de três pontos, subdividindo até que a variação de V/H em cada intervalo seja de no máximo 0,06. A montagem usa H₀ᵢ = √(T₀² − (wLᵢ/2)²). O cabo precisa estar tracionado na montagem. O modelo adota temperatura constante, pequenas deformações axiais elásticas e geometria deformada no equilíbrio.

**Passante livre.** A tração em módulo se conserva imediatamente através da guia sem atrito. Isso dá Hᵢ₊₁² = Hᵢ² + bᵢ² − aᵢ₊₁². A soma dos comprimentos naturais dos vãos permanece igual à da montagem. Os trechos podem trocar cabo e a tração varia ao longo de vãos carregados assimetricamente. A soma vetorial das duas forças na guia pode ser diferente de zero.

**Travado.** Cada vão conserva seu comprimento natural. A pré-tração permanece nos vãos descarregados. A base compartilhada recebe os dois ramos simultâneos. A ABNT NBR 16325-2:2024, item 4.3.14, trata a intermediária que bloqueia o deslizamento do cabo como uma extremidade para ensaio dos vãos independentes.

O programa resolve por bisseção a menor componente H do grupo de vãos comunicantes. O integrando do comprimento natural decresce com H. A verificação exige erro relativo de comprimento de até 10⁻⁹ por grupo, resíduos de força inferiores a 10⁻⁷ kN e continuidade dos módulos na guia livre dentro de 10⁻⁸ kN. Também verifica o momento global. Qualquer falha interrompe os resultados da busca. Nenhuma das duas idealizações garante um limite conservador para atrito, engate, deformações de guias ou movimento de apoios.

### Casos, resultados e limites

Em cada apoio, o ramo vindo da esquerda contribui com (−H, −b) e o ramo que sai para a direita com (+H, −a) nos eixos X e Z. Os termos ausentes nas pontas são zero. O transporte até a base dá My = h·Fx, com Fy, Mx e Mz nulos. Os pesos dos postes e da estrutura ficam com o projetista. A força de seleção de uma terminação é a tração de seu próprio ramo. A resultante de uma guia mede a ação na base. Os coeficientes de resistência da seleção comercial não entram nessas ações.

- **M0** representa a montagem com peso e pré-tração.
- **Q** percorre cada posição para uma pessoa.
- **S1** reúne várias pessoas em um único vão, em posições coincidentes ou separadas conforme a ocupação selecionada.
- **S2** distribui as cargas por dois ou mais vãos, incluindo vãos não adjacentes e distribuições desiguais. O número em queda varia até o número de conectados na busca automática. As demais pessoas conectadas não exercem força adicional no modelo.
- **Caso dirigido** compara a montagem com uma única configuração prescrita. Por exemplo, `1@90; 2@10` aplica uma carga a 90% do primeiro vão e outra a 10% do segundo. As posições de uma mesma pessoa não são rastreadas durante a queda.

Sem limites por vão, para m posições totais e n pessoas idênticas, a busca com repetição inclui C(m+n,n) casos, contando a montagem. Com ocupação exclusiva usa Σ C(m,k), para k de 0 a n. A opção automática escolhe a malha mais detalhada entre 5, 3 e 1 posições que caiba em 25.000 casos. A tela indica os pontos efetivamente usados. As malhas de 5 e 3 admitem ajuste do par próximo às extremidades e incluem o centro. A de 5 inclui também os quartos de vão. Não há truncamento silencioso da quantidade de pessoas. Acima do limite use o caso dirigido ou um modelo especializado.

Na malha inicial de cinco posições, os pontos ficam a 5%, 25%, 50%, 75% e 95% de cada vão. Ao informar um limite de ocupação por vão, a rotina conta e percorre somente distribuições que o respeitem. As lotações devem permitir o total de usuários informado. Cada restrição precisa ser garantida na operação. O caso dirigido também deve respeitar essas lotações.

Os máximos apresentados pertencem à malha. Posições entre os pontos, trechos próximos aos apoios, quedas diretamente sobre dispositivos e restrições físicas dos carros exigem análise adicional. Por exemplo, duas cargas em V01 a 95% no exemplo de três vãos dão 8,034 kN em B02, acima dos 7,472 kN a 90%. A busca deve refletir os locais efetivamente acessíveis. Um caso com forças verticais em abscissas prescritas pode exigir restrição de movimento dos conectores. O modelo não determina onde um carro livre pararia.

Os limites do motor estático são 1 a 24 vãos de 0,1 a 100 m, 1 a 12 usuários, P de 0,01 a 50 kN por carga, T₀ de 0,01 a 100 kN, EA de 100 a 100.000 kN e w de 0 a 500 N/m. Esses limites são numéricos. Em **Projeto**, a força individual deve superar o peso total por pessoa e está limitada a 6 kN. Lotação, cargas admissíveis, bitolas e demais condições de uso dependem da documentação do conjunto. O filtro Bonier, Miller e 3M é uma consulta separada.

A seleção dos máximos recupera as forças e os momentos concomitantes de todas as bases do caso. O CSV de casos críticos conserva os conjuntos completos, inclusive os de máximos e mínimos de Fx, mínimo de Fz e máximo de R por apoio. Não se deve combinar máximos independentes como se fossem um único vetor. Os códigos dos casos são locais à configuração. Preserve os parâmetros e o CSV ao mudar a análise.

### Controle numérico e pendências de projeto

Para quatro vãos de 10 m, uma carga central de 4 kN em um vão, apoios rígidos e guia ideal, o exemplo E4 retorna 11,718 kN e 0,874 m. A coluna SAP2000 do IRSST R-971, tabela 26, E-R-10-B, publica 11,7 kN e 0,87 m. A regressão testa também dois casos analíticos sem peso, integrações independentes e quatro configurações de vãos desiguais com seus espelhos, nos dois regimes. A concordância numérica não valida uma linha física.

A NR-35, Anexo II, 5.1.1, requer considerar os efeitos de impactos simultâneos ou sequenciais. A hipótese de picos verticais coincidentes em posições fixas **não resolve a sequência temporal**. Verificar separadamente massas suspensas, tempo entre quedas, deformação residual, curso consumido, queda induzida, pêndulo, colisões e ZLQ. Consultar a ABNT NBR 16489:2017, itens 9.5.7, 9.7.6, 16.2.3 e F.4, e os requisitos de ensaio da ABNT NBR 16325-2:2024, seção 5.3. As massas de ensaio e os acréscimos da prova estática não definem uma força a aplicar por pessoa.

A força por pessoa deve representar a combinação de massa, altura de queda, EPI e sistema. A escolha do E4 apenas reproduz uma hipótese bibliográfica. A busca estática de **Projeto** pressupõe cabo sem absorvedor de linha. Para estudar a abertura de um absorvedor terminal em um caso específico, consulte [Energia avançada](#9-retenção-e-zlq). O absorvedor integrado ao talabarte é outro dispositivo. A compatibilidade dos materiais, resistência das terminações, deslocamentos dos apoios e margem ao obstáculo exigem verificação independente.

## Fontes principais

1. Galy e Lan, 2017. [IRSST R-971, *Design of Horizontal Lifeline Systems for Fall Protection*](https://www.irsst.qc.ca/media/documents/PubIRSST/R-971.pdf). [DOI](https://doi.org/10.70010/XOZR8078). Seções 2.2 e 2.5, tabelas 4, 7, 11, 12, 23 e 24. Comparação na p. 55, coluna de cálculo em planilha.
2. Sampaio e Simon, SESI/DN, 2017. [Guia prático para cálculo de linha de vida e restrição para a indústria da construção](https://cbic.org.br/wp-content/uploads/2017/12/guia_pratico_para_calculo_de_linha_de_vida_e_restricao_para_industria_da_construcao.pdf), pp. 48–63.
3. Ministério do Trabalho e Emprego. [NR-35, Trabalho em Altura](https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-35-atualizada-2025-1.pdf). Itens 35.6.7, 35.6.9.1.1, glossário e Anexo II.
4. ABNT NBR 16325-2:2024, versão corrigida em 30/04/2024. Itens 3.16, 3.18, 4.2.1, 4.3, 4.4.2, 5.3 e seção 7. Conferir as configurações ensaiadas, forças, deflexões e instruções de instalação.
5. ABNT NBR ISO 2408:2019, versão corrigida em 2022. ABNT NBR 11900-1:2013, 11900-3:2022 e 11900-4:2020. A [Errata 1 de 2026 da Parte 1](https://www.abntcatalogo.com.br/pnm.aspx?Q=OG1md09nVVlTclRvK25WUEwwTEpFVEdZYTluaWI3TVFxVlo3UWtibExEdz0=) foi conferida.
6. ABNT NBR 16489:2017. Sistemas e equipamentos de proteção individual para trabalhos em altura — Recomendações e orientações para seleção, uso e manutenção. Primeira edição de 10/07/2017. Itens 3.9, 9.5 a 9.7, 12.1 a 12.2, 12.9, 16.2, 16.4.4 e Anexo F.4.
7. SIVA, [cabos](https://www.siva.com.br/produtos/cabos-de-aco/uso-geral/construcoes-6x19-6x25), [grampos](https://www.siva.com.br/produtos/acessorios/grampos/grampo-pesado-forjado-clips) e [sapatilhos](https://www.siva.com.br/produtos/acessorios/sapatilhos/sapatilho-pesado-abnt-nbr-11900-1). Ultra Safe, [MGO56](https://framerusercontent.com/assets/iBQVTIPz2KrYwiPwNSpbHItV8QA.pdf) e [Expand](https://framerusercontent.com/assets/qaMVz35opQhKtGPx1lPFCEhqM.pdf). Delta Plus, [BATILIGNE](https://media.deltaplus.eu/m/1995ebd852f67143/original/FC_BATILIGNE.pdf).
8. Xu, He e Guo (2025). [Cabo contínuo com passagem e atrito](https://doi.org/10.1038/s41598-025-02809-y), p. 3, equações 4 e 5 com atrito nulo. Ver também Kan, Peng e Chen (2019), [mecânica de elementos de cabo deslizante](https://doi.org/10.1016/j.ymssp.2019.05.012), [preprint](https://arxiv.org/pdf/1809.05652), §§3.1–3.2. Referências para as condições na guia.

## 9. Retenção e ZLQ

A aba **Energia avançada** estima a primeira parada de uma queda vertical nas posições escolhidas. A partir da massa por pessoa, da queda livre e da curva do conjunto pessoal, calcula a força na ligação, o movimento local da linha e os esforços nos apoios. A análise usa os vãos, as guias e o cabo elástico da seção 8. Repete o equilíbrio com apoios rígidos a cada nível de força. A varredura estática da seção 8 continua disponível para forças prescritas.

### Altura de queda e referência das medidas

Considere a pessoa em pé, o engate alinhado verticalmente com o ponto de conexão e esse ponto imóvel até a ligação ficar tensa. Use metros. Se o campo de posições ficar vazio, a rotina reúne todos no centro do primeiro vão de maior comprimento. Sejam H a altura dos olhais sobre o piso, f₀ a flecha de montagem **na posição escolhida**, E a altura inicial do engate e L o comprimento do talabarte com conectores antes da abertura.

- A altura inicial da conexão é A = H − f₀.
- A queda livre é h = L + E − A. O fator de queda é h/L e a velocidade ao iniciar a retenção é √(2gh), com g = 9,80665 m/s².
- Se a entrada for h, a rotina recupera A = E + L − h e H = A + f₀. A geometria exige A ≥ 0 e |A − E| ≤ L. Valores fora desse intervalo exigem rever a montagem.
- Se o obstáculo mais próximo estiver D metros abaixo dos pés, a ZLQ disponível desde a conexão inicial é A + D. Sem D, ainda é possível calcular a necessidade de espaço.

O limite geométrico de fator 2 decorre dessa posição inicial e do alinhamento vertical. Para uma segunda queda com a linha já deslocada, a altura de queda livre pode mudar. Reavaliar também o alcance, a postura, o movimento do carro e o risco de colisão.

### Resposta dos dois absorvedores

**Talabarte com absorvedor integrado.** A curva relaciona a extensão adicional `e` do conjunto pessoal, em m, à força P por pessoa, em kN. Para curva fornecida pelo usuário, usar de 2 a 24 pares, iniciando em extensão zero, com extensões estritamente crescentes e forças não negativas e não decrescentes. A interpolação é linear. Uma força inicial positiva representa ligação sem extensão até aquele valor. A opção **Exemplo progressivo fictício** serve para explorar o efeito da variação da força. Em **Informar curva do conjunto**, registre os pares `extensão@força` e a fonte do ensaio. Para um produto real, conferir modelo, revisão, massa, trajetória, condições de ensaio, extensão elástica e curso documentado. Uma força máxima isolada não define a curva.

A referência **E4** usa comprimento de 1,20 m, patamar médio idealizado de 2,60 kN, curso adicional de 1,20 m e força de referência de 4 kN. O exemplo supõe condições normais e massa total inferior a 115 kg. O app limita essa simulação a 1,80 m de queda livre como recorte do estudo. A admissibilidade de uma queda deve ser conferida no manual do EPI. O patamar serve ao balanço de energia. Os 4 kN servem à comparação com o curso completo. O [IRSST R-971](https://doi.org/10.70010/XOZR8078), pp. 4, 22, 33 e 39–42, relata forças médias de abertura entre 2,5 e 2,8 kN e identifica o DBI Sala EZ Stop II de 4 ft nos ensaios. A figura 31 representa deslocamento da massa, incluindo o movimento da linha. Esses dados fundamentam uma idealização, sem determinar a curva de outro talabarte.

**Absorvedor da linha.** A rotina admite um dispositivo em uma das extremidades. O acionamento depende da tração local T no terminal escolhido, com pré-tração inferior à força de início Tᵢ. Para curso c e força final Tf maior que Tᵢ, a abertura é

```
u(T) = c · máx(0, mín(1, (T − Tᵢ)/(Tf − Tᵢ)))
Σ S(P) = Σ S(montagem) + u(T)
```

A soma abrange os vãos que trocam cabo pela guia livre. Com guias travadas, a abertura afeta apenas o vão do terminal. Na tela, informar o curso axial em milímetros. Na equação, usar metros. Se as forças inicial e final forem iguais, a tração permanece no patamar durante a abertura e a compatibilidade determina o curso usado. Uma continuação com o dispositivo bloqueado após abrir todo o curso requer uma hipótese explícita de travamento. Sem essa hipótese, se a tração necessária ultrapassar o trecho documentado, a rotina interrompe o cálculo correspondente. O **Exemplo de Yu** admite travamento após 127 mm e patamar de 2.000 lbf (8,896 kN). Essa hipótese pertence à simulação publicada. Não deduzir o travamento da resistência à ruptura da peça.

**Por que conferir a abertura de 100% em separado?** O curso do absorvedor terminal acrescenta comprimento ao longo do cabo. A descida vertical depende da geometria e da elasticidade da linha. O teste `node test_retencao.mjs` compara forças verticais impostas no centro de um vão de 10 m, apoios rígidos, flecha inicial de 0,20 m, EA de 4.158,864 kN e peso de 6,5 N/m. O exemplo é próprio do app. De [Yu, 2003, pp. 20 e 43–46](https://etd.ohiolink.edu/acprod/odb_etd/ws/send_file/send?accession=ucin1060886371&disposition=inline) vieram a lei idealizada e os parâmetros do absorvedor da linha.

- **Com 6 kN**, liberar 127 mm axiais aumenta a flecha total de 0,597 para 0,943 m. A diferença vertical é de 346 mm. A tração cai de 25,458 para 16,276 kN. Nessa hipótese, o dispositivo já esgotou o curso e a tração superou o patamar de 8,896 kN.
- **Com 2,60 kN**, a lei de abertura fornece 80,1 mm de curso e tração de 8,896 kN. Impor os 127 mm nessa mesma carga daria 7,563 kN, cerca de 15% abaixo da tração calculada com a abertura parcial.

O curso total permite estudar a sensibilidade da folga após recalcular o equilíbrio. Verificar em separado o deslocamento dinâmico, a ativação, o fim de curso e os esforços nos apoios com dados do conjunto.

### Primeira parada por energia

A força P atua em cada ligação. Para k pessoas em queda simultânea, a rotina exige massas e curvas iguais, a mesma flecha inicial local e o mesmo movimento vertical em todas as conexões durante o carregamento. O equilíbrio do cabo inclui as k forças simultaneamente. O balanço abaixo é **por pessoa**, em kJ, com massa m em kg incluindo vestimenta, ferramentas e equipamentos. A descida adicional local é y(P) = f(P) − f₀.

```
W = m · g / 1000
Trabalho da ligação pessoal = ∫₀ᵉ P(s) ds
Trabalho da linha por pessoa = P · y(P) − ∫₀ᴾ y(p) dp
Trabalho da gravidade = W · [h + e + y(P)]
```

O programa soma trapézios na curva pessoal e integra o movimento da linha pelo método adaptativo de Simpson. A expressão da linha resulta da integração por partes de ∫ P dy. Ela inclui a abertura do absorvedor terminal através do equilíbrio. Somar novamente o trabalho desse dispositivo duplicaria sua contribuição.

A primeira parada ocorre quando a soma dos trabalhos resistentes alcança o trabalho da gravidade, com P > W. A solução usa bisseção nos ramos crescentes e cálculo direto nos patamares. A tolerância final do balanço é de 10⁻⁶ kJ por pessoa. Se o curso pessoal terminar antes, a rotina informa a energia residual. Um pico após o esgotamento exige dados adicionais. A força no instante da parada corresponde à curva adotada. Um patamar médio não reproduz os picos rápidos de ativação e rasgamento.

### Espaço requerido

Para talabarte, medir desde a conexão inicial. Se B for a distância final do engate aos pés, C a acomodação do cinturão ainda não incluída em B e M a margem de segurança de pelo menos 1 m, valem

```
ZLQ requerida = L + e + y(P) + B + C + M
Espaço necessário abaixo dos pés = máx(0, ZLQ requerida − A)
Saldo = A + D − ZLQ requerida
```

A queda livre já participa da geometria. A abertura axial da linha já participa de y. Para medir desde a reta dos olhais, somar f₀ à ZLQ requerida e à disponível. Verificar o saldo antes do arredondamento.

A rotina compara a primeira parada com o **curso pessoal completo** e a descida da linha sob a força de referência. Essa segunda combinação avalia uma necessidade de espaço adicional e pode reunir extremos que ocorrem em instantes distintos. Se faltar informação sobre o fim de curso da linha ou os pontos passarem a se mover de maneira desigual na força de referência, essa comparação fica indisponível.

**Produto comercial sem curva.** Usar a ZLQ pessoal publicada para a condição de uso e acrescentar só a descida adicional da conexão fornecida pelo fabricante para o arranjo, se ainda não incluída. Confirmar previamente o mesmo referencial, o EPI, o número de usuários e as parcelas de margem. Essa soma não determina força pessoal, tração no cabo nem reações estruturais.

### Exemplo para conferir a conta

Em **Energia avançada**, escolha **Restaurar exemplo de 10 m** e informe 4,00 m dos pés ao obstáculo inferior. O caso tem uma pessoa de 100 kg no centro de um vão de 10 m com apoios rígidos e sem absorvedor de linha. Adote os dados mecânicos E4 da seção 8, olhais a 1,70 m, E = B = 1,50 m, C = 0,20 m, M = 1,00 m e D = 4,00 m. A flecha inicial de 0,20 m fixa A em 1,50 m. A queda livre é 1,20 m, o fator é 1 e há 5,50 m disponíveis desde a conexão inicial.

| Resultado | Primeira parada pelo patamar E4 | Comparação com curso completo |
|---|---:|---:|
| Força pessoal adotada | 2,60 kN | 4,00 kN |
| Tração máxima no cabo | 14,130 kN | 19,167 kN |
| Descida adicional da conexão | 0,268 m | 0,329 m |
| Extensão pessoal | 0,745 m | 1,200 m |
| ZLQ desde a conexão inicial | 4,913 m | 5,429 m |
| Saldo vertical | +0,587 m | +0,071 m |

Na primeira parada, o trabalho da gravidade é 2,169844 kJ. A ligação pessoal responde por 1,936426 kJ e a linha por 0,233418 kJ. A pequena diferença para a estimativa rígida da seção 2 sob 4 kN decorre da formulação do cabo. Aqui o peso distribuído e o comprimento natural entram no equilíbrio da seção 8. A aba **Estudo IRSST** preserva a aproximação original do relatório.

Ao escolher **Exemplo de Yu** no mesmo caso, o dispositivo terminal libera 0,080 m de comprimento axial até a primeira parada. A tração cai para 8,896 kN, a descida adicional da conexão sobe para 0,548 m e a extensão pessoal passa a 0,569 m. A ZLQ da primeira parada passa a 5,017 m. A verificação com curso completo e 4 kN exige 5,810 m e supera em 0,310 m os 5,50 m disponíveis desde a linha. Essa combinação de duas referências bibliográficas é um exemplo teórico.

### Limites e referências

A solução pressupõe carregamento monotônico, posições horizontais fixas e equilíbrio do cabo a cada incremento, desprezando sua inércia. Descarga, deslocamentos desiguais entre as pessoas, quedas em sequência, atrito, pêndulo e mudança de trajetória exigem análise própria. Um saldo positivo vale para as hipóteses e a posição examinadas. Verificar ainda todos os obstáculos, a deformação dos suportes e a compatibilidade do conjunto real.

- [NR-35](https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-35-atualizada-2025-1.pdf), glossário, itens 35.6.5, 35.6.7, 35.6.9.1.1, 35.6.11 e Anexo II, 5.1.1. Verificar o limite de impacto de 6 kN sobre a pessoa, a conexão, a massa e os efeitos simultâneos ou sequenciais. A força média do exemplo não comprova esse limite. A referência de espaço para trava-quedas parte dos pés e requer os dados próprios do equipamento.
- ABNT NBR 16325-2:2024, itens 3.13 a 3.16 e seção 7. ABNT NBR 16489:2017, itens 9.5.7, 9.7.5–6 e Anexo F.4. Considerar a deflexão local e conferir os limites do fabricante. O Anexo F.4 recomenda cálculo da ZLQ da linha horizontal flexível pelo fabricante do sistema ou pessoa competente autorizada por ele.
- IRSST R-971, seção 2.5, equações 20 a 22. A estimativa de abertura para um patamar isolado é W·h/(P − W). A rotina inclui também a resposta da linha. [Yu, 2003](https://etd.ohiolink.edu/acprod/odb_etd/ws/send_file/send?accession=ucin1060886371&disposition=inline), seções 3.1, 4.1 e 4.4, apresenta dois absorvedores com cursos próprios e compara a resposta simultânea com quedas defasadas. A formulação energética desta aba é uma adaptação para estudo, sem simulação do histórico temporal.
