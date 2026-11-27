/**
 * Definição oficial dos alfabetos do projeto Yu-Gi-Oh! Automata.
 *
 * Etapa 1 (AP — Autômato de Pilha):
 *   Σ₁ = { '[', ']', 'M', 'A', 'E', ':', 'm', 'a', 'e', '|', 'D', 'G', '=' }
 *
 * Etapa 2 (ALL — Autômato Linearmente Limitado):
 *   Σ₂ = { 'D', 'G', '=' }
 *   Γ₂ = { 'D', 'G', '=', 'X', 'Y', '⊢', '⊣' }
 */

export const PDA_ALPHABET = [
  '[',
  ']',
  'M',
  'A',
  'E',
  ':',
  'm',
  'a',
  'e',
  '|',
  'D',
  'G',
  '=',
] as const;

export type PdaInputSymbol = (typeof PDA_ALPHABET)[number];

export const STACK_BOTTOM = 'Z0' as const;
export type StackSymbol = typeof STACK_BOTTOM | 'M' | 'A' | 'E';

export const LBA_ALPHABET = ['D', 'G', '='] as const;
export type LbaInputSymbol = (typeof LBA_ALPHABET)[number];

export const LEFT_MARKER = '⊢' as const;
export const RIGHT_MARKER = '⊣' as const;

export const LBA_TAPE_ALPHABET = [
  'D',
  'G',
  '=',
  'X',
  'Y',
  LEFT_MARKER,
  RIGHT_MARKER,
] as const;

export type LbaTapeSymbol = (typeof LBA_TAPE_ALPHABET)[number];

export type AlphabetValidationResult =
  | { valid: true }
  | {
      valid: false;
      invalidChar: string;
      position: number;
      message: string;
    };

/**
 * Valida se todos os caracteres de `input` pertencem ao alfabeto informado.
 * Retorna o primeiro símbolo inválido encontrado com sua posição (base 0).
 */
export function validateAlphabet(
  input: string,
  alphabet: readonly string[],
  moduleName: 'AP' | 'ALL',
): AlphabetValidationResult {
  const allowed = new Set<string>(alphabet);
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (!allowed.has(ch)) {
      const sigmaLabel = moduleName === 'AP' ? 'Σ₁' : 'Σ₂';
      return {
        valid: false,
        invalidChar: ch,
        position: i,
        message: `Erro léxico (${moduleName}): símbolo '${ch}' na posição ${i} não pertence ao alfabeto de entrada ${sigmaLabel} = {${alphabet.join(', ')}}.`,
      };
    }
  }
  return { valid: true };
}

export interface SymbolInfo {
  symbol: string;
  label: string;
  description: string;
  category: 'spell' | 'trap' | 'effect' | 'dragon' | 'warrior' | 'delimiter' | 'marked' | 'boundary';
}

export const SYMBOL_INFO: Record<string, SymbolInfo> = {
  '[': {
    symbol: '[',
    label: 'Abre Chain',
    description: 'Início do bloco da Corrente (Chain)',
    category: 'delimiter',
  },
  ']': {
    symbol: ']',
    label: 'Fecha Chain',
    description: 'Fim do bloco da Corrente (pilha deve voltar a Z0)',
    category: 'delimiter',
  },
  M: {
    symbol: 'M',
    label: 'Magia (Ativa)',
    description: 'Ativação de Carta Magia — empilha M',
    category: 'spell',
  },
  A: {
    symbol: 'A',
    label: 'Armadilha (Ativa)',
    description: 'Ativação de Carta Armadilha — empilha A',
    category: 'trap',
  },
  E: {
    symbol: 'E',
    label: 'Efeito (Ativa)',
    description: 'Ativação de Efeito de Monstro — empilha E',
    category: 'effect',
  },
  ':': {
    symbol: ':',
    label: 'Inicia Resolução',
    description: 'Alterna de ativação (empilha) para resolução LIFO (desempilha)',
    category: 'delimiter',
  },
  m: {
    symbol: 'm',
    label: 'Magia (Resolve)',
    description: 'Resolução de Magia — desempilha M do topo',
    category: 'spell',
  },
  a: {
    symbol: 'a',
    label: 'Armadilha (Resolve)',
    description: 'Resolução de Armadilha — desempilha A do topo',
    category: 'trap',
  },
  e: {
    symbol: 'e',
    label: 'Efeito (Resolve)',
    description: 'Resolução de Efeito — desempilha E do topo',
    category: 'effect',
  },
  '|': {
    symbol: '|',
    label: 'Espelho Dimensional',
    description: 'Separador entre a Chain e a Zona de Monstros',
    category: 'delimiter',
  },
  D: {
    symbol: 'D',
    label: 'Dragão',
    description: 'Monstro tipo Dragão em campo',
    category: 'dragon',
  },
  G: {
    symbol: 'G',
    label: 'Guerreiro',
    description: 'Monstro tipo Guerreiro em campo',
    category: 'warrior',
  },
  '=': {
    symbol: '=',
    label: 'Divisor de Campos',
    description: 'Separa o Campo do Jogador 1 do Campo do Jogador 2',
    category: 'delimiter',
  },
  X: {
    symbol: 'X',
    label: 'Dragão Pareado',
    description: 'Marcação na fita do ALL indicando um Dragão (D) já conferido',
    category: 'marked',
  },
  Y: {
    symbol: 'Y',
    label: 'Guerreiro Pareado',
    description: 'Marcação na fita do ALL indicando um Guerreiro (G) já conferido',
    category: 'marked',
  },
  [LEFT_MARKER]: {
    symbol: LEFT_MARKER,
    label: 'Borda Esquerda',
    description: 'Marcador fixo esquerdo da fita limitada (não gravável)',
    category: 'boundary',
  },
  [RIGHT_MARKER]: {
    symbol: RIGHT_MARKER,
    label: 'Borda Direita',
    description: 'Marcador fixo direito da fita limitada (não gravável)',
    category: 'boundary',
  },
};
