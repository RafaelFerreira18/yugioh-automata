import {
  PDA_ALPHABET,
  STACK_BOTTOM,
  validateAlphabet,
  type PdaInputSymbol,
  type StackSymbol,
} from './alphabet';

/**
 * Autômato de Pilha Determinístico (APD) — M₁
 *
 * M₁ = (Q₁, Σ₁, Γ₁, δ₁, q0, Z0, F₁)
 *   Q₁ = { q0, q1, q2, q3, q4, q5, q6, q7, q8 }  (9 estados)
 *   Σ₁ = { '[', ']', 'M', 'A', 'E', ':', 'm', 'a', 'e', '|', 'D', 'G', '=' }
 *   Γ₁ = { Z0, M, A, E }
 *   F₁ = { q8 }  (aceitação por estado final com entrada 100% consumida)
 *
 * Linguagem reconhecida:
 *   L₁ = { [w : φ(w)^R] | u = v  |  w ∈ {M,A,E}+, u,v ∈ {D,G}+ }
 *   onde φ(M)=m, φ(A)=a, φ(E)=e.
 */

export type PdaState =
  | 'q0'
  | 'q1'
  | 'q2'
  | 'q3'
  | 'q4'
  | 'q5'
  | 'q6'
  | 'q7'
  | 'q8';

export const PDA_STATES: readonly PdaState[] = [
  'q0',
  'q1',
  'q2',
  'q3',
  'q4',
  'q5',
  'q6',
  'q7',
  'q8',
] as const;

export const PDA_STATE_DESCRIPTIONS: Record<PdaState, string> = {
  q0: 'Inicial — aguarda abertura "[" do bloco da Chain',
  q1: 'Início da Chain — exige 1ª carta ativada (M, A ou E) e empilha',
  q2: 'Ativação da Chain — empilha cartas (M, A, E) ou inicia resolução com ":"',
  q3: 'Resolução da Chain — desempilha (m/M, a/A, e/E) até Z0 e fecha com "]"',
  q4: 'Chain encerrada — aguarda separador "|" do Espelho Dimensional',
  q5: 'Início do Campo 1 — exige 1º monstro (D ou G) do Jogador 1',
  q6: 'Leitura do Campo 1 — lê monstros (D, G) até o divisor "="',
  q7: 'Início do Campo 2 — exige 1º monstro (D ou G) do Jogador 2',
  q8: 'Leitura do Campo 2 (Estado Final) — lê monstros (D, G); aceita ao fim da entrada',
};

export const PDA_INITIAL_STATE: PdaState = 'q0';
export const PDA_FINAL_STATES = new Set<PdaState>(['q8']);

export interface PdaTransition {
  from: PdaState;
  input: PdaInputSymbol;
  stackTop: StackSymbol;
  to: PdaState;
  /**
   * Símbolos que substituem `stackTop` na pilha, ordenados da BASE para o TOPO.
   * - `[]` significa DESEMPILHAR (pop).
   * - `[stackTop]` significa MANTER o topo inalterado.
   * - `[stackTop, 'M']` significa EMPILHAR 'M' sobre `stackTop`.
   */
  stackReplacement: StackSymbol[];
  actionLabel: string;
}

/**
 * Tabela formal e completa da função de transição δ₁.
 * Como o AP é determinístico e sem transições ε, cada tripla (from, input, stackTop) é única.
 */
