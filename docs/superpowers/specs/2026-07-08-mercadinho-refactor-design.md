# Refatoração do Mini Mercado — Fase 1: Fundação (organização + PDV rápido)

## Contexto

O `mercadinho.html` é um sistema de controle de estoque e vendas para um mini
mercado: arquivo único HTML+CSS+JS vanilla, sem build, sem servidor, dados em
`localStorage`. Numa rodada anterior, ganhou divisão de pagamento por venda,
histórico por transação (não mais por item), backup/importação em JSON,
exportação CSV, estoque mínimo com reposição rápida, cupom de impressão e
leitor de código de barras via Enter.

O pedido desta rodada foi uma "refatoração total para mais praticidade e mais
funcionalidades". Dado o tamanho do pedido (organização de código + reforma de
fluxo de uso + quatro funcionalidades novas), o trabalho foi quebrado em fases,
cada uma com seu próprio spec e plano de implementação:

1. **Fase 1 (este documento):** reestruturação em pasta de arquivos + PDV
   reformulado para operação rápida por teclado/leitor
2. Fase 2: categorias e filtro de produtos
3. Fase 3: relatório de lucro (custo × venda)
4. Fase 4: desconto na venda
5. Fase 5: painel com gráfico de vendas

Cada fase será brainstormada e planejada em sua vez, depois da anterior estar
implementada e aprovada.

## Restrições (continuam valendo)

- Continua **sem build, sem framework, sem servidor** — abre direto do disco
  em qualquer navegador, com duplo-clique.
- Pode deixar de ser um arquivo único: vira uma **pasta com poucos arquivos**
  (html/css/js separados), mas sem `import`/`export` de módulos ES — usa
  `<script src="...">` clássico, porque `type="module"` é bloqueado pelo
  Chrome/Edge quando o HTML é aberto via `file://` sem servidor.
- JavaScript puro, dinheiro em centavos inteiros internamente, textos em
  pt-BR, visual (paleta verde/azul, cards, modais) preservado.
- Projeto vive em `C:\Projetos\mercadinho\`, repositório git próprio,
  independente do `Projeto-ControleFinanceiro`.

## Arquitetura de arquivos

```
mercadinho/
  index.html      -- esqueleto HTML + <link> do CSS + <script src> na ordem certa
  estilo.css      -- todo o CSS de hoje, extraído do <style> original
  ui.js           -- toast, abrir/fechar modal, sistema de senha (carregado primeiro)
  dados.js        -- PRODUTOS_PLANILHA, chaves de storage, carregar/salvar
                     produtos e vendas, migração v2→v3, utilidades de dinheiro
                     (centavos) e data/hora local
  produtos.js     -- cadastro, edição, exclusão, repor estoque, render da tabela
  venda.js        -- PDV (busca/seleção, atalho codigo*qtd, carrinho,
                     pagamentos divididos, finalizar venda)
  historico.js    -- tabela de vendas, editar/excluir venda, cupom
  relatorio.js    -- filtro de período/forma, geração e impressão do relatório
  backup.js       -- exportar/importar .json, exportar CSV, aviso de backup
  app.js          -- inicialização (carrega dados, primeira renderização,
                     atalhos de teclado globais)
