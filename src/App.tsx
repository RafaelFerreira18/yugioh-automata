import { useMemo, useState } from 'react';
import {
  BookOpen,
  Cpu,
  FlaskConical,
  Play,
  Swords,
} from 'lucide-react';
import { runLba } from './core/lba';
import { runPda } from './core/pda';
import { runPipeline } from './core/pipeline';
import { INTEGRATION_TEST_CASES } from './core/testCases';
import { DuelArena } from './components/DuelArena';
import { FormalSpecView } from './components/FormalSpecView';
import { LbaVisualizer } from './components/LbaVisualizer';
import { PdaVisualizer } from './components/PdaVisualizer';
import { TestSuiteView } from './components/TestSuiteView';

type TabKey = 'pipeline' | 'isolated' | 'spec' | 'tests';

const PRESET_SHORT_LABELS: Record<string, string> = {
  'INT-1': 'Jogada Válida (AP✓ ALL✓)',
  'INT-2': 'Erro na Chain (AP✗)',
  'INT-3': 'Espelho Quebrado (ALL✗)',
  'INT-ERR': 'Carta Ilegal (Léxico)',
};

export function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('pipeline');

  // Fluxo completo (2 etapas)
  const [pipelineInput, setPipelineInput] = useState(INTEGRATION_TEST_CASES[0].input);
  const [submittedPipelineInput, setSubmittedPipelineInput] = useState(
    INTEGRATION_TEST_CASES[0].input,
  );

  // Módulos isolados
  const [isolatedModule, setIsolatedModule] = useState<'AP' | 'ALL'>('AP');
  const [pdaIsolatedInput, setPdaIsolatedInput] = useState('[MAEMA:ameam]|DGGD=DGGD');
  const [lbaIsolatedInput, setLbaIsolatedInput] = useState('DGGD=DGGD');

  const pipelineResult = useMemo(
    () => runPipeline(submittedPipelineInput),
    [submittedPipelineInput],
  );

  const isolatedPdaResult = useMemo(
    () => runPda(pdaIsolatedInput),
    [pdaIsolatedInput],
  );

  const isolatedLbaResult = useMemo(
    () => runLba(lbaIsolatedInput),
    [lbaIsolatedInput],
  );

  const handlePipelineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedPipelineInput(pipelineInput);
  };

  const loadPreset = (value: string) => {
    setPipelineInput(value);
    setSubmittedPipelineInput(value);
  };

  return (
    <div className="app-shell">
      {/* Barra Superior Compacta estilo Game HUD */}
      <header className="topbar">
        <div className="brand-block">
          <div className="brand-emblem" aria-hidden="true">
            <svg viewBox="0 0 36 36" width="28" height="28">
              <polygon
                points="18,3 33,31 3,31"
                fill="rgba(250, 204, 21, 0.16)"
                stroke="#facc15"
                strokeWidth="2.2"
              />
              <circle cx="18" cy="21" r="4.2" fill="none" stroke="#38bdf8" strokeWidth="1.8" />
              <circle cx="18" cy="21" r="1.6" fill="#facc15" />
            </svg>
          </div>
          <div>
            <h1 className="brand-title">YU-GI-OH! DUEL AUTOMATA</h1>
            <p className="brand-sub">AP (Chain LIFO) + ALL (Espelho Dimensional)</p>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Navegação principal">
          <button
            className={`nav-tab ${activeTab === 'pipeline' ? 'active' : ''}`}
            onClick={() => setActiveTab('pipeline')}
          >
            <Swords size={15} /> Arena de Duelo
          </button>
          <button
            className={`nav-tab ${activeTab === 'isolated' ? 'active' : ''}`}
            onClick={() => setActiveTab('isolated')}
          >
            <Cpu size={15} /> AP / ALL Isolados
          </button>
          <button
            className={`nav-tab ${activeTab === 'spec' ? 'active' : ''}`}
            onClick={() => setActiveTab('spec')}
          >
            <BookOpen size={15} /> GLC &amp; Transições
          </button>
          <button
            className={`nav-tab ${activeTab === 'tests' ? 'active' : ''}`}
            onClick={() => setActiveTab('tests')}
          >
            <FlaskConical size={15} /> 37 Testes
          </button>
        </nav>
      </header>

      {/* ABA 1: ARENA DE DUELO (FLUXO COMPLETO EM 2 ETAPAS) */}
      {activeTab === 'pipeline' && (
        <div>
          {/* Barra compacta de entrada da jogada + cenários rápidos */}
          <section className="duel-input-strip">
            <form onSubmit={handlePipelineSubmit} className="duel-form">
              <div className="duel-input-wrap">
                <span className="input-prefix">JOGADA</span>
                <input
                  type="text"
                  className="duel-input"
                  value={pipelineInput}
                  onChange={(e) => setPipelineInput(e.target.value)}
                  placeholder="Ex.: [MAEMA:ameam]|DGGD=DGGD"
                  aria-label="Cadeia de entrada do duelo"
                />
                <span className="input-len mono">{pipelineInput.length}c</span>
              </div>
              <button type="submit" className="btn btn-gold">
                <Play size={15} /> Duelar
              </button>
            </form>

            <div className="preset-pills">
              {INTEGRATION_TEST_CASES.map((tc) => {
                const isSelected = submittedPipelineInput === tc.input;
                const tone =
                  tc.expectedDecision === 'ACCEPTED'
                    ? 'ok'
                    : tc.expectedDecision === 'LEXICAL_ERROR'
                      ? 'warn'
                      : 'err';
                return (
                  <button
                    key={tc.id}
                    type="button"
                    className={`preset-chip tone-${tone} ${isSelected ? 'selected' : ''}`}
                    onClick={() => loadPreset(tc.input)}
                    title={`${tc.input} — ${tc.rule}`}
                  >
                    {PRESET_SHORT_LABELS[tc.id] ?? tc.id}
                  </button>
                );
              })}
            </div>
          </section>

          {/* A ARENA DE DUELO 3D VISUAL */}
          <DuelArena result={pipelineResult} />
        </div>
      )}

      {/* ABA 2: MÓDULOS ISOLADOS */}
      {activeTab === 'isolated' && (
        <div>
          <section className="panel compact-panel">
            <div className="panel-header" style={{ marginBottom: 12 }}>
              <h2 className="panel-title">Teste Isolado (Arguição do Professor)</h2>
              <div className="controls-group">
                <button
                  className={`btn btn-sm ${isolatedModule === 'AP' ? 'btn-gold' : ''}`}
                  onClick={() => setIsolatedModule('AP')}
                >
                  Só Etapa 1 — AP (M₁)
                </button>
                <button
                  className={`btn btn-sm ${isolatedModule === 'ALL' ? 'btn-gold' : ''}`}
                  onClick={() => setIsolatedModule('ALL')}
                >
                  Só Etapa 2 — ALL (M₂)
                </button>
              </div>
            </div>

            {isolatedModule === 'AP' ? (
              <div>
                <div className="input-row">
                  <input
                    type="text"
                    className="duel-input"
                    value={pdaIsolatedInput}
                    onChange={(e) => setPdaIsolatedInput(e.target.value)}
                    placeholder="Cadeia sobre Σ₁ = {[, ], M, A, E, :, m, a, e, |, D, G, =}"
                  />
                </div>
                <div className="preset-row">
                  <span className="preset-label">Exemplos rápidos:</span>
                  <button className="btn btn-sm" onClick={() => setPdaIsolatedInput('[M:m]|D=D')}>
                    Mínimo aceito
                  </button>
                  <button className="btn btn-sm" onClick={() => setPdaIsolatedInput('')}>
                    Entrada vazia (ε)
                  </button>
                  <button
                    className="btn btn-sm"
                    onClick={() => setPdaIsolatedInput('[EMAM:mame]|GGDD=DGDG')}
                  >
                    AP aceita (campos ≠)
                  </button>
                  <button
                    className="btn btn-sm"
                    onClick={() => setPdaIsolatedInput('[MAEMA:amea]|DGGD=DGGD')}
                  >
                    Faltou desempilhar M
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="input-row">
                  <input
                    type="text"
                    className="duel-input"
                    value={lbaIsolatedInput}
                    onChange={(e) => setLbaIsolatedInput(e.target.value)}
                    placeholder="Cadeia sobre Σ₂ = {D, G, =}"
                  />
                </div>
                <div className="preset-row">
                  <span className="preset-label">Exemplos rápidos:</span>
                  <button className="btn btn-sm" onClick={() => setLbaIsolatedInput('D=D')}>
                    Mínimo aceito (D=D)
                  </button>
                  <button className="btn btn-sm" onClick={() => setLbaIsolatedInput('')}>
                    Entrada vazia (ε)
                  </button>
                  <button
                    className="btn btn-sm"
                    onClick={() => setLbaIsolatedInput('DGDDGDDGD=DGDDGDDGD')}
                  >
                    19 chars aceito
                  </button>
                  <button className="btn btn-sm" onClick={() => setLbaIsolatedInput('DGGD=DGDG')}>
                    Ordem trocada (rejeita)
                  </button>
                  <button className="btn btn-sm" onClick={() => setLbaIsolatedInput('DGGZ=DGGZ')}>
                    Símbolo inválido (Z)
                  </button>
                </div>
              </div>
            )}
          </section>

          {isolatedModule === 'AP' ? (
            <PdaVisualizer result={isolatedPdaResult} title="Módulo Isolado — AP (M₁ · Chain LIFO)" />
          ) : (
            <LbaVisualizer result={isolatedLbaResult} title="Módulo Isolado — ALL (M₂ · Espelho Dimensional)" />
          )}
        </div>
      )}

      {/* ABA 3: ESPECIFICAÇÃO FORMAL */}
      {activeTab === 'spec' && <FormalSpecView />}

      {/* ABA 4: BATERIA DE TESTES */}
      {activeTab === 'tests' && (
        <TestSuiteView
          onOpenInPipeline={(input) => {
            loadPreset(input);
            setActiveTab('pipeline');
          }}
          onOpenInModule={(mod, input) => {
            setIsolatedModule(mod);
            if (mod === 'AP') setPdaIsolatedInput(input);
            else setLbaIsolatedInput(input);
            setActiveTab('isolated');
          }}
        />
      )}
    </div>
  );
}

export default App;
