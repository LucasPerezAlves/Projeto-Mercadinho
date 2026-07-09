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
