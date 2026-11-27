import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Layers,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Table2,
} from 'lucide-react';
import { SYMBOL_INFO } from '../core/alphabet';
import {
  formatStackTopFirst,
  PDA_STATE_DESCRIPTIONS,
  type PdaResult,
} from '../core/pda';
import { DuelCard } from './DuelCard';

interface PdaVisualizerProps {
  result: PdaResult;
  title?: string;
}

export function PdaVisualizer({
  result,
  title = 'Autômato de Pilha Determinístico (AP · M₁)',
}: PdaVisualizerProps) {
  const maxStep = Math.max(0, result.trace.length - 1);
  const [stepIndex, setStepIndex] = useState(maxStep);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(550);
  const [showTable, setShowTable] = useState(false);

  const current = result.trace[Math.min(stepIndex, maxStep)];

  useEffect(() => {
    setStepIndex(maxStep);
    setPlaying(false);
  }, [result, maxStep]);

  useEffect(() => {
    if (!playing) return;
    if (stepIndex >= maxStep) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, maxStep));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [playing, stepIndex, maxStep, speedMs]);

  const chars = result.input.split('');
  const chainCards = current.stack.filter((s) => s !== 'Z0') as ('M' | 'A' | 'E')[];

  return (
    <section className="panel">
      <div className="panel-header">
        <h2 className="panel-title">
          <Layers size={19} />
          {title}
        </h2>
        <div className="controls-group">
          {result.lexicalError ? (
            <span className="badge-err">Erro Léxico</span>
          ) : result.accepted ? (
            <span className="badge-ok">AP ACEITOU ({result.stepsCount} transições)</span>
          ) : (
            <span className="badge-err">AP REJEITOU ({result.stepsCount} transições)</span>
          )}
        </div>
      </div>

      {/* Controles de reprodução */}
      <div className="controls-bar">
        <div className="controls-group">
          <button
            className="btn btn-sm"
            onClick={() => {
              setPlaying(false);
              setStepIndex(0);
            }}
            disabled={stepIndex === 0}
          >
            <RotateCcw size={14} /> Início
          </button>
          <button
            className="btn btn-sm"
            onClick={() => {
              setPlaying(false);
              setStepIndex((i) => Math.max(0, i - 1));
            }}
            disabled={stepIndex === 0}
          >
            <ChevronLeft size={14} /> Anterior
          </button>
          <button
            className="btn btn-sm btn-duel-play"
            onClick={() => {
              if (stepIndex >= maxStep) setStepIndex(0);
              setPlaying((p) => !p);
            }}
            disabled={maxStep === 0}
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            {playing ? 'Pausar' : 'Animar'}
          </button>
          <button
            className="btn btn-sm"
            onClick={() => {
              setPlaying(false);
              setStepIndex((i) => Math.min(maxStep, i + 1));
            }}
            disabled={stepIndex >= maxStep}
          >
            Próximo <ChevronRight size={14} />
          </button>
          <button
            className="btn btn-sm"
            onClick={() => {
              setPlaying(false);
              setStepIndex(maxStep);
            }}
            disabled={stepIndex >= maxStep}
          >
            <SkipForward size={14} /> Final
          </button>
          <span className="step-counter">
            Passo {stepIndex} / {maxStep}
          </span>
        </div>

        <div className="controls-group">
          <select
            value={speedMs}
            onChange={(e) => setSpeedMs(Number(e.target.value))}
            className="btn btn-sm"
            style={{ background: '#070b18' }}
          >
            <option value={950}>Lenta</option>
            <option value={550}>Normal</option>
            <option value={220}>Rápida</option>
          </select>
          <button
            className={`btn btn-sm ${showTable ? 'btn-gold' : ''}`}
            onClick={() => setShowTable((s) => !s)}
          >
            <Table2 size={14} /> {showTable ? 'Ocultar Tabela' : 'Ver Rastreamento'}
          </button>
        </div>
      </div>

      {/* Narrador limpo em 1 linha */}
      <div className="narrator-strip" style={{ marginBottom: 16 }}>
        <div className="narrator-state-badge">
          <span className="narrator-machine">AP · M₁</span>
          <strong>{current.state}</strong>
        </div>
        <div className="narrator-body">
          <div className="narrator-action">{current.action}</div>
          <div className="narrator-sub">{PDA_STATE_DESCRIPTIONS[current.state]}</div>
        </div>
        <div className="narrator-rule mono">{current.transitionRule}</div>
      </div>

      {/* Área visual: Fita de Entrada + Pilha de Cartas Reais */}
      <div className="pda-layout">
        <div>
          <div className="compact-tape-label" style={{ marginBottom: 8 }}>
            Fita de Entrada do AP · Pilha (topo → base):{' '}
            <strong className="mono">{formatStackTopFirst(current.stack)}</strong>
          </div>
          <div className="tape-scroll">
            {chars.length === 0 ? (
              <div className="mono" style={{ color: 'var(--text-muted)', padding: 10 }}>
                (cadeia vazia ε)
              </div>
            ) : (
              <div className="tape-row">
                {chars.map((ch, idx) => {
                  const info = SYMBOL_INFO[ch];
                  const catClass = info ? `cat-${info.category}` : '';
                  const isCurrent = idx === current.position;
                  const isConsumed = idx < current.position;
                  return (
                    <div key={idx} className="tape-cell-wrap">
                      <span className="tape-index">{idx}</span>
                      <div
                        className={`tape-cell ${catClass} ${isCurrent ? 'active-head' : ''} ${
                          isConsumed ? 'consumed' : ''
                        }`}
                        title={info ? `${info.label}: ${info.description}` : `Símbolo inválido '${ch}'`}
                      >
                        {ch}
                      </div>
                      <div className="head-pointer">{isCurrent ? '▲' : ''}</div>
                    </div>
                  );
                })}
                <div className="tape-cell-wrap">
                  <span className="tape-index">EOF</span>
                  <div
                    className={`tape-cell ${current.position >= chars.length ? 'active-head' : ''}`}
                    style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}
                  >
                    FIM
                  </div>
                  <div className="head-pointer">
                    {current.position >= chars.length ? '▲' : ''}
                  </div>
                </div>
              </div>
            )}
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            <strong>Veredito:</strong> {result.reason}
          </div>
        </div>

        {/* Pilha Visual com Cartas Yu-Gi-Oh! */}
        <div className="arena-chain-tower standalone-tower">
          <div className="chain-tower-header">
            <span>PILHA (THE CHAIN)</span>
            <span className="chain-count">{chainCards.length}</span>
          </div>
          <div className="chain-cards-stack">
            {chainCards.length === 0 ? (
              <div className="chain-empty-pedestal">
                <span className="z0-badge">Z₀</span>
                <small>Base da Pilha</small>
              </div>
            ) : (
              chainCards.map((sym, idx) => {
                const isTop = idx === chainCards.length - 1;
                return (
                  <div
                    key={`${idx}-${sym}`}
                    className={`chain-stack-slot ${isTop ? 'is-top' : ''}`}
                    style={{ zIndex: idx + 1 }}
                  >
                    <DuelCard kind={sym} size="sm" active={isTop} chainLink={idx + 1} />
                  </div>
                );
              })
            )}
          </div>
          {chainCards.length > 0 && <div className="z0-floor">Base Z₀</div>}
        </div>
      </div>

      {/* Tabela completa de rastreamento (opcional) */}
      {showTable && (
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
              {result.trace.map((row, idx) => (
                <tr
                  key={row.step}
                  className={idx === stepIndex ? 'current-row' : ''}
                  onClick={() => {
                    setPlaying(false);
                    setStepIndex(idx);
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
    </section>
  );
}
