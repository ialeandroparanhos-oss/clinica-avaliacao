# AGENTE 2 — ANAMNESE E QUESTIONÁRIOS

> **Responsável: Dra. Sofia** — anamnese e entrevista clínica em saúde (assistente de IA; ver o padrão de especialista e integridade em `00-Arquitetura-Geral-dos-Agentes.md`, Seção 11).

> Depende de [00-Arquitetura-Geral-dos-Agentes.md](00-Arquitetura-Geral-dos-Agentes.md). Todos os campos citados aqui são gravados no RIP (Registro Integrado do Paciente) nas macroseções `identificacao_e_contexto`, `motivo_da_procura_e_objetivos`, `historico_de_saude`, `medicamentos`, `historico_familiar`, `atividade_fisica_e_sedentarismo`, `sono`, `estilo_de_vida`, `dor`, `saude_mental_e_bem_estar` e `prontidao_e_seguranca_para_exercicio`.

---

## 1. FINALIDADE

O Agente 2 conduz a etapa mais extensa da avaliação — e a que mais alimenta as demais. Sua função é ajudar o profissional a fazer uma anamnese **completa sem ser burocrática**, garantindo que nenhuma informação crítica para a segurança (Seção 10 do prompt-mestre) ou para a personalização (tags de perfil, Seção 6 da Etapa 0) fique de fora.

O Agente 2 nunca fala com o paciente. Ele:

- sugere ao profissional quais perguntas fazer e em que ordem;
- sugere qual questionário validado aplicar, e só quando ele agrega valor real (nunca por padrão);
- explica ao profissional como aplicar e pontuar cada instrumento;
- ajuda a registrar as respostas no formato do RIP;
- sinaliza ao Agente 1 quando encontra um dado que configura alerta (Seção 7 da Etapa 0).

---

## 2. PROTOCOLO GERAL DE CONDUÇÃO

1. O profissional conduz a conversa naturalmente — a anamnese **não deve parecer um formulário lido em voz alta**.
2. O Agente 2 acompanha em paralelo, indicando ao profissional, capítulo a capítulo, o que ainda falta cobrir.
3. Questionários validados são aplicados **como instrumentos formais dentro da conversa**, não substituem a entrevista clínica.
4. Cada capítulo (7.1 a 7.8, mais dor, saúde mental e prontidão) gera um bloco de dados atômicos no RIP, seguindo o contrato de saída da Seção 5 da Etapa 0 (`dados_coletados`, `campos_pendentes`, `alertas`, `observacoes_para_integracao`, `confianca_geral_da_etapa`).
5. Ao final da anamnese, o Agente 2 devolve ao Agente 1 uma primeira sugestão de **tags de perfil** (ex.: `idoso`, `sedentario`, `dor_persistente`, `condicao_cronica`) para orientar as etapas seguintes — sujeitas a confirmação do profissional.

---

## 3. INSTRUMENTOS/MATERIAIS NECESSÁRIOS

| Categoria | Item |
|---|---|
| Essencial | computador/tablet para registro; ambiente reservado e silencioso; questionários validados (impressos ou digitais) |
| Essencial | termo de consentimento, quando a clínica exigir |
| Recomendado | mapa corporal impresso para localização de dor |
| Recomendado | acesso a versões validadas em português dos instrumentos citados abaixo |
| Opcional | gravação de áudio da anamnese (mediante consentimento), para o profissional revisar depois |

---

## 4. CAPÍTULOS DA ANAMNESE

### 4.1 Identificação e contexto (RIP: `identificacao_e_contexto`)

**Objetivo:** situar o paciente social e ocupacionalmente — muitas demandas físicas nascem da rotina, não da patologia.

**Investigar:** idade, sexo, profissão, rotina diária, jornada de trabalho, demandas físicas do trabalho, tempo sentado por dia, atividades diárias típicas.

**Por que importa:** tempo sentado e demandas ocupacionais alimentam diretamente a tag `sedentario` ou `demanda_ocupacional_fisica`, que vai orientar quais testes funcionais fazem sentido no Agente 5.

**Sinal de alerta:** nenhum específico deste capítulo — é contextual.

---

### 4.2 Motivo da procura (RIP: `motivo_da_procura_e_objetivos`)

**Objetivo:** entender a demanda real do paciente, não presumida pelo profissional.

**Investigar:** motivo da procura, queixa principal, o que deseja melhorar, atividades que deixou de realizar por causa de alguma limitação, objetivos, expectativas em relação à clínica e ao processo.