export const PDA_TRANSITIONS: readonly PdaTransition[] = [
  // q0: abertura da Chain
  {
    from: 'q0',
    input: '[',
    stackTop: STACK_BOTTOM,
    to: 'q1',
    stackReplacement: [STACK_BOTTOM],
    actionLabel: 'Abre bloco da Chain (mantém Z0)',
  },

  // q1: primeira carta da Chain (garante Chain não vazia)
  {
    from: 'q1',
    input: 'M',
    stackTop: STACK_BOTTOM,
    to: 'q2',
    stackReplacement: [STACK_BOTTOM, 'M'],
    actionLabel: 'Ativa 1ª carta: Magia (empilha M)',
  },
  {
    from: 'q1',
    input: 'A',
    stackTop: STACK_BOTTOM,
    to: 'q2',
    stackReplacement: [STACK_BOTTOM, 'A'],
    actionLabel: 'Ativa 1ª carta: Armadilha (empilha A)',
  },
  {
    from: 'q1',
    input: 'E',
    stackTop: STACK_BOTTOM,
    to: 'q2',
    stackReplacement: [STACK_BOTTOM, 'E'],
    actionLabel: 'Ativa 1ª carta: Efeito (empilha E)',
  },

  // q2: empilhamento de novas cartas da Chain (para qualquer topo M, A ou E)
  ...(['M', 'A', 'E'] as const).flatMap((top): PdaTransition[] => [
    {
      from: 'q2',
      input: 'M',
      stackTop: top,
      to: 'q2',
      stackReplacement: [top, 'M'],
      actionLabel: `Encadeia Magia sobre ${top} (empilha M)`,
    },
    {
      from: 'q2',
      input: 'A',
      stackTop: top,
      to: 'q2',
      stackReplacement: [top, 'A'],
      actionLabel: `Encadeia Armadilha sobre ${top} (empilha A)`,
    },
    {
      from: 'q2',
      input: 'E',
      stackTop: top,
      to: 'q2',
      stackReplacement: [top, 'E'],
      actionLabel: `Encadeia Efeito sobre ${top} (empilha E)`,
    },
    {
      from: 'q2',
      input: ':',
      stackTop: top,
      to: 'q3',
      stackReplacement: [top],
      actionLabel: `Inicia resolução da Chain (mantém topo ${top})`,
    },
  ]),

  // q3: resolução LIFO (desempilha na ordem inversa exata) e fecha com ']' quando pilha volta a Z0
  {
    from: 'q3',
    input: 'm',
    stackTop: 'M',
    to: 'q3',
    stackReplacement: [],
    actionLabel: 'Resolve Magia (desempilha M)',
  },
  {
    from: 'q3',
    input: 'a',
    stackTop: 'A',
    to: 'q3',
    stackReplacement: [],
    actionLabel: 'Resolve Armadilha (desempilha A)',
  },
  {
    from: 'q3',
    input: 'e',
    stackTop: 'E',
    to: 'q3',
    stackReplacement: [],
    actionLabel: 'Resolve Efeito (desempilha E)',
  },
  {
    from: 'q3',
    input: ']',
    stackTop: STACK_BOTTOM,
    to: 'q4',
    stackReplacement: [STACK_BOTTOM],
    actionLabel: 'Fecha Chain com pilha vazia (Z0 no topo)',
  },

  // q4: separador '|' do Espelho Dimensional
  {
    from: 'q4',
    input: '|',
    stackTop: STACK_BOTTOM,
    to: 'q5',
    stackReplacement: [STACK_BOTTOM],
    actionLabel: 'Ativa Espelho Dimensional ("|")',
  },

  // q5: primeiro monstro do Campo 1 (garante bloco não vazio)
  {
    from: 'q5',
    input: 'D',
    stackTop: STACK_BOTTOM,
    to: 'q6',
    stackReplacement: [STACK_BOTTOM],
    actionLabel: 'Lê 1º monstro do Campo 1: Dragão',
  },
  {
    from: 'q5',
    input: 'G',
    stackTop: STACK_BOTTOM,
    to: 'q6',
    stackReplacement: [STACK_BOTTOM],
    actionLabel: 'Lê 1º monstro do Campo 1: Guerreiro',
  },

  // q6: demais monstros do Campo 1 ou separador '='
  {
    from: 'q6',
    input: 'D',
    stackTop: STACK_BOTTOM,
    to: 'q6',
    stackReplacement: [STACK_BOTTOM],
    actionLabel: 'Lê Dragão no Campo 1',
  },
  {
    from: 'q6',
    input: 'G',
    stackTop: STACK_BOTTOM,
    to: 'q6',
    stackReplacement: [STACK_BOTTOM],
    actionLabel: 'Lê Guerreiro no Campo 1',
  },
  {
    from: 'q6',
    input: '=',
    stackTop: STACK_BOTTOM,
    to: 'q7',
    stackReplacement: [STACK_BOTTOM],
    actionLabel: 'Lê divisor "=" entre Campo 1 e Campo 2',
  },

  // q7: primeiro monstro do Campo 2 (garante bloco não vazio)
  {
    from: 'q7',
    input: 'D',
    stackTop: STACK_BOTTOM,
    to: 'q8',
    stackReplacement: [STACK_BOTTOM],
    actionLabel: 'Lê 1º monstro do Campo 2: Dragão',
  },
  {
    from: 'q7',
    input: 'G',
    stackTop: STACK_BOTTOM,
    to: 'q8',
    stackReplacement: [STACK_BOTTOM],
    actionLabel: 'Lê 1º monstro do Campo 2: Guerreiro',
  },

  // q8: demais monstros do Campo 2 (estado final)
  {
    from: 'q8',
    input: 'D',
    stackTop: STACK_BOTTOM,
    to: 'q8',
    stackReplacement: [STACK_BOTTOM],
    actionLabel: 'Lê Dragão no Campo 2',
  },
  {
    from: 'q8',
    input: 'G',
    stackTop: STACK_BOTTOM,
    to: 'q8',
    stackReplacement: [STACK_BOTTOM],
    actionLabel: 'Lê Guerreiro no Campo 2',
  },
];

