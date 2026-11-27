import { describe, expect, it } from 'vitest';
import { LEFT_MARKER, RIGHT_MARKER } from '../src/core/alphabet';
import { LBA_STATES, runLba } from '../src/core/lba';
import { INVALID_ALPHABET_LBA_CASE, LBA_TEST_CASES } from '../src/core/testCases';

describe('Módulo 2 — Autômato Linearmente Limitado Determinístico (ALL · M₂)', () => {
  it('possui no mínimo 8 estados formais', () => {
    expect(LBA_STATES.length).toBeGreaterThanOrEqual(8);
    expect(LBA_STATES.length).toBe(9);
  });

  it('possui pelo menos 8 cadeias aceitas e 8 rejeitadas distintas nos testes obrigatórios', () => {
    const accepted = LBA_TEST_CASES.filter((t) => t.expected);
    const rejected = LBA_TEST_CASES.filter((t) => !t.expected);
    const uniqueInputs = new Set(LBA_TEST_CASES.map((t) => t.input));

    expect(accepted.length).toBeGreaterThanOrEqual(8);
    expect(rejected.length).toBeGreaterThanOrEqual(8);
    expect(uniqueInputs.size).toBe(LBA_TEST_CASES.length);
  });

  for (const tc of LBA_TEST_CASES) {
    it(`${tc.id} (${tc.expected ? 'ACEITA' : 'REJEITA'}): "${tc.input}" — ${tc.rule}`, () => {
      const res = runLba(tc.input);
      expect(res.lexicalError).toBe(false);
      expect(res.accepted).toBe(tc.expected);
      expect(res.writableCells).toBe(tc.input.length);
      expect(res.totalCells).toBe(tc.input.length + 2);

      // Verifica em todos os passos do rastreamento que as bordas fixas e os limites foram respeitados
      for (const step of res.trace) {
        expect(step.tape.length).toBe(tc.input.length + 2);
        expect(step.tape[0]).toBe(LEFT_MARKER);
        expect(step.tape[step.tape.length - 1]).toBe(RIGHT_MARKER);
        expect(step.head).toBeGreaterThanOrEqual(0);
        expect(step.head).toBeLessThan(step.tape.length);
      }
    });
  }

  it('retorna mensagem de erro léxico para símbolo fora do alfabeto Σ₂', () => {
    const res = runLba(INVALID_ALPHABET_LBA_CASE.input);
    expect(res.accepted).toBe(false);
    expect(res.lexicalError).toBe(true);
    expect(res.errorMessage).toContain("símbolo 'Z'");
    expect(res.errorMessage).toContain('posição 3');
  });
});