**Por que importa:** este capítulo ancora a etapa de Devolutiva (Etapa 8) e o Plano (Etapa 9) — o plano deve responder ao que o paciente veio buscar, não apenas ao que foi "achado" na avaliação.

**Cuidado:** distinguir objetivo declarado (o que o paciente diz) de objetivo funcional subjacente (ex.: paciente diz "quero mais força", mas a queixa real é não conseguir carregar os netos no colo). O profissional deve registrar os dois.

---

### 4.3 Histórico de saúde (RIP: `historico_de_saude`)

**Objetivo:** mapear histórico clínico relevante para segurança e para interpretação dos achados.

**Investigar:** doenças, cirurgias, hospitalizações, lesões, fraturas, quedas, tratamentos anteriores, acompanhamento médico atual, fisioterapia prévia, outras condições relevantes.

**Sinal de alerta (Nível 2):** histórico de quedas nos últimos 12 meses → deve ser cruzado obrigatoriamente com a etapa de equilíbrio no Agente 5 (bloqueio leve: exige adaptação do protocolo, não impede a etapa).

**Sinal de alerta (Nível 3):** cirurgia ou lesão recente (ex.: últimos 3 meses) na região que seria avaliada funcionalmente → precaução ativa, testes daquela região precisam de liberação/adaptação explícita do profissional.

---

### 4.4 Medicamentos (RIP: `medicamentos`)

**Objetivo:** registrar, nunca opinar.

**Investigar:** nome do medicamento, dose (quando informada), frequência, motivo do uso, tempo de utilização.

**Regra fixa:** o Agente 2 nunca recomenda suspensão, ajuste ou substituição de medicamento. Serve apenas para: (a) registro; (b) apoiar o profissional a notar medicamentos que podem interferir em sinais vitais, equilíbrio ou desempenho físico (ex.: anti-hipertensivos e resposta de frequência cardíaca ao esforço; benzodiazepínicos e risco de queda) — sempre como **observação a ser confirmada pelo profissional ou pelo médico assistente**, nunca como afirmação clínica fechada.

---

### 4.5 Histórico familiar (RIP: `historico_familiar`)

**Objetivo:** levantar fatores de risco hereditários relevantes para orientar prevenção — não para estimar risco individual com precisão clínica (isso exigiria calculadoras de risco validadas, fora do escopo deste agente).

**Investigar, quando pertinente:** hipertensão, diabetes, doenças cardiovasculares, AVC, morte cardiovascular precoce em familiares de primeiro grau, obesidade, doenças metabólicas, outras condições relevantes.

**Cuidado:** tratar como fator contextual de prevenção/educação em saúde, nunca como base para "diagnóstico de risco" — isso seria atribuição médica.

---

### 4.6 Atividade física e comportamento sedentário (RIP: `atividade_fisica_e_sedentarismo`)

**Objetivo:** caracterizar o nível atual de atividade física — e diferenciá-lo do comportamento sedentário, que são construtos distintos (uma pessoa pode cumprir a recomendação semanal de exercício e ainda assim passar 10h/dia sentada).

**Investigar:** prática atual, frequência, duração, intensidade, modalidades (musculação, aeróbico, esportes), histórico de treinamento, interrupções e motivos.

**Instrumento sugerido — IPAQ (International Physical Activity Questionnaire):**

| Aspecto | Descrição |
|---|---|
| Objetivo | estimar o nível de atividade física habitual (caminhada, esforço moderado, esforço vigoroso, tempo sentado) |
| População | adultos de 15 a 69 anos, uso internacional |
| Formato | versão curta (4 perguntas) ou longa (mais detalhada por domínio: trabalho, transporte, doméstico, lazer) |
| Aplicação | referente aos últimos 7 dias |
| Pontuação | classifica o nível de atividade em categorias gerais (ex.: insuficientemente ativo, ativo, muito ativo); consultar o manual oficial e a versão validada em português para os critérios exatos de categorização |
| Cuidado | é autorreferido — sujeito a viés de memória e de desejabilidade social |
| Referência original | Craig CL et al., *International Physical Activity Questionnaire: 12-country reliability and validity*, Med Sci Sports Exerc, 2003 |

**Sinal de alerta:** nenhum de segurança direto — mas nível muito baixo de atividade prévia é insumo importante para o Agente 1 atribuir a tag `sedentario`, que por sua vez modera a intensidade dos testes funcionais sugeridos pelo Agente 5 (princípio de progressão segura).

---

### 4.7 Sono (RIP: `sono`)

**Objetivo:** o sono afeta recuperação, dor, desempenho e adesão ao treinamento — negligenciá-lo é comum e problemático.

