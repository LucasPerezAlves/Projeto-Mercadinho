// app.js — inicialização (atalhos de teclado chegam na Tarefa 3)

  // ─── INIT ──────────────────────────────────────────────────────────────────
  renderProdutos();
  renderVendas();
  atualizarStats();
  atualizarAvisoBackup();


  const buscaProdutosDebounced = debounce(renderProdutos, 250);
  const buscaVendasDebounced   = debounce(renderVendas, 250);
  const sugestoesDebounced     = debounce(filtrarSugestoes, 200);
