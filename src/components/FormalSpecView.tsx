import { BookOpen, GitBranch, ShieldCheck } from 'lucide-react';
import {
  LBA_STATE_DESCRIPTIONS,
  LBA_STATES,
  LBA_TRANSITIONS,
  formatLbaRule,
} from '../core/lba';
import {
  PDA_STATE_DESCRIPTIONS,
  PDA_STATES,
  PDA_TRANSITIONS,
  formatPdaRule,
} from '../core/pda';

const DERIVATION_STEPS = [
  { rule: 'Início', form: 'S' },
  { rule: 'S → [ C ] | B = B', form: '[ C ] | B = B' },
  { rule: 'C → M C m', form: '[ M C m ] | B = B' },
  { rule: 'C → A C a', form: '[ M A C a m ] | B = B' },
  { rule: 'C → E C e', form: '[ M A E C e a m ] | B = B' },
  { rule: 'C → M C m', form: '[ M A E M C m e a m ] | B = B' },
  { rule: 'C → A : a', form: '[ M A E M A : a m e a m ] | B = B' },
  { rule: 'B ⇒* D G G D (Campo 1)', form: '[MAEMA:ameam]|DGGD=B' },
  { rule: 'B ⇒* D G G D (Campo 2)', form: '[MAEMA:ameam]|DGGD=DGGD' },
];

export function FormalSpecView() {
  return (
    <div>
      {/* GLC e Derivação */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">
            <BookOpen size={20} />
            Etapa 1 — Gramática Livre de Contexto (GLC) e Derivação
          </h2>
          <span className="pill-badge">L₁ ∈ GLC \ Regulares</span>
        </div>

        <div className="spec-grid">
          <div>
            <h3 style={{ marginTop: 0, color: 'var(--gold-soft)', fontSize: '0.95rem' }}>
              Definição Formal da GLC G = (V, T, P, S)
            </h3>
            <div className="formula-box">
              <div>L₁ = {'{'} [w : φ(w)ᴿ] | u = v  |  w ∈ {'{'}M,A,E{'}'}⁺, u,v ∈ {'{'}D,G{'}'}⁺ {'}'}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                onde φ(M)=m, φ(A)=a, φ(E)=e
              </div>
              <br />
              <div>V = {'{'} S, C, B {'}'}</div>
              <div>T = {'{'} [, ], M, A, E, :, m, a, e, |, D, G, = {'}'}</div>
              <div>Símbolo inicial: S</div>
              <br />
              <div>S → [ C ] | B = B</div>
              <div>C → M C m | A C a | E C e | M : m | A : a | E : e</div>
              <div>B → D B | G B | D | G</div>
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              <strong>Por que não é regular?</strong> Pelo Lema do Bombeamento para
              Linguagens Regulares, ao escolher <span className="mono">[Mᵖ:mᵖ]|D=D</span>,
              o trecho bombeável <span className="mono">y</span> cai dentro de{' '}
              <span className="mono">Mᵖ</span>; ao bombear (<span className="mono">i = 2</span>),
              o número de <span className="mono">M</span> supera o de <span className="mono">m</span>,
              saindo de L₁.
            </p>
          </div>

          <div>
            <h3 style={{ marginTop: 0, color: 'var(--gold-soft)', fontSize: '0.95rem' }}>
              Derivação da Cadeia Principal (23 caracteres)
            </h3>
            {DERIVATION_STEPS.map((item, idx) => (
              <div key={idx} className="derivation-step">
                <span className="pill-badge" style={{ fontSize: '0.72rem' }}>
                  {idx === 0 ? '0' : `⇒ ${idx}`}
                </span>
                <span style={{ color: 'var(--text-main)' }}>{item.form}</span>
                <span style={{ color: 'var(--text-muted)', marginLeft: 'auto', fontSize: '0.78rem' }}>
                  {item.rule}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AP M1 */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">
            <GitBranch size={20} />
            Autômato de Pilha Determinístico M₁ ({PDA_STATES.length} Estados)
          </h2>
          <span className="pill-badge">Aceitação por Estado Final (F₁ = {'{'}q8{'}'}) · O(n)</span>
        </div>

        <div className="table-wrap" style={{ maxHeight: 280 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Estado</th>
                <th>Papel no Reconhecimento</th>
              </tr>
            </thead>
            <tbody>
              {PDA_STATES.map((st) => (
                <tr key={st}>
                  <td className="mono" style={{ color: 'var(--gold-soft)' }}>
                    {st} {st === 'q0' ? '(inicial)' : st === 'q8' ? '(final)' : ''}
                  </td>
                  <td>{PDA_STATE_DESCRIPTIONS[st]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table-wrap" style={{ maxHeight: 280 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Transição Formal δ₁</th>
                <th>Operação</th>
              </tr>
            </thead>
            <tbody>
              {PDA_TRANSITIONS.map((t, idx) => (
                <tr key={idx}>
                  <td className="mono">{formatPdaRule(t)}</td>
                  <td>{t.actionLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ALL M2 */}
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">
            <ShieldCheck size={20} />
            Etapa 2 — Linguagem Sensível ao Contexto e ALL M₂ ({LBA_STATES.length} Estados)
          </h2>
          <span className="pill-badge">L₂ ∈ LSC \ GLC · O(n²)</span>
        </div>

        <div className="formula-box" style={{ marginBottom: 14 }}>
          <div>L₂ = {'{'} u = u  |  u ∈ {'{'}D, G{'}'}⁺ {'}'}</div>
          <div>M₂ = (Q₂, Σ₂, Γ₂, δ₂, q0, ⊢, ⊣, F₂) · Q₂ = {'{'}q0..q8{'}'} · F₂ = {'{'}q8{'}'}</div>
          <div>Σ₂ = {'{'} D, G, = {'}'} · Γ₂ = {'{'} D, G, =, X, Y, ⊢, ⊣ {'}'}</div>
        </div>

        <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
          <strong>Por que L₂ não é livre de contexto?</strong> Pelo Lema do Bombeamento para GLCs,
          considere <span className="mono">s = DᵖGᵖ=DᵖGᵖ</span>. Como <span className="mono">|vxy| ≤ p</span>,
          os trechos bombeados não podem alterar simultaneamente blocos correspondentes nos dois lados de{' '}
          <span className="mono">=</span> (por exemplo, <span className="mono">Dᵖ</span> à esquerda e{' '}
          <span className="mono">Dᵖ</span> à direita). Logo L₂ exige memória linearmente limitada (ALL).
        </p>

        <div className="table-wrap" style={{ maxHeight: 280 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Estado</th>
                <th>Papel no Espelho Dimensional</th>
              </tr>
            </thead>
            <tbody>
              {LBA_STATES.map((st) => (
                <tr key={st}>
                  <td className="mono" style={{ color: 'var(--gold-soft)' }}>
                    {st} {st === 'q0' ? '(inicial)' : st === 'q8' ? '(final)' : ''}
                  </td>
                  <td>{LBA_STATE_DESCRIPTIONS[st]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table-wrap" style={{ maxHeight: 300 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Transição Formal δ₂</th>
                <th>Operação na Fita</th>
              </tr>
            </thead>
            <tbody>
              {LBA_TRANSITIONS.map((t, idx) => (
                <tr key={idx}>
                  <td className="mono">{formatLbaRule(t)}</td>
                  <td>{t.actionLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
