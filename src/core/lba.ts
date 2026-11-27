import {
  LBA_ALPHABET,
  LEFT_MARKER,
  RIGHT_MARKER,
  validateAlphabet,
  type LbaTapeSymbol,
} from './alphabet';

/**
 * Autômato Linearmente Limitado Determinístico (ALLD) — M₂
 *
 * M₂ = (Q₂, Σ₂, Γ₂, δ₂, q0, ⊢, ⊣, F₂)
 *   Q₂ = { q0, q1, q2, q3, q4, q5, q6, q7, q8 }  (9 estados)
 *   Σ₂ = { D, G, = }
 *   Γ₂ = { D, G, =, X, Y, ⊢, ⊣ }
 *   F₂ = { q8 }
 *
 * Restrição de memória linearmente limitada:
 *   Para uma entrada de n símbolos, a fita possui EXATAMENTE n células graváveis
 *   (índices 1..n) e 2 marcadores de borda fixos: ⊢ (índice 0) e ⊣ (índice n+1).
 *   O cabeçote pode ler os marcadores, nunca os sobrescreve e nunca ultrapassa [0, n+1].
 *
 * Linguagem reconhecida (sensível ao contexto, não livre de contexto):
 *   L₂ = { u = u  |  u ∈ {D, G}+ }
 */

export type LbaState =
  | 'q0'
  | 'q1'
  | 'q2'
  | 'q3'
  | 'q4'
  | 'q5'
  | 'q6'
  | 'q7'
  | 'q8';

export type MoveDirection = 'L' | 'R' | 'S';