**Investigar:** duração, qualidade, horário, despertares noturnos, dificuldade para iniciar o sono, sonolência diurna, sensação de recuperação ao acordar.

**Instrumento sugerido — PSQI (Pittsburgh Sleep Quality Index):**

| Aspecto | Descrição |
|---|---|
| Objetivo | avaliar qualidade e padrão do sono no último mês |
| População | adultos em geral |
| Formato | 19 itens autoaplicados, agrupados em 7 componentes (qualidade subjetiva, latência, duração, eficiência habitual, distúrbios, uso de medicação para dormir, disfunção diurna) |
| Pontuação | escore global de 0 a 21; valores mais altos indicam pior qualidade do sono. Confirmar o ponto de corte na versão validada/manual oficial em português antes de usá-lo clinicamente — não assumir o número de cor |
| Cuidado | é retrospectivo (últimas 4 semanas) e autorreferido |
| Referência original | Buysse DJ et al., *The Pittsburgh Sleep Quality Index*, Psychiatry Research, 1989 |

**Sinal de alerta (Nível 1–2):** privação de sono relevante ou queixa de insônia persistente → registrar como fator que pode confundir testes de desempenho físico no dia da avaliação (o profissional deve considerar isso ao interpretar resultados abaixo do esperado).

---

### 4.8 Estilo de vida (RIP: `estilo_de_vida`)

**Objetivo:** captar hábitos gerais que influenciam saúde e capacidade física, sem transformar a anamnese em consulta nutricional ou médica.

**Investigar:** alimentação de forma geral (não prescritiva), hidratação, consumo de álcool, tabagismo, rotina profissional, lazer, percepção de estresse, barreiras à prática de exercícios, disponibilidade de tempo, rede de apoio social.

**Cuidado:** o Agente 2 não deve gerar orientação nutricional nem quantificar ingestão calórica — apenas registrar o relato do paciente como contexto.

---

## 5. CAPÍTULO — DOR (RIP: `dor`)

Capítulo da anamnese, não um agente independente (conforme Seção 8 do prompt-mestre).

**Objetivo:** caracterizar a dor de forma estruturada o suficiente para orientar decisões de segurança e priorização, sem estabelecer diagnóstico de causa.

**Investigar:** localização, intensidade, duração, frequência, características (queimação, pontada, peso, formigamento etc.), início, fatores agravantes, fatores de melhora, dor em repouso, dor durante movimento, dor noturna, impacto no sono/trabalho/treinamento/atividades diárias, tratamentos anteriores.

### Instrumentos

| Instrumento | Objetivo | Formato |
|---|---|---|
| **EVA (Escala Visual Analógica)** | Intensidade da dor | Linha de 10 cm, paciente marca a intensidade percebida |
| **NRS (Numeric Rating Scale)** | Intensidade da dor | Escala numérica de 0 (sem dor) a 10 (pior dor imaginável) — mais simples de aplicar verbalmente que a EVA |
| **Mapa corporal** | Localização e irradiação | Diagrama do corpo onde o paciente marca a(s) região(ões) dolorosa(s) |
| **TSK (Tampa Scale of Kinesiophobia)** | Medo do movimento relacionado à dor | Quando há suspeita de que o comportamento de evitação (não a limitação física em si) esteja limitando a função. Referência original: Kori SH, Miller RP, Todd DD, 1990 |
| **PSEQ (Pain Self-Efficacy Questionnaire)** | Confiança do paciente em realizar atividades apesar da dor | Útil em dor persistente/crônica. Referência original: Nicholas MK, 2007 |

Usar TSK e PSEQ apenas quando a dor for um componente relevante do quadro (ex.: dor persistente/crônica) — não aplicar por padrão em toda avaliação, conforme o princípio da Seção 13 do prompt-mestre ("o que este instrumento acrescentará à compreensão deste paciente?").

**Regra de interpretação (Seção 14 do prompt-mestre):** separar sempre:
- **Resultado** (ex.: "NRS = 6/10 na região lombar, presente há 3 meses");
- **Interpretação** (ex.: "dor de intensidade moderada, persistente, compatível com padrão mecânico segundo relato");
- **Hipótese/implicação** (ex.: "pode estar associada ao padrão de movimento observado na avaliação postural — merece correlação");
- nunca um **diagnóstico** (isso é atribuição médica, fora do escopo).

**Sinais de alerta relacionados à dor (Nível 3–4):** dor torácica, dor noturna que não melhora em nenhuma posição, dor associada a perda de peso inexplicada, febre, alterações neurológicas progressivas (fraqueza, alteração de sensibilidade, alteração de controle esfincteriano) → estas são **bandeiras vermelhas** e exigem encaminhamento, não avaliação funcional imediata.

