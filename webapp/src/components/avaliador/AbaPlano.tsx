"use client";

// Aba Plano de Intervenção (Agente 7 - Theo).
//
// O sistema SUGERE (a partir dos resultados, confrontados com a literatura) um
// plano para 30, 60, 90 dias e anual. Cada sugestão chega "a revisar": o
// avaliador concorda, discorda (com o motivo), edita ou acrescenta itens. Só o
// que foi aprovado entra no plano e no relatório.

import { useMemo, useState } from "react";
import type { PacienteRow } from "@/lib/anamnese/types";
import { createClient } from "@/lib/supabase/client";
import { Field, TextArea, TextInput } from "@/components/forms";
import { SalvarBar, Selo, mesclarNoPlano, useAutoSalvar, type TomSelo } from "./campos";
import { calcularPerfilIntegrado, dominiosSemDado, textoDominiosSemDado } from "@/lib/integracao/perfil";
import {
  HORIZONTES,
  HORIZONTE_LEGADO,
  ROTULO_CATEGORIA,
  ROTULO_STATUS,
  gerarId,
  itemAprovado,
  mesclarSugestoes,
  statusDe,
  sugerirPlano,
  type Categoria,
  type Encaminhamento,
  type Evidencia,
  type Horizonte,
  type ItemPlano,
  type Plano,
  type StatusItem,
} from "@/lib/integracao/plano";
import { mesclarEstrategia, sugerirEstrategia, textoEstrategia, type EstrategiaPlano } from "@/lib/integracao/estrategia";
import { NOME_SERVICO, PROFISSOES, ROTULO_PRIORIDADE_SERVICO, inicioDoServico, rotuloServico, cabeNoAtendimento, servicosDoAtendimento, servicosSoPresenciais, type EtapaServico, type PrioridadeServico, type ServicoPlano } from "@/lib/integracao/servicos";
import { atendimentoOnline } from "@/lib/avaliacao/avaliacoesFundamentais";

const ORDEM_CATEGORIA: Categoria[] = ["seguranca", "encaminhamento", "intervencao", "orientacao", "reavaliacao"];

const TOM_STATUS: Record<StatusItem, TomSelo> = { sugerido: "atencao", concordo: "ok", discordo: "neutro", editado: "info", manual: "info" };
const TOM_CATEGORIA: Record<Categoria, TomSelo> = { seguranca: "alerta", encaminhamento: "atencao", intervencao: "ok", orientacao: "info", reavaliacao: "neutro" };

function BlocoEvidencia({ evidencia }: { evidencia: Evidencia }) {
  return (
    <details className="text-sm">
      <summary className="cursor-pointer text-accent-dark font-medium">O que a ciência diz</summary>
      <div className="mt-2 space-y-2 rounded-lg bg-bg p-3">
        <p className="text-ink leading-relaxed">{evidencia.resumo}</p>
        {evidencia.certeza && (
          <p className="text-xs text-muted">
            <strong>Nível de evidência:</strong> {evidencia.certeza}
          </p>
        )}
        {evidencia.ressalva && (
          <p className="text-xs text-warn">
            <strong>Atenção:</strong> {evidencia.ressalva}
          </p>
        )}
        <ul className="text-xs space-y-0.5">
          {evidencia.referencias.map((r) => (
            <li key={r.rotulo}>
              {r.url ? (
                <a href={r.url} target="_blank" rel="noreferrer" className="text-accent-dark underline">
                  {r.rotulo}
                </a>
              ) : (
                r.rotulo
              )}
            </li>
          ))}
        </ul>
        <p className="text-[11px] text-muted">Referências consultadas em resumos e páginas de síntese: confirme na fonte antes de adotar a conduta em definitivo.</p>
      </div>
    </details>
  );
}

function BotoesDecisao({ status, onConcordo, onDiscordo, onEditar }: { status: StatusItem; onConcordo: () => void; onDiscordo: () => void; onEditar: () => void }) {
  const base = "rounded-full border px-3 py-1 text-xs font-medium transition";
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={onConcordo} aria-pressed={status === "concordo"} className={`${base} ${status === "concordo" ? "bg-accent text-white border-accent" : "bg-surface text-ink border-border hover:border-accent"}`}>
        ✓ Concordo
      </button>
      <button type="button" onClick={onDiscordo} aria-pressed={status === "discordo"} className={`${base} ${status === "discordo" ? "bg-danger text-white border-danger" : "bg-surface text-ink border-border hover:border-danger"}`}>
        ✗ Discordo
      </button>
      <button type="button" onClick={onEditar} className={`${base} bg-surface text-ink border-border hover:border-info`}>
        ✎ Editar
      </button>
    </div>
  );
}

// Primeira frase de um texto (para a visão resumida da linha do tempo).
function primeiraFrase(t: string): string {
  const i = t.search(/[.:;]\s/);
  return i > 10 ? t.slice(0, i) : t.replace(/\.$/, "");
}

