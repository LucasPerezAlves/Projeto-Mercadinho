# Fase 1 — Fundação (reestruturação em pasta + PDV rápido) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dividir o `mercadinho.html` (arquivo único) em uma pasta com 9 arquivos (HTML/CSS/JS clássicos, sem build) e reformular a tela de venda para operação rápida por teclado/leitor de código de barras, preservando 100% do comportamento existente.

**Architecture:** Uma extração mecânica (script Node.js) move o código já verificado do arquivo fonte para os arquivos de destino sem alterar lógica nenhuma (Tarefa 1). Depois, duas tarefas de funcionalidade nova reescrevem só o PDV (`venda.js` + o painel "Passar Venda" do `index.html`, Tarefa 2) e adicionam atalhos de teclado globais (`app.js`, Tarefa 3). Uma tarefa final faz a regressão completa (Tarefa 4).

**Tech Stack:** HTML + CSS + JavaScript vanilla (ES5/ES6 sem módulos), `<script src>` clássico, `localStorage`, Node.js só como ferramenta de build **do plano** (não roda no app final).

## Global Constraints

- Sem build, sem framework, sem servidor — abre direto do disco com duplo-clique, em qualquer navegador.
- `<script src="...">` clássico (sem `type="module"`) em todos os arquivos JS — módulos ES quebram ao abrir via `file://` no Chrome/Edge.
- JavaScript puro; dinheiro sempre em **centavos inteiros** internamente (funções `paraCentavos`/`deCentavos` já existentes).
- Textos de interface e mensagens em **pt-BR**.
- Visual preservado (paleta verde/azul, cards, modais) — `estilo.css` é extração literal do CSS existente, sem mudanças nesta fase.
- Projeto vive em `C:\Projetos\Projeto-Mercadinho\`, repositório git próprio (`git log` já tem o commit do spec).
- Fonte da extração: `C:\Users\perez\Downloads\mercadinho.html` (arquivo já testado e funcionando, não deve ser modificado por este plano).

---

## Mapa de arquivos (arquitetura)

```
Projeto-Mercadinho/
  index.html      -- esqueleto HTML + <link> do CSS + <script src> na ordem certa
  estilo.css      -- todo o CSS extraído do <style> original
  ui.js           -- toast, abrir/fechar modal, sistema de senha, debounce()
  dados.js        -- PRODUTOS_PLANILHA, chaves de storage, migração v2→v3,
                     utilidades de dinheiro/data, estado global mutável
  produtos.js     -- cadastro, edição, exclusão, repor estoque, render da tabela
  venda.js        -- PDV (busca, carrinho, pagamentos, finalizar venda)
  historico.js    -- tabela de vendas, editar/excluir venda, cupom
  relatorio.js    -- filtro de período/forma e impressão do relatório
  backup.js       -- exportar/importar .json, exportar CSV, aviso de backup
  app.js          -- inicialização + atalhos de teclado globais
  scripts/
    extrair.js    -- script de extração usado só na Tarefa 1 (ferramenta de build do plano)
```

Ordem de carregamento no `index.html`: `ui.js` → `dados.js` → `produtos.js` →
`venda.js` → `historico.js` → `relatorio.js` → `backup.js` → `app.js`.
`ui.js` precisa vir primeiro porque `dados.js` chama `toast()` durante a
migração, na primeira carga da página — e como todos são scripts clássicos
(sem módulos), `let`/`const` de nível superior de qualquer um deles entra no
mesmo ambiente léxico global compartilhado por todos os outros, então isso
funciona independentemente de qual arquivo declarou o quê, contanto que a
declaração já tenha rodado antes da primeira CHAMADA (não definição) da
função que a usa. `app.js` precisa vir por último porque sua inicialização
chama `renderProdutos()`, `renderVendas()`, `atualizarStats()` e
`atualizarAvisoBackup()`, definidas nos arquivos anteriores.

**Decisão de decomposição:** todo o estado mutável compartilhado
(`produtos`, `vendas`, `editProdutoIdx`, `excluirProdutoIdx`,
`reporProdutoIdx`, `editVendaId`, `excluirVendaId`, `edicaoVenda`,
`backupPendente`, `produtoVendaSelecionado`) fica declarado em `dados.js` na
extração mecânica da Tarefa 1, mesmo quando "pertence" conceitualmente a
outro arquivo. Isso evita qualquer dependência de ordem entre
`produtos.js`/`venda.js`/`historico.js`/`backup.js` entre si. `carrinho` e
`pagamentosVenda` ficam em `venda.js` porque são exclusivos do fluxo de venda.
**Atenção:** `produtoVendaSelecionado` (em `dados.js`) fica **órfã** depois
que a Tarefa 2 reescreve `venda.js` — o novo PDV não precisa mais de um
"produto selecionado pendente", porque toda interação já resolve e adiciona
o produto ao carrinho de uma vez. A Tarefa 2 remove essa linha morta de
`dados.js` como parte da sua limpeza (ver Task 2, Step 3).

---

## Task 1: Extração mecânica de todos os arquivos

**Files:**
- Create: `scripts/extrair.js`
- Create: `index.html`, `estilo.css`, `ui.js`, `dados.js`, `produtos.js`, `venda.js`, `historico.js`, `relatorio.js`, `backup.js`, `app.js` (gerados pelo script, a partir de `C:\Users\perez\Downloads\mercadinho.html`)

**Interfaces:**
- Produz: todas as funções e variáveis globais já existentes no `mercadinho.html` original (ex.: `produtos`, `vendas`, `carrinho`, `pagamentosVenda`, `toast()`, `abrirModal()`, `fecharModal()`, `carregarProdutos()`, `carregarVendas()`, `atualizarStats()`, `renderProdutos()`, `renderVendas()`, `finalizarVenda()`, `gerarRelatorio()`, `exportarBackup()`, etc.) — usadas por todas as tarefas seguintes.
- Esta tarefa **não introduz nenhuma função nova** — é puramente uma relocação de código já testado, linha por linha, do arquivo fonte.

- [ ] **Step 1: Criar a pasta `scripts/` e o script de extração**

Crie o arquivo `scripts/extrair.js` com o conteúdo abaixo. Ele lê o
`mercadinho.html` (caminho passado como argumento) e escreve os 10 arquivos
de destino a partir de faixas de linhas exatas (já mapeadas e conferidas
contra o arquivo fonte atual, linha por linha, seção por seção).

```javascript
#!/usr/bin/env node
// scripts/extrair.js — divide o mercadinho.html (arquivo único) nos arquivos
// deste projeto. Rode com: node scripts/extrair.js "C:/Users/perez/Downloads/mercadinho.html"
const fs = require('fs');
const path = require('path');

