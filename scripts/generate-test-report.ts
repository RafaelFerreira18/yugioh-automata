import { runLba } from '../src/core/lba';
import { runPda } from '../src/core/pda';
import { runPipeline } from '../src/core/pipeline';
import {
  INTEGRATION_TEST_CASES,
  INVALID_ALPHABET_LBA_CASE,
  LBA_TEST_CASES,
  PDA_TEST_CASES,
} from '../src/core/testCases';

console.log('# Relatório Automatizado de Execução dos Testes\n');

console.log('## 1. Módulo AP (M₁)\n');
console.log('| ID | Entrada | Esperado | Obtido | Passos | Regra Verificada |');
console.log('| --- | --- | --- | --- | --- | --- |');
for (const tc of PDA_TEST_CASES) {
  const res = runPda(tc.input);
  const label = tc.input === '' ? 'ε (vazia)' : `\`${tc.input}\``;
  console.log(
    `| ${tc.id} | ${label} | ${tc.expected ? 'Aceita' : 'Rejeita'} | ${res.accepted ? 'Aceita' : 'Rejeita'} | ${res.stepsCount} | ${tc.rule} |`,
  );
}

console.log('\n## 2. Módulo ALL (M₂)\n');
console.log('| ID | Entrada | Esperado | Obtido | Passos | Fita (n+2) | Regra Verificada |');
console.log('| --- | --- | --- | --- | --- | --- | --- |');
for (const tc of LBA_TEST_CASES) {
  const res = runLba(tc.input);
  const label = tc.input === '' ? 'ε (vazia)' : `\`${tc.input}\``;
  console.log(
    `| ${tc.id} | ${label} | ${tc.expected ? 'Aceita' : 'Rejeita'} | ${res.accepted ? 'Aceita' : 'Rejeita'} | ${res.stepsCount} | ${res.writableCells}+2 | ${tc.rule} |`,
  );
}

console.log('\n## 3. Integração em Duas Etapas + Símbolos Fora do Alfabeto\n');
console.log('| ID | Entrada | Tam. | Esperado | Obtido | Detalhe |');
console.log('| --- | --- | --- | --- | --- | --- |');
for (const tc of INTEGRATION_TEST_CASES) {
  const res = runPipeline(tc.input);
  console.log(
    `| ${tc.id} | \`${tc.input}\` | ${tc.input.length} | ${tc.expectedDecision} | ${res.decision} | ${res.summary} |`,
  );
}

const lbaErr = runLba(INVALID_ALPHABET_LBA_CASE.input);
console.log(
  `| ${INVALID_ALPHABET_LBA_CASE.id} | \`${INVALID_ALPHABET_LBA_CASE.input}\` | ${INVALID_ALPHABET_LBA_CASE.input.length} | LEXICAL_ERROR | ${lbaErr.lexicalError ? 'LEXICAL_ERROR' : 'OK'} | ${lbaErr.errorMessage} |`,
);