// Estratégia inicial: por onde começar, objetivos em 30, 90 e 180 dias, a explicação e a decisão do avaliador.
function PainelEstrategia({
  estrategia,
  atualizar,
  recalcular,
}: {
  estrategia: EstrategiaPlano | null;
  atualizar: (patch: Partial<EstrategiaPlano>) => void;
  recalcular: () => void;
}) {
  const [editando, setEditando] = useState(false);
  const [rascunho, setRascunho] = useState<{ titulo: string; marcos: string[]; explicacao: string }>({ titulo: "", marcos: [], explicacao: "" });
  const status: StatusItem = estrategia?.status ?? "sugerido";

  function abrir() {
    if (!estrategia) return;
    setRascunho({ titulo: estrategia.titulo, marcos: estrategia.marcos.map((m) => m.objetivos.join("\n")), explicacao: estrategia.explicacao.join("\n") });
    setEditando(true);
  }
  function salvar() {
    if (!estrategia) return;
    const linhas = (t: string) => t.split("\n").map((x) => x.trim()).filter(Boolean);
    atualizar({
      titulo: rascunho.titulo.trim() || estrategia.titulo,
      marcos: estrategia.marcos.map((m, i) => ({ ...m, objetivos: linhas(rascunho.marcos[i] ?? "") })),
      explicacao: linhas(rascunho.explicacao),
      status: "editado",
    });
    setEditando(false);
  }

  return (
    <div className="rounded-2xl border-2 border-gold bg-surface p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h4 className="font-display text-base text-ink">Estratégia inicial do plano</h4>
        <button type="button" onClick={recalcular} className="text-xs font-medium text-accent hover:underline">
          atualizar com o plano atual
        </button>
      </div>
      {!estrategia ? (
        <p className="text-sm text-muted">Ainda não há estratégia. Use "Sugerir a partir dos resultados" (ou "atualizar com o plano atual"): o sistema propõe por onde começar e os objetivos em 30, 90 e 180 dias.</p>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <Selo tom={TOM_STATUS[status]}>{ROTULO_STATUS[status]}</Selo>
            {estrategia.provisoria && <Selo tom="atencao">Plano provisório</Selo>}
          </div>
          {editando ? (
            <div className="space-y-3">
              <label className="block text-xs text-ink">
                Por onde começar
                <TextInput value={rascunho.titulo} onChange={(e) => setRascunho((r) => ({ ...r, titulo: e.target.value }))} />
              </label>
              {estrategia.marcos.map((m, i) => (
                <label key={m.marco} className="block text-xs text-ink">
                  {m.titulo} (um objetivo por linha)
                  <TextArea value={rascunho.marcos[i] ?? ""} onChange={(e) => setRascunho((r) => ({ ...r, marcos: r.marcos.map((x, k) => (k === i ? e.target.value : x)) }))} />
                </label>
              ))}
              <label className="block text-xs text-ink">
                Explicação (uma frase por linha)
                <TextArea value={rascunho.explicacao} onChange={(e) => setRascunho((r) => ({ ...r, explicacao: e.target.value }))} />
              </label>
              <div className="flex gap-3 text-sm">
                <button type="button" onClick={salvar} className="font-medium text-accent hover:underline">
                  Concluir edição
                </button>
                <button type="button" onClick={() => setEditando(false)} className="text-muted hover:underline">
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="text-sm font-medium text-ink">{estrategia.titulo}.</p>
              <div className="grid gap-3 lg:grid-cols-3">
                {estrategia.marcos.map((m) => (
                  <div key={m.marco} className="rounded-xl border border-border bg-bg p-3">
                    <p className="text-sm font-medium text-ink mb-1.5">{m.titulo}</p>
                    <ul className="list-disc pl-4 space-y-1 text-xs text-ink">
                      {m.objetivos.map((o, i) => (
                        <li key={i}>{o}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="rounded-xl bg-bg p-3 text-xs text-ink space-y-1.5">
                <p className="font-semibold">Por que esta estratégia</p>
                {estrategia.explicacao.map((x, i) => (
                  <p key={i} className="leading-relaxed">
                    {x}
                  </p>
                ))}
              </div>
            </>
          )}
          {status === "discordo" && (
            <Field label="Por que você discorda? (opcional - fica registrado)">
              <TextInput value={estrategia.comentario ?? ""} onChange={(e) => atualizar({ comentario: e.target.value })} />
            </Field>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-ink">Concordamos com esta estratégia?</span>
            <BotoesDecisao status={status} onConcordo={() => atualizar({ status: "concordo" })} onDiscordo={() => atualizar({ status: "discordo" })} onEditar={abrir} />
          </div>
        </>
      )}
    </div>
  );
}

// Serviços da clínica sugeridos: linha do tempo (quando entra cada um) + cartões com o porquê, a
// evidência e a decisão do avaliador. Não é tabela de vendas: cada serviço tem de ter achado que o
// justifique, o que tem evidência fraca ou divergente aparece como opcional, e a decisão é sempre sua.
function PainelServicos({
  servicos,
  editandoId,
  setEditandoId,
  atualizar,
  remover,
  horizontes,
  paciente,
}: {
  paciente: PacienteRow;
  servicos: ServicoPlano[];
  editandoId: string | null;
  setEditandoId: (id: string | null) => void;
  atualizar: (id: string, patch: Partial<ServicoPlano>) => void;
  remover: (id: string) => void;
  horizontes: { chave: Horizonte; titulo: string; curto: string }[];
}) {
  const online = atendimentoOnline(paciente);
  const ativos = servicosDoAtendimento(servicos, paciente).filter((s) => statusDe(s) !== "discordo");
  const soPresenciais = online ? servicosSoPresenciais(calcularPerfilIntegrado(paciente), paciente) : [];
  const atualizarEtapa = (s: ServicoPlano, i: number, patch: Partial<EtapaServico>) => atualizar(s.id, { etapas: s.etapas.map((e, k) => (k === i ? { ...e, ...patch } : e)) });
  return (
    <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
      <div>
        <h4 className="font-display text-base text-ink">Serviços da clínica que podem entrar no plano</h4>
        <p className="text-xs text-muted leading-relaxed mt-1">
          Os serviços da clínica (psicologia, medicina chinesa, fisioterapia e suas áreas, musculação e Pilates) que combinam com o quadro atual, a partir dos resultados, dos pareceres e da anamnese. Cada um mostra por onde começar, o motivo, o que o profissional faz e em
          que ajuda neste caso, e o que a literatura diz; o que tem evidência fraca ou divergente aparece como <strong>opcional</strong>. O sistema indica <strong>quais serviços</strong>, não o exercício: o tipo de treino, a carga e a frequência são do profissional de cada serviço.
          Só sugere o que tem um achado que o justifique; <strong>a decisão é sua e do paciente</strong>, e nada é oferecido sem a sua aprovação.
        </p>
      </div>

      {online && (
        <div className="rounded-xl border border-info/40 bg-info-soft px-4 py-3 text-sm space-y-1">
          <p className="font-medium text-info">Atendimento online: o único serviço da clínica à distância é a musculação consciente.</p>
          {soPresenciais.length > 0 && (
            <>
              <p className="text-ink">Pelos achados, também combinariam presencialmente (só para você avaliar um encaminhamento; não entra no plano nem no material do paciente):</p>
              <ul className="list-disc list-inside text-xs text-ink space-y-0.5">
                {soPresenciais.map((s) => (
                  <li key={s.id}>
                    <strong>{rotuloServico(s)}</strong>: {s.motivos.join("; ")}.
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      {servicos.length === 0 ? (
        <p className="text-sm text-muted">Nenhum serviço sugerido ainda. Use &quot;Sugerir a partir dos resultados&quot;. O sistema só indica serviço quando há achado que o justifique (dor, testes, questionários); com poucos dados ele mostra apenas o ponto de partida, e a Dra. Nina lista o que falta coletar.</p>
      ) : (
        <>
          {ativos.length > 0 && (
            <div className="rounded-xl border border-gold bg-gold-soft px-4 py-3 text-sm space-y-1">
              {(() => {
                const agora = ativos.filter((s) => inicioDoServico(s).quando === "agora");
                const depois = ativos.filter((s) => inicioDoServico(s).quando === "depois");
                return (
                  <>
                    <p className="text-ink">
                      <strong>Por onde começar:</strong> {agora.length > 0 ? agora.map((s) => `${rotuloServico(s)}${s.prioridade === "opcional" ? " (opcional)" : ""}`).join(" · ") : "nenhum serviço pede início imediato."}
                    </p>
                    {depois.length > 0 && (
                      <p className="text-ink">
                        <strong>Entram depois:</strong> {depois.map((s) => `${rotuloServico(s)} (${horizontes.find((h) => h.chave === inicioDoServico(s).horizonte)?.curto ?? "mais adiante"})`).join(" · ")}
                      </p>
                    )}
                  </>
                );
              })()}
            </div>
          )}

          {ativos.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {horizontes.map((h) => {
                const doHorizonte = ativos.flatMap((s) => s.etapas.filter((e) => e.horizonte === h.chave).map((e) => ({ s, e })));
                return (
                  <div key={h.chave} className="rounded-xl border border-border bg-bg p-3">
                    <p className="text-sm font-medium text-ink mb-1.5">{h.curto}</p>
                    {doHorizonte.length === 0 ? (
                      <p className="text-xs text-muted">Sem serviço novo.</p>
                    ) : (
                      <ul className="space-y-1.5">
                        {doHorizonte.map(({ s, e }, i) => (
                          <li key={`${s.id}-${i}`} className="text-xs leading-snug">
                            <span className={`font-semibold ${s.prioridade === "indicado" ? "text-accent-dark" : "text-muted"}`}>{NOME_SERVICO[s.servico].split(" (")[0]}</span>
                            {s.prioridade === "opcional" && <span className="text-muted"> (opcional)</span>}
                            <span className="text-ink">: {primeiraFrase(e.texto)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <ul className="space-y-3">
            {servicos.map((s) => {
              const status = statusDe(s);
              const editando = editandoId === s.id;
              return (
                <li key={s.id} className={`rounded-xl border p-4 space-y-2 ${status === "discordo" ? "border-border bg-bg opacity-70" : status === "sugerido" ? "border-warn/40 bg-warn-soft/30" : "border-border"}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className={`text-sm font-medium text-ink ${status === "discordo" ? "line-through" : ""}`}>{NOME_SERVICO[s.servico]}</p>
                    <Selo tom={s.prioridade === "indicado" ? "ok" : "neutro"}>{ROTULO_PRIORIDADE_SERVICO[s.prioridade]}</Selo>
                    <Selo tom={TOM_STATUS[status]}>{ROTULO_STATUS[status]}</Selo>
                    {!cabeNoAtendimento(s, paciente) && <Selo tom="atencao">Só presencial: fora do plano online</Selo>}
                    <Selo tom={inicioDoServico(s).quando === "agora" ? "ok" : "neutro"}>{inicioDoServico(s).quando === "agora" ? "Começar agora" : `Entra depois (${horizontes.find((h) => h.chave === inicioDoServico(s).horizonte)?.curto ?? "mais adiante"})`}</Selo>
                  </div>
                  <p className="text-xs text-muted">
                    <strong>Por que:</strong> {s.motivos.join("; ")}.
                  </p>
                  {s.momento && (
                    <p className="text-xs text-ink">
                      <strong>Por que neste momento:</strong> {s.momento}
                    </p>
                  )}
                  {s.areas && s.areas.length > 0 && (
                    <div className="rounded-lg bg-bg p-3 text-xs space-y-1.5">
                      <p className="font-semibold text-ink">Áreas da fisioterapia indicadas para este quadro</p>
                      <ul className="space-y-1.5">
                        {s.areas.map((a) => (
                          <li key={a.chave} className="text-ink">
                            <strong>{a.nome}</strong> <span className="text-muted">({a.motivos.join("; ")}). O que faz: {a.atuacao}.</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {s.beneficios && s.beneficios.length > 0 && (
                    <p className="text-xs text-ink">
                      <strong>Em que ajuda neste quadro:</strong> {s.beneficios.join("; ")}.
                    </p>
                  )}
                  <details className="text-xs">
                    <summary className="cursor-pointer font-medium text-accent">Quem atua e o que faz: {PROFISSOES[s.servico].profissional}</summary>
                    <p className="mt-1.5 text-ink leading-relaxed">
                      O(a) {PROFISSOES[s.servico].profissional.toLowerCase()} {PROFISSOES[s.servico].atuacao}
                    </p>
                    <p className="mt-1 text-muted">Costuma ajudar em: {PROFISSOES[s.servico].beneficios.join("; ")}.</p>
                  </details>
                  {editando ? (
                    <div className="space-y-2">
                      <label className="text-xs text-ink">
                        Classificação{" "}
                        <select value={s.prioridade} onChange={(e) => atualizar(s.id, { prioridade: e.target.value as PrioridadeServico, status: status === "concordo" ? "editado" : status })} className="rounded-lg border border-border bg-surface px-2 py-1 text-xs">
                          <option value="indicado">Indicado</option>
                          <option value="opcional">Opcional</option>
                        </select>
                      </label>
                      {s.etapas.map((e, i) => (
                        <div key={i} className="flex flex-wrap gap-2 items-start">
                          <select value={e.horizonte} onChange={(ev) => atualizarEtapa(s, i, { horizonte: ev.target.value as Horizonte })} className="text-xs rounded-lg border border-border bg-surface px-2 py-1" aria-label="Quando">
                            {horizontes.map((h) => (
                              <option key={h.chave} value={h.chave}>
                                {h.curto}
                              </option>
                            ))}
                          </select>
                          <TextArea value={e.texto} onChange={(ev) => atualizarEtapa(s, i, { texto: ev.target.value })} className="flex-1 min-w-[16rem]" />
                          <button type="button" onClick={() => atualizar(s.id, { etapas: s.etapas.filter((_, k) => k !== i) })} className="text-xs text-muted hover:text-danger">
                            remover etapa
                          </button>
                        </div>
                      ))}
                      <div className="flex gap-3 text-sm">
                        <button type="button" onClick={() => atualizar(s.id, { etapas: [...s.etapas, { horizonte: "60", texto: "" }] })} className="font-medium text-accent hover:underline">
                          + Etapa
                        </button>
                        <button type="button" onClick={() => setEditandoId(null)} className="font-medium text-accent hover:underline">
                          Concluir edição
                        </button>
                      </div>
                    </div>
                  ) : (
                    <ul className="text-sm space-y-1">
                      {s.etapas.map((e, i) => (
                        <li key={i} className={status === "discordo" ? "line-through" : ""}>
                          <strong className="text-ink">{horizontes.find((h) => h.chave === e.horizonte)?.curto ?? e.horizonte}:</strong> <span className="text-ink">{e.texto}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {s.ressalva && (
                    <p className="text-xs text-warn">
                      <strong>Atenção:</strong> {s.ressalva}
                    </p>
                  )}
                  {s.evidencia && <BlocoEvidencia evidencia={s.evidencia} />}
                  {status === "discordo" && (
                    <Field label="Por que você discorda? (opcional - fica registrado)">
                      <TextInput value={s.comentario ?? ""} onChange={(e) => atualizar(s.id, { comentario: e.target.value })} />
                    </Field>
                  )}
                  <div className="flex flex-wrap items-center gap-3">
                    <BotoesDecisao status={status} onConcordo={() => atualizar(s.id, { status: "concordo" })} onDiscordo={() => atualizar(s.id, { status: "discordo" })} onEditar={() => setEditandoId(s.id)} />
                    <button type="button" onClick={() => remover(s.id)} className="text-xs text-muted hover:text-danger">
                      remover
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

export function AbaPlano({ paciente, onSalvo }: { paciente: PacienteRow; onSalvo: () => void }) {
  const supabase = useMemo(() => createClient(), []);
  const planoSalvo = (paciente.plano ?? {}) as Partial<Plano>;
  const [itens, setItens] = useState<ItemPlano[]>(planoSalvo.itens ?? []);
  const [encaminhamentos, setEncaminhamentos] = useState<Encaminhamento[]>(planoSalvo.encaminhamentos ?? []);
  const [servicos, setServicos] = useState<ServicoPlano[]>(planoSalvo.servicos ?? []);
  const [estrategia, setEstrategia] = useState<EstrategiaPlano | null>(planoSalvo.estrategia ?? null);
  const [editandoServico, setEditandoServico] = useState<string | null>(null);
  const atualizarServico = (id: string, patch: Partial<ServicoPlano>) => setServicos((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [rascunho, setRascunho] = useState<{ descricao: string; indicador: string; comentario: string }>({ descricao: "", indicador: "", comentario: "" });
  const [novoItem, setNovoItem] = useState("");
  const [novoHorizonte, setNovoHorizonte] = useState<Horizonte>("30");
  const [novaCategoria, setNovaCategoria] = useState<Categoria>("intervencao");
  const [novaEspecialidade, setNovaEspecialidade] = useState("");
  const [novoMotivo, setNovoMotivo] = useState("");
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [ok, setOk] = useState(false);

  const atualizarItem = (id: string, patch: Partial<ItemPlano>) => setItens((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  const atualizarEnc = (id: string, patch: Partial<Encaminhamento>) => setEncaminhamentos((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));

  // Plano provisório: o plano é gerado mesmo com poucos dados; a Dra. Nina continua listando o que falta na supervisão.
  const perfilAtual = calcularPerfilIntegrado(paciente);
  const semDado = dominiosSemDado(perfilAtual);
  const provisorio = perfilAtual.confianca !== "alta" && semDado.length > 0;

  function gerarSugestoes() {
    const perfil = calcularPerfilIntegrado(paciente);
    const sugestao = sugerirPlano(perfil, paciente);
    const mesclado = mesclarSugestoes({ itens, encaminhamentos, servicos }, sugestao);
    const novos = mesclado.itens.length - itens.length + (mesclado.encaminhamentos.length - encaminhamentos.length) + (mesclado.servicos.length - servicos.length);
    setEstrategia(mesclarEstrategia(estrategia, sugerirEstrategia(perfil, mesclado.itens, servicosDoAtendimento(mesclado.servicos, paciente))));
    setItens(mesclado.itens);
    setEncaminhamentos(mesclado.encaminhamentos);
    setServicos(mesclado.servicos);
    const aviso = provisorio ? ` Plano provisório: foi gerado com ${semDado.length} domínio(s) sem dado; a Dra. Nina continua listando o que falta na supervisão.` : "";
    setMensagem((novos > 0 ? `${novos} sugestão(ões) nova(s) adicionada(s) para você revisar. O que você já decidiu ou editou não foi alterado.` : "Nenhuma sugestão nova: o plano já contém as sugestões para estes resultados.") + aviso);
  }

  function concordarComPendentes() {
    setItens((prev) => prev.map((i) => (statusDe(i) === "sugerido" ? { ...i, status: "concordo" } : i)));
    setEncaminhamentos((prev) => prev.map((e) => (statusDe(e) === "sugerido" ? { ...e, status: "concordo" } : e)));
    setServicos((prev) => prev.map((s) => (statusDe(s) === "sugerido" && cabeNoAtendimento(s, paciente) ? { ...s, status: "concordo" } : s)));
  }

  function abrirEdicao(i: ItemPlano) {
    setEditandoId(i.id);
    setRascunho({ descricao: i.descricao, indicador: i.indicador ?? "", comentario: i.comentario ?? "" });
  }

  function salvarEdicao(i: ItemPlano) {
    const mudou = rascunho.descricao.trim() !== i.descricao;
    atualizarItem(i.id, {
      descricao: rascunho.descricao.trim() || i.descricao,
      indicador: rascunho.indicador.trim() || undefined,
      comentario: rascunho.comentario.trim() || undefined,
      descricaoOriginal: i.descricaoOriginal ?? (mudou ? i.descricao : undefined),
      status: i.status === "manual" ? "manual" : "editado",
    });
    setEditandoId(null);
  }

  function adicionarItem() {
    if (!novoItem.trim()) return;
    setItens((prev) => [
      ...prev,
      { id: gerarId(), horizonte: novoHorizonte, descricao: novoItem.trim(), origem: "Adicionado manualmente pelo avaliador", categoria: novaCategoria, status: "manual" },
    ]);
    setNovoItem("");
  }

  function adicionarEncaminhamento() {
    if (!novaEspecialidade.trim()) return;
    setEncaminhamentos((prev) => [...prev, { id: gerarId(), especialidade: novaEspecialidade.trim(), motivo: novoMotivo.trim(), status: "manual" }]);
    setNovaEspecialidade("");
    setNovoMotivo("");
  }

  async function salvar() {
    setSalvando(true);
    const { data: userData } = await supabase.auth.getUser();
    // Preserva as metas da aba Reavaliação (e qualquer outro campo do plano).
    const payload: Plano = {
      ...(planoSalvo as Plano),
      itens,
      encaminhamentos,
      servicos,
      estrategia,
      avaliador: userData.user?.email ?? null,
      atualizado_em: new Date().toISOString(),
      versao: 2,
    };
    await supabase.from("pacientes").update({ plano: payload, atualizado_em: new Date().toISOString() }).eq("id", paciente.id);
    setSalvando(false);
    setOk(true);
    setTimeout(() => setOk(false), 2500);
    onSalvo();
  }

  // Rascunho automático: o plano é gravado sozinho (preservando metas e pareceres).
  const estadoAuto = useAutoSalvar({ itens, encaminhamentos, servicos, estrategia }, (v) => mesclarNoPlano(supabase, paciente.id, (plano) => ({ ...plano, itens: v.itens, encaminhamentos: v.encaminhamentos, servicos: v.servicos, estrategia: v.estrategia, versao: 2 })));

  const servicosValidos = servicosDoAtendimento(servicos, paciente);
  const todos = [...itens, ...encaminhamentos, ...servicosValidos];
  const contagem = {
    revisar: todos.filter((x) => statusDe(x) === "sugerido").length,
    aprovados: todos.filter((x) => itemAprovado(x)).length,
    discordo: todos.filter((x) => statusDe(x) === "discordo").length,
  };
  const horizontesVisiveis = itens.some((i) => i.horizonte === "180") ? [...HORIZONTES, HORIZONTE_LEGADO] : HORIZONTES;

  function resumoAprovado(): string {
    const linhas: string[] = ["PLANO DE INTERVENÇÃO (itens aprovados)"];
    if (estrategia && (estrategia.status === "concordo" || estrategia.status === "editado")) linhas.push("", textoEstrategia(estrategia));
    for (const h of horizontesVisiveis) {
      const doHorizonte = itens.filter((i) => i.horizonte === h.chave && itemAprovado(i));
      if (doHorizonte.length === 0) continue;
      linhas.push("", h.titulo.toUpperCase());
      doHorizonte.forEach((i) => linhas.push(`- [${ROTULO_CATEGORIA[i.categoria ?? "intervencao"]}] ${i.descricao}${i.indicador ? ` | Indicador: ${i.indicador}` : ""}`));
    }
    const servAprov = servicosValidos.filter(itemAprovado);
    if (servAprov.length > 0) {
      linhas.push("", "SERVIÇOS DA CLÍNICA");
      servAprov.forEach((s) => {
        linhas.push(`- ${rotuloServico(s)} (${ROTULO_PRIORIDADE_SERVICO[s.prioridade].toLowerCase()}; ${inicioDoServico(s).quando === "agora" ? "começar agora" : "entra depois"})`);
        s.etapas.forEach((e) => linhas.push(`    ${HORIZONTES.find((h) => h.chave === e.horizonte)?.curto ?? e.horizonte}: ${e.texto}`));
      });
    }
    const encAprov = encaminhamentos.filter(itemAprovado);
    if (encAprov.length > 0) {
      linhas.push("", "ENCAMINHAMENTOS");
      encAprov.forEach((e) => linhas.push(`- ${e.especialidade}: ${e.motivo}`));
    }
    return linhas.join("\n");
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-lg text-ink">Plano de Intervenção</h3>
          <div className="flex flex-wrap gap-3 text-sm">
            <button type="button" onClick={gerarSugestoes} className="font-medium text-accent hover:underline">
              Sugerir a partir dos resultados
            </button>
            {contagem.revisar > 0 && (
              <button type="button" onClick={concordarComPendentes} className="font-medium text-accent hover:underline">
                Concordar com todos os pendentes ({contagem.revisar})
              </button>
            )}
          </div>
        </div>
        <p className="text-xs text-muted leading-relaxed">
          As sugestões saem do Perfil Integrado e dos seus dados (FC alvo, dor por região, testes, objetivo do paciente), confrontados com a literatura: cada item mostra a dose, o resultado que o motivou, a evidência e como
          medir se funcionou. <strong>Nada vale até você decidir</strong>: concorde, discorde (com o motivo), edite ou acrescente. São apoio à decisão, não prescrição automática; as doses seguem a literatura de adultos
          saudáveis e devem ser adaptadas a doenças, dor e risco cardiovascular. No início entram no máximo 3 frentes ao mesmo tempo, para favorecer a adesão.
        </p>
        <div className="flex flex-wrap gap-3 text-xs">
          <Selo tom="atencao">{contagem.revisar} a revisar</Selo>
          <Selo tom="ok">{contagem.aprovados} no plano</Selo>
          <Selo tom="neutro">{contagem.discordo} descartados</Selo>
        </div>
        {provisorio && (
          <div className="rounded-xl border border-warn bg-warn-soft px-4 py-3 text-sm space-y-1" role="status">
            <p className="font-medium text-warn">! Plano provisório: dá para gerar e usar já, mesmo com poucos dados</p>
            <p className="text-ink leading-relaxed">
              Confiança do perfil: <strong>{{ alta: "alta", media: "média", baixa: "baixa" }[perfilAtual.confianca]}</strong> ({semDado.length} de {perfilAtual.dominios.length} domínios sem dado). O plano traz o que já dá para indicar e o que falta coletar; ele fica mais preciso quando você completar. O que
              falta: {textoDominiosSemDado(perfilAtual)}.
            </p>
            <p className="text-xs text-muted">A Dra. Nina continua mostrando as lacunas e as conferências no painel de Supervisão, e o relatório técnico avisa que o plano é provisório.</p>
          </div>
        )}
        {mensagem && <p className="text-sm text-accent-dark">{mensagem}</p>}
      </div>

      <PainelEstrategia
        estrategia={estrategia}
        atualizar={(patch) => setEstrategia((e) => (e ? { ...e, ...patch } : e))}
        recalcular={() => setEstrategia(sugerirEstrategia(calcularPerfilIntegrado(paciente), itens, servicosValidos))}
      />

      <PainelServicos
        servicos={servicos}
        editandoId={editandoServico}
        setEditandoId={setEditandoServico}
        atualizar={atualizarServico}
        remover={(id) => setServicos((prev) => prev.filter((s) => s.id !== id))}
        horizontes={horizontesVisiveis}
        paciente={paciente}
      />

      {horizontesVisiveis.map((h) => {
        const doHorizonte = itens
          .filter((i) => i.horizonte === h.chave)
          .sort((a, b) => ORDEM_CATEGORIA.indexOf(a.categoria ?? "intervencao") - ORDEM_CATEGORIA.indexOf(b.categoria ?? "intervencao"));
        return (
          <div key={h.chave} className="rounded-2xl border border-border bg-surface p-5">
            <h4 className="font-display text-base text-ink mb-3">{h.titulo}</h4>
            {doHorizonte.length === 0 ? (
              <p className="text-sm text-muted">Nenhum item neste horizonte ainda. Use "Sugerir a partir dos resultados" ou adicione manualmente.</p>
            ) : (
              <ul className="space-y-3">
                {doHorizonte.map((item) => {
                  const status = statusDe(item);
                  const editando = editandoId === item.id;
                  return (
                    <li
                      key={item.id}
                      className={`rounded-xl border p-4 space-y-2 ${
                        status === "discordo" ? "border-border bg-bg opacity-70" : status === "sugerido" ? "border-warn/40 bg-warn-soft/30" : "border-border"
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <Selo tom={TOM_CATEGORIA[item.categoria ?? "intervencao"]}>{ROTULO_CATEGORIA[item.categoria ?? "intervencao"]}</Selo>
                        <Selo tom={TOM_STATUS[status]}>{ROTULO_STATUS[status]}</Selo>
                        <span className="text-xs text-muted">{item.origem}</span>
                      </div>

                      {editando ? (
                        <div className="space-y-2">
                          <Field label="O que fazer">
                            <TextArea value={rascunho.descricao} onChange={(e) => setRascunho((r) => ({ ...r, descricao: e.target.value }))} />
                          </Field>
                          <Field label="Como saber que funcionou (indicador/meta)">
                            <TextInput value={rascunho.indicador} onChange={(e) => setRascunho((r) => ({ ...r, indicador: e.target.value }))} />
                          </Field>
                          <Field label="Por que mudou? (opcional)">
                            <TextInput value={rascunho.comentario} onChange={(e) => setRascunho((r) => ({ ...r, comentario: e.target.value }))} />
                          </Field>
                          <div className="flex gap-3 text-sm">
                            <button type="button" onClick={() => salvarEdicao(item)} className="font-medium text-accent hover:underline">
                              Salvar edição
                            </button>
                            <button type="button" onClick={() => setEditandoId(null)} className="text-muted hover:text-ink">
                              Cancelar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className={`text-sm text-ink leading-relaxed ${status === "discordo" ? "line-through" : ""}`}>{item.descricao}</p>
                          {item.resultado && (
                            <p className="text-xs text-muted">
                              <strong>Resultado do paciente:</strong> {item.resultado}
                            </p>
                          )}
                          {item.objetivoPaciente && (
                            <p className="text-xs text-accent-dark italic">Ligado ao que o paciente disse: "{item.objetivoPaciente}"</p>
                          )}
                          {item.indicador && (
                            <p className="text-xs text-ink">
                              <strong>Como saber que funcionou:</strong> {item.indicador}
                            </p>
                          )}
                          {item.comentario && (
                            <p className="text-xs text-info">
                              <strong>Sua nota:</strong> {item.comentario}
                            </p>
                          )}
                          {item.descricaoOriginal && (
                            <details className="text-xs text-muted">
                              <summary className="cursor-pointer">Ver o texto sugerido originalmente</summary>
                              <p className="mt-1">{item.descricaoOriginal}</p>
                            </details>
                          )}
                          {item.evidencia && <BlocoEvidencia evidencia={item.evidencia} />}
                        </>
                      )}

                      {status === "discordo" && !editando && (
                        <Field label="Por que você discorda? (opcional - fica registrado)">
                          <TextInput value={item.comentario ?? ""} onChange={(e) => atualizarItem(item.id, { comentario: e.target.value })} />
                        </Field>
                      )}

                      {!editando && (
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          {status !== "manual" && (
                            <BotoesDecisao
                              status={status}
                              onConcordo={() => atualizarItem(item.id, { status: item.descricaoOriginal ? "editado" : "concordo" })}
                              onDiscordo={() => atualizarItem(item.id, { status: "discordo" })}
                              onEditar={() => abrirEdicao(item)}
                            />
                          )}
                          {status === "manual" && (
                            <button type="button" onClick={() => abrirEdicao(item)} className="text-xs font-medium text-accent hover:underline">
                              ✎ Editar
                            </button>
                          )}
                          <select
                            value={item.horizonte}
                            onChange={(e) => atualizarItem(item.id, { horizonte: e.target.value as Horizonte })}
                            className="text-xs rounded-lg border border-border bg-surface px-2 py-1"
                            aria-label="Mover para outro horizonte"
                          >
                            {horizontesVisiveis.map((opt) => (
                              <option key={opt.chave} value={opt.chave}>
                                {opt.curto}
                              </option>
                            ))}
                          </select>
                          <button type="button" onClick={() => setItens((prev) => prev.filter((i) => i.id !== item.id))} className="text-xs text-muted hover:text-danger">
                            remover
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}

      <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
        <h4 className="font-display text-base text-ink">Adicionar item manualmente</h4>
        <div className="flex flex-col sm:flex-row gap-2">
          <TextInput value={novoItem} onChange={(e) => setNovoItem(e.target.value)} placeholder="Descrição do item do plano" className="flex-1" />
          <select value={novaCategoria} onChange={(e) => setNovaCategoria(e.target.value as Categoria)} className="text-sm rounded-lg border border-border bg-surface px-3 py-2">
            {ORDEM_CATEGORIA.map((c) => (
              <option key={c} value={c}>
                {ROTULO_CATEGORIA[c]}
              </option>
            ))}
          </select>
          <select value={novoHorizonte} onChange={(e) => setNovoHorizonte(e.target.value as Horizonte)} className="text-sm rounded-lg border border-border bg-surface px-3 py-2">
            {HORIZONTES.map((opt) => (
              <option key={opt.chave} value={opt.chave}>
                {opt.curto}
              </option>
            ))}
          </select>
          <button type="button" onClick={adicionarItem} className="text-sm font-medium text-accent hover:underline whitespace-nowrap">
            + Adicionar
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
        <h4 className="font-display text-base text-ink">Encaminhamentos sugeridos</h4>
        {encaminhamentos.length === 0 ? (
          <p className="text-sm text-muted">Nenhum encaminhamento registrado.</p>
        ) : (
          <ul className="space-y-3">
            {encaminhamentos.map((enc) => {
              const status = statusDe(enc);
              return (
                <li key={enc.id} className={`rounded-xl border p-4 space-y-2 ${status === "discordo" ? "border-border bg-bg opacity-70" : status === "sugerido" ? "border-warn/40 bg-warn-soft/30" : "border-border"}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <Selo tom={TOM_STATUS[status]}>{ROTULO_STATUS[status]}</Selo>
                    <p className={`text-sm font-medium text-ink ${status === "discordo" ? "line-through" : ""}`}>{enc.especialidade}</p>
                  </div>
                  <p className="text-xs text-muted">{enc.motivo}</p>
                  {enc.evidencia && <BlocoEvidencia evidencia={enc.evidencia} />}
                  {status === "discordo" && (
                    <Field label="Por que você discorda? (opcional)">
                      <TextInput value={enc.comentario ?? ""} onChange={(e) => atualizarEnc(enc.id, { comentario: e.target.value })} />
                    </Field>
                  )}
                  <div className="flex flex-wrap items-center gap-3">
                    {status !== "manual" && (
                      <div className="flex gap-2">
                        <button type="button" onClick={() => atualizarEnc(enc.id, { status: "concordo" })} className={`rounded-full border px-3 py-1 text-xs font-medium ${status === "concordo" ? "bg-accent text-white border-accent" : "bg-surface border-border hover:border-accent"}`}>
                          ✓ Concordo
                        </button>
                        <button type="button" onClick={() => atualizarEnc(enc.id, { status: "discordo" })} className={`rounded-full border px-3 py-1 text-xs font-medium ${status === "discordo" ? "bg-danger text-white border-danger" : "bg-surface border-border hover:border-danger"}`}>
                          ✗ Discordo
                        </button>
                      </div>
                    )}
                    <button type="button" onClick={() => setEncaminhamentos((prev) => prev.filter((e) => e.id !== enc.id))} className="text-xs text-muted hover:text-danger">
                      remover
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-border">
          <TextInput value={novaEspecialidade} onChange={(e) => setNovaEspecialidade(e.target.value)} placeholder="Especialidade (ex.: Nutrição)" className="flex-1" />
          <TextInput value={novoMotivo} onChange={(e) => setNovoMotivo(e.target.value)} placeholder="Motivo" className="flex-1" />
          <button type="button" onClick={adicionarEncaminhamento} className="text-sm font-medium text-accent hover:underline whitespace-nowrap">
            + Adicionar
          </button>
        </div>
      </div>

      <details className="rounded-2xl border border-border bg-surface p-5">
        <summary className="cursor-pointer font-display text-base text-ink">Resumo do plano aprovado (o que vai para o relatório)</summary>
        <pre className="mt-3 whitespace-pre-wrap text-xs text-ink font-sans leading-relaxed">{resumoAprovado()}</pre>
        <button
          type="button"
          onClick={() => navigator.clipboard?.writeText(resumoAprovado())}
          className="mt-3 text-sm font-medium text-accent hover:underline"
        >
          Copiar resumo
        </button>
      </details>

      <SalvarBar salvando={salvando} ok={ok} onSalvar={salvar} auto={estadoAuto} />
    </div>
  );
}
