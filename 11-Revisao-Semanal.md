# 11 — Revisão semanal dos agentes

**Pedido do profissional (19/10/2026):** todos os agentes fazem uma revisão semanal, coordenada pela Dra. Nina, e, se houver necessidade, **sugerem mudanças**.

**Regra central:** o agente **sugere**, o profissional **decide**. Nenhuma rodada altera regra de cálculo, texto clínico ou classificação. A rodada só atualiza o registro da revisão (este documento e `webapp/src/lib/revisaoSemanal.ts`), que a página **Estudos** (`/avaliador/estudos`) mostra.

---

## 1. Protocolo (o que cada rodada faz)

Cada rodada é feita por quem a executa em nome da Dra. Nina (assistente de IA), com os mesmos passos:

1. **Verificações técnicas:** rodar os testes de lógica, conferir se o repositório está sem pendências e se o último envio foi publicado; conferir se há dados de teste no banco; checar a data da revisão da literatura (`REVISAO_LITERATURA`).
2. **Uso do sistema (só números agregados):** consultar o banco **somente para leitura** e só com contagens (pacientes, anamneses concluídas, avaliações iniciadas, métodos de %G usados, uso da análise de movimento e do vídeo). **Nunca registrar nome, data de nascimento, telefone nem qualquer dado individual de paciente** no registro da revisão.
3. **Literatura por agente:** uma busca no PubMed por tema de cada agente, só de publicações novas (do ano anterior em diante, ordenadas pela data). Só entra como "candidato" o estudo cuja existência foi conferida e cujo resumo foi lido; o texto completo só se foi lido de fato. Nada entra na base dos agentes sem aprovação do profissional.
4. **Pendências abertas:** conferir a lista da página Estudos e dos documentos 00 a 10; registrar o que continua aberto e há quanto tempo.
5. **Por agente:** cada um dos 9 agentes (Nina, Sofia, Marco, Paula, Rita, Íris, Theo, Clara e Caio) registra: situação (sem mudança ou pontos de atenção), o que foi visto e, se houver necessidade, propostas.
6. **Proposta de mudança** (uma por item), sempre com: **o que**, **por quê**, **risco**, **base** (dado de uso, pendência ou estudo), **a opinião do agente** (recomenda aprovar, recusar ou adiar, e por quê; se houver mais de um caminho, qual recomenda) e **status** (aguardando decisão, aprovada, recusada, adiada ou feita).
   **Lembretes:** pendências que dependem do profissional (hoje, P2) ficam em `lembretes` e são repetidas pelos agentes a cada conversa até serem cumpridas. Um id estável (letra do agente + número) acompanha a proposta nas semanas seguintes.
7. **Registro:** atualizar este documento (seção da rodada) e `revisaoSemanal.ts`, rodar `tsc` e o build, e enviar ao GitHub **somente esses arquivos**.

**O que a revisão não faz:** não muda regra clínica, não aprova proposta sozinha, não apaga nem corrige dado de paciente, não cria nem altera logins e não envia nada a terceiros.

**Agendamento:** a revisão se repete toda **segunda-feira, por volta das 8h14**, como tarefa agendada (`revisao-semanal-agentes`, na seção "Agendadas" do aplicativo Claude). Ela roda **neste computador, enquanto o aplicativo Claude está aberto**; se estiver fechado na hora, roda na próxima abertura. Cada execução começa do zero e segue este protocolo. Como a tarefa roda no modo de permissão padrão, ela pode **pausar pedindo aprovação** de ferramentas (banco, PubMed, Vercel, git): clicar em "Executar agora" uma vez aprova essas ferramentas para as próximas semanas. A página Estudos avisa quando a última rodada passa de 8 dias, o que também serve de alarme caso a tarefa não tenha rodado. Para mudar o dia ou a hora, ou desligar, editar a tarefa na seção "Agendadas".

---

## 2. Rodada de 19/10/2026 (primeira)

**Resumo:** sem erro técnico (12 conjuntos de testes de lógica passaram; repositório sem pendências; revisão da literatura em 18 de 180 dias). Uso: metade dos pacientes com anamnese concluída ainda sem avaliação; todo %G registrado veio de dobras. Literatura: 3 estudos úteis, nenhum que obrigue a mudar regra. **10 propostas aguardando decisão.**