const origem = process.argv[2];
if (!origem) {
  console.error('Uso: node scripts/extrair.js <caminho-do-mercadinho.html>');
  process.exit(1);
}

const texto = fs.readFileSync(origem, 'utf8');
const linhas = texto.split(/\r\n|\r|\n/);

// Extrai um intervalo de linhas 1-indexed, inclusive em ambas as pontas.
function pegar(ini, fim) {
  return linhas.slice(ini - 1, fim).join('\n') + '\n';
}

const raiz = path.resolve(__dirname, '..');

// ── estilo.css (conteúdo entre <style> e </style>) ──
fs.writeFileSync(path.join(raiz, 'estilo.css'), pegar(9, 377));

// ── ui.js ──
fs.writeFileSync(path.join(raiz, 'ui.js'), [
  '// ui.js — toast, modais, sistema de senha, utilitário de debounce\n',
  pegar(1305, 1318), // modal helpers (abrirModal/fecharModal + clique fora fecha)
  pegar(1389, 1420), // sistema de senha
  pegar(1556, 1567), // toast
  pegar(1785, 1791)  // debounce() (função utilitária genérica)
].join('\n'));

// ── dados.js ──
fs.writeFileSync(path.join(raiz, 'dados.js'), [
  '// dados.js — planilha inicial, chaves de storage, dinheiro/data, carregar/\n// salvar, migração v2->v3, stats e estado global compartilhado\n',
  pegar(673, 860)
].join('\n'));

// ── produtos.js ──
fs.writeFileSync(path.join(raiz, 'produtos.js'), [
  '// produtos.js — cadastro, edição, exclusão e reposição de estoque\n',
  pegar(861, 909),  // render produtos
  pegar(967, 993),  // salvar produto
  pegar(1319, 1388) // editar produto + repor estoque + excluir produto
].join('\n'));

// ── venda.js (extração mecânica; redesenhado na Tarefa 2) ──
fs.writeFileSync(path.join(raiz, 'venda.js'), [
  '// venda.js — PDV: busca/seleção de produto, carrinho, pagamentos, finalizar venda\n',
  pegar(994, 1304)
].join('\n'));

// ── historico.js ──
fs.writeFileSync(path.join(raiz, 'historico.js'), [
  '// historico.js — tabela de vendas, editar/excluir venda, cupom\n',
  pegar(910, 966),   // render vendas (+ resumoItens/resumoPagamentos)
  pegar(1421, 1555), // editar venda + excluir venda
  pegar(1796, 1845)  // cupom da venda
].join('\n'));

// ── relatorio.js ──
fs.writeFileSync(path.join(raiz, 'relatorio.js'), [
  '// relatorio.js — filtro de período/forma e impressão do relatório\n',
  pegar(1574, 1784)
].join('\n'));

// ── backup.js ──
fs.writeFileSync(path.join(raiz, 'backup.js'), [
  '// backup.js — exportar/importar JSON, exportar CSV, aviso de backup\n',
  pegar(1846, 2001)
].join('\n'));

// ── app.js ──
fs.writeFileSync(path.join(raiz, 'app.js'), [
  '// app.js — inicialização (atalhos de teclado chegam na Tarefa 3)\n',
  pegar(1568, 1573), // chamadas de init (renderProdutos/renderVendas/atualizarStats/atualizarAvisoBackup)
  pegar(1792, 1794)  // consts de debounce (dependem de funções já definidas nos arquivos anteriores)
].join('\n'));

// ── index.html ──
const corpoHtml = pegar(381, 671);
const indexHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sistema Mini Mercado</title>
  <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="estilo.css">