// Mapa indexado O(1) para consulta fiel da função δ₁(estado, símbolo, topo)
const transitionMap = new Map<string, PdaTransition>();
for (const t of PDA_TRANSITIONS) {
  const key = `${t.from}|${t.input}|${t.stackTop}`;
  transitionMap.set(key, t);
}

export function lookupPdaTransition(
  state: PdaState,
  input: string,
  stackTop: StackSymbol,
): PdaTransition | undefined {
  return transitionMap.get(`${state}|${input}|${stackTop}`);
}

/**
 * Formata a pilha na convenção clássica (topo à esquerda -> base Z0 à direita).
 * Ex.: ['Z0', 'M', 'A'] -> "A M Z0"
 */
export function formatStackTopFirst(stack: readonly StackSymbol[]): string {
  return [...stack].reverse().join(' ');
}

export function formatPdaRule(t: PdaTransition): string {
  const replacementStr =
    t.stackReplacement.length === 0
      ? 'ε'
      : [...t.stackReplacement].reverse().join('');
  return `δ₁(${t.from}, ${t.input}, ${t.stackTop}) = (${t.to}, ${replacementStr})`;
}

export interface PdaTraceStep {
  step: number;
  state: PdaState;
  position: number;
  symbolRead: string | null;
  /** Pilha armazenada da base (índice 0 = Z0) até o topo (último elemento). */
  stack: StackSymbol[];
  transitionRule: string;
  action: string;
  status: 'initial' | 'running' | 'accepted' | 'rejected' | 'lexical_error';
}

export interface PdaResult {
  accepted: boolean;
  lexicalError: boolean;
  errorMessage: string | null;
  reason: string;
  input: string;
  finalState: PdaState;
  stepsCount: number;
  trace: PdaTraceStep[];
}

/**
 * Executa o Autômato de Pilha Determinístico M₁ sobre a cadeia de entrada.
 * A decisão resulta exclusivamente da aplicação das transições δ₁ e das operações na pilha.
 */