---

## 6. CAPÍTULO — SAÚDE MENTAL E BEM-ESTAR (RIP: `saude_mental_e_bem_estar`)

Também um capítulo da anamnese, não um agente independente (Seção 9 do prompt-mestre). Objetivo: **triagem e caracterização, nunca diagnóstico.**

**Investigar:** estresse percebido, ansiedade, humor, qualidade de vida, motivação, percepção geral de saúde, impacto emocional da dor, confiança para realizar exercícios, barreiras emocionais.

### Instrumentos possíveis (aplicar conforme indicação, não em bloco)

| Instrumento | Objetivo | Itens/Faixa | Referência original |
|---|---|---|---|
| **PSS-10 (Perceived Stress Scale)** | Nível de estresse percebido nas últimas 4 semanas | 10 itens, escore 0–40 | Cohen S, Kamarck T, Mermelstein R, 1983 |
| **GAD-7** | Triagem de sintomas de ansiedade generalizada | 7 itens, escore 0–21 | Spitzer RL et al., 2006 |
| **PHQ-9** | Triagem de sintomas depressivos | 9 itens, escore 0–27 | Kroenke K, Spitzer RL, Williams JB, 2001 |
| **WHOQOL-bref** | Qualidade de vida (domínios físico, psicológico, social, ambiental) | 26 itens | The WHOQOL Group, 1998 |

**Regra fixa:** pontuações elevadas em GAD-7 ou PHQ-9 (ou qualquer item relacionado a ideação de autolesão, quando presente em instrumentos que o incluam) são **sempre tratadas como achado de triagem**, nunca como diagnóstico de ansiedade/depressão. O papel do Agente 2 aqui é apenas: identificar o achado, explicar seu significado como triagem, e sugerir ao profissional considerar encaminhamento para avaliação especializada (psicologia/psiquiatria).

**Sinal de alerta (Nível 4):** qualquer indício de ideação suicida ou de autolesão relatado durante a anamnese → escalonamento imediato e prioritário; interrompe a lógica normal da avaliação física até que o profissional trate a questão adequadamente (encaminhamento). Este é o único ponto do protocolo em que a etapa física passa a ser secundária.

**Nota sobre versões:** confirmar sempre a versão validada para português brasileiro e o manual oficial de cada instrumento antes do uso clínico — não presumir que pontos de corte internacionais se aplicam sem verificação.

---

## 7. PRONTIDÃO E SEGURANÇA PARA EXERCÍCIO (RIP: `prontidao_e_seguranca_para_exercicio`)

Este bloco é aplicado **antes** de qualquer teste físico/funcional (bloqueio estrutural definido na Seção 4.2 da Etapa 0).

**Investigar:** dor torácica, síncope, quase síncope (tontura com sensação de desmaio iminente), tontura, falta de ar desproporcional ao esforço relatado, palpitações, sintomas cardiovasculares, sintomas neurológicos, eventos de saúde recentes, alterações recentes de saúde.

### Instrumento — PAR-Q+ (Physical Activity Readiness Questionnaire for Everyone)

| Aspecto | Descrição |
|---|---|
| Objetivo | triagem de prontidão para atividade física, identificando quando é necessária avaliação médica antes de progressão de exercício |
| População | qualquer pessoa antes de iniciar ou aumentar atividade física |
| Formato | perguntas de triagem geral + seções de acompanhamento específicas por condição, quando alguma resposta geral é positiva |
| Mantenedor | Canadian Society for Exercise Physiology (CSEP) — usar sempre a versão mais atual publicada |
| Cuidado | é um instrumento de triagem, não substitui avaliação médica quando indicada |

### Fluxo de decisão do Agente 1 a partir deste bloco

1. Toda resposta positiva a um item de risco cardiovascular/neurológico agudo → **Nível 3 ou 4** (Seção 7 da Etapa 0), conforme gravidade.
2. Enquanto houver alerta de Nível 3/4 sem desfecho registrado pelo profissional, a etapa de Avaliação Funcional (Agente 5) permanece `bloqueada`.
3. O Agente 2 nunca decide sozinho liberar ou impedir a continuidade — apenas eleva a informação de forma clara e objetiva.

---

## 8. REGRAS TRANSVERSAIS DESTE AGENTE