**Uso agregado (sem dados individuais):** 4 pacientes na base (eram 6 em 15/10); 4 anamneses concluídas; 3 com alertas; 2 com avaliação completa; %G de referência em 2, ambos por dobras; nenhuma bioimpedância; análise de movimento em 1 paciente; nenhum vídeo enviado; última atividade em 15/10/2026.

**Candidatos a referência (existência conferida no PubMed e resumo lido; texto completo não lido; não adotados):**

| PMID | Estudo | Agente | O que o resumo diz | Limite |
|---|---|---|---|---|
| 42490640 | Rode D, et al. PLoS One 2026;21:e0353801. Validação de estimativa de pose sem marcadores para amplitude de cotovelo | Paula | 46 pacientes; pose monocular com concordância de 0,92 na flexão (erro mínimo detectável de 6,74°), melhor que a avaliação visual; na extensão a avaliação visual foi melhor | Cotovelo, não tronco; não valida o motor do sistema |
| 42574013 | Wu MC, et al. JAMA Netw Open 2026;9:e2628227. Aptidão física e mortalidade em idosos | Rita, Caio | 13.423 idosos de 65 anos ou mais; melhores quintis de 8-foot up-and-go, apoio unipodal, cadeira em 30 s e degrau de 2 min com menor mortalidade; índice composto HR ajustado 0,39 | Observacional, Taiwan; sem cortes para adotar |
| 42362716 | Özsaydı SZ, et al. Int J Obes 2026;50:1988-1994. Cortes de IMC para obesidade em adultos turcos | Marco | Melhor corte de IMC de cerca de 28,8 kg/m² com %G por bioimpedância | População turca; reforça que o IMC varia por população |

**Propostas (todas aguardando decisão do profissional):**

| Id | Agente | Proposta | Risco |
|---|---|---|---|
| N1 | Nina | Mostrar na lista de pacientes quem concluiu a anamnese e ainda não tem avaliação | Baixo |
| S1 | Sofia | Versão das perguntas em terceira pessoa para a anamnese feita na clínica | Baixo (decisão de redação) |
| M1 | Marco | Registrar 3 leituras por dobra e usar a mediana (oferecida em 09/10; reapresentada porque o uso só tem dobras) | Baixo |
| M2 | Marco | Conferir as tabelas Pollock & Wilmore e de massa magra no livro e confirmar a correspondência dos níveis com as classes do perfil | Médio |
| P1 | Paula | Aviso de margem de erro nos ângulos medidos por vídeo (diferenças pequenas, da ordem de 7° ou menos, não devem ser interpretadas; estudo em outra articulação) | Baixo |
| P2 | Paula | Calibrar os limites de adequação do vídeo com os primeiros vídeos reais | Baixo |
| R1 | Rita | Incluir o estudo de Taiwan (2026) como referência de apoio aos testes funcionais em idosos | Baixo |
| I1 | Íris | Decidir se a triagem de sarcopenia passa a usar a tabela de massa magra | Médio |
| I2 | Íris | Revisão clínica do conteúdo das condições, começando pelas 10 sem fonte | Médio |
| C1 | Clara | Trocar o tom de "Ruim" e "Muito ruim" nos slides por linguagem mais acolhedora | Baixo (decisão de redação) |

**Sem mudança sugerida:** Dr. Theo (planos mantêm força em 2 ou mais dias por semana) e Dr. Caio (nenhuma tabela nova de VO2máx).

**Próxima rodada:** 26/10/2026.

---

### 2.1 Decisões do profissional sobre a rodada de 19/10/2026 (mesmo dia)

| Id | Decisão | Situação |
|---|---|---|
| S1 | Aprovada | **Feita**: anamnese na clínica em terceira pessoa |
| M1 | **Recusada** (pela experiência dele, mesmo sendo sugerida cientificamente) | Encerrada; não volta sem fato novo |
| M2 | **Adiada** (ele ainda não tem o livro) | Opinião da Nina e do Dr. Marco: manter as tabelas com o aviso de fonte não conferida; busca na web não achou a tabela reproduzida |
| P1 | Aprovada | **Feita**: aviso de margem de erro nos ângulos de vídeo |
| P2 | Aprovada, **em andamento** (24/10/2026): dois defeitos corrigidos com os 2 primeiros vídeos reais; limites de tolerância mantidos | Lembrete ativo: veredito do vídeo de frente confirmado pelo profissional; faltam vídeos de outros movimentos (guia de desenhos no POP, etapa 9) |
| N1, R1, I1, I2, C1 | Perguntas respondidas com a opinião do agente | **Aguardando decisão** |

