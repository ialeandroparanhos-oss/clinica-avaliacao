// Estrutura da Anamnese, espelhando os capítulos 7.1-7.8, Dor, Saúde Mental
// e Prontidão definidos em 01-Agente2-Anamnese-e-Questionarios.md

export type Medicamento = {
  nome: string;
  dose: string;
  frequencia: string;
  motivo: string;
  tempo_uso: string;
};

export type Anamnese = {
  contexto: {
    profissao: string;
    rotina: string;
    jornada_horas: string;
    exige_esforco_fisico: boolean | null;
    demanda_fisica_trabalho: string;
    atividades_diarias: string;
  };
  motivo: {
    // Como a pessoa vai ser atendida, escolhido por ela na anamnese: muda o que dá para avaliar.
    atendimento: "" | "presencial" | "online";
    motivo_procura: string;
    queixa_principal: string;
    atividades_perdidas: string;
    // Dificuldades do dia a dia (lista de marcação) - pergunta do questionário base.
    dificuldades: string[];
    objetivos: string;
    expectativas: string;
  };
  historico_saude: {
    tem_doencas: boolean | null;
    doencas: string;
    tem_cirurgias: boolean | null;
    cirurgias: string;
    tem_hospitalizacoes: boolean | null;
    hospitalizacoes: string;
    tem_lesoes: boolean | null;
    lesoes_fraturas: string;
    quedas_12m: boolean | null;
    quedas_detalhe: string;
    fez_tratamentos_anteriores: boolean | null;
    tratamentos_anteriores: string;
    tem_acompanhamento_medico: boolean | null;
    acompanhamento_medico: string;
    tem_outras_condicoes: boolean | null;
    outras_condicoes: string;
  };
  // Triagem rápida de risco cardiovascular (fatores de risco ACSM) - do
  // próprio paciente, não confundir com historico_familiar (parentes).
  // Hipertensão própria não é perguntada aqui de novo - já vem do PAR-Q+
  // (prontidao.parq.heart_condition / bp_or_heart_med) para não repetir
  // a mesma pergunta em dois capítulos.
  risco_cardiovascular: {
    colesterol_alto_ou_usa_estatina: boolean | null;
    hdl_alto_conhecido: boolean | null; // fator protetor
    glicemia_alterada_ou_diabetes: boolean | null;
  };
  medicamentos: {
    usa_medicamentos: boolean | null;
    lista: Medicamento[];
  };
  historico_familiar: {
    hipertensao: boolean;
    diabetes: boolean;
    doenca_cardiovascular: boolean;
    avc: boolean;
    morte_cardio_precoce: boolean;
    obesidade: boolean;
    doenca_metabolica: boolean;
    outras: boolean;
    detalhe: string;
  };
  atividade_fisica: {
    pratica_atual: boolean | null;
    modalidades: string;
    tempo_treinamento: string;
    interrupcoes: string;
    ipaq: {
      dias_vigorosa: string;
      min_vigorosa_dia: string;
      dias_moderada: string;
      min_moderada_dia: string;
      dias_caminhada: string;
      min_caminhada_dia: string;
      horas_sentado_dia: string;
    };
  };
  sono: {
    horas_sono: string;
    qualidade_percebida: number | null; // 1-5
    dificuldade_iniciar: boolean | null;
    despertares_noturnos: boolean | null;
    sonolencia_diurna: number | null; // 0-3
    sensacao_ao_acordar: number | null; // 1-5
  };
  // PSQI (Pittsburgh Sleep Quality Index) completo - Buysse et al. 1989.
  // Os 7 componentes abaixo seguem o algoritmo de pontuação original
  // (cada um 0-3, escore global 0-21); ver cálculo em lib/anamnese/psqi.ts.
  psqi: {
    qualidade_subjetiva: number | null; // 0 (muito boa) - 3 (muito ruim)
    hora_deitar: string; // "HH:MM"
    minutos_para_adormecer: string;
    hora_acordar: string; // "HH:MM"
    horas_dormidas_noite: string;
    freq_demora_adormecer: number | null; // 0-3
    freq_acorda_meio_noite: number | null; // 0-3
    freq_banheiro: number | null; // 0-3
    freq_respirar_mal: number | null; // 0-3
    freq_tosse_ronco: number | null; // 0-3
    freq_frio: number | null; // 0-3
    freq_calor: number | null; // 0-3
    freq_pesadelos: number | null; // 0-3
    freq_dor: number | null; // 0-3
    freq_outro_motivo: number | null; // 0-3
    outro_motivo_texto: string;
    freq_medicamento_para_dormir: number | null; // 0-3
    freq_sonolencia_atividades: number | null; // 0-3
    freq_falta_entusiasmo: number | null; // 0-3
  };
  estilo_vida: {
    alimentacao_avaliacao: number | null; // 1-5
    alimentacao_geral: string;
    hidratacao_litros_dia: string;
    alcool_frequencia: string;
    tabagismo: string;
    lazer_opcoes: string[];
    lazer: string;
    estresse_percebido: number | null; // 0-10
    barreiras_exercicio: string[];
    disponibilidade_tempo: string;
    conta_com_apoio: boolean | null;
    rede_apoio: string;
  };
  dor: {
    tem_dor: boolean | null;
    // Dor por região, marcada no mapa corporal: intensidade (0-10) e há quanto
    // tempo, em cada região. "localizacoes", "intensidade_nrs" (a MAIOR entre as
    // regiões) e "duracao" (resumo) são derivados daqui e continuam sendo o que
    // o painel integrado e os alertas leem.
    por_regiao: Record<string, { intensidade: number | null; duracao: string }>;
    localizacoes: string[];
    intensidade_nrs: number | null;
    duracao: string;
    frequencia: string;
    caracteristicas: string[];
    inicio: string;
    agravantes: string;
    atenuantes: string;
    dor_repouso: boolean | null;
    dor_movimento: boolean | null;
    dor_noturna: boolean | null;
    impacto_sono: number | null;
    impacto_trabalho: number | null;
    impacto_treino: number | null;
    impacto_avds: number | null;
    tratamentos_anteriores: string;
    bandeiras_vermelhas: string[];
    // Questionários condicionais, só fazem sentido quando há dor relatada.
    tsk11: (number | null)[]; // 11 itens, 1-4 (baseado na Tampa Scale of Kinesiophobia)
    pseq: (number | null)[]; // 10 itens, 0-6 (Pain Self-Efficacy Questionnaire)
  };
  saude_mental: {
    // Pergunta única (suave) do questionário base: se o estresse, a ansiedade
    // ou o humor estão atrapalhando o dia a dia. Quando "um_pouco" ou "sim", o
    // questionário de bem-estar emocional (módulo à parte) é oferecido. Não é
    // escala validada - só decide se o módulo é oferecido.
    sinalizacao: "nao" | "um_pouco" | "sim" | "prefiro_nao_responder" | null;
    percepcao_saude: number | null; // 1-5
    pss10: (number | null)[]; // 10 itens, 0-4
    gad7: (number | null)[]; // 7 itens, 0-3
    phq9: (number | null)[]; // 9 itens, 0-3 (item[8] = ideação, alerta crítico)
  };
  // Módulo complementar (60+): visão, audição e memória por autorrelato. É triagem; testes
  // objetivos (voz sussurrada, lembrar palavras) ficam para o avaliador.
  capacidade: {
    visao_dificuldade: "nenhuma" | "alguma" | "muita" | null;
    usa_oculos: boolean | null;
    exame_vista_12m: boolean | null;
    audicao_dificuldade: "nenhuma" | "alguma" | "muita" | null;
    usa_aparelho_auditivo: boolean | null;
    memoria_esquecimentos: "nao" | "as_vezes" | "frequentemente" | null;
    familia_comentou_memoria: boolean | null;
  };
  prontidao: {
    parq: {
      heart_condition: boolean | null;
      chest_pain: boolean | null;
      dizziness: boolean | null;
      bone_joint: boolean | null;
      bp_or_heart_med: boolean | null;
      other_reason: boolean | null;
    };
    other_reason_detalhe: string;
  };
};

export type Alerta = {
  nivel: 1 | 2 | 3 | 4;
  descricao: string;
  origem: string;
  data: string;
};

export type PacienteIdentificacao = {
  id: string;
  nome: string;
  data_nascimento: string;
  sexo?: string | null;
  telefone?: string | null;
};

export type PacienteRow = PacienteIdentificacao & {
  anamnese: Anamnese;
  anamnese_status: "nao_iniciada" | "em_andamento" | "concluida";
  alertas: Alerta[];
  fisica: Record<string, any>;
  postural: Record<string, any>;
  funcional: Record<string, any>;
  cardio: Record<string, any>;
  plano: Record<string, any>;
  criado_em: string;
  atualizado_em: string;
};
