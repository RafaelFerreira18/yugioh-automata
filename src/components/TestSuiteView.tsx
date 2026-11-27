import { CheckCircle2, ExternalLink, FlaskConical, XCircle } from 'lucide-react';
import { runLba } from '../core/lba';
import { runPda } from '../core/pda';
import { runPipeline } from '../core/pipeline';
import {
  INTEGRATION_TEST_CASES,
  INVALID_ALPHABET_LBA_CASE,
  LBA_TEST_CASES,
  PDA_TEST_CASES,
} from '../core/testCases';

interface TestSuiteViewProps {
  onOpenInPipeline: (input: string) => void;
  onOpenInModule: (module: 'AP' | 'ALL', input: string) => void;
}

export function TestSuiteView({
  onOpenInPipeline,
  onOpenInModule,
}: TestSuiteViewProps) {
  const pdaRuns = PDA_TEST_CASES.map((tc) => {
    const res = runPda(tc.input);
    return { tc, res, pass: res.accepted === tc.expected && !res.lexicalError };
  });

  const lbaRuns = LBA_TEST_CASES.map((tc) => {
    const res = runLba(tc.input);
    return { tc, res, pass: res.accepted === tc.expected && !res.lexicalError };
  });

  const integrationRuns = INTEGRATION_TEST_CASES.map((tc) => {
    const res = runPipeline(tc.input);
    const pass =
      res.decision === tc.expectedDecision &&
      res.pdaResult.accepted === tc.expectedPda &&
      (tc.expectedLba === null
        ? res.lbaResult === null
        : res.lbaResult?.accepted === tc.expectedLba);
    return { tc, res, pass };
  });

  const lbaInvalidRun = runLba(INVALID_ALPHABET_LBA_CASE.input);
  const lbaInvalidPass = lbaInvalidRun.lexicalError && !lbaInvalidRun.accepted;

  const totalTests =
    pdaRuns.length + lbaRuns.length + integrationRuns.length + 1;
  const totalPassed =
    pdaRuns.filter((r) => r.pass).length +
    lbaRuns.filter((r) => r.pass).length +
    integrationRuns.filter((r) => r.pass).length +
    (lbaInvalidPass ? 1 : 0);

  return (
    <div>
      <div className="summary-cards">
        <div className="summary-card">
          <div className="meta-label">Total Executado Ao Vivo</div>
          <div className="big-num">
            {totalPassed} / {totalTests}
          </div>
          <div style={{ fontSize: '0.78rem', color: '#4ade80', marginTop: 4 }}>
            {totalPassed === totalTests ? '100% aprovados' : 'Há falhas'}
          </div>
        </div>
        <div className="summary-card">
          <div className="meta-label">Módulo AP (M₁)</div>
          <div className="big-num">{pdaRuns.length} casos</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
            8 aceitas + 8 rejeitadas (com casos-limite)
          </div>
        </div>
        <div className="summary-card">
          <div className="meta-label">Módulo ALL (M₂)</div>
          <div className="big-num">{lbaRuns.length} casos</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
            8 aceitas + 8 rejeitadas (com casos-limite)
          </div>
        </div>
        <div className="summary-card">
          <div className="meta-label">Integração + Erro Léxico</div>
          <div className="big-num">{integrationRuns.length + 1} casos</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
            3 fluxos completos (≥18 chars) + símbolos inválidos
          </div>
        </div>
      </div>

      {/* Integração */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">
            <FlaskConical size={20} />
            Testes de Integração (Fluxo Completo em 2 Etapas) + Erro Léxico
          </h2>
        </div>
        <div className="table-wrap" style={{ maxHeight: 'none' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Entrada</th>
                <th>Tam.</th>
                <th>Esperado</th>
                <th>Obtido</th>
                <th>Regra Verificada / Mensagem</th>
                <th>Ação</th>
              </tr>
            </thead>
            <tbody>
              {integrationRuns.map(({ tc, res, pass }) => (
                <tr key={tc.id}>
                  <td className="mono">{tc.id}</td>
                  <td className="mono">{tc.input}</td>
                  <td className="mono">{tc.input.length}</td>
                  <td className="mono">{tc.expectedDecision}</td>
                  <td>
                    <span className={pass ? 'badge-ok' : 'badge-err'}>
                      {pass ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                      {res.decision}
                    </span>
                  </td>
                  <td>
                    <div>{tc.rule}</div>
                    {res.decision === 'LEXICAL_ERROR' && (
                      <div className="mono" style={{ fontSize: '0.76rem', color: '#f87171', marginTop: 4 }}>
                        {res.summary}
                      </div>
                    )}
                  </td>
                  <td>
                    <button
                      className="btn btn-sm"
                      onClick={() => onOpenInPipeline(tc.input)}
                    >
                      <ExternalLink size={12} /> Simular
                    </button>
                  </td>
                </tr>
              ))}
              <tr>
                <td className="mono">{INVALID_ALPHABET_LBA_CASE.id}</td>
                <td className="mono">{INVALID_ALPHABET_LBA_CASE.input}</td>
                <td className="mono">{INVALID_ALPHABET_LBA_CASE.input.length}</td>
                <td className="mono">LEXICAL_ERROR (ALL)</td>
                <td>
                  <span className={lbaInvalidPass ? 'badge-ok' : 'badge-err'}>
                    {lbaInvalidPass ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                    LEXICAL_ERROR
                  </span>
                </td>
                <td>
                  <div>{INVALID_ALPHABET_LBA_CASE.rule}</div>
                  <div className="mono" style={{ fontSize: '0.76rem', color: '#f87171', marginTop: 4 }}>
                    {lbaInvalidRun.errorMessage}
                  </div>
                </td>
                <td>
                  <button
                    className="btn btn-sm"
                    onClick={() => onOpenInModule('ALL', INVALID_ALPHABET_LBA_CASE.input)}
                  >
                    <ExternalLink size={12} /> Simular
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* AP Isolado */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Módulo AP Isolado — 8 Aceitas e 8 Rejeitadas</h2>
        </div>
        <div className="table-wrap" style={{ maxHeight: 420 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Entrada</th>
                <th>Esperado</th>
                <th>Obtido</th>
                <th>Regra Verificada</th>
                <th>Ação</th>
              </tr>
            </thead>
            <tbody>
              {pdaRuns.map(({ tc, res, pass }) => (
                <tr key={tc.id}>
                  <td className="mono">{tc.id}</td>
                  <td className="mono">{tc.input === '' ? 'ε (vazia)' : tc.input}</td>
                  <td className="mono">{tc.expected ? 'ACEITA' : 'REJEITA'}</td>
                  <td>
                    <span className={pass ? 'badge-ok' : 'badge-err'}>
                      {res.accepted ? 'ACEITA' : 'REJEITA'}
                    </span>
                  </td>
                  <td>{tc.rule}</td>
                  <td>
                    <button
                      className="btn btn-sm"
                      onClick={() => onOpenInModule('AP', tc.input)}
                    >
                      <ExternalLink size={12} /> Ver AP
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ALL Isolado */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Módulo ALL Isolado — 8 Aceitas e 8 Rejeitadas</h2>
        </div>
        <div className="table-wrap" style={{ maxHeight: 420 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Entrada</th>
                <th>Esperado</th>
                <th>Obtido</th>
                <th>Regra Verificada</th>
                <th>Ação</th>
              </tr>
            </thead>
            <tbody>
              {lbaRuns.map(({ tc, res, pass }) => (
                <tr key={tc.id}>
                  <td className="mono">{tc.id}</td>
                  <td className="mono">{tc.input === '' ? 'ε (vazia)' : tc.input}</td>
                  <td className="mono">{tc.expected ? 'ACEITA' : 'REJEITA'}</td>
                  <td>
                    <span className={pass ? 'badge-ok' : 'badge-err'}>
                      {res.accepted ? 'ACEITA' : 'REJEITA'}
                    </span>
                  </td>
                  <td>{tc.rule}</td>
                  <td>
                    <button
                      className="btn btn-sm"
                      onClick={() => onOpenInModule('ALL', tc.input)}
                    >
                      <ExternalLink size={12} /> Ver ALL
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