export const LBA_STATES: readonly LbaState[] = [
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

export const LBA_STATE_DESCRIPTIONS: Record<LbaState, string> = {
  q0: 'Inicial — exige 1º monstro no Campo 1 (D→X vai a q2; G→Y vai a q3)',
  q1: 'Busca no Campo 1 — pula X/Y; marca D→X (q2), G→Y (q3), ou lê "=" (q7)',
  q2: 'Carregando Dragão (D) — avança à direita até encontrar "=" (q4)',
  q3: 'Carregando Guerreiro (G) — avança à direita até encontrar "=" (q5)',
  q4: 'Casando Dragão no Campo 2 — pula X/Y e exige D→X, retornando em q6',
  q5: 'Casando Guerreiro no Campo 2 — pula X/Y e exige G→Y, retornando em q6',
  q6: 'Retorno à borda esquerda — recua até ler "⊢" e reinicia busca em q1',
  q7: 'Verificação final do Campo 2 — pula X/Y e exige borda "⊣" para aceitar (q8)',
  q8: 'Estado Final de Aceitação — Espelho Dimensional confirmado (u = u)',
};

export const LBA_INITIAL_STATE: LbaState = 'q0';
export const LBA_FINAL_STATES = new Set<LbaState>(['q8']);

export interface LbaTransition {
  from: LbaState;
  read: LbaTapeSymbol;
  to: LbaState;
  write: LbaTapeSymbol;
  move: MoveDirection;
  actionLabel: string;
}

/**
 * Tabela formal e completa da função de transição δ₂.
 */
export const LBA_TRANSITIONS: readonly LbaTransition[] = [
  // q0: 1ª iteração (garante que Campo 1 não é vazio e começa com D ou G)
  {
    from: 'q0',
    read: 'D',
    to: 'q2',
    write: 'X',
    move: 'R',
    actionLabel: 'Marca 1º Dragão do Campo 1 (D→X) e busca "="',
  },
  {
    from: 'q0',
    read: 'G',
    to: 'q3',
    write: 'Y',
    move: 'R',
    actionLabel: 'Marca 1º Guerreiro do Campo 1 (G→Y) e busca "="',
  },

  // q1: iterações seguintes no Campo 1
  {
    from: 'q1',
    read: 'X',
    to: 'q1',
    write: 'X',
    move: 'R',
    actionLabel: 'Pula Dragão já pareado (X) no Campo 1',
  },
  {
    from: 'q1',
    read: 'Y',
    to: 'q1',
    write: 'Y',
    move: 'R',
    actionLabel: 'Pula Guerreiro já pareado (Y) no Campo 1',
  },
  {
    from: 'q1',
    read: 'D',
    to: 'q2',
    write: 'X',
    move: 'R',
    actionLabel: 'Marca próximo Dragão (D→X) e busca "="',
  },
  {
    from: 'q1',
    read: 'G',
    to: 'q3',
    write: 'Y',
    move: 'R',
    actionLabel: 'Marca próximo Guerreiro (G→Y) e busca "="',
  },
  {
    from: 'q1',
    read: '=',
    to: 'q7',
    write: '=',
    move: 'R',
    actionLabel: 'Campo 1 totalmente pareado; inicia verificação final do Campo 2',
  },

  // q2: avança até '=' carregando 'D'
  {
    from: 'q2',
    read: 'D',
    to: 'q2',
    write: 'D',
    move: 'R',
    actionLabel: 'Carregando D: pula D no Campo 1',
  },
  {
    from: 'q2',
    read: 'G',
    to: 'q2',
    write: 'G',
    move: 'R',
    actionLabel: 'Carregando D: pula G no Campo 1',
  },
  {
    from: 'q2',
    read: '=',
    to: 'q4',
    write: '=',
    move: 'R',
    actionLabel: 'Cruza "=" rumo ao Campo 2 procurando D',
  },

  // q3: avança até '=' carregando 'G'
  {
    from: 'q3',
    read: 'D',
    to: 'q3',
    write: 'D',
    move: 'R',
    actionLabel: 'Carregando G: pula D no Campo 1',
  },
  {
    from: 'q3',
    read: 'G',
    to: 'q3',
    write: 'G',
    move: 'R',
    actionLabel: 'Carregando G: pula G no Campo 1',
  },
  {
    from: 'q3',
    read: '=',
    to: 'q5',
    write: '=',
    move: 'R',
    actionLabel: 'Cruza "=" rumo ao Campo 2 procurando G',
  },

  // q4: no Campo 2, casa 'D'
  {
    from: 'q4',
    read: 'X',
    to: 'q4',
    write: 'X',
    move: 'R',
    actionLabel: 'Procurando D no Campo 2: pula X',
  },
  {
    from: 'q4',
    read: 'Y',
    to: 'q4',
    write: 'Y',
    move: 'R',
    actionLabel: 'Procurando D no Campo 2: pula Y',
  },
  {
    from: 'q4',
    read: 'D',
    to: 'q6',
    write: 'X',
    move: 'L',
    actionLabel: 'Casou Dragão no Campo 2 (D→X); retorna à borda ⊢',
  },

  // q5: no Campo 2, casa 'G'
  {
    from: 'q5',
    read: 'X',
    to: 'q5',
    write: 'X',
    move: 'R',
    actionLabel: 'Procurando G no Campo 2: pula X',
  },
  {
    from: 'q5',
    read: 'Y',
    to: 'q5',
    write: 'Y',
    move: 'R',
    actionLabel: 'Procurando G no Campo 2: pula Y',
  },
  {
    from: 'q5',
    read: 'G',
    to: 'q6',
    write: 'Y',
    move: 'L',
    actionLabel: 'Casou Guerreiro no Campo 2 (G→Y); retorna à borda ⊢',
  },

  // q6: volta para a borda esquerda fixa '⊢'
  ...(['D', 'G', 'X', 'Y', '='] as const).map(
    (sym): LbaTransition => ({
      from: 'q6',
      read: sym,
      to: 'q6',
      write: sym,
      move: 'L',
      actionLabel: `Retornando à borda esquerda (passa por ${sym})`,
    }),
  ),
  {
    from: 'q6',
    read: LEFT_MARKER,
    to: 'q1',
    write: LEFT_MARKER,
    move: 'R',
    actionLabel: 'Leu borda fixa ⊢; move à direita e inicia novo ciclo em q1',
  },

  // q7: garante que não sobrou nenhum monstro extra ou outro '=' no Campo 2
  {
    from: 'q7',
    read: 'X',
    to: 'q7',
    write: 'X',
    move: 'R',
    actionLabel: 'Conferência final: X pareado no Campo 2',
  },
  {
    from: 'q7',
    read: 'Y',
    to: 'q7',
    write: 'Y',
    move: 'R',
    actionLabel: 'Conferência final: Y pareado no Campo 2',
  },
  {
    from: 'q7',
    read: RIGHT_MARKER,
    to: 'q8',
    write: RIGHT_MARKER,
    move: 'S',
    actionLabel: 'Leu borda fixa ⊣ sem sobras: ACEITA em q8',
  },
];

const transitionMap = new Map<string, LbaTransition>();
for (const t of LBA_TRANSITIONS) {
  transitionMap.set(`${t.from}|${t.read}`, t);
}

export function lookupLbaTransition(
  state: LbaState,
  read: LbaTapeSymbol,
): LbaTransition | undefined {
  return transitionMap.get(`${state}|${read}`);
}

export function formatLbaRule(t: LbaTransition): string {
  return `δ₂(${t.from}, ${t.read}) = (${t.to}, ${t.write}, ${t.move})`;
}

export function formatTapeWithHead(
  tape: readonly LbaTapeSymbol[],
  head: number,
): string {
  return tape
    .map((cell, idx) => (idx === head ? `[${cell}]` : cell))
    .join(' ');
}

export interface LbaTraceStep {
  step: number;
  state: LbaState;
  head: number;
  tape: LbaTapeSymbol[];
  symbolRead: LbaTapeSymbol | null;
  symbolWritten: LbaTapeSymbol | null;
  move: MoveDirection | null;
  transitionRule: string;
  action: string;
  status: 'initial' | 'running' | 'accepted' | 'rejected' | 'lexical_error';
}

export interface LbaResult {
  accepted: boolean;
  lexicalError: boolean;
  errorMessage: string | null;
  reason: string;
  input: string;
  writableCells: number;
  totalCells: number;
  finalState: LbaState;
  stepsCount: number;
  trace: LbaTraceStep[];
}

/**
 * Executa o Autômato Linearmente Limitado M₂ sobre `input`.
 * Garante em tempo de execução:
 *  - exatamente n células graváveis + 2 marcadores fixos (⊢ e ⊣);
 *  - preservação imutável de ⊢ e ⊣;
 *  - cabeçote estritamente dentro de [0, n + 1].
 */
export function runLba(input: string): LbaResult {
  const n = input.length;
  const validation = validateAlphabet(input, LBA_ALPHABET, 'ALL');

  if (!validation.valid) {
    const emptyTape: LbaTapeSymbol[] = [LEFT_MARKER, RIGHT_MARKER];
    return {
      accepted: false,
      lexicalError: true,
      errorMessage: validation.message,
      reason: validation.message,
      input,
      writableCells: n,
      totalCells: n + 2,
      finalState: LBA_INITIAL_STATE,
      stepsCount: 0,
      trace: [
        {
          step: 0,
          state: LBA_INITIAL_STATE,
          head: 1,
          tape: emptyTape,
          symbolRead: null,
          symbolWritten: null,
          move: null,
          transitionRule: '—',
          action: validation.message,
          status: 'lexical_error',
        },
      ],
    };
  }

  // Fita de tamanho estritamente limitado: n células graváveis + 2 bordas fixas
  const tape: LbaTapeSymbol[] = [
    LEFT_MARKER,
    ...(input.split('') as LbaTapeSymbol[]),
    RIGHT_MARKER,
  ];

  let state: LbaState = LBA_INITIAL_STATE;
  let head = 1; // primeira célula após ⊢ (será ⊣ se a entrada for vazia)
  let step = 0;

  const trace: LbaTraceStep[] = [
    {
      step: 0,
      state,
      head,
      tape: [...tape],
      symbolRead: null,
      symbolWritten: null,
      move: null,
      transitionRule: 'Configuração inicial',
      action: `Fita inicializada com ${n} células graváveis + bordas fixas ⊢ e ⊣; cabeçote na posição 1`,
      status: 'initial',
    },
  ];

  // Limite teórico de segurança (M₂ termina em O(n²))
  const maxSteps = (n + 2) * (n + 2) * 4 + 50;

  while (!LBA_FINAL_STATES.has(state)) {
    if (step >= maxSteps) {
      throw new Error('Limite máximo de passos do ALL excedido (invariante violada).');
    }

    const currentSymbol = tape[head];
    const transition = lookupLbaTransition(state, currentSymbol);
    step++;

    if (!transition) {
      const reason = `Rejeitado pelo ALL no passo ${step}: sem transição para (${state}, '${currentSymbol}') na posição ${head} da fita.`;
      trace.push({
        step,
        state,
        head,
        tape: [...tape],
        symbolRead: currentSymbol,
        symbolWritten: null,
        move: null,
        transitionRule: `δ₂(${state}, ${currentSymbol}) = ∅`,
        action: reason,
        status: 'rejected',
      });
      return {
        accepted: false,
        lexicalError: false,
        errorMessage: null,
        reason,
        input,
        writableCells: n,
        totalCells: tape.length,
        finalState: state,
        stepsCount: step,
        trace,
      };
    }

    // Proteção estrita das bordas fixas da fita limitada
    if (head === 0 && transition.write !== LEFT_MARKER) {
      throw new Error('Violação de borda: tentativa de sobrescrever marcador esquerdo ⊢.');
    }
    if (head === tape.length - 1 && transition.write !== RIGHT_MARKER) {
      throw new Error('Violação de borda: tentativa de sobrescrever marcador direito ⊣.');
    }

    tape[head] = transition.write;

    const delta = transition.move === 'R' ? 1 : transition.move === 'L' ? -1 : 0;
    const nextHead = head + delta;

    if (nextHead < 0 || nextHead >= tape.length) {
      throw new Error(
        `Violação de limite da fita: cabeçote tentou acessar índice ${nextHead} fora de [0, ${tape.length - 1}].`,
      );
    }

    head = nextHead;
    state = transition.to;

    const isAcceptStep = LBA_FINAL_STATES.has(state);
    trace.push({
      step,
      state,
      head,
      tape: [...tape],
      symbolRead: currentSymbol,
      symbolWritten: transition.write,
      move: transition.move,
      transitionRule: formatLbaRule(transition),
      action: transition.actionLabel,
      status: isAcceptStep ? 'accepted' : 'running',
    });
  }

  return {
    accepted: true,
    lexicalError: false,
    errorMessage: null,
    reason: `Aceito pelo ALL em ${step} passos: os dois campos de monstros são idênticos e na mesma ordem (u = u), respeitando a fita limitada de ${n} células graváveis.`,
    input,
    writableCells: n,
    totalCells: tape.length,
    finalState: state,
    stepsCount: step,
    trace,
  };
}