**Decisões seguintes, ainda em 19/10/2026:** o profissional aprovou **N1, R1, C1 e I1**, todas **feitas no mesmo dia** (N1: coluna "Avaliação" na lista; R1: Wu 2026 na base da Dra. Rita; C1: palavras acolhedoras nos slides; I1: sarcopenia pelo índice de massa magra, com comparação antes e depois: 1 de 2 avaliações existentes deixou de ser sinalizada). **Só a I2 seguia aguardando** (revisão clínica do conteúdo das condições). **Em 24/10/2026 o profissional aprovou a I2:** a etiqueta "Texto escrito por IA, ainda não revisado" foi colocada nas 30 condições (item da lista, painel, contagem no topo da aba e na página Estudos); a revisão em lotes de 5 é do profissional, que informa quais condições revisou, e a etiqueta sai com autor e data (campo `revisao` em `lib/condicoes/catalogo.ts`). Primeiro lote: hipertensão, diabetes, obesidade, dor lombar e artrose. Todas as propostas da primeira rodada estão decididas.

**Novo pedido (19/10/2026): toda proposta traz a opinião do agente** (recomenda aprovar, recusar ou adiar, e por quê), e o profissional pode perguntar e receber a recomendação. Já valem no protocolo e na tarefa agendada.

## 2.2 Rodada de 23/11/2026

**Resumo:** a rodada anterior registrada era de 19/10 (ajustes até 26/10); houve um intervalo de cerca de 4 semanas sem rodada. Sem erro técnico: `tsc --noEmit` sem erros, repositório sem pendências, HEAD igual a origin/main (55f28cb) e último deploy de produção READY na Vercel; revisão da literatura em 52 de 180 dias. Não havia conjunto de testes de lógica disponível na sessão (só o tsc foi rodado), e as dependências locais estavam incompletas e foram reinstaladas (`npm install`, nenhum arquivo versionado mudou).

**Uso agregado (sem dados individuais):** 18 pacientes na base (eram 4 em 19/10); 16 anamneses concluídas e 2 em andamento; 12 com alertas; 4 com avaliação física; 3 com avaliação postural, funcional, cardiorrespiratória e plano; 4 com protocolo de dobras e 1 com %G por bioimpedância preenchido; análise de movimento em 2 pacientes; vídeo em 2 pacientes (4 registros no histórico, todos com adequação registrada; vereditos contados só por busca de texto); 1 registro com nome de teste; última atividade em 11/11/2026.

**Candidato a referência (existência conferida no PubMed e resumo lido; texto completo não lido; não adotado):**

| PMID | Estudo | Agente | O que o resumo diz | Limite |
|---|---|---|---|---|
| 42976294 | Yue X, et al. JMIR Rehabil Assist Technol 2026;13:e102399. Pose de câmera única (BlazePose) para ângulo do joelho | Paula | 15 adultos saudáveis; ICC 0,77 no agachamento, 0,63 ao levantar da cadeira e 0,14 no apoio unipodal; 15,7% das medições falharam no critério de confiança; não apoia substituir a goniometria nem decisões longitudinais precisas | Joelho, saudáveis, condições controladas; não valida o nosso motor |

**Descartados:** triagem em atletas com canalopatias (Sports Med 2026); índice de massa gorda em idosos sauditas (Front Nutr 2026); cortes de força de preensão em turcos de 20 a 39 anos (Ir J Med Sci 2026); fragilidade em insuficiência cardíaca (Curr Heart Fail Rep 2026); meta-análise de treino de equilíbrio e cognição (Arch Gerontol Geriatr 2027): fora do público da clínica ou sem efeito sobre as regras. As buscas de PHQ-2/GAD-2, comunicação de resultados e percentis de VO2máx não trouxeram nada novo utilizável.

**Propostas novas (aguardando decisão):**

