import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  Layers,
  Lock,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Table2,
} from 'lucide-react';
import { LEFT_MARKER, RIGHT_MARKER, SYMBOL_INFO } from '../core/alphabet';
import { formatTapeWithHead, LBA_STATE_DESCRIPTIONS, type LbaTraceStep } from '../core/lba';
import { formatStackTopFirst, PDA_STATE_DESCRIPTIONS, type PdaTraceStep } from '../core/pda';
import type { PipelineResult } from '../core/pipeline';
import { DuelCard, type DuelCardKind } from './DuelCard';

interface DuelArenaProps {
  result: PipelineResult;
}

interface TimelineFrame {
  index: number;
  stage: 'AP' | 'ALL';
  stageStep: number;
  pdaStep: PdaTraceStep;
  lbaStep: LbaTraceStep | null;
}

function DuelistAvatar({ side }: { side: 'rival' | 'player' }) {
  if (side === 'rival') {
    return (
      <svg viewBox="0 0 64 64" className="hud-avatar-svg" aria-hidden="true">
        <defs>
          <linearGradient id="rivBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1e1b4b" />
            <stop offset="100%" stopColor="#312e81" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="10" fill="url(#rivBg)" />
        {/* Silhueta estilizada estilo Duelista Rival */}
        <path d="M12 64 C14 48, 22 44, 32 44 C42 44, 50 48, 52 64 Z" fill="#e2e8f0" />
        <path d="M22 45 L32 58 L42 45" fill="#1e3a8a" />
        <circle cx="32" cy="27" r="12" fill="#fde68a" />
        <path
          d="M17 26 C18 12, 26 9, 34 10 C44 11, 47 18, 47 27 C43 20, 39 18, 31 19 C25 20, 21 23, 17 26 Z"
          fill="#78350f"
        />
        <line x1="26" y1="27" x2="30" y2="28" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
        <line x1="38" y1="27" x2="34" y2="28" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" className="hud-avatar-svg" aria-hidden="true">
      <defs>
        <linearGradient id="plyBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#172554" />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="10" fill="url(#plyBg)" />
      {/* Silhueta estilizada + Relíquia do Milênio */}
      <path d="M10 64 C13 48, 22 44, 32 44 C42 44, 51 48, 54 64 Z" fill="#1e293b" />
      <polygon points="32,47 26,58 38,58" fill="#facc15" stroke="#fef08a" strokeWidth="1.2" />
      {/* Cabelo espetado icônico */}
      <polygon points="32,4 24,18 10,12 18,26 8,32 21,34 43,34 56,32 46,26 54,12 40,18" fill="#0f172a" />
      <polygon points="22,18 28,22 25,11" fill="#facc15" />
      <polygon points="42,18 36,22 39,11" fill="#facc15" />
      <polygon points="15,24 22,27 12,18" fill="#ec4899" />
      <polygon points="49,24 42,27 52,18" fill="#ec4899" />
      <circle cx="32" cy="29" r="11" fill="#fde68a" />
      <circle cx="28" cy="29" r="1.6" fill="#4c1d95" />
      <circle cx="36" cy="29" r="1.6" fill="#4c1d95" />
    </svg>
  );
}

/**
 * Extrai os monstros do Campo 1 e Campo 2 a partir da string de entrada
 * para visualização na Arena durante a Etapa 1 (AP).
 */
function parseMonstersFromInput(input: string, revealedUpToPos: number) {
  const pipeIdx = input.indexOf('|');
  if (pipeIdx === -1) {
    return { field1: [] as { char: string; inputIdx: number }[], field2: [] as { char: string; inputIdx: number }[] };
  }

  const afterPipe = input.slice(pipeIdx + 1);
  const eqRelIdx = afterPipe.indexOf('=');
  const field1: { char: string; inputIdx: number }[] = [];
  const field2: { char: string; inputIdx: number }[] = [];

  for (let i = 0; i < afterPipe.length; i++) {
    const absIdx = pipeIdx + 1 + i;
    if (absIdx >= revealedUpToPos) break;
    const ch = afterPipe[i];
    if (ch !== 'D' && ch !== 'G') continue;
    if (eqRelIdx === -1 || i < eqRelIdx) {
      field1.push({ char: ch, inputIdx: absIdx });
    } else if (i > eqRelIdx) {
      field2.push({ char: ch, inputIdx: absIdx });
    }
  }

  return { field1, field2 };
}

export function DuelArena({ result }: DuelArenaProps) {
  const timeline = useMemo<TimelineFrame[]>(() => {
    const frames: TimelineFrame[] = [];
    const pdaTrace = result.pdaResult.trace;

    pdaTrace.forEach((step, i) => {
      frames.push({
        index: frames.length,
        stage: 'AP',
        stageStep: i,
        pdaStep: step,
        lbaStep: null,
      });
    });

    if (result.lbaResult) {
      const finalPda = pdaTrace[pdaTrace.length - 1];
      result.lbaResult.trace.forEach((lStep, j) => {
        frames.push({
          index: frames.length,
          stage: 'ALL',
          stageStep: j,
          pdaStep: finalPda,
          lbaStep: lStep,
        });
      });
    }

    return frames;
  }, [result]);

  const pdaCount = result.pdaResult.trace.length;
  const maxFrame = Math.max(0, timeline.length - 1);

  // Começa mostrando o resultado final visual (ou o usuário aperta Animar para ver do passo 0!)
  const [frameIdx, setFrameIdx] = useState(maxFrame);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(520);
  const [showTraceTable, setShowTraceTable] = useState(false);

  // Quando muda a entrada, vai direto ao frame final para ver o veredito na Arena imediatamente
  useEffect(() => {
    setFrameIdx(maxFrame);
    setPlaying(false);
  }, [result, maxFrame]);

  useEffect(() => {
    if (!playing) return;
    if (frameIdx >= maxFrame) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setFrameIdx((prev) => Math.min(prev + 1, maxFrame));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [playing, frameIdx, maxFrame, speedMs]);

  const current = timeline[Math.min(frameIdx, maxFrame)];
  const isAtEnd = frameIdx === maxFrame;
  const isStageAll = current.stage === 'ALL' && current.lbaStep !== null;

  // Determina cartas nos Campos 1 e 2 + posição do scanner
  let field1Cards: { sym: string; tapeIdx: number; active: boolean; error: boolean }[] = [];
  let field2Cards: { sym: string; tapeIdx: number; active: boolean; error: boolean }[] = [];
  let eqActive = false;
  let leftMarkerActive = false;
  let rightMarkerActive = false;

  if (isStageAll && current.lbaStep) {
    const tape = current.lbaStep.tape;
    const head = current.lbaStep.head;
    const isErrStep = current.lbaStep.status === 'rejected' || current.lbaStep.status === 'lexical_error';
    const eqPos = tape.indexOf('=');

    leftMarkerActive = head === 0;
    rightMarkerActive = head === tape.length - 1;
    eqActive = head === eqPos;

    for (let i = 1; i < tape.length - 1; i++) {
      if (i === eqPos) continue;
      const sym = tape[i];
      const item = {
        sym,
        tapeIdx: i,
        active: head === i,
        error: isErrStep && head === i,
      };
      if (eqPos === -1 || i < eqPos) {
        field1Cards.push(item);
      } else {
        field2Cards.push(item);
      }
    }
  } else {
    const pdaStep = current.pdaStep;
    const parsed = parseMonstersFromInput(result.input, pdaStep.position);
    const lastReadIdx = pdaStep.position - 1;
    const isErr = pdaStep.status === 'rejected';

    field1Cards = parsed.field1.map((m) => ({
      sym: m.char,
      tapeIdx: m.inputIdx,
      active: m.inputIdx === lastReadIdx,
      error: isErr && m.inputIdx === pdaStep.position,
    }));
    field2Cards = parsed.field2.map((m) => ({
      sym: m.char,
      tapeIdx: m.inputIdx,
      active: m.inputIdx === lastReadIdx,
      error: isErr && m.inputIdx === pdaStep.position,
    }));
  }

  // Cartas da Pilha da Chain (sem Z0 para renderizar como cartas reais)
  const chainStackCards = current.pdaStep.stack.filter((s) => s !== 'Z0') as ('M' | 'A' | 'E')[];
  const isResolvingChain = !isStageAll && current.pdaStep.state === 'q3';
  const isActivatingChain = !isStageAll && (current.pdaStep.state === 'q1' || current.pdaStep.state === 'q2');

  // Texto e cor do Banner Central da Arena (igual "MAIN PHASE" do Duel Links)
  let phaseTitle = 'MAIN PHASE';
  let phaseSub = 'Pronto para iniciar o duelo';
  let phaseTone: 'cyan' | 'gold' | 'green' | 'red' = 'cyan';

  if (isAtEnd && result.decision === 'ACCEPTED') {
    phaseTitle = 'JOGADA ACEITA';
    phaseSub = 'Chain LIFO (AP ✓) + Espelho Dimensional (ALL ✓)';
    phaseTone = 'green';
  } else if (isAtEnd && result.decision === 'LEXICAL_ERROR') {
    phaseTitle = 'CARTA ILEGAL';
    phaseSub = 'Erro Léxico — Símbolo fora do alfabeto do duelo';
    phaseTone = 'red';
  } else if (isAtEnd && result.decision === 'REJECTED_BY_PDA') {
    phaseTitle = 'CHAIN NEGADA';
    phaseSub = 'Rejeitado na Etapa 1 (AP ✗) — Etapa 2 não executada';
    phaseTone = 'red';
  } else if (isAtEnd && result.decision === 'REJECTED_BY_LBA') {
    phaseTitle = 'ESPELHO QUEBRADO';
    phaseSub = 'AP ✓ · Rejeitado na Etapa 2 (ALL ✗) — Campos diferentes';
    phaseTone = 'red';
  } else if (isStageAll && current.lbaStep) {
    phaseTitle = 'MIRROR PHASE';
    phaseSub = `Etapa 2 (ALL · ${current.lbaStep.state}) — Conferindo Espelho Dimensional`;
    phaseTone = current.lbaStep.status === 'rejected' ? 'red' : 'cyan';
  } else {
    const st = current.pdaStep.state;
    if (current.pdaStep.status === 'rejected') {
      phaseTitle = 'COUNTER TRAP!';
      phaseSub = `Etapa 1 (AP · ${st}) — Transição inválida`;
      phaseTone = 'red';
    } else if (st === 'q0') {
      phaseTitle = 'DUEL START';
      phaseSub = 'Etapa 1 (AP · q0) — Aguardando abertura da Chain "["';
      phaseTone = 'gold';
    } else if (st === 'q1' || st === 'q2') {
      phaseTitle = 'CHAIN BUILD';
      phaseSub = `Etapa 1 (AP · ${st}) — Empilhando cartas na Corrente`;
      phaseTone = 'gold';
    } else if (st === 'q3') {
      phaseTitle = 'CHAIN RESOLVE';
      phaseSub = 'Etapa 1 (AP · q3) — Resolvendo em ordem LIFO (do topo à base)';
      phaseTone = 'cyan';
    } else {
      phaseTitle = 'SUMMON PHASE';
      phaseSub = `Etapa 1 (AP · ${st}) — Lendo monstros em campo`;
      phaseTone = 'cyan';
    }
  }

  // Tamanho adaptativo das cartas de monstro caso haja mais de 5 monstros no campo
  const maxFieldLen = Math.max(field1Cards.length, field2Cards.length, 3);
  const monsterCardSize: 'md' | 'sm' | 'xs' =
    maxFieldLen <= 5 ? 'md' : maxFieldLen <= 8 ? 'sm' : 'xs';

  const slotCount = Math.max(3, Math.min(maxFieldLen, 5));

  // LP visual temático
  const playerLp = isAtEnd && !result.accepted ? 0 : 4000;
  const rivalLp = isAtEnd && result.accepted ? 0 : 4000;

  // Carta que acabou de ser lida na Chain (destaque no centro da Spell/Trap Zone)
  const lastSym = !isStageAll ? current.pdaStep.symbolRead : null;
  const activeChainCardKind: 'M' | 'A' | 'E' | null =
    lastSym === 'M' || lastSym === 'm'
      ? 'M'
      : lastSym === 'A' || lastSym === 'a'
        ? 'A'
        : lastSym === 'E' || lastSym === 'e'
          ? 'E'
          : null;

  return (
    <div className="arena-wrapper">
      {/* ================== ARENA DE DUELO 3D (ESTILO DUEL LINKS) ================== */}
      <div className={`duel-arena tone-${phaseTone}`}>
        {/* Fundo Cósmico Estrelado */}
        <div className="arena-stars" aria-hidden="true" />
        <div className="arena-horizon-glow" aria-hidden="true" />

        {/* TOP HUD — RIVAL (CAMPO 2) */}
        <div className="arena-hud hud-top">
          <div className="hud-player">
            <div className="hud-avatar rival">
              <DuelistAvatar side="rival" />
            </div>
            <div className="hud-meta">
              <div className="hud-name-row">
                <span className="hud-name">RIVAL · CAMPO 2</span>
                <span className="hud-zone-tag">Monstros após "="</span>
              </div>
              <div className="lp-bar-wrap rival">
                <span className="lp-label">LP</span>
                <span className={`lp-value ${rivalLp === 0 ? 'lp-zero' : ''}`}>
                  {rivalLp}
                </span>
              </div>
            </div>
          </div>

          <div className="hud-stage-pills">
            <button
              type="button"
              className={`stage-pill ${!isStageAll ? 'current' : ''} ${
                result.pdaResult.accepted ? 'ok' : 'err'
              }`}
              onClick={() => {
                setPlaying(false);
                setFrameIdx(0);
              }}
              title="Ir para Etapa 1 (AP)"
            >
              <Layers size={13} />
              <span>1. AP (Chain)</span>
              <strong>{result.pdaResult.accepted ? '✓' : '✗'}</strong>
            </button>

            <button
              type="button"
              className={`stage-pill ${isStageAll ? 'current' : ''} ${
                result.lbaResult === null
                  ? 'skip'
                  : result.lbaResult.accepted
                    ? 'ok'
                    : 'err'
              }`}
              disabled={!result.lbaResult}
              onClick={() => {
                if (!result.lbaResult) return;
                setPlaying(false);
                setFrameIdx(pdaCount);
              }}
              title={
                result.lbaResult
                  ? 'Ir para Etapa 2 (ALL)'
                  : 'Etapa 2 não executada porque o AP rejeitou'
              }
            >
              <Cpu size={13} />
              <span>2. ALL (Espelho)</span>
              <strong>
                {result.lbaResult === null
                  ? '—'
                  : result.lbaResult.accepted
                    ? '✓'
                    : '✗'}
              </strong>
            </button>
          </div>
        </div>

        {/* CAMPO 3D EM PERSPECTIVA */}
        <div className="arena-stage-perspective">
          <div className="arena-board-3d">
            {/* ZONA DO RIVAL — CAMPO 2 */}
            <div className="field-half field-rival">
              <div className="field-zone-label">
                <span>CAMPO 2 (RIVAL)</span>
                {isStageAll && rightMarkerActive && (
                  <span className="boundary-ping">⊣ Borda Direita Fixa</span>
                )}
              </div>
              <div className="monster-zones-row">
                {field2Cards.length > 0
                  ? field2Cards.map((c, idx) => (
                      <div
                        key={`f2-${idx}`}
                        className={`card-zone monster-zone ${c.active ? 'zone-scanning' : ''} ${
                          c.error ? 'zone-error' : ''
                        }`}
                      >
                        <DuelCard
                          kind={(c.sym as DuelCardKind) || 'D'}
                          size={monsterCardSize}
                          active={c.active}
                          error={c.error}
                          matched={c.sym === 'X' || c.sym === 'Y'}
                        />
                        {c.active && isStageAll && current.lbaStep && (
                          <div className="scanner-tag">{current.lbaStep.state}</div>
                        )}
                      </div>
                    ))
                  : Array.from({ length: slotCount }).map((_, idx) => (
                      <div key={`f2-empty-${idx}`} className="card-zone monster-zone empty-slot">
                        <span className="slot-hint">M{idx + 1}</span>
                      </div>
                    ))}
              </div>
            </div>

            {/* FAIXA CENTRAL DA ARENA — PHASE BANNER + ESPELHO (=) */}
            <div className={`arena-center-banner tone-${phaseTone}`}>
              <div className="center-mirror-line">
                {isStageAll && (
                  <span className={`mirror-node ${leftMarkerActive ? 'ping' : ''}`} title="Marcador esquerdo fixo ⊢">
                    ⊢
                  </span>
                )}
                <div className="phase-text-block">
                  <div className="phase-title">{phaseTitle}</div>
                  <div className="phase-sub">{phaseSub}</div>
                </div>
                {isStageAll && (
                  <span
                    className={`mirror-node eq-node ${eqActive ? 'ping' : ''}`}
                    title="Divisor do Espelho Dimensional (=)"
                  >
                    =
                  </span>
                )}
                {isStageAll && (
                  <span className={`mirror-node ${rightMarkerActive ? 'ping' : ''}`} title="Marcador direito fixo ⊣">
                    ⊣
                  </span>
                )}
              </div>
            </div>

            {/* ZONA DO JOGADOR — CAMPO 1 + PILHA DA CHAIN */}
            <div className="field-half field-player">
              <div className="player-field-grid">
                {/* Coluna principal: Monstros do Campo 1 + Magia/Armadilha ativa */}
                <div className="player-zones-col">
                  <div className="field-zone-label">
                    <span>SEU CAMPO — CAMPO 1</span>
                    {isStageAll && leftMarkerActive && (
                      <span className="boundary-ping">⊢ Borda Esquerda Fixa</span>
                    )}
                  </div>
                  <div className="monster-zones-row">
                    {field1Cards.length > 0
                      ? field1Cards.map((c, idx) => (
                          <div
                            key={`f1-${idx}`}
                            className={`card-zone monster-zone ${c.active ? 'zone-scanning' : ''} ${
                              c.error ? 'zone-error' : ''
                            }`}
                          >
                            <DuelCard
                              kind={(c.sym as DuelCardKind) || 'D'}
                              size={monsterCardSize}
                              active={c.active}
                              error={c.error}
                              matched={c.sym === 'X' || c.sym === 'Y'}
                            />
                            {c.active && isStageAll && current.lbaStep && (
                              <div className="scanner-tag">{current.lbaStep.state}</div>
                            )}
                          </div>
                        ))
                      : Array.from({ length: slotCount }).map((_, idx) => (
                          <div key={`f1-empty-${idx}`} className="card-zone monster-zone empty-slot">
                            <span className="slot-hint">M{idx + 1}</span>
                          </div>
                        ))}
                  </div>

                  {/* Mini Spell/Trap Zone mostrando a carta de Chain sendo ativada/resolvida agora */}
                  {!isStageAll && (isActivatingChain || isResolvingChain || activeChainCardKind) && (
                    <div className="active-chain-spotlight">
                      <span className="spotlight-label">
                        {isResolvingChain ? 'RESOLVENDO (POP)' : 'ATIVANDO (PUSH)'}
                      </span>
                      {activeChainCardKind ? (
                        <DuelCard
                          kind={activeChainCardKind}
                          size="xs"
                          active
                          badge={lastSym ?? undefined}
                        />
                      ) : (
                        <span className="mono" style={{ fontSize: '0.78rem', color: '#93c5fd' }}>
                          {current.pdaStep.symbolRead ?? '—'}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Coluna Direita: PILHA DA CHAIN (LIFO) estilo Zona de Deck/Chain */}
                <div className={`arena-chain-tower ${isResolvingChain ? 'resolving' : ''}`}>
                  <div className="chain-tower-header">
                    <span>PILHA (CHAIN)</span>
                    <span className="chain-count">{chainStackCards.length}</span>
                  </div>

                  <div className="chain-cards-stack">
                    {chainStackCards.length === 0 ? (
                      <div className="chain-empty-pedestal">
                        <span className="z0-badge">Z₀</span>
                        <small>Pilha vazia</small>
                      </div>
                    ) : (
                      chainStackCards.map((sym, idx) => {
                        const isTop = idx === chainStackCards.length - 1;
                        return (
                          <div
                            key={`${idx}-${sym}`}
                            className={`chain-stack-slot ${isTop ? 'is-top' : ''}`}
                            style={{ zIndex: idx + 1 }}
                          >
                            <DuelCard
                              kind={sym}
                              size="xs"
                              active={isTop && !isStageAll}
                              chainLink={idx + 1}
                            />
                          </div>
                        );
                      })
                    )}
                  </div>
                  {chainStackCards.length > 0 && <div className="z0-floor">Base Z₀</div>}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM HUD — JOGADOR (CAMPO 1) + CARTAS NA MÃO (LEGENDA VISUAL) */}
        <div className="arena-hud hud-bottom">
          <div className="hand-legend" title="Cartas do Duelo — Legenda Visual">
            <div className="hand-card-fan">
              <DuelCard kind="M" size="xs" title="M / m = Magia (empilha M, resolve m)" />
              <DuelCard kind="A" size="xs" title="A / a = Armadilha (empilha A, resolve a)" />
              <DuelCard kind="E" size="xs" title="E / e = Efeito (empilha E, resolve e)" />
              <DuelCard kind="D" size="xs" title="D = Dragão (pareado vira X no ALL)" />
              <DuelCard kind="G" size="xs" title="G = Guerreiro (pareado vira Y no ALL)" />
            </div>
            <span className="hand-caption">Cartas do Alfabeto (passe o mouse)</span>
          </div>

          <div className="hud-player player-right">
            <div className="hud-meta align-right">
              <div className="hud-name-row right">
                <span className="hud-zone-tag">Monstros antes de "="</span>
                <span className="hud-name">DUELISTA · CAMPO 1</span>
              </div>
              <div className="lp-bar-wrap player">
                <span className="lp-label">LP</span>
                <span className={`lp-value ${playerLp === 0 ? 'lp-zero' : ''}`}>
                  {playerLp}
                </span>
              </div>
            </div>
            <div className="hud-avatar player">
              <DuelistAvatar side="player" />
            </div>
          </div>
        </div>
      </div>

      {/* ================== PAINEL UNIFICADO DE CONTROLE E NARRADOR ================== */}
      <div className="duel-deck-console">
        {/* Linha 1: Controles de Animação + Etapa */}
        <div className="console-toolbar">
          <div className="controls-group">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setPlaying(false);
                setFrameIdx(0);
              }}
              disabled={frameIdx === 0}
              title="Voltar ao passo 0"
            >
              <RotateCcw size={14} /> Início
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setPlaying(false);
                setFrameIdx((i) => Math.max(0, i - 1));
              }}
              disabled={frameIdx === 0}
            >
              <ChevronLeft size={14} /> Anterior
            </button>
            <button
              type="button"
              className="btn btn-sm btn-duel-play"
              onClick={() => {
                if (frameIdx >= maxFrame) setFrameIdx(0);
                setPlaying((p) => !p);
              }}
              disabled={maxFrame === 0}
            >
              {playing ? <Pause size={14} /> : <Play size={14} />}
              {playing ? 'Pausar' : 'Animar Duelo'}
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setPlaying(false);
                setFrameIdx((i) => Math.min(maxFrame, i + 1));
              }}
              disabled={frameIdx >= maxFrame}
            >
              Próximo <ChevronRight size={14} />
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setPlaying(false);
                setFrameIdx(maxFrame);
              }}
              disabled={frameIdx >= maxFrame}
            >
              <SkipForward size={14} /> Final
            </button>
            <span className="step-counter">
              {isStageAll
                ? `ALL · Passo ${current.stageStep}/${(result.lbaResult?.trace.length ?? 1) - 1}`
                : `AP · Passo ${current.stageStep}/${pdaCount - 1}`}
            </span>
          </div>

          <div className="controls-group">
            <select
              value={speedMs}
              onChange={(e) => setSpeedMs(Number(e.target.value))}
              className="btn btn-sm"
              style={{ background: '#070b18' }}
              aria-label="Velocidade da animação"
            >
              <option value={950}>Lenta</option>
              <option value={520}>Normal</option>
              <option value={180}>Rápida</option>
            </select>
            <button
              type="button"
              className={`btn btn-sm ${showTraceTable ? 'btn-gold' : ''}`}
              onClick={() => setShowTraceTable((s) => !s)}
            >
              <Table2 size={14} />
              {showTraceTable ? 'Ocultar Rastreamento Formal' : 'Rastreamento Formal (Tabela)'}
            </button>
          </div>
        </div>

        {/* Linha 2: Narrador em 1 linha simples + Regra Formal */}
        <div className="narrator-strip">
          <div className="narrator-state-badge">
            <span className="narrator-machine">{isStageAll ? 'ALL · M₂' : 'AP · M₁'}</span>
            <strong>{isStageAll && current.lbaStep ? current.lbaStep.state : current.pdaStep.state}</strong>
          </div>
          <div className="narrator-body">
            <div className="narrator-action">
              {isStageAll && current.lbaStep ? current.lbaStep.action : current.pdaStep.action}
            </div>
            <div className="narrator-sub">
              {isStageAll && current.lbaStep
                ? LBA_STATE_DESCRIPTIONS[current.lbaStep.state]
                : PDA_STATE_DESCRIPTIONS[current.pdaStep.state]}
            </div>
          </div>
          <div className="narrator-rule mono">
            {isStageAll && current.lbaStep
              ? current.lbaStep.transitionRule
              : current.pdaStep.transitionRule}
          </div>
        </div>

        {/* Linha 3: Fita Compacta (Entrada do AP OU Fita Limitada do ALL com ⊢ e ⊣) */}
        <div className="compact-tape-bar">
          <div className="compact-tape-label">
            {isStageAll && result.lbaResult ? (
              <>
                <Lock size={13} />
                <span>
                  Fita Limitada do ALL ({result.lbaResult.writableCells} células graváveis + bordas fixas ⊢ ⊣)
                </span>
              </>
            ) : (
              <>
                <Layers size={13} />
                <span>
                  Entrada do AP · Pilha (topo → base):{' '}
                  <strong className="mono">{formatStackTopFirst(current.pdaStep.stack)}</strong>
                </span>
              </>
            )}
          </div>

          <div className="compact-tape-scroll">
            {isStageAll && current.lbaStep ? (
              <div className="compact-tape-cells">
                {current.lbaStep.tape.map((cell, idx) => {
                  const isBoundary = cell === LEFT_MARKER || cell === RIGHT_MARKER;
                  const isHead = idx === current.lbaStep!.head;
                  const info = SYMBOL_INFO[cell];
                  return (
                    <div
                      key={idx}
                      className={`mini-cell ${info ? `cat-${info.category}` : ''} ${
                        isBoundary ? 'is-boundary' : ''
                      } ${isHead ? 'is-head' : ''}`}
                      title={info ? `${info.label}: ${info.description}` : cell}
                    >
                      {cell}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="compact-tape-cells">
                {result.input.length === 0 ? (
                  <span className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                    (entrada vazia ε)
                  </span>
                ) : (
                  <>
                    {result.input.split('').map((ch, idx) => {
                      const info = SYMBOL_INFO[ch];
                      const isHead = idx === current.pdaStep.position;
                      const isDone = idx < current.pdaStep.position;
                      return (
                        <div
                          key={idx}
                          className={`mini-cell ${info ? `cat-${info.category}` : ''} ${
                            isHead ? 'is-head' : ''
                          } ${isDone ? 'is-consumed' : ''}`}
                          title={info ? `${info.label}: ${info.description}` : `Símbolo inválido '${ch}'`}
                        >
                          {ch}
                        </div>
                      );
                    })}
                    <div
                      className={`mini-cell mini-eof ${
                        current.pdaStep.position >= result.input.length ? 'is-head' : ''
                      }`}
                    >
                      FIM
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Tabela de Rastreamento Formal (OCULTA por padrão — abre em 1 clique para o professor) */}
        {showTraceTable && (
          <div className="trace-drawer">
            <div className="trace-drawer-header">
              <span>
                {isStageAll
                  ? `Tabela de Rastreamento Formal — Etapa 2: ALL (${result.lbaResult?.stepsCount ?? 0} passos)`
                  : `Tabela de Rastreamento Formal — Etapa 1: AP (${result.pdaResult.stepsCount} transições)`}
              </span>
              <small>Clique em qualquer linha para saltar para aquele passo na Arena</small>
            </div>

            {isStageAll && result.lbaResult ? (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Passo</th>
                      <th>Estado</th>
                      <th>Cabeçote</th>
                      <th>Fita Limitada</th>
                      <th>Transição δ₂</th>
                      <th>Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.lbaResult.trace.map((row, idx) => (
                      <tr
                        key={row.step}
                        className={current.stageStep === idx ? 'current-row' : ''}
                        onClick={() => {
                          setPlaying(false);
                          setFrameIdx(pdaCount + idx);
                        }}
                        style={{ cursor: 'pointer' }}
                      >
                        <td className="mono">{row.step}</td>
                        <td className="mono" style={{ color: 'var(--gold-soft)' }}>{row.state}</td>
                        <td className="mono">{row.head}</td>
                        <td className="mono">{formatTapeWithHead(row.tape, row.head)}</td>
                        <td className="mono">{row.transitionRule}</td>
                        <td>{row.action}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Passo</th>
                      <th>Estado</th>
                      <th>Pos.</th>
                      <th>Lido</th>
                      <th>Pilha (topo → base)</th>
                      <th>Transição δ₁</th>
                      <th>Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.pdaResult.trace.map((row, idx) => (
                      <tr
                        key={row.step}
                        className={!isStageAll && current.stageStep === idx ? 'current-row' : ''}
                        onClick={() => {
                          setPlaying(false);
                          setFrameIdx(idx);
                        }}
                        style={{ cursor: 'pointer' }}
                      >
                        <td className="mono">{row.step}</td>
                        <td className="mono" style={{ color: 'var(--gold-soft)' }}>{row.state}</td>
                        <td className="mono">{row.position}</td>
                        <td className="mono">{row.symbolRead ?? '—'}</td>
                        <td className="mono">{formatStackTopFirst(row.stack)}</td>
                        <td className="mono">{row.transitionRule}</td>
                        <td>{row.action}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