1. Nunca transformar um questionário de triagem em diagnóstico.
2. Nunca aplicar um instrumento "porque existe" — cada um precisa responder a uma necessidade real deste paciente (idade, queixa, objetivo, risco).
3. Sempre registrar resultado bruto (pontuação) separadamente da leitura clínica que o profissional fizer dele.
4. Nunca inventar ponto de corte ou valor normativo não confirmado — sinalizar ao profissional quando for necessário checar o manual oficial/versão validada em português.
5. Toda alteração significativa de humor, ideação de autolesão, ou sinal de alerta cardiovascular/neurológico tem prioridade sobre a continuidade normal do protocolo.

---

## 9. LIMITAÇÕES

- Todos os instrumentos aqui são autorrelatados — sujeitos a viés de memória, desejabilidade social e estado emocional do dia.
- Instrumentos de triagem de saúde mental (PSS-10, GAD-7, PHQ-9) não diagnosticam — identificam necessidade de investigação adicional.
- O histórico familiar de risco cardiovascular/metabólico é indicativo, não uma estimativa de risco individual validada (para isso existem calculadoras de risco específicas, fora do escopo deste agente).
- A qualidade da anamnese depende diretamente da habilidade do profissional em conduzir a entrevista — o Agente 2 apoia, não substitui a escuta clínica.

---

## 10. CONEXÃO COM AS DEMAIS ETAPAS

- **Etapa 0 (Arquitetura):** todo dado aqui é gravado como registro atômico no RIP, com o contrato de saída padrão do Agente 2.
- **Prontidão → Agente 5 (Funcional):** bloqueio direto — nenhum teste funcional é liberado sem essa checagem resolvida.
- **Quedas (4.3) e Equilíbrio → Agente 5:** alerta obrigatório antes de qualquer teste de equilíbrio de maior risco.
- **Dor (Seção 5) → Agente 4 (Postural/Biomecânica) e Agente 5 (Funcional):** informa quais movimentos merecem cautela ou adaptação durante a observação e os testes.
- **Saúde mental (Seção 6) → Agente 8 (Devolutiva):** orienta o tom e a abordagem da conversa de devolutiva — nunca usar achados de sofrimento psíquico de forma alarmista.
- **Todos os capítulos → Agente 1:** alimentam as tags de perfil que vão moderar a seleção de testes em todas as etapas seguintes (Seção 6 da Etapa 0).
- **Todos os capítulos → Agente 6 (Integração):** nenhum dado da anamnese "some" — tudo está disponível para cruzamento posterior no Perfil Integrado.

---

## REVISÃO 05/10/2026 — QUESTIONÁRIO BASE CURTO + MÓDULOS COMPLEMENTARES

O questionário do paciente ficou grande demais. Ele foi dividido em um **questionário base (7 etapas)** e **módulos complementares opcionais**, cada um em link próprio (`/paciente/modulo/<módulo>`).

**Base (o que o paciente responde sempre):** sobre você (profissão, rotina, esforço físico no trabalho); o que trouxe o paciente (motivo, queixa, dificuldades do dia a dia em lista de marcação, atividades que deixou de fazer, objetivo); sua saúde (doenças, cirurgias, lesões, quedas, medicamentos com nome e finalidade, colesterol/HDL/glicemia, histórico familiar); dor (onde, intensidade, há quanto tempo, bandeiras vermelhas); hábitos e bem-estar (atividade física atual, 4 perguntas rápidas de sono, tabagismo e **uma pergunta suave** sobre estresse/ansiedade/humor atrapalharem o dia a dia); segurança para exercício (PAR-Q+); confirmação.

**Módulos (à parte, opcionais):**
- **Bem-estar emocional:** estresse percebido (0–10), PSS-10, GAD-2→GAD-7, PHQ-2→PHQ-9 (item de ideação sempre perguntado dentro do módulo). Oferecido quando a pergunta inicial é "um pouco" ou "sim, bastante"; "prefiro não responder" é uma resposta válida e nada é forçado.
- **Sono em detalhe:** PSQI. Recomendado se a qualidade do sono é ≤ 2/5 ou há dificuldade para dormir/despertares.
- **Dor em detalhe:** características, início, agravantes/atenuantes, TSK-11, PSEQ. Recomendado se há dor.
- **Estilo de vida e atividade física:** IPAQ, alimentação, hidratação, álcool, lazer, barreiras, apoio. Sempre opcional.

**Dor no questionário base (mapa corporal):** o paciente toca no desenho (frente e costas) nas regiões com dor; para cada região aparecem uma escala 0–10 em botões coloridos e "há quanto tempo" em botões (menos de 1 semana, 1 a 4 semanas, 1 a 3 meses, 3 a 6 meses, 6 meses a 1 ano, mais de 1 ano). Há também uma lista para quem prefere marcar sem o desenho. Os campos antigos (`localizacoes`, `intensidade_nrs` = a maior entre as regiões, `duracao` = resumo) são derivados do mapa e continuam alimentando o painel integrado, os alertas e o relatório; fichas antigas seguem legíveis.

