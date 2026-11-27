import { runLba, type LbaResult } from './lba';
import { runPda, type PdaResult } from './pda';

export type PipelineDecision =
  | 'ACCEPTED'
  | 'REJECTED_BY_PDA'
  | 'REJECTED_BY_LBA'
  | 'LEXICAL_ERROR';

export interface PipelineResult {
  input: string;
  decision: PipelineDecision;
  accepted: boolean;
  pdaResult: PdaResult;
  lbaInput: string | null;
  lbaResult: LbaResult | null;
  summary: string;
}

/**
 * Executa a validação completa em duas etapas:
 *   1. Etapa 1 (AP): valida a GLC da Chain + estrutura da Zona de Monstros.
 *   2. Etapa 2 (ALL): executada SOMENTE se o AP aceitar. Recebe o trecho após '|'
 *      e verifica a regra sensível ao contexto do Espelho Dimensional (u = u).
 */
export function runPipeline(input: string): PipelineResult {
  const pdaResult = runPda(input);

  if (pdaResult.lexicalError) {
    return {
      input,
      decision: 'LEXICAL_ERROR',
      accepted: false,
      pdaResult,
      lbaInput: null,
      lbaResult: null,
      summary: pdaResult.errorMessage ?? 'Erro léxico na entrada.',
    };
  }

  if (!pdaResult.accepted) {
    return {
      input,
      decision: 'REJECTED_BY_PDA',
      accepted: false,
      pdaResult,
      lbaInput: null,
      lbaResult: null,
      summary:
        'Rejeitado na Etapa 1 (AP): estrutura da Chain ou dos campos inválida. O ALL não foi executado.',
    };
  }

  // O AP aceitou, logo existe exatamente um separador '|' dividindo Chain e Campos
  const separatorIndex = input.indexOf('|');
  const lbaInput = input.slice(separatorIndex + 1);
  const lbaResult = runLba(lbaInput);

  if (!lbaResult.accepted) {
    return {
      input,
      decision: 'REJECTED_BY_LBA',
      accepted: false,
      pdaResult,
      lbaInput,
      lbaResult,
      summary:
        'Etapa 1 (AP) aceitou a estrutura, mas a Etapa 2 (ALL) rejeitou por violar o Espelho Dimensional (Campo 1 ≠ Campo 2).',
    };
  }

  return {
    input,
    decision: 'ACCEPTED',
    accepted: true,
    pdaResult,
    lbaInput,
    lbaResult,
    summary:
      'Jogada válida! O AP confirmou a resolução LIFO da Chain e o ALL confirmou o Espelho Dimensional exato entre os campos.',
  };
}
