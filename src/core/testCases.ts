import type { PipelineDecision } from './pipeline';

export interface ModuleTestCase {
  id: string;
  input: string;
  expected: boolean;
  rule: string;
  isEdgeCase?: boolean;
}

export interface IntegrationTestCase {
  id: string;
  title: string;
  input: string;
  expectedDecision: PipelineDecision;
  expectedPda: boolean;
  expectedLba: boolean | null;
  rule: string;
}

/**
 * Testes obrigatórios do Módulo AP (M₁):
 *   - 8 cadeias distintas ACEITAS (inclui caso-limite mínimo + cadeias >= 18 chars)
 *   - 8 cadeias distintas REJEITADAS (inclui caso-limite entrada vazia "")
 */
export const PDA_TEST_CASES: readonly ModuleTestCase[] = [
  // 8 ACEITAS
  {
    id: 'AP-A1',
    input: '[M:m]|D=D',
    expected: true,
    rule: 'Caso-limite mínimo aceito pelo AP (Chain de 1 carta e 1 monstro por campo)',
    isEdgeCase: true,
  },
  {
    id: 'AP-A2',
    input: '[MAEMA:ameam]|DGGD=DGGD',
    expected: true,
    rule: 'Chain LIFO de 5 cartas com M/A/E e campos válidos (23 chars)',
  },
  {
    id: 'AP-A3',
    input: '[MEAA:aaem]|DGDDG=DGDDG',
    expected: true,
    rule: 'Chain de 4 cartas com repetições consecutivas e campos válidos (23 chars)',
  },
  {
    id: 'AP-A4',
    input: '[EMAM:mame]|GGDD=DGDG',
    expected: true,
    rule: 'AP aceita estrutura sintática mesmo quando os campos diferem (regra do ALL)',
  },
  {
    id: 'AP-A5',
    input: '[AAAEEE:eeeaaa]|DDD=GGG',
    expected: true,
    rule: 'Chain em blocos homogêneos (A³E³ : e³a³) e campos de tamanhos iguais (23 chars)',
  },
  {
    id: 'AP-A6',
    input: '[MEMEM:memem]|D=GGGGG',
    expected: true,
    rule: 'Chain simétrica e campos com tamanhos diferentes (AP só valida não-vazio)',
  },
  {
    id: 'AP-A7',
    input: '[AEMMAE:eammea]|GD=DG',
    expected: true,
    rule: 'Chain de 6 cartas com os três tipos de ativação e resolução LIFO exata (21 chars)',
  },
  {
    id: 'AP-A8',
    input: '[MMMMMM:mmmmmm]|DG=GDG',
    expected: true,
    rule: 'Empilhamento profundo de 6 Magias e desempilhamento integral até Z0 (22 chars)',
  },

  // 8 REJEITADAS
  {
    id: 'AP-R1',
    input: '',
    expected: false,
    rule: 'Caso-limite: cadeia vazia (não atinge estado final q8)',
    isEdgeCase: true,
  },
  {
    id: 'AP-R2',
    input: '[MAEMA:amema]|DGGD=DGGD',
    expected: false,
    rule: 'Ordem LIFO violada na 4ª resolução (leu m com A no topo da pilha)',
  },
  {
    id: 'AP-R3',
    input: '[MAEMA:amea]|DGGD=DGGD',
    expected: false,
    rule: 'Resolução incompleta: fechou "]" ainda restando M na pilha (topo ≠ Z0)',
  },
  {
    id: 'AP-R4',
    input: '[MAEM:meamm]|DGGD=DGGD',
    expected: false,
    rule: 'Resolução excedente: tentou desempilhar m com pilha já em Z0',
  },
  {
    id: 'AP-R5',
    input: '[:]|DGGDDGGD=DGGDDGGD',
    expected: false,
    rule: 'Chain vazia (viola obrigatoriedade de w ∈ {M,A,E}+ em q1)',
  },
  {
    id: 'AP-R6',
    input: '[MAEMA:ameam|DGGD=DGGD',
    expected: false,
    rule: 'Delimitador "]" ausente antes do separador "|"',
  },
  {
    id: 'AP-R7',
    input: '[MAEMA:ameam]|=DGGDDGG',
    expected: false,
    rule: 'Campo 1 vazio (viola obrigatoriedade de u ∈ {D,G}+ em q5)',
  },
  {
    id: 'AP-R8',
    input: '[MAEMA:ameam]|DGGDDGG=',
    expected: false,
    rule: 'Campo 2 vazio (termina no estado não final q7)',
  },
];

/**
 * Testes obrigatórios do Módulo ALL (M₂):
 *   - 8 cadeias distintas ACEITAS (inclui caso-limite mínimo D=D + cadeias longas)
 *   - 8 cadeias distintas REJEITADAS (inclui caso-limite entrada vazia "")
 */