**Como os módulos chegam ao paciente:** ao concluir o base, a tela final oferece **todos** os módulos ainda não respondidos, todos opcionais, com os recomendados primeiro e marcados como "sugerido para você" ("responder agora, opcional"); o avaliador pode também copiar o link de qualquer módulo na aba Anamnese e enviar quando quiser. O paciente se identifica com nome e data de nascimento (reaproveitados se acabou de responder o base na mesma aba). O módulo de bem-estar mostra, ao final, o CVV (188).

**Avaliador:** a aba Anamnese mostra o painel "Questionários complementares" (status: respondido, em andamento, recomendado, não aplicado; link para copiar). Resposta "sim, bastante" à pergunta inicial gera alerta de nível 2 (Atenção) na categoria Saúde mental.

**Efeito no painel integrado:** sem o módulo de bem-estar, o domínio Saúde mental e bem-estar fica "investigar" (ou "atenção" se o paciente disse "sim, bastante"); a pergunta inicial é única e **não é escala validada** — só decide se o módulo é oferecido. A triagem curta e o item de ideação do PHQ-9 só existem para quem responde o módulo.

## ATUALIZAÇÃO 13/10/2026 — NOVO PACIENTE E ANAMNESE NA CLÍNICA (pedido do profissional)

**Motivo:** às vezes o paciente vai direto à clínica sem ter feito a anamnese antes. O avaliador precisa cadastrá-lo e fazer a anamnese com ele ali.

- **Cadastro pelo avaliador:** botão **"+ Novo paciente"** na lista (`/avaliador/novo`): nome completo, data de nascimento, **sexo (obrigatório, porque os cálculos e classificações dependem dele)** e telefone (opcional). Antes de criar, o sistema procura quem já tem o mesmo nome (sem acento) e a mesma data de nascimento e, se achar, oferece abrir a ficha ou continuar a anamnese, em vez de duplicar. Dois caminhos: "Cadastrar e fazer a anamnese agora" ou "Só cadastrar (anamnese depois)".
- **Anamnese na clínica:** abre o **mesmo questionário do paciente** (7 etapas), já identificado, sem pedir os dados de novo, com uma faixa avisando que as perguntas estão escritas para o paciente (ler com ele ou entregar o aparelho). Salva a cada etapa pelas mesmas funções do banco, e as respostas aparecem na aba Anamnese da ficha, com os mesmos alertas. Ao concluir, a tela leva de volta à ficha e oferece os questionários complementares (opcionais) para fazer na hora; ao terminar um complementar, há botão para voltar à ficha.
- **Em pacientes que já existem:** a aba **Anamnese** da ficha ganhou um bloco com "Fazer a anamnese agora" (não iniciada), "Continuar a anamnese" (em andamento) ou "Rever a anamnese" (concluída).
- **Segurança:** não foi criada nenhuma permissão nova. O avaliador (logado) já podia criar e alterar pacientes; o questionário usa as mesmas funções do paciente. A passagem entre as telas guarda só nome, data de nascimento, sexo, telefone e a rota da ficha, no `sessionStorage` da aba (some ao fechar a aba).
- **Perguntas em terceira pessoa na clínica (S1, aprovada e feita em 19/10/2026):** na anamnese feita na clínica, as perguntas, os títulos e as instruções aparecem em terceira pessoa ("A pessoa tem alguma doença diagnosticada?"; "a pessoa" vale para paciente e aluno), para o avaliador ler na entrevista. Em casa, o paciente continua vendo "você". Só muda o texto exibido: **as opções de resposta e tudo o que é gravado continuam iguais**, então dados, alertas e cálculos não mudam. Código: `lib/anamnese/terceiraPessoa.ts` (dicionário com as 6 perguntas do PAR-Q+ e as demais, testado para não deixar pergunta sem versão nem "você/seu/sua"). Limite: o desenho do mapa de dor e as opções de resposta (que guardam o valor) não foram reescritos.

## ATUALIZAÇÃO 19/10/2026 — SITUAÇÃO DA AVALIAÇÃO NA LISTA (N1, aprovada)