| Id | Agente | Proposta | Opinião do agente | Risco |
|---|---|---|---|---|
| N2 | Nina | Conferir e apagar, pelo profissional, o registro de teste da base | Recomenda aprovar (se for mesmo de teste); a rodada não apaga dado de paciente | Baixo |
| P3 | Paula | Incluir Yue 2026 como referência de cautela para o vídeo | Recomenda aprovar só como referência; não mexer nos limites por causa dele (isso depende da P2) | Baixo |

**Propostas anteriores:** sem mudança de status (N1, S1, P1, R1, C1, I1 feitas; I2 aprovada; M1 recusada; M2 adiada há 35 dias; P2 aprovada, em andamento). Sem mudança sugerida para Dra. Sofia, Dra. Rita, Dra. Íris, Dr. Theo, Dra. Clara, Dr. Caio e Dr. Marco (que apenas registra o primeiro uso de bioimpedância).

**Lembretes ativos:** I2 (dizer quais condições revisou), P2 (vídeos reais de outros movimentos e fotos reais), N2 e P3 (decisão).

**Próxima rodada:** 30/11/2026.

---

## 2.3 Rodada de 07/12/2026

**Resumo:** a rodada de 30/11 não está registrada. Sem erro no app: `tsc --noEmit` sem erros, os 2 testes de lógica de `webapp/scripts` passaram, repositório sem pendências, HEAD igual a origin/main (1e48ffb) e deploy de produção READY na Vercel; revisão da literatura em 66 de 180 dias.

**Falha registrada: o banco não pôde ser consultado.** O conector do Supabase respondeu "password authentication failed" em quatro tentativas (o projeto consta como ativo). Não houve contagem de uso, de vídeos nem conferência de dados de teste, e não foi verificado se o app em si lê o banco normalmente. A página Estudos repete os números de 23/11, marcados como antigos.

**Desde a última rodada (git):** cartão para enviar a anamnese pelo WhatsApp; pareceres automáticos com barra de situação; quadro de avaliações fundamentais (26/11).

**Candidatos a referência (existência conferida no PubMed e resumo lido; texto completo não lido; não adotados):**

| PMID | Estudo | Agente | O que o resumo diz | Limite |
|---|---|---|---|---|
| 42748538 | Lin CW, Liu J, Lin CF, et al. Braz J Phys Ther 2026;31(1):101652 | Theo | 11 estudos (10 na meta-análise): o exercício supervisionado reduziu mais a pressão sistólica que o não supervisionado (diferença de -3,46 mmHg; IC95% -5,94 a -0,97); na diastólica não houve diferença significativa. | Heterogeneidade alta e qualidade metodológica de razoável a boa; os autores pedem cautela. Texto completo não lido. DOI 10.1016/j.bjpt.2026.101652. |
| 42580985 | Campa F, Vaquero-Cristóbal R, Baglietto N, et al. Nutr Metab Cardiovasc Dis 2026;36(12):104868 | Marco | 515 adultos de 18 a 45 anos, DXA como referência: novas equações com 8 e 4 dobras (padrão ISAK) explicaram 82% e 80% da massa gorda; as equações já publicadas que foram comparadas subestimaram a massa gorda. | Adultos jovens saudáveis; o resumo não diz quais equações foram comparadas nem traz as novas. Texto completo não lido. DOI 10.1016/j.numecd.2026.104868. |
| 42238785 | Pratapneni A, Halvorson R, Silvestros P, et al. IEEE Access 2026;14:66264-66274 | Paula | 51 participantes, marcha, sentar e levantar e flexão e extensão de tronco: erro dos ângulos de 2,10° a 10,98°, ICC de amplitude acima de 0,93 e erro predominantemente sistemático. | Modelo MeTRAbs, não validação do motor do sistema; comparação com sistema de várias câmeras. Texto completo não lido. DOI 10.1109/access.2026.3687207. |

O candidato de 23/11 (PMID 42976294, proposta P3) continua na página.

**Descartados:** triagem cardíaca de atletas competitivos; PHQ-9 em gestantes, linguagem falada na depressão e teleodontologia; equações de dobras para jogadoras mexicanas e para idosos com adipômetro digital; cortes de TUG na Tailândia, Mini-BESTest vestibular e SARC-F; doenças respiratórias; ombro após artroplastia e alongamento; resumos de alta por IA, intérprete em transplante e endometriose; VO2máx no Sri Lanka. Motivo: outro público ou sem efeito sobre as regras.

**Proposta nova (aguardando decisão):**