```

Ordem de carregamento no `index.html`: `ui.js` → `dados.js` → `produtos.js` →
`venda.js` → `historico.js` → `relatorio.js` → `backup.js` → `app.js`. A ordem
importa porque são scripts clássicos com funções e variáveis em escopo global
(sem módulos) — arquivos depois na lista podem usar funções dos anteriores.

Um comentário no topo do `index.html` avisa que os 9 arquivos precisam ficar
juntos na mesma pasta (não há build para validar isso antes de abrir).

Esta reestruturação é **mecânica**: o comportamento de cada função não muda
nesta etapa (exceto o PDV, descrito abaixo) — é mover código de lugar,
preservando exatamente a lógica existente.

## PDV reformulado (Approach A — caixa rápido linear)

- **Campo único "Buscar ou ler produto"**, sempre com foco automático: ao
  carregar a página, e sempre que qualquer ação terminar (item adicionado,
  modal fechado, venda finalizada), o foco volta pra lá.
- Digitar parte do nome mostra sugestões, agora **navegáveis com `↑`/`↓`** e
  confirmáveis com `Enter` — sem precisar do mouse.
- Código exato + `Enter` → adiciona **1 unidade direto** (already existia para
  leitor de código de barras; passa a ser também o caminho principal da
  digitação manual).
- Sintaxe **`codigo*qtd`** (aceita também `codigo x qtd`, ex.: `005*3` ou
  `005x3`) → adiciona a quantidade indicada num só Enter, sem precisar de
  campo de quantidade separado.
- O campo de quantidade dedicado **sai da área principal** de busca. Ajustar
  a quantidade de um item já no carrinho passa a ser feito na própria lista
  do carrinho, com botões `+`/`−` ao lado de cada item (ou clique no número
  para digitar um valor direto).
- Validação de estoque insuficiente permanece idêntica a hoje (bloqueia e
  avisa quanto está disponível), tanto no fluxo de 1 unidade quanto no
  `codigo*qtd`.
- A forma de pagamento passa a **lembrar a última usada durante a sessão**
  (variável em memória, não persiste ao recarregar a página) — reduz cliques
  em fluxos repetitivos (ex.: um turno inteiro recebendo só PIX).

## Atalhos de teclado

| Atalho | Ação |
|---|---|
| (automático) | Foco sempre no campo de busca após qualquer ação |
| `F2` | Força o foco de volta pro campo de busca |
| `↑` / `↓` | Navega as sugestões da busca |
| `Enter` | Confirma a sugestão destacada, ou adiciona 1 unidade (código exato), ou adiciona a quantidade de `codigo*qtd` |
| `Esc` | Fecha o modal aberto (se houver) ou limpa a sugestão atual |
| `Ctrl+Enter` | Finaliza a venda de qualquer campo (respeita a mesma validação de pagamentos de hoje) |
| `Ctrl+Delete` | Remove o último item do carrinho (o botão ✕ de cada item continua existindo) |

Atalhos numéricos simples (`1`/`2`/`3`/`4` para escolher forma de pagamento)
foram **descartados** por conflitarem com a digitação de código de produto,
que também é numérica.

## Tratamento de erros e casos de borda

- **`codigo*qtd`**: código inexistente usa o mesmo toast de erro de hoje;
  quantidade inválida (não numérica, zero ou negativa) pede quantidade
  válida; quantidade acima do estoque usa o mesmo aviso de "estoque
  insuficiente" já existente.
- **Navegação por setas**: se a lista de sugestões mudar (novo caractere
  digitado) enquanto um item está destacado, o destaque volta pro primeiro
  item da nova lista — evita confirmar um item que não é mais o destacado
  visualmente.
- **Atalhos globais não disparam por trás de modal**: `Esc`, `Ctrl+Enter` e
  `Ctrl+Delete` verificam se algum modal (senha, edição de venda, importação
  de backup...) está ativo antes de agir.
- **Divisão em arquivos**: se um arquivo for renomeado ou apagado da pasta, o
  app quebra com erro de função indefinida no console (sem build, não há como
  validar isso antecipadamente) — mitigado pelo comentário de aviso no
  `index.html`.

## Plano de testes

Sem framework de teste — mantém a filosofia zero-dependência do projeto.
Verificação manual/dirigida por navegador (como na rodada anterior):

- Simular via console a adição de item por código exato, por sugestão com
  setas, e por `codigo*qtd`.
- Conferir carrinho, estoque e total após cada tipo de adição.
- Testar cada atalho (`F2`, `↑`/`↓`, `Enter`, `Esc`, `Ctrl+Enter`,
  `Ctrl+Delete`), inclusive com modal aberto (não deve disparar por trás).
- Confirmar que a migração v2→v3 e os dados já salvos em `localStorage`
  continuam intactos após a divisão em arquivos (mesmas chaves, mesmo
  formato).
- Abrir o `index.html` **direto do disco** (duplo-clique, não só via servidor
  de preview) para garantir que os 9 arquivos carregam sem erro de caminho.

## Fora de escopo nesta fase

Categorias/filtro de produtos, custo/margem de lucro, desconto na venda e
gráfico de vendas ficam para as Fases 2–5, brainstormadas separadamente.