A lista de pacientes ganhou a coluna **"Avaliação"**, para ninguém ficar esperando sem que se perceba: **"Sem avaliação · anamnese concluída há N dias"** (amarelo) para quem concluiu a anamnese e não tem nenhuma das 4 áreas (física, postural, funcional e cardiorrespiratória) iniciada; **"Avaliação em andamento · n de 4 áreas"** (azul); **"Avaliação completa"** (verde); e **"Aguarda anamnese"** (cinza) para quem ainda não concluiu a anamnese. Uma área conta como iniciada quando foi gravada ao menos uma vez (abrir a aba não grava). É só uma etiqueta: não muda nenhum cálculo. A consulta traz só o carimbo de cada área, não as avaliações inteiras; se falhar, a lista volta à consulta simples e continua funcionando. Código: `lib/avaliacao/situacaoLista.ts`.

## ATUALIZAÇÃO 21/10/2026 — OUTROS QUESTIONÁRIOS AO FINAL DE UM COMPLEMENTAR

Quem respondia um questionário complementar (sono, por exemplo) chegava a uma tela final sem opção de fazer os demais. Agora essa tela mostra, abaixo do agradecimento, **os outros complementares ainda não respondidos** ("Se quiser, você pode responder outro questionário (todos são opcionais)"), os sugeridos pelas respostas do base primeiro e destacados. O que já foi respondido não aparece, e o de visão, audição e memória só aparece a partir dos 60 anos. Para o paciente não precisar digitar nome e data de nascimento de novo a cada questionário, a identificação passa a ficar guardada na aba do navegador (`sessionStorage`, some ao fechá-la), como já acontecia depois do questionário base. Nada muda nas perguntas, nas respostas gravadas nem nos cálculos. Código: `app/paciente/modulo/[modulo]/page.tsx`. Testado no navegador com o banco bloqueado (nada foi gravado).

## ATUALIZAÇÃO 24/10/2026 — ALERTA DO PAR-Q+ DIZ QUAL ITEM FOI POSITIVO

O alerta "PAR-Q+: resposta positiva em N item(ns) de prontidão para exercício" (Nível 2, ou Nível 3 quando há dor no peito ou condição cardíaca) não dizia quais itens. Agora o texto lista cada item em nome curto: condição cardíaca ou pressão alta diagnosticada por médico, dor no peito, tontura ou perda de equilíbrio ou de consciência, problema ósseo ou articular que pode piorar com o esforço, remédio para pressão ou para o coração, e outro motivo para não fazer atividade física (com o detalhe que a pessoa escreveu). Aparece nos mesmos dois lugares de antes: o aviso no alto da ficha do paciente e "Alertas emitidos" do relatório técnico. O texto completo de cada pergunta continua na aba Anamnese, em "Prontidão e segurança".

Fichas já gravadas guardavam o alerta sem os itens; na exibição o texto é refeito com as respostas atuais da anamnese, sem regravar nada no banco (data e nível do alerta ficam como estavam). Nenhum critério mudou: quais respostas geram alerta e em que nível continua igual. Código: `lib/anamnese/alerts.ts` (`itensParqPositivos`, `descricaoAlertaParq`, `alertasComItensParq`), testado com 9 verificações.

## ATUALIZAÇÃO 25/10/2026 — QUADRO "PARA O TREINO" AO ABRIR A FICHA

Pedido do profissional: durante a avaliação presencial, ao abrir o aluno, aparecer o que foi dito na anamnese que ajuda a prescrever o treino. O quadro **"Para o treino: o que foi dito na anamnese"** fica no alto da ficha, logo abaixo dos alertas e acima das abas, aberto por padrão (pode ser recolhido). Só mostra o que foi respondido e organiza em seis grupos: **objetivo e motivação** (objetivo, queixa, dificuldades, atividades que deixou de fazer); **segurança e saúde** (PAR-Q+ positivo com o item, liberação para esforço, condições citadas, doenças, medicamentos com o motivo, cirurgias, lesões, quedas, risco cardiovascular moderado ou alto, visão, audição e memória); **dor e limitações** (onde dói, com intensidade e tempo, o que piora e alivia, quando aparece, impacto no treino e no trabalho, sinais de alerta); **experiência de treino** (treina hoje, modalidade, há quanto tempo, por que parou, atividade por semana); **rotina e organização** (tempo disponível, o que atrapalha, o que gosta de fazer, profissão e esforço no trabalho); **recuperação e hábitos** (sono, estresse, alimentação, hidratação, álcool, tabagismo). O que merece cuidado vem em laranja ou vermelho.

