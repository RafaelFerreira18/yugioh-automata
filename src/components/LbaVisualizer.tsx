import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  Lock,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Table2,
} from 'lucide-react';
import { LEFT_MARKER, RIGHT_MARKER, SYMBOL_INFO } from '../core/alphabet';
import {
  formatTapeWithHead,
  LBA_STATE_DESCRIPTIONS,
  type LbaResult,
} from '../core/lba';
import { DuelCard, type DuelCardKind } from './DuelCard';

interface LbaVisualizerProps {
  result: LbaResult;
  title?: string;
}

export function LbaVisualizer({
  result,
  title = 'Autômato Linearmente Limitado (ALL · M₂)',
}: LbaVisualizerProps) {
  const maxStep = Math.max(0, result.trace.length - 1);
  const [stepIndex, setStepIndex] = useState(maxStep);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(380);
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

  return (
    <section className="panel">
      <div className="panel-header">
        <h2 className="panel-title">
          <Cpu size={19} />
          {title}
        </h2>
        <div className="controls-group">
          <span className="pill-badge">
            <Lock size={13} />
            {result.writableCells} graváveis + 2 bordas fixas (⊢, ⊣)
          </span>
          {result.lexicalError ? (
            <span className="badge-err">Erro Léxico</span>
          ) : result.accepted ? (
            <span className="badge-ok">ALL ACEITOU ({result.stepsCount} passos)</span>
          ) : (
            <span className="badge-err">ALL REJEITOU ({result.stepsCount} passos)</span>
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
            <option value={800}>Lenta</option>
            <option value={380}>Normal</option>
            <option value={130}>Rápida</option>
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
          <span className="narrator-machine">ALL · M₂</span>
          <strong>{current.state}</strong>
        </div>
        <div className="narrator-body">
          <div className="narrator-action">{current.action}</div>
          <div className="narrator-sub">{LBA_STATE_DESCRIPTIONS[current.state]}</div>
        </div>
        <div className="narrator-rule mono">{current.transitionRule}</div>
      </div>

      {/* Fita Limitada Visual com Cartas Yu-Gi-Oh! */}
      <div className="tape-scroll lba-cards-tape">
        <div className="tape-row" style={{ alignItems: 'center' }}>
          {current.tape.map((cell, idx) => {
            const isBoundary = cell === LEFT_MARKER || cell === RIGHT_MARKER;
            const isHead = idx === current.head;
            const isCard = cell === 'D' || cell === 'G' || cell === 'X' || cell === 'Y';
            const isErr = current.status === 'rejected' && isHead;
            const info = SYMBOL_INFO[cell];

            return (
              <div key={idx} className="tape-cell-wrap">
                <span className="tape-index">{isBoundary ? 'FIXA' : `#${idx}`}</span>
                {isCard ? (
                  <DuelCard
                    kind={cell as DuelCardKind}
                    size="sm"
                    active={isHead}
                    error={isErr}
                    matched={cell === 'X' || cell === 'Y'}
                  />
                ) : (
                  <div
                    className={`tape-cell ${info ? `cat-${info.category}` : ''} ${
                      isHead ? 'active-head' : ''
                    }`}
                    style={{ height: 84 }}
                    title={info ? `${info.label}: ${info.description}` : cell}
                  >
                    {cell}
                  </div>
                )}
                <div className="head-pointer">{isHead ? `▲ ${current.state}` : ''}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
        <strong>Veredito:</strong> {result.reason}
      </div>

      {/* Tabela completa de rastreamento (opcional) */}
      {showTable && (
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
                  <td className="mono">{row.head}</td>
                  <td className="mono">{formatTapeWithHead(row.tape, row.head)}</td>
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
