import { describe, expect, it } from 'vitest';
import { PDA_STATES, runPda } from '../src/core/pda';
import { PDA_TEST_CASES } from '../src/core/testCases';

describe('Módulo 1 — Autômato de Pilha Determinístico (AP · M₁)', () => {
  it('possui no mínimo 8 estados formais', () => {
    expect(PDA_STATES.length).toBeGreaterThanOrEqual(8);
    expect(PDA_STATES.length).toBe(9);
  });

  it('possui pelo menos 8 cadeias aceitas e 8 rejeitadas distintas nos testes obrigatórios', () => {
    const accepted = PDA_TEST_CASES.filter((t) => t.expected);
    const rejected = PDA_TEST_CASES.filter((t) => !t.expected);
    const uniqueInputs = new Set(PDA_TEST_CASES.map((t) => t.input));

    expect(accepted.length).toBeGreaterThanOrEqual(8);
    expect(rejected.length).toBeGreaterThanOrEqual(8);
    expect(uniqueInputs.size).toBe(PDA_TEST_CASES.length);
  });

  for (const tc of PDA_TEST_CASES) {
    it(`${tc.id} (${tc.expected ? 'ACEITA' : 'REJEITA'}): "${tc.input}" — ${tc.rule}`, () => {
      const res = runPda(tc.input);
      expect(res.lexicalError).toBe(false);
      expect(res.accepted).toBe(tc.expected);
      expect(res.trace.length).toBeGreaterThanOrEqual(1);
    });
  }

  it('retorna mensagem de erro léxico para símbolo fora do alfabeto Σ₁', () => {
    const res = runPda('[MAEMA:ameam]|DGGZ=DGGZ');
    expect(res.accepted).toBe(false);
    expect(res.lexicalError).toBe(true);
    expect(res.errorMessage).toContain("símbolo 'Z'");
    expect(res.errorMessage).toContain('posição 17');
  });
});
