import type { Anamnese } from "./types";

export const anamneseVazia: Anamnese = {
  contexto: {
    profissao: "",
    rotina: "",
    jornada_horas: "",
    exige_esforco_fisico: null,
    demanda_fisica_trabalho: "",
    atividades_diarias: "",
  },
  motivo: {
    atendimento: "",
    motivo_procura: "",
    queixa_principal: "",
    atividades_perdidas: "",
    dificuldades: [],
    objetivos: "",
    expectativas: "",
  },
  historico_saude: {
    tem_doencas: null,
    doencas: "",
    tem_cirurgias: null,
    cirurgias: "",
    tem_hospitalizacoes: null,
    hospitalizacoes: "",
    tem_lesoes: null,
    lesoes_fraturas: "",
    quedas_12m: null,
    quedas_detalhe: "",
    fez_tratamentos_anteriores: null,
    tratamentos_anteriores: "",
    tem_acompanhamento_medico: null,
    acompanhamento_medico: "",
    tem_outras_condicoes: null,
    outras_condicoes: "",
  },
  risco_cardiovascular: {
    colesterol_alto_ou_usa_estatina: null,
    hdl_alto_conhecido: null,
    glicemia_alterada_ou_diabetes: null,
  },
  medicamentos: {
    usa_medicamentos: null,
    lista: [],
  },
  historico_familiar: {
    hipertensao: false,
    diabetes: false,
    doenca_cardiovascular: false,
    avc: false,
    morte_cardio_precoce: false,
    obesidade: false,
    doenca_metabolica: false,
    outras: false,
    detalhe: "",
  },
  atividade_fisica: {
    pratica_atual: null,
    modalidades: "",
    tempo_treinamento: "",
    interrupcoes: "",
    ipaq: {
      dias_vigorosa: "",
      min_vigorosa_dia: "",
      dias_moderada: "",
      min_moderada_dia: "",
      dias_caminhada: "",
      min_caminhada_dia: "",
      horas_sentado_dia: "",
    },
  },
  sono: {
    horas_sono: "",
    qualidade_percebida: null,
    dificuldade_iniciar: null,
    despertares_noturnos: null,
    sonolencia_diurna: null,
    sensacao_ao_acordar: null,
  },
  psqi: {
    qualidade_subjetiva: null,
    hora_deitar: "",
    minutos_para_adormecer: "",
    hora_acordar: "",
    horas_dormidas_noite: "",
    freq_demora_adormecer: null,
    freq_acorda_meio_noite: null,
    freq_banheiro: null,
    freq_respirar_mal: null,
    freq_tosse_ronco: null,
    freq_frio: null,
    freq_calor: null,
    freq_pesadelos: null,
    freq_dor: null,
    freq_outro_motivo: null,
    outro_motivo_texto: "",
    freq_medicamento_para_dormir: null,
    freq_sonolencia_atividades: null,
    freq_falta_entusiasmo: null,
  },
  estilo_vida: {
    alimentacao_avaliacao: null,
    alimentacao_geral: "",
    hidratacao_litros_dia: "",
    alcool_frequencia: "",
    tabagismo: "",
    lazer_opcoes: [],
    lazer: "",
    estresse_percebido: null,
    barreiras_exercicio: [],
    disponibilidade_tempo: "",
    conta_com_apoio: null,
    rede_apoio: "",
  },
  dor: {
    tem_dor: null,
    por_regiao: {},
    localizacoes: [],
    intensidade_nrs: null,
    duracao: "",
    frequencia: "",
    caracteristicas: [],
    inicio: "",
    agravantes: "",
    atenuantes: "",
    dor_repouso: null,
    dor_movimento: null,
    dor_noturna: null,
    impacto_sono: null,
    impacto_trabalho: null,
    impacto_treino: null,
    impacto_avds: null,
    tratamentos_anteriores: "",
    bandeiras_vermelhas: [],
    tsk11: Array(11).fill(null),
    pseq: Array(10).fill(null),
  },
  saude_mental: {
    sinalizacao: null,
    percepcao_saude: null,
    pss10: Array(10).fill(null),
    gad7: Array(7).fill(null),
    phq9: Array(9).fill(null),
  },
  capacidade: {
    visao_dificuldade: null,
    usa_oculos: null,
    exame_vista_12m: null,
    audicao_dificuldade: null,
    usa_aparelho_auditivo: null,
    memoria_esquecimentos: null,
    familia_comentou_memoria: null,
  },
  prontidao: {
    parq: {
      heart_condition: null,
      chest_pain: null,
      dizziness: null,
      bone_joint: null,
      bp_or_heart_med: null,
      other_reason: null,
    },
    other_reason_detalhe: "",
  },
};

// Faz merge raso por capítulo entre o que veio do banco (pode ter campos
// faltando, se a estrutura evoluiu) e o esqueleto vazio acima - evita que
// o formulário quebre ao carregar uma anamnese salva com uma versão antiga.
export function mesclarComPadrao(salvo: Partial<Anamnese> | null | undefined): Anamnese {
  if (!salvo) return structuredClone(anamneseVazia);
  const base = structuredClone(anamneseVazia) as any;
  const vindo = salvo as any;
  for (const capitulo of Object.keys(base)) {
    if (vindo[capitulo] && typeof vindo[capitulo] === "object" && !Array.isArray(vindo[capitulo])) {
      base[capitulo] = { ...base[capitulo], ...vindo[capitulo] };
    } else if (vindo[capitulo] !== undefined) {
      base[capitulo] = vindo[capitulo];
    }
  }
  return base as Anamnese;
}
