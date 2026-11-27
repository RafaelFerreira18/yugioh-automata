import { describe, expect, it } from 'vitest';
import { runPipeline } from '../src/core/pipeline';
import { INTEGRATION_TEST_CASES } from '../src/core/testCases';

describe('Fluxo de Integração — Validação em Duas Etapas (AP → ALL)', () => {
  for (const tc of INTEGRATION_TEST_CASES) {
    it(`${tc.id}: ${tc.title} ("${tc.input}", ${tc.input.length} chars)`, () => {
      // Cadeias de integração selecionadas devem ter no mínimo 18 caracteres
      expect(tc.input.length).toBeGreaterThanOrEqual(18);

      const res = runPipeline(tc.input);
      expect(res.decision).toBe(tc.expectedDecision);
      expect(res.pdaResult.accepted).toBe(tc.expectedPda);

      if (tc.expectedLba === null) {
        expect(res.lbaResult).toBeNull();
      } else {
        expect(res.lbaResult).not.toBeNull();
        expect(res.lbaResult?.accepted).toBe(tc.expectedLba);
      }
    });
  }
});