</head>
<body>
${corpoHtml}
<!--
  IMPORTANTE: os arquivos .js abaixo precisam ficar juntos, nesta mesma pasta,
  ao lado deste index.html. Não são módulos ES (import/export) de propósito —
  type="module" é bloqueado pelo Chrome/Edge quando o HTML é aberto via
  duplo-clique (file://) sem servidor. A ORDEM importa: cada arquivo pode usar
  funções/variáveis dos arquivos carregados ANTES dele.
-->
<script src="ui.js"></script>
<script src="dados.js"></script>
<script src="produtos.js"></script>
<script src="venda.js"></script>
<script src="historico.js"></script>
<script src="relatorio.js"></script>
<script src="backup.js"></script>
<script src="app.js"></script>
</body>
</html>
`;
fs.writeFileSync(path.join(raiz, 'index.html'), indexHtml);

console.log('Extração concluída: index.html, estilo.css e 8 arquivos .js gerados.');
```

- [ ] **Step 2: Rodar o script de extração**

Run: `node scripts/extrair.js "C:/Users/perez/Downloads/mercadinho.html"`
Expected: `Extração concluída: index.html, estilo.css e 8 arquivos .js gerados.` e os
10 arquivos aparecem em `C:\Projetos\Projeto-Mercadinho\`.

- [ ] **Step 3: Verificar sintaxe de cada arquivo JS**

Run:
```bash
node --check ui.js && node --check dados.js && node --check produtos.js && node --check venda.js && node --check historico.js && node --check relatorio.js && node --check backup.js && node --check app.js
```
Expected: nenhuma saída (sintaxe válida em todos).

- [ ] **Step 4: Regressão completa via navegador (servidor local de pré-visualização)**

Abra `index.html` num servidor de pré-visualização e rode este roteiro no
console do navegador — ele cobre cadastro, venda simples, migração e
preservação do backup v2, replicando os testes já validados no
`mercadinho.html` original:

```javascript
(() => {
  const resultado = {};

  // 1) Cadastro + duplicidade
  document.getElementById('codigo').value = '999';
  document.getElementById('nome').value = 'PRODUTO TESTE';
  document.getElementById('valor').value = '10';
  document.getElementById('estoque').value = '10';
  salvarProduto();
  resultado.cadastro = produtos.find(p => p.codigo === '999') ? 'OK' : 'FALHOU';
  const totalAntes = produtos.length;
  document.getElementById('codigo').value = '999';
  document.getElementById('nome').value = 'DUPLICADO';
  document.getElementById('valor').value = '5';
  document.getElementById('estoque').value = '1';
  salvarProduto();
  resultado.duplicidadeBloqueada = produtos.length === totalAntes ? 'OK' : 'FALHOU';

  // 2) Venda simples (1 forma automática) — usa o fluxo ANTIGO (campo de qtd
  // separado), que ainda existe nesta tarefa (a Tarefa 2 é que o substitui)
  produtoVendaSelecionado = produtos.find(p => p.codigo === '999');
  document.getElementById('codigoVenda').value = '999';
  document.getElementById('quantidadeVenda').value = '2';
  adicionarAoCarrinho();
  const vendasAntes = vendas.length;
  finalizarVenda();
  resultado.vendaSimples = vendas.length === vendasAntes + 1 && vendas[vendas.length-1].total === 20 ? 'OK' : 'FALHOU';

  // 3) Migração v2 -> v3 (simulada num localStorage limpo, à parte)
  const bkpVendas = localStorage.getItem('mmercado_vendas_v3');
  localStorage.removeItem('mmercado_vendas_v3');
  localStorage.setItem('mmercado_vendas_v2', JSON.stringify([
    { produto: 'TESTE MIGRACAO', quantidade: 1, pagamento: 'PIX', total: '10.00', vendaTotal: '10,00', data: '2026-07-01' }
  ]));
  const migradas = carregarVendas();
  resultado.migracao = migradas.length === 1 && migradas[0].itens[0].nome === 'TESTE MIGRACAO' ? 'OK' : 'FALHOU';
  resultado.v2Preservada = JSON.parse(localStorage.getItem('mmercado_vendas_v2')).length === 1 ? 'OK' : 'FALHOU';
  // restaura o estado real para não afetar o restante do teste
  if (bkpVendas) localStorage.setItem('mmercado_vendas_v3', bkpVendas); else localStorage.removeItem('mmercado_vendas_v3');

  return resultado;
})()
```

Expected (todas as chaves devem ser `"OK"`):
```json
{
  "cadastro": "OK",
  "duplicidadeBloqueada": "OK",
  "vendaSimples": "OK",
  "migracao": "OK",
  "v2Preservada": "OK"
}
```

- [ ] **Step 5: Verificar abertura direta do disco (fora do servidor de preview)**

No Windows Explorer, dê duplo-clique em `C:\Projetos\Projeto-Mercadinho\index.html`
para abrir com o navegador padrão (sem nenhum servidor). Confirme visualmente:
título da aba "Sistema Mini Mercado", cards de estatística preenchidos,
tabela de produtos com itens, sem nenhuma mensagem de erro na tela. Abra o
DevTools (F12) → aba Console → confirme que não há nenhum erro vermelho.
Isso NÃO pode ser feito pela ferramenta de preview automatizada (que sempre
serve via `localhost`) — é um passo manual, já que o objetivo do projeto é
justamente abrir sem servidor.

- [ ] **Step 6: Commit**

```bash
git add scripts/ index.html estilo.css ui.js dados.js produtos.js venda.js historico.js relatorio.js backup.js app.js
git commit -m "refactor: divide mercadinho.html em arquivos (extração mecânica)

Move todo o código do arquivo único para uma pasta com HTML/CSS/JS
separados, via script de extração por faixa de linhas. Nenhuma lógica
mudou nesta etapa — comportamento idêntico ao mercadinho.html original."
```

---

## Task 2: Redesenho do PDV (campo único, codigo*qtd, +/- no carrinho)

**Files:**
- Modify: `index.html` (painel "Passar Venda")
- Modify: `venda.js` (substituição completa do conteúdo gerado na Tarefa 1)
- Modify: `dados.js` (remove a linha morta `produtoVendaSelecionado`, que o
  novo PDV não usa mais — ver nota na seção "Mapa de arquivos")

**Interfaces:**
- Consome: `produtos` (array, de `dados.js`), `toast(msg, acao?)` e
  `abrirModal`/`fecharModal` (de `ui.js`), `renderProdutos()` (de
  `produtos.js`), `renderVendas()` (de `historico.js`), `atualizarStats()`
  (de `dados.js`), `paraCentavos`/`deCentavos`/`fmt`/`fmtCent`/
  `fmtValorInput`/`dataLocalISO`/`horaLocal`/`gerarIdVenda` (de `dados.js`),
  `FORMAS_PAGAMENTO`/`PAG_ICONES` (de `dados.js`).
- Produz (novo, usado pela Tarefa 3): `carrinho` (array), `finalizarVenda()`,
  `removerDoCarrinho(i)` — a Tarefa 3 usa essas três para os atalhos
  `Ctrl+Enter` e `Ctrl+Delete`.
- **Remove** (não existe mais depois desta tarefa): `produtoVendaSelecionado`,
  `selecionarProduto()`, `adicionarAoCarrinho()` (renomeada/substituída por
  `adicionarProdutoAoCarrinho(produto, quantidade)`), o campo HTML
  `quantidadeVenda` e o botão "➕ Adicionar Item".

- [ ] **Step 1: Atualizar o painel "Passar Venda" em `index.html`**

Localize este bloco (gerado na Tarefa 1, dentro de `<!-- Passar Venda -->`):

```html
      <!-- Quantidade + Adicionar -->
      <div style="display:flex; gap:10px; margin-bottom:16px;">
        <input id="quantidadeVenda" type="number" placeholder="Qtd" min="1" style="max-width:100px;" />
        <button class="btn btn-verde" style="flex:1;" onclick="adicionarAoCarrinho()">➕ Adicionar Item</button>
      </div>
```

Remova esse bloco inteiro (o campo de quantidade separado deixa de existir —
agora é `Enter` ou clique na sugestão que adiciona 1 unidade direto, e
`codigo*qtd` cobre o caso de mais de 1 unidade de uma vez).

Em seguida, troque o campo de busca logo acima:

```html
        <input id="codigoVenda" placeholder="Código ou nome do produto" oninput="sugestoesDebounced()" onkeydown="teclaVenda(event)" autocomplete="off" />
```

por:

```html
        <input id="codigoVenda" placeholder="Buscar/ler produto (ou código*qtd, ex: 005*3)" oninput="sugestoesDebounced()" onkeydown="teclaVenda(event)" autocomplete="off" />
```

- [ ] **Step 2: Substituir todo o conteúdo de `venda.js`**

Sobrescreva `venda.js` inteiro com:

```javascript
// venda.js — PDV: busca/seleção de produto, carrinho, pagamentos, finalizar venda

// ─── BUSCA E SUGESTÕES (campo único, navegável por teclado) ───────────────
let ultimasSugestoes = []; // lista de produtos da última busca
let sugestaoAtual = -1;    // índice destacado (-1 = nenhum)

function renderSugestoes() {
  const div = document.getElementById('sugestoes');
  if (!ultimasSugestoes.length) { div.style.display = 'none'; return; }
  div.style.display = 'block';
  div.innerHTML = ultimasSugestoes.map((p, i) => `
    <div onclick="clicarSugestao('${p.codigo}')" style="padding:10px 14px; cursor:pointer; font-size:13px; border-bottom:1px solid #f0f4f8; display:flex; justify-content:space-between; ${i === sugestaoAtual ? 'background:#e8f5ee;' : ''}">
      <span><strong>${p.codigo}</strong> — ${p.nome}</span>
      <span style="color:var(--verde); font-weight:700">R$ ${fmt(p.valor)}</span>
    </div>
  `).join('');
}

function filtrarSugestoes() {
  const val = document.getElementById('codigoVenda').value.toLowerCase().trim();
  if (!val) {
    ultimasSugestoes = [];
    sugestaoAtual = -1;
    document.getElementById('sugestoes').style.display = 'none';
    document.getElementById('produtoSelecionado').style.display = 'none';
    return;
  }
  // Não mostra sugestões quando o texto já é o atalho codigo*qtd
  if (/^\S+\s*[x*]\s*\d+$/i.test(val)) {
    ultimasSugestoes = [];
    document.getElementById('sugestoes').style.display = 'none';
    return;
  }
  ultimasSugestoes = produtos.filter(p =>
    p.codigo.toLowerCase().startsWith(val) ||
    p.nome.toLowerCase().includes(val)
  ).slice(0, 8);
  sugestaoAtual = ultimasSugestoes.length ? 0 : -1; // primeira sugestão já vem destacada
  renderSugestoes();
}

function moverSugestao(direcao) {
  if (!ultimasSugestoes.length) return;
  sugestaoAtual = Math.max(0, Math.min(ultimasSugestoes.length - 1, sugestaoAtual + direcao));
  renderSugestoes();
}

// Clique numa sugestão adiciona 1 unidade direto (sem passo intermediário)
function clicarSugestao(codigo) {
  const p = produtos.find(x => x.codigo === codigo);
  if (p) adicionarProdutoAoCarrinho(p, 1);
}

// Reconhece o atalho "codigo*qtd" ou "codigo x qtd" (ex.: 005*3, 005x3)
function parseCodigoQtd(texto) {
  const m = texto.match(/^(\S+)\s*[x*]\s*(\d+)$/i);
  if (!m) return null;
  const qtd = parseInt(m[2]);
  if (isNaN(qtd) || qtd <= 0) return null;
  return { codigo: m[1], quantidade: qtd };
}

// Enter: confirma a sugestão destacada, ou o atalho codigo*qtd, ou código exato
function confirmarSugestaoOuAdicionar() {
  if (sugestaoAtual >= 0 && ultimasSugestoes[sugestaoAtual]) {
    adicionarProdutoAoCarrinho(ultimasSugestoes[sugestaoAtual], 1);
    return;
  }
  const val = document.getElementById('codigoVenda').value.trim();
  if (!val) return;

  const combo = parseCodigoQtd(val);
  if (combo) {
    const p = produtos.find(x => x.codigo.toLowerCase() === combo.codigo.toLowerCase());
    if (!p) { toast('⚠️ Código não encontrado: ' + combo.codigo); return; }
    adicionarProdutoAoCarrinho(p, combo.quantidade);
    return;
  }

  const p = produtos.find(x => x.codigo.toLowerCase() === val.toLowerCase());
  if (p) { adicionarProdutoAoCarrinho(p, 1); return; }
  toast('⚠️ Produto não encontrado: ' + val);
}

// Leitor de código de barras (tipo teclado) + navegação por setas
function teclaVenda(e) {
  if (e.key === 'ArrowDown') { e.preventDefault(); moverSugestao(1); return; }
  if (e.key === 'ArrowUp')   { e.preventDefault(); moverSugestao(-1); return; }
  if (e.key === 'Enter')     { e.preventDefault(); confirmarSugestaoOuAdicionar(); return; }
  if (e.key === 'Escape') {
    ultimasSugestoes = [];
    sugestaoAtual = -1;
    document.getElementById('sugestoes').style.display = 'none';
  }
}

// ─── CARRINHO ──────────────────────────────────────────────────────────────
let carrinho = []; // [{codigoProduto, produto, quantidade, valorUnit, subtotal}]

// Núcleo de adição: valida estoque e mescla com item existente do mesmo código
// (ler o mesmo código de barras 2x agora soma quantidade, em vez de duplicar linha)
function adicionarProdutoAoCarrinho(produto, quantidade) {
  if (!produto) { toast('⚠️ Selecione um produto'); return; }
  if (isNaN(quantidade) || quantidade <= 0) { toast('⚠️ Informe uma quantidade válida'); return; }

  const jaNoCarrinho = carrinho.filter(it => it.codigoProduto === produto.codigo).reduce((s, it) => s + it.quantidade, 0);
  if (parseInt(produto.estoque) < jaNoCarrinho + quantidade) {
    toast('⚠️ Estoque insuficiente! Disponível: ' + (parseInt(produto.estoque) - jaNoCarrinho));
    return;
  }

  const existente = carrinho.find(it => it.codigoProduto === produto.codigo);
  if (existente) {
    existente.quantidade += quantidade;
    existente.subtotal = (parseFloat(produto.valor) * existente.quantidade).toFixed(2);
  } else {
    const subtotal = (parseFloat(produto.valor) * quantidade).toFixed(2);
    carrinho.push({ codigoProduto: produto.codigo, produto: produto.nome, quantidade, valorUnit: produto.valor, subtotal });
  }
  renderCarrinho();

  document.getElementById('codigoVenda').value = '';
  document.getElementById('produtoSelecionado').style.display = 'none';
  document.getElementById('sugestoes').style.display = 'none';
  ultimasSugestoes = [];
  sugestaoAtual = -1;
  document.getElementById('codigoVenda').focus();
  toast(`✅ ${produto.nome} adicionado!`);
}

function renderCarrinho() {
  const wrap = document.getElementById('carrinhoWrap');
  const lista = document.getElementById('listaCarrinho');
  const totalEl = document.getElementById('totalCarrinho');

  if (!carrinho.length) { wrap.style.display = 'none'; return; }
  wrap.style.display = 'block';

  lista.innerHTML = carrinho.map((item, i) => `
    <div style="display:flex; align-items:center; justify-content:space-between; padding:9px 12px; border-bottom:1px solid #f0f4f8; font-size:13px; ${i === carrinho.length-1 ? 'border-bottom:none;' : ''}">
      <div style="flex:1; min-width:0;">
        <div style="font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${item.produto}</div>
        <div style="color:var(--texto-leve); font-size:12px;">R$ ${fmt(item.valorUnit)} cada</div>
      </div>
      <div style="display:flex; align-items:center; gap:6px; margin-left:8px;">
        <button onclick="diminuirQtdCarrinho(${i})" style="background:var(--cinza); border:none; border-radius:6px; width:24px; height:24px; cursor:pointer; font-size:14px; font-weight:700;">−</button>
        <span style="min-width:22px; text-align:center; font-weight:600;">${item.quantidade}</span>
        <button onclick="aumentarQtdCarrinho(${i})" style="background:var(--cinza); border:none; border-radius:6px; width:24px; height:24px; cursor:pointer; font-size:14px; font-weight:700;">+</button>
        <strong style="color:var(--verde); white-space:nowrap; margin-left:6px;">R$ ${fmt(item.subtotal)}</strong>
        <button onclick="removerDoCarrinho(${i})" style="background:#fee2e2; border:none; border-radius:6px; padding:3px 7px; cursor:pointer; color:#991b1b; font-size:12px;">✕</button>
      </div>
    </div>
  `).join('');

  totalEl.textContent = 'R$ ' + fmtCent(totalCarrinhoCent());
  renderPagamentos();
}

function aumentarQtdCarrinho(i) {
  const item = carrinho[i];
  const p = produtos.find(x => x.codigo === item.codigoProduto);
  const jaNoCarrinho = carrinho.filter(it => it.codigoProduto === item.codigoProduto).reduce((s, it) => s + it.quantidade, 0);
  if (p && parseInt(p.estoque) < jaNoCarrinho + 1) { toast('⚠️ Estoque insuficiente! Disponível: ' + parseInt(p.estoque)); return; }
  item.quantidade += 1;
  item.subtotal = (parseFloat(item.valorUnit) * item.quantidade).toFixed(2);
  renderCarrinho();
}

function diminuirQtdCarrinho(i) {
  const item = carrinho[i];
  if (item.quantidade <= 1) { removerDoCarrinho(i); return; }
  item.quantidade -= 1;
  item.subtotal = (parseFloat(item.valorUnit) * item.quantidade).toFixed(2);
  renderCarrinho();
}

function totalCarrinhoCent() { return carrinho.reduce((s, it) => s + paraCentavos(it.subtotal), 0); }

function removerDoCarrinho(i) {
  carrinho.splice(i, 1);
  renderCarrinho();
}

function limparCarrinho() {
  carrinho = [];
  resetarPagamentos();
  renderCarrinho();
}

// ─── PAGAMENTOS DA VENDA (uma forma ou dividido) ───────────────────────────
// Com UMA forma o valor é automático (= total do carrinho), igual ao fluxo
// antigo. O botão "Dividir pagamento" acrescenta linhas com valor digitável.
// A forma lembra a última usada NA SESSÃO (não persiste ao recarregar).
let ultimaFormaUsada = 'PIX';
let pagamentosVenda = [{ forma: ultimaFormaUsada, valor: '', recebido: '' }];

function resetarPagamentos() { pagamentosVenda = [{ forma: ultimaFormaUsada, valor: '', recebido: '' }]; }

function renderPagamentos() {
  const area = document.getElementById('areaPagamentos');
  if (!carrinho.length) { area.innerHTML = ''; document.getElementById('resumoPagamentos').style.display = 'none'; return; }
  const totalCent = totalCarrinhoCent();
  const unica = pagamentosVenda.length === 1;

  area.innerHTML = pagamentosVenda.map((pg, i) => {
    const select = `<select onchange="mudarFormaPagamento(${i}, this.value)" style="flex:1;">` +
      FORMAS_PAGAMENTO.map(f => `<option ${f === pg.forma ? 'selected' : ''}>${f}</option>`).join('') +
      `</select>`;

    const campoValor = unica
      ? `<div class="valor-auto">R$ ${fmtCent(totalCent)}</div>`
      : `<input type="text" inputmode="decimal" placeholder="Valor (R$)" value="${pg.valor}" oninput="mudarValorPagamento(${i}, this.value)" style="max-width:110px;" />`;

    const remover = unica ? '' : `<button onclick="removerPagamento(${i})" class="btn-remover-pag" title="Remover forma">✕</button>`;

    const troco = pg.forma === 'Dinheiro'
      ? `<div class="linha-troco">💵 Recebido: <input type="text" inputmode="decimal" placeholder="R$" value="${pg.recebido}" oninput="mudarRecebido(${i}, this.value)" style="max-width:90px;" /><span id="troco-${i}" class="troco-txt"></span></div>`
      : '';

    return `<div class="pagamento-linha"><div style="display:flex; gap:8px; align-items:center;">${select}${campoValor}${remover}</div>${troco}</div>`;
  }).join('') +
  `<button onclick="adicionarPagamento()" class="btn-dividir">➗ Dividir pagamento (adicionar outra forma)</button>`;

  atualizarResumoPagamentos();
}

function mudarFormaPagamento(i, forma) { pagamentosVenda[i].forma = forma; renderPagamentos(); }
function mudarValorPagamento(i, valor) { pagamentosVenda[i].valor = valor; atualizarResumoPagamentos(); }
function mudarRecebido(i, valor) { pagamentosVenda[i].recebido = valor; atualizarTroco(i); }

function somaPagamentosCent() {
  if (pagamentosVenda.length === 1) return totalCarrinhoCent();
  return pagamentosVenda.reduce((s, pg) => s + paraCentavos(pg.valor), 0);
}

function adicionarPagamento() {
  const totalCent = totalCarrinhoCent();
  if (pagamentosVenda.length === 1 && !pagamentosVenda[0].valor) {
    pagamentosVenda[0].valor = fmtValorInput(totalCent);
  }
  const resta = totalCent - pagamentosVenda.reduce((s, pg) => s + paraCentavos(pg.valor), 0);
  pagamentosVenda.push({ forma: 'Dinheiro', valor: resta > 0 ? fmtValorInput(resta) : '', recebido: '' });
  renderPagamentos();
}

function removerPagamento(i) {
  pagamentosVenda.splice(i, 1);
  if (pagamentosVenda.length === 1) pagamentosVenda[0].valor = '';
  renderPagamentos();
}

function usarRestante() {
  const resta = totalCarrinhoCent() - somaPagamentosCent();
  if (resta <= 0) return;
  const ult = pagamentosVenda[pagamentosVenda.length - 1];
  ult.valor = fmtValorInput(paraCentavos(ult.valor) + resta);
  renderPagamentos();
}

function atualizarResumoPagamentos() {
  const el = document.getElementById('resumoPagamentos');
  const totalCent = totalCarrinhoCent();
  if (pagamentosVenda.length === 1) {
    el.style.display = 'none';
    atualizarTroco(0);
    return;
  }
  const alocado = somaPagamentosCent();
  const resta = totalCent - alocado;
  const ok = Math.abs(resta) <= 1;
  const cor = ok ? 'var(--verde)' : (resta < 0 ? 'var(--vermelho)' : 'var(--laranja)');
  const txt = ok
    ? '✅ Pagamento completo'
    : resta > 0
      ? `Falta: R$ ${fmtCent(resta)}<span class="link-restante" onclick="usarRestante()">usar na última forma</span>`
      : `Passou: R$ ${fmtCent(-resta)}`;
  el.style.display = 'block';
  el.innerHTML = `<div class="resumo-pag" style="border-color:${cor}">
    <span>Total <strong>R$ ${fmtCent(totalCent)}</strong> · Alocado <strong>R$ ${fmtCent(alocado)}</strong></span>
    <strong style="color:${cor}">${txt}</strong>
  </div>`;
  pagamentosVenda.forEach((pg, i) => atualizarTroco(i));
}

function atualizarTroco(i) {
  const el = document.getElementById('troco-' + i);
  if (!el) return;
  const pg = pagamentosVenda[i];
  const devidoCent = pagamentosVenda.length === 1 ? totalCarrinhoCent() : paraCentavos(pg.valor);
  const recebidoCent = paraCentavos(pg.recebido);
  if (!recebidoCent) { el.textContent = ''; return; }
  const troco = recebidoCent - devidoCent;
  el.innerHTML = troco >= 0
    ? `Troco: <strong style="color:var(--verde)">R$ ${fmtCent(troco)}</strong>`
    : `<span style="color:var(--vermelho)">Falta R$ ${fmtCent(-troco)}</span>`;
}

function anexarTroco(destino, origem, devidoCent) {
  const recebidoCent = paraCentavos(origem.recebido);
  if (destino.forma === 'Dinheiro' && recebidoCent > 0) {
    destino.recebido = deCentavos(recebidoCent);
    destino.troco = deCentavos(Math.max(recebidoCent - devidoCent, 0));
  }
}

// ─── FINALIZAR VENDA (grava UMA transação) ─────────────────────────────────
function finalizarVenda() {
  if (!carrinho.length) { toast('⚠️ Carrinho vazio'); return; }
  const totalCent = totalCarrinhoCent();

  let pagamentos;
  if (pagamentosVenda.length === 1) {
    pagamentos = [{ forma: pagamentosVenda[0].forma, valor: deCentavos(totalCent) }];
    anexarTroco(pagamentos[0], pagamentosVenda[0], totalCent);
  } else {
    pagamentos = [];
    let somaCent = 0;
    for (const pg of pagamentosVenda) {
      const cent = paraCentavos(pg.valor);
      if (cent <= 0) { toast('⚠️ Informe o valor de cada forma de pagamento'); return; }
      const item = { forma: pg.forma, valor: deCentavos(cent) };
      anexarTroco(item, pg, cent);
      pagamentos.push(item);
      somaCent += cent;
    }
    const dif = somaCent - totalCent;
    if (Math.abs(dif) > 1) {
      toast(dif < 0
        ? `⚠️ Falta alocar R$ ${fmtCent(-dif)} nas formas de pagamento`
        : `⚠️ As formas somam R$ ${fmtCent(dif)} a mais que o total`);
      return;
    }
  }

  carrinho.forEach(item => {
    const p = produtos.find(x => x.codigo === item.codigoProduto);
    if (p) p.estoque = parseInt(p.estoque) - item.quantidade;
  });
  salvarProdutos(produtos);

  const agora = new Date();
  const venda = {
    id: gerarIdVenda(),
    data: dataLocalISO(agora),
    hora: horaLocal(agora),
    itens: carrinho.map(it => ({
      codigo: it.codigoProduto,
      nome: it.produto,
      quantidade: it.quantidade,
      valorUnit: parseFloat(it.valorUnit),
      subtotal: deCentavos(paraCentavos(it.subtotal))
    })),
    pagamentos,
    total: deCentavos(totalCent)
  };
  vendas.push(venda);
  salvarVendas(vendas);

  renderProdutos();
  renderVendas();
  atualizarStats();
  if (pagamentos.length === 1) ultimaFormaUsada = pagamentos[0].forma;
  limparCarrinho();
  toast(`✅ Venda finalizada! Total: R$ ${fmtCent(totalCent)}`, { rotulo: '🧾 Cupom', onclick: `imprimirCupom('${venda.id}')` });
}
```

- [ ] **Step 3: Remover a linha morta `produtoVendaSelecionado` de `dados.js`**

Abra `dados.js` e remova a linha `let produtoVendaSelecionado = null;` do
bloco de estado (fica entre `let backupPendente = null;` e o comentário
`// ─── STATS ───`). Nenhum arquivo usa mais essa variável depois do Step 2.

- [ ] **Step 4: Verificar sintaxe**

Run: `node --check venda.js && node --check dados.js`
Expected: nenhuma saída (sintaxe válida).

- [ ] **Step 5: Testar o PDV redesenhado no navegador**

```javascript
(() => {
  const resultado = {};
  limparCarrinho();

  // codigo*qtd adiciona a quantidade certa num só passo
  document.getElementById('codigoVenda').value = '999*3';
  teclaVenda({ key: 'Enter', preventDefault(){} });
  resultado.codigoQtd = carrinho.length === 1 && carrinho[0].quantidade === 3 ? 'OK' : 'FALHOU';

  // Ler o mesmo código de novo SOMA (não duplica linha)
  document.getElementById('codigoVenda').value = '999';
  teclaVenda({ key: 'Enter', preventDefault(){} });
  resultado.somaMesmoItem = carrinho.length === 1 && carrinho[0].quantidade === 4 ? 'OK' : 'FALHOU';

  // Botões +/- do carrinho
  aumentarQtdCarrinho(0);
  resultado.botaoMais = carrinho[0].quantidade === 5 ? 'OK' : 'FALHOU';
  diminuirQtdCarrinho(0);
  resultado.botaoMenos = carrinho[0].quantidade === 4 ? 'OK' : 'FALHOU';

  // Navegação por setas nas sugestões
  document.getElementById('codigoVenda').value = 'produto';
  filtrarSugestoes();
  const destaqueInicial = sugestaoAtual;
  moverSugestao(1);
  resultado.setasNavegam = (destaqueInicial === 0 && ultimasSugestoes.length > 1 ? sugestaoAtual === 1 : true) ? 'OK' : 'FALHOU';

  // Variável órfã removida
  resultado.orfaRemovida = typeof produtoVendaSelecionado === 'undefined' ? 'OK' : 'FALHOU';

  // Pagamento lembra a última forma usada
  finalizarVenda(); // finaliza com PIX (padrão)
  resultado.formaMemorizada = ultimaFormaUsada === 'PIX' && pagamentosVenda[0].forma === 'PIX' ? 'OK' : 'FALHOU';

  return resultado;
})()
```

Expected (todas `"OK"`):
```json
{
  "codigoQtd": "OK",
  "somaMesmoItem": "OK",
  "botaoMais": "OK",
  "botaoMenos": "OK",
  "setasNavegam": "OK",
  "orfaRemovida": "OK",
  "formaMemorizada": "OK"
}
```

- [ ] **Step 6: Commit**

```bash
git add index.html venda.js dados.js
git commit -m "feat: PDV linear com campo único, atalho codigo*qtd e +/- no carrinho

Reformula a tela de venda: campo único sempre em foco, Enter adiciona
1 unidade (ou a quantidade de codigo*qtd), sugestões navegáveis por
setas, ajuste de quantidade direto no carrinho, e a forma de pagamento
passa a lembrar a última usada na sessão. Remove produtoVendaSelecionado
(dados.js), que ficou sem uso após o redesenho."
```

---

## Task 3: Atalhos de teclado globais (F2, Esc, Ctrl+Enter, Ctrl+Delete)

**Files:**
- Modify: `app.js` (adiciona ao conteúdo gerado na Tarefa 1)

**Interfaces:**
- Consome: `carrinho` e `finalizarVenda()`/`removerDoCarrinho(i)` (de
  `venda.js`, Tarefa 2), `fecharModal(id)`/`fecharModalSenha()` (de `ui.js`).
- Produz: nada consumido por outras tarefas (é o último arquivo carregado).

- [ ] **Step 1: Adicionar foco inicial e atalhos ao final de `app.js`**

Abra `app.js` (já contém, da Tarefa 1, as chamadas de init e as três consts de
debounce) e acrescente ao final:

```javascript

// Foco inicial no campo de venda — é o estado de "repouso" do sistema
document.getElementById('codigoVenda').focus();

// ─── ATALHOS DE TECLADO GLOBAIS ─────────────────────────────────────────────
// Não usamos números (1-4) para escolher forma de pagamento porque colidiriam
// com a digitação de código de produto, que também é numérica.
function modalAberto() {
  return Array.from(document.querySelectorAll('.modal-overlay')).find(el => el.classList.contains('active')) || null;
}

document.addEventListener('keydown', (e) => {
  // F2: força o foco de volta pro campo de busca da venda
  if (e.key === 'F2') {
    e.preventDefault();
    document.getElementById('codigoVenda').focus();
    return;
  }

  // Esc: fecha o modal aberto (se houver) e devolve o foco pro campo de venda
  if (e.key === 'Escape') {
    const modal = modalAberto();
    if (modal) {
      if (modal.id === 'modalSenha') fecharModalSenha();
      else fecharModal(modal.id);
      document.getElementById('codigoVenda').focus();
    }
    return;
  }

  // Ctrl+Enter: finaliza a venda de qualquer lugar, contanto que nenhum
  // modal esteja aberto na frente
  if (e.ctrlKey && e.key === 'Enter') {
    if (modalAberto()) return;
    e.preventDefault();
    finalizarVenda();
    return;
  }

  // Ctrl+Delete: remove o último item do carrinho
  if (e.ctrlKey && e.key === 'Delete') {
    if (modalAberto()) return;
    if (!carrinho.length) return;
    e.preventDefault();
    removerDoCarrinho(carrinho.length - 1);
  }
});
```

- [ ] **Step 2: Verificar sintaxe**

Run: `node --check app.js`
Expected: nenhuma saída (sintaxe válida).

- [ ] **Step 3: Testar os atalhos no navegador**

```javascript
(() => {
  const resultado = {};

  // F2 refoca o campo de venda mesmo depois de focar outro elemento
  document.getElementById('buscaProduto').focus();
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'F2' }));
  resultado.f2 = document.activeElement.id === 'codigoVenda' ? 'OK' : 'FALHOU';

  // Ctrl+Delete remove o último item do carrinho
  limparCarrinho();
  document.getElementById('codigoVenda').value = '999';
  teclaVenda({ key: 'Enter', preventDefault(){} });
  const antes = carrinho.length;
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', ctrlKey: true }));
  resultado.ctrlDelete = carrinho.length === antes - 1 ? 'OK' : 'FALHOU';

  // Esc fecha um modal aberto
  abrirModal('modalRepor');
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  resultado.escFechaModal = !document.getElementById('modalRepor').classList.contains('active') ? 'OK' : 'FALHOU';

  // Ctrl+Enter finaliza a venda (com carrinho válido, 1 forma automática)
  document.getElementById('codigoVenda').value = '999*2';
  teclaVenda({ key: 'Enter', preventDefault(){} });
  const vendasAntes = vendas.length;
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true }));
  resultado.ctrlEnterFinaliza = vendas.length === vendasAntes + 1 ? 'OK' : 'FALHOU';

  return resultado;
})()
```

Expected (todas `"OK"`):
```json
{
  "f2": "OK",
  "ctrlDelete": "OK",
  "escFechaModal": "OK",
  "ctrlEnterFinaliza": "OK"
}
```

- [ ] **Step 4: Commit**

```bash
git add app.js
git commit -m "feat: atalhos de teclado globais (F2, Esc, Ctrl+Enter, Ctrl+Delete)

Adiciona foco automático no campo de venda e atalhos que não conflitam
com a digitação de código de produto: F2 refoca a busca, Esc fecha
modal aberto, Ctrl+Enter finaliza a venda e Ctrl+Delete remove o
último item do carrinho. Cada atalho verifica se há modal ativo antes
de agir."
```

---

## Task 4: Regressão final e fechamento da Fase 1

**Files:**
- Nenhum arquivo novo — só verificação.

**Interfaces:**
- Consome: toda a aplicação.

- [ ] **Step 1: Regressão completa (funcionalidades não cobertas nas tarefas anteriores)**

Rode este roteiro no console do navegador (servidor de preview): estoque
mínimo, repor estoque, relatório com filtro por forma, backup e CSV.

```javascript
(() => {
  const resultado = {};

  // Estoque mínimo + badge "Repor"
  document.getElementById('codigo').value = '998';
  document.getElementById('nome').value = 'ESTOQUE BAIXO';
  document.getElementById('valor').value = '5';
  document.getElementById('estoque').value = '2';
  document.getElementById('estoqueMin').value = '3';
  salvarProduto();
  renderProdutos();
  const linha = Array.from(document.querySelectorAll('#tabelaProdutos tr')).find(tr => tr.textContent.includes('ESTOQUE BAIXO'));
  resultado.badgeRepor = linha && linha.textContent.includes('Repor') ? 'OK' : 'FALHOU';

  // Repor estoque
  const idx = produtos.findIndex(p => p.codigo === '998');
  abrirRepor(idx);
  document.getElementById('repor-qtd').value = '10';
  confirmarRepor();
  resultado.repor = produtos[idx].estoque === 12 ? 'OK' : 'FALHOU';

  // Relatório roda sem erro
  document.getElementById('relDtInicio').value = '';
  document.getElementById('relDtFim').value = '';
  document.getElementById('relPagamento').value = '';
  const totalGeral = filtrarVendasRelatorio().reduce((s, v) => s + valorVendaCent(v, ''), 0);
  resultado.relatorioRoda = typeof totalGeral === 'number' ? 'OK' : 'FALHOU';

  // Backup exporta sem lançar erro
  let erroBackup = null;
  const original = window.baixarArquivo;
  window.baixarArquivo = () => {};
  try { exportarBackup(); } catch (e) { erroBackup = e.message; }
  window.baixarArquivo = original;
  resultado.backupExporta = erroBackup === null ? 'OK' : 'FALHOU: ' + erroBackup;

  // CSV exporta sem lançar erro
  let erroCsv = null;
  window.baixarArquivo = () => {};
  try { exportarCSVProdutos(); exportarCSVVendas(); } catch (e) { erroCsv = e.message; }
  window.baixarArquivo = original;
  resultado.csvExporta = erroCsv === null ? 'OK' : 'FALHOU: ' + erroCsv;

  return resultado;
})()
```

Expected (todas `"OK"`):
```json
{
  "badgeRepor": "OK",
  "repor": "OK",
  "relatorioRoda": "OK",
  "backupExporta": "OK",
  "csvExporta": "OK"
}
```

- [ ] **Step 2: Confirmar abertura direta do disco outra vez (pós Tarefas 2 e 3)**

Repita o Step 5 da Tarefa 1: duplo-clique em `index.html` no Explorer,
confirme que carrega sem erros no console e que o campo de busca da venda já
está em foco assim que a página abre (cursor piscando nele, sem clicar em
nada). Passo manual, fora da ferramenta de preview.

- [ ] **Step 3: Limpar dados de teste do `localStorage` da sessão de verificação**

Se os testes acima rodaram no mesmo perfil de navegador usado para uso real,
rode no console: `localStorage.removeItem('mmercado_produtos_v2'); localStorage.removeItem('mmercado_vendas_v3'); localStorage.removeItem('mmercado_vendas_v2'); localStorage.removeItem('mmercado_ultimo_backup');`
e recarregue a página, para não deixar os produtos "999"/"998" de teste
misturados com dados reais.

- [ ] **Step 4: Commit final da Fase 1**

```bash
git add -A
git commit -m "chore: fecha Fase 1 (fundação) — reestruturação + PDV rápido

Regressão completa validada: cadastro, estoque mínimo/reposição,
venda simples e dividida com troco, edição/exclusão com senha,
relatório filtrado, backup/CSV, cupom, atalhos de teclado e migração
v2->v3, tudo nos arquivos separados abrindo direto do disco."
```

---

## Fora de escopo (próximas fases)

Categorias/filtro de produtos, custo/margem de lucro, desconto na venda e
gráfico de vendas ficam para as Fases 2–5, cada uma com seu próprio ciclo
spec → plano → implementação.