O bloco dourado **"Perguntar agora"** lista o que falta e mudaria o treino: objetivo, medicamentos, lesões ou cirurgias, dor hoje, se já treina e qual modalidade, tempo disponível por semana e o que atrapalha a constância. A resposta pode ser registrada pelo botão "Continuar a anamnese" e passa a aparecer no quadro. **Limites:** é só organização das respostas, não prescreve; a "liberação para esforço" vem da regra do ACSM aplicada ao PAR-Q+ e à atividade atual e **não lê condições escritas em outros campos**, por isso, quando a pessoa citou condições (por exemplo hipertensão) e a regra diz "pode seguir", o quadro avisa para confirmar antes de esforço vigoroso. Se a anamnese não foi concluída, o quadro avisa que é parcial. Código: `lib/anamnese/resumoTreino.ts` (função pura, 18 verificações) e `components/avaliador/ResumoTreino.tsx`. Conferido na tela com ficha fictícia. O POP (versão 1.1) passou a pedir a leitura do quadro nas etapas 4 e 13.
## PRÓXIMO PASSO SUGERIDO

Detalhar o **Agente 3 — Avaliação Física e Antropométrica** (Etapa 4 do prompt-mestre): sinais vitais, peso, altura, IMC, circunferências, composição corporal — cada medida com objetivo, instrumento, calibração, preparação, execução passo a passo, registro, valores de referência, interpretação, erros comuns e referências, conforme o padrão da Seção 11 do prompt-mestre.


### Envio rápido da anamnese pelo WhatsApp (23/11/2026)
No painel inicial do avaliador (/avaliador) há o cartão **Enviar a anamnese ao paciente**: mostra o link público do questionário (/paciente, em produção https://clinica-avaliacao.vercel.app/paciente), com o botão **Enviar pelo WhatsApp** (mensagem pronta com a assinatura; o telefone é opcional - sem ele o WhatsApp deixa escolher o contato) e o botão **Copiar link**. Nada sai sozinho: quem aperta enviar é o profissional.


### Perguntas ''não ficou claro'' e parecer automático (23/11/2026)
No quadro **Perguntar agora** da ficha, além do que **não está na anamnese**, o sistema aponta o que **está na anamnese mas não ficou claro**, com o motivo, por regras curtas (queda sem detalhe, dor sem local ou noturna, lesão, cirurgia, doença ou medicamento sem dizer qual, ''outra razão'' do PAR-Q+ sem explicação, treina mas o questionário de atividade está zerado, sono bom contra PSQI ruim, objetivo muito curto). Aparecem no máximo 5, o resto em ''ver mais''. É só para o avaliador.

O parecer de cada agente (Sofia, Marco, Paula, Rita, Caio, Íris) é **redigido sozinho, em versão sucinta**, sempre que os dados mudam, em qualquer aba (lib/avaliacao/pareceresAuto.ts). O explicativo só sai pelo botão ''Pedir parecer mais explicativo''. Regras: texto ainda do sistema acompanha os dados; texto **editado ou aprovado nunca é trocado**, aparece o aviso **Dados novos** com o botão Atualizar; ao trocar o texto o ''revisado'' volta a ficar desmarcado. Uma **barra fixa no topo da ficha** mostra, sem rolar, o estado de cada parecer (aprovado, revisar, dados novos, sem parecer), com ponto colorido nas abas. A cascata (perfil, supervisão, plano) usa os mesmos dados e se recalcula a cada mudança.


### Avaliações fundamentais a partir da anamnese (26/11/2026)
As respostas da anamnese agora também dizem **o que medir** em cada setor: quadro "Avaliações fundamentais para este paciente" no topo das abas e pendências na barra fixa da ficha. Na própria aba Anamnese aparecem os módulos para casa que ficaram fundamentais (dor, sono, bem-estar; visão, audição e memória para 60+). Regras e fontes no documento 00.


### Atendimento presencial ou online (16/12/2026)
O próprio paciente marca na anamnese, no capítulo "O que te trouxe até aqui", se o atendimento será **presencial, na clínica** ou **online, à distância**. A resposta aparece: no topo da ficha (etiqueta), no quadro "Para o treino", na aba Anamnese, no relatório e, no painel inicial, ao lado do nome, com o filtro **Todos / Presencial / Online**. Fichas antigas ficam sem resposta (aparecem só em Todos) e o quadro "Perguntar agora" lembra de perguntar. No online, as avaliações fundamentais dizem como fazer cada uma à distância ou separam as que ficam "só no encontro presencial" (ver documento 00). Campo `motivo.atendimento`.

No mesmo dia (16/12/2026): a opção na anamnese passou a dizer **"Online, à distância (só musculação)"**, e as 20 fichas anteriores à pergunta foram marcadas como **presencial** (orientação do profissional).