export function runPda(input: string): PdaResult {
  const validation = validateAlphabet(input, PDA_ALPHABET, 'AP');
  if (!validation.valid) {
    return {
      accepted: false,
      lexicalError: true,
      errorMessage: validation.message,
      reason: validation.message,
      input,
      finalState: PDA_INITIAL_STATE,
      stepsCount: 0,
      trace: [
        {
          step: 0,
          state: PDA_INITIAL_STATE,
          position: validation.position,
          symbolRead: validation.invalidChar,
          stack: [STACK_BOTTOM],
          transitionRule: '—',
          action: validation.message,
          status: 'lexical_error',
        },
      ],
    };
  }

  let state: PdaState = PDA_INITIAL_STATE;
  const stack: StackSymbol[] = [STACK_BOTTOM];
  const trace: PdaTraceStep[] = [
    {
      step: 0,
      state,
      position: 0,
      symbolRead: null,
      stack: [...stack],
      transitionRule: 'Configuração inicial',
      action: 'Início da execução em q0 com marcador Z0 na pilha',
      status: 'initial',
    },
  ];

  let step = 0;

  for (let pos = 0; pos < input.length; pos++) {
    const symbol = input[pos];
    const stackTop = stack[stack.length - 1];

    if (!stackTop) {
      const reason = `Rejeitado: pilha esvaziou indevidamente na posição ${pos}.`;
      trace.push({
        step: step + 1,
        state,
        position: pos,
        symbolRead: symbol,
        stack: [...stack],
        transitionRule: 'Indefinida',
        action: reason,
        status: 'rejected',
      });
      return {
        accepted: false,
        lexicalError: false,
        errorMessage: null,
        reason,
        input,
        finalState: state,
        stepsCount: step + 1,
        trace,
      };
    }

    const transition = lookupPdaTransition(state, symbol, stackTop);
    step++;

    if (!transition) {
      const reason = `Rejeitado na posição ${pos}: sem transição definida para (${state}, '${symbol}', topo=${stackTop}).`;
      trace.push({
        step,
        state,
        position: pos,
        symbolRead: symbol,
        stack: [...stack],
        transitionRule: `δ₁(${state}, ${symbol}, ${stackTop}) = ∅`,
        action: reason,
        status: 'rejected',
      });
      return {
        accepted: false,
        lexicalError: false,
        errorMessage: null,
        reason,
        input,
        finalState: state,
        stepsCount: step,
        trace,
      };
    }

    // Executa operação real na pilha: remove o topo atual e empilha a substituição
    stack.pop();
    for (const sym of transition.stackReplacement) {
      stack.push(sym);
    }
    state = transition.to;

    trace.push({
      step,
      state,
      position: pos + 1,
      symbolRead: symbol,
      stack: [...stack],
      transitionRule: formatPdaRule(transition),
      action: transition.actionLabel,
      status: 'running',
    });
  }

  // Entrada consumida por inteiro: verifica estado final e integridade da pilha
  const accepted =
    PDA_FINAL_STATES.has(state) &&
    stack.length === 1 &&
    stack[0] === STACK_BOTTOM;

  const finalReason = accepted
    ? `Aceito pelo AP: entrada consumida por inteiro, terminando no estado final ${state} com pilha restaurada em Z0.`
    : input.length === 0
      ? `Rejeitado pelo AP: entrada vazia não leva ao estado final q8 (parou em ${state}).`
      : `Rejeitado pelo AP: entrada terminou no estado não final ${state} (esperado q8 com Z0 no topo).`;

  trace[trace.length - 1] = {
    ...trace[trace.length - 1],
    status: accepted ? 'accepted' : 'rejected',
    action:
      trace.length === 1
        ? finalReason
        : `${trace[trace.length - 1].action} — ${accepted ? 'ACEITO' : finalReason}`,
  };

  return {
    accepted,
    lexicalError: false,
    errorMessage: null,
    reason: finalReason,
    input,
    finalState: state,
    stepsCount: step,
    trace,
  };
}