| Id | Agente | Proposta | Opinião do agente | Risco |
|---|---|---|---|---|
| N3 | Nina | Atualizar a lista de itens a conferir da página Estudos (2 itens já resolvidos) | Recomenda aprovar: retirar o item dos slides e reescrever o de sarcopenia para a regra atual (sem apagar, porque os limites continuam) | Baixo |

**Aguardam decisão:** N3, N2 (recomenda aprovar, se o registro for mesmo de teste) e P3 (recomenda aprovar só como referência). **Propostas anteriores:** sem mudança de status (N1, S1, P1, R1, C1, I1 feitas; I2 aprovada; M1 recusada; M2 adiada há 49 dias; P2 aprovada, em andamento).

**Pendências abertas:** itens da página Estudos abertos desde outubro (tabelas Pollock & Wilmore há 59 dias; revisão clínica das condições, I2; vídeos reais, P2).

**Lembretes ativos:** P2 (vídeos reais), I2 (dizer quais condições revisou), decisões de N2, N3 e P3, e reconectar o Supabase.

**Próxima rodada:** 14/12/2026.

---

## 2.4 Rodada de 15/12/2026

**Resumo:** rodada agendada para 14/12, concluída em 15/12. Sem erro no app: `tsc --noEmit` sem erros, os 2 testes de lógica de `webapp/scripts` passaram, repositório sem pendências, HEAD igual a origin/main (96bb1c6) e deploy de produção READY na Vercel; revisão da literatura em 74 de 180 dias.

**Falha registrada, de novo: o banco não pôde ser consultado.** O conector do Supabase respondeu "Connection terminated due to connection timeout" em duas tentativas (em 07/12 foi falha de senha); o projeto consta ACTIVE_HEALTHY. Não houve contagem de uso nem conferência de dados de teste, e não foi verificado se o app em si lê o banco. Os números de uso seguem os de 23/11, marcados como antigos. É a segunda semana seguida sem uso agregado.

**Desde a última rodada (git):** nenhum commit de código; o último é o registro de 07/12. Nenhuma decisão nova do profissional registrada.

**Literatura:** buscas no PubMed só de entradas novas desde 01/12/2026 (uma por agente; o filtro por data de entrada foi escolhido para não repetir o que já foi visto). **Nenhum candidato novo.** Resumos lidos e descartados: ângulo de fase e massa celular na sarcopenia em idosos chineses (Front Public Health 2026), pneumonia comunitária (diretriz chinesa), diretriz chinesa de dieta e estilo de vida para emagrecer, exercício e depressão (revisão narrativa), restrição de fluxo sanguíneo em idosos (meta-análise, 6 estudos) e geometria de fascículos musculares. Motivo: outro público, outro método ou sem efeito sobre as regras. Em PHQ-2/GAD-2 e comunicação de resultados houve entradas novas, vistas só pelo identificador, sem relação evidente com mudança; nada adotado. Triagem pré-exercício, dobras contra DXA, pose por vídeo e VO2máx não trouxeram nada.

**Propostas novas:** nenhuma. **Aguardam decisão:** N3 (recomenda aprovar: atualizar a lista da página Estudos), N2 (recomenda aprovar, se o registro for mesmo de teste; não pôde ser reconferido sem o banco) e P3 (recomenda aprovar só como referência). **Propostas anteriores:** sem mudança de status (N1, S1, P1, R1, C1, I1 feitas; I2 aprovada; M1 recusada; M2 adiada há 57 dias; P2 aprovada, em andamento).

**Sem mudança sugerida** para os 9 agentes nesta rodada.

**Pendências abertas:** tabelas Pollock & Wilmore há 67 dias; revisão clínica das condições (I2); vídeos reais (P2).

**Lembretes ativos:** P2 (vídeos reais), I2 (dizer quais condições revisou), decisões de N2, N3 e P3, e reconectar o Supabase.

**Próxima rodada:** 22/12/2026.

---

## 3. Como registrar a decisão sobre uma proposta

O profissional responde, por exemplo, "aprovo N1 e P1, recuso M1". A rodada seguinte (ou a sessão em que a resposta chegar) muda o **status** da proposta em `revisaoSemanal.ts` para aprovada ou recusada, implementa as aprovadas, atualiza os documentos afetados e marca como feita. Propostas recusadas não voltam a ser sugeridas sem fato novo.
