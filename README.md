# Yu-Gi-Oh! Automata — Reconhecimento de Linguagens com Pilha (AP) e Fita Limitada (ALL)

Aplicação web interativa desenvolvida para o trabalho prático de **Linguagens Formais e Autômatos** (*Reconhecimento de linguagens com pilha e fita limitada*).

O sistema valida jogadas de duelo de **Yu-Gi-Oh!** em **duas etapas**:

1. **Etapa 1 — Autômato de Pilha Determinístico (AP ·** $M_1$, 9 estados): valida a estrutura livre de contexto (não regular) de uma **Corrente (*Chain*)** ativada e resolvida na ordem inversa exata (**LIFO**), seguida da sintaxe de dois campos de monstros não vazios.

   * Linguagem: $L_1 = \{ [w:\phi(w)^R]\mid u=v \mid w \in \{M,A,E\}^+,\; u,v \in \{D,G\}^+ \}$
2. **Etapa 2 — Autômato Linearmente Limitado Determinístico (ALL ·** $M_2$, 9 estados): executado **somente** se o AP aceitar. Recebe o trecho após `|` e verifica a regra sensível ao contexto (não livre de contexto) do **Espelho Dimensional**, conferindo se o campo do Jogador 2 é uma cópia idêntica e na mesma ordem do campo do Jogador 1 usando fita de exatamente $n$ células graváveis + 2 marcadores de borda fixos (`⊢` e `⊣`).

   * Linguagem: $L_2 = \{ u=u \mid u \in \{D,G\}^+ \}$

***

## Equipe

* **Rafael Batista Ferreira**

* **Paulo Ricardo da Rocha Cunha**

***

## Pré-requisitos

* **Node.js** 18+ (recomendado 20+ ou 24+)

* **npm** 9+

***

## Como instalar, executar e testar

```bash
# 1. Instalar as dependências
npm install

# 2. Executar a aplicação web interativa (abre em http://localhost:5173)
npm run dev

# 3. Executar toda a suíte automatizada de testes obrigatórios (Vitest)
npm test

# 4. Gerar o relatório tabular dos testes no terminal (Markdown)
npm run report:tests

# 5. Validar build de produção (checagem TypeScript + bundle Vite)
npm run build
```

***

## Exemplos de Integração ($\ge 18$ caracteres)

| Cenário                | Entrada (23 chars)         |  AP ($M_1$) | ALL ($M_2$) | Resultado                         |
| :--------------------- | :------------------------- | :---------: | :---------: | :-------------------------------- |
| **Aceito em ambos**    | `[MAEMA:ameam]\|DGGD=DGGD` |    Aceita   |    Aceita   | Jogada válida                     |
| **Rejeitado pelo AP**  | `[MAEMA:amema]\|DGGD=DGGD` |   Rejeita   | Não executa | Violação LIFO na 4ª resolução     |
| **Rejeitado pelo ALL** | `[MAEMA:ameam]\|DGGD=DGDG` |    Aceita   |   Rejeita   | Campos diferentes (`DGGD ≠ DGDG`) |
| **Fora do alfabeto**   | `[MAEMA:ameam]\|DGGZ=DGGZ` | Erro léxico | Não executa | Símbolo `'Z'` fora de $\Sigma_1$  |

***

## Estrutura do Repositório

```text
yugioh-automata/
├── src/
│   ├── core/
│   │   ├── alphabet.ts              # Definição de Σ₁, Σ₂, Γ₂ e validação léxica
│   │   ├── pda.ts                   # Motor formal do AP (M₁ — 9 estados + trace)
│   │   ├── lba.ts                   # Motor formal do ALL (M₂ — 9 estados + fita n+2)
│   │   ├── pipeline.ts              # Orquestração das duas etapas (AP -> ALL)
│   │   └── testCases.ts             # Base única dos 37 casos de teste obrigatórios
│   ├── components/
│   │   ├── PdaVisualizer.tsx        # Visualizador animado da Pilha (Chain) e trace
│   │   ├── LbaVisualizer.tsx        # Visualizador animado da Fita Limitada e cabeçote
│   │   ├── FormalSpecView.tsx       # GLC, derivação e tabelas formais δ₁ e δ₂
│   │   └── TestSuiteView.tsx        # Execução interativa dos testes obrigatórios
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── tests/
│   ├── pda.test.ts                  # Testes isolados do AP (8 aceitas + 8 rejeitadas + erro)
│   ├── lba.test.ts                  # Testes isolados do ALL (8 aceitas + 8 rejeitadas + bordas + erro)
│   └── integration.test.ts          # Testes do fluxo completo de integração (>= 18 chars)
├── scripts/
│   └── generate-test-report.ts      # Exporta tabela completa de resultados dos testes
├── docs/
│   └── relatorio_overleaf/
│       └── main.tex                 # Relatório técnico acadêmico em LaTeX (pronto para Overleaf)
├── GUIA_DE_ESTUDO_E_APRESENTACAO.md # Guia didático do código e preparação para arguição
└── README.md
```

## Originalidade e Declaração de Uso de Inteligência Artificial

A solução foi concebida originalmente sobre a mecânica de \textit{Chain} e Espelho Dimensional de Yu-Gi-Oh!, diferenciando-se dos exercícios de aula e do exemplo da lauda. Utilizou-se apoio de ferramenta de Inteligência Artificial (\textbf{Gemini 4 Neon}) na estruturação inicial do código TypeScript/React.