export const LBA_TEST_CASES: readonly ModuleTestCase[] = [
  // 8 ACEITAS
  {
    id: 'ALL-A1',
    input: 'D=D',
    expected: true,
    rule: 'Caso-limite mínimo aceito pelo ALL (1 monstro idêntico em cada campo)',
    isEdgeCase: true,
  },
  {
    id: 'ALL-A2',
    input: 'G=G',
    expected: true,
    rule: 'Espelho mínimo com Guerreiro (G=G)',
  },
  {
    id: 'ALL-A3',
    input: 'DGGD=DGGD',
    expected: true,
    rule: 'Espelho de 4 monstros (trecho usado na integração principal)',
  },
  {
    id: 'ALL-A4',
    input: 'DGDDG=DGDDG',
    expected: true,
    rule: 'Espelho assimétrico de 5 monstros (não palíndromo, exige ordem FIFO)',
  },
  {
    id: 'ALL-A5',
    input: 'GGGDG=GGGDG',
    expected: true,
    rule: 'Espelho iniciado por bloco de Guerreiros',
  },
  {
    id: 'ALL-A6',
    input: 'DDDDDD=DDDDDD',
    expected: true,
    rule: 'Espelho homogêneo de 6 Dragões em cada campo',
  },
  {
    id: 'ALL-A7',
    input: 'DGDGDGDG=DGDGDGDG',
    expected: true,
    rule: 'Espelho alternado de 8 monstros por lado (17 chars)',
  },
  {
    id: 'ALL-A8',
    input: 'DGDDGDDGD=DGDDGDDGD',
    expected: true,
    rule: 'Espelho longo de 9 monstros por lado (19 chars >= 18)',
  },

  // 8 REJEITADAS
  {
    id: 'ALL-R1',
    input: '',
    expected: false,
    rule: 'Caso-limite: cadeia vazia (q0 lê borda ⊣ e rejeita)',
    isEdgeCase: true,
  },
  {
    id: 'ALL-R2',
    input: '=',
    expected: false,
    rule: 'Ambos os campos vazios (q0 lê "=" e rejeita)',
  },
  {
    id: 'ALL-R3',
    input: 'DGGD=DGDG',
    expected: false,
    rule: 'Mesma quantidade de D e G, mas ordem trocada no 3º monstro',
  },
  {
    id: 'ALL-R4',
    input: 'DGDDG=GDDGD',
    expected: false,
    rule: 'Campo 2 é o reverso do Campo 1 (violação da cópia direta u = u)',
  },
  {
    id: 'ALL-R5',
    input: 'DGGDD=DGGD',
    expected: false,
    rule: 'Campo 1 maior que Campo 2 (q4 encontra borda ⊣ antes de casar o último D)',
  },
  {
    id: 'ALL-R6',
    input: 'DGGD=DGGDD',
    expected: false,
    rule: 'Campo 2 maior que Campo 1 (varredura final q7 encontra D não marcado)',
  },
  {
    id: 'ALL-R7',
    input: 'DGGD=DGGD=D',
    expected: false,
    rule: 'Presença de segundo separador "=" (q7 rejeita ao ler "=")',
  },
  {
    id: 'ALL-R8',
    input: 'DGDDGDDGD=DGDDGDDGG',
    expected: false,
    rule: 'Diferença apenas no último símbolo de uma cadeia longa (19 chars >= 18)',
  },
];

/**
 * Os 3 cenários obrigatórios de integração (todos com >= 18 caracteres)
 * + 1 cenário de símbolo fora do alfabeto.
 */
export const INTEGRATION_TEST_CASES: readonly IntegrationTestCase[] = [
  {
    id: 'INT-1',
    title: 'Cenário 1 — Aceito pelo AP e pelo ALL',
    input: '[MAEMA:ameam]|DGGD=DGGD',
    expectedDecision: 'ACCEPTED',
    expectedPda: true,
    expectedLba: true,
    rule: 'Chain LIFO válida (5 cartas) + Espelho Dimensional idêntico (23 chars)',
  },
  {
    id: 'INT-2',
    title: 'Cenário 2 — Rejeitado pelo AP (ALL não executa)',
    input: '[MAEMA:amema]|DGGD=DGGD',
    expectedDecision: 'REJECTED_BY_PDA',
    expectedPda: false,
    expectedLba: null,
    rule: 'Erro na ordem de resolução LIFO da Chain; ALL fica sem execução (23 chars)',
  },
  {
    id: 'INT-3',
    title: 'Cenário 3 — Aceito pelo AP e Rejeitado pelo ALL',
    input: '[MAEMA:ameam]|DGGD=DGDG',
    expectedDecision: 'REJECTED_BY_LBA',
    expectedPda: true,
    expectedLba: false,
    rule: 'Sintaxe válida no AP, mas Campo 2 (DGDG) ≠ Campo 1 (DGGD) no ALL (23 chars)',
  },
  {
    id: 'INT-ERR',
    title: 'Cenário 4 — Símbolo fora do alfabeto',
    input: '[MAEMA:ameam]|DGGZ=DGGZ',
    expectedDecision: 'LEXICAL_ERROR',
    expectedPda: false,
    expectedLba: null,
    rule: "Símbolo 'Z' não pertence ao alfabeto de entrada Σ₁ (erro léxico imediato)",
  },
];

export const INVALID_ALPHABET_LBA_CASE = {
  id: 'ALL-ERR',
  input: 'DGGZ=DGGZ',
  rule: "Símbolo 'Z' fora do alfabeto de entrada Σ₂ = {D, G, =}",
};
