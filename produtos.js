// produtos.js — cadastro, edição, exclusão e reposição de estoque

  // ─── RENDER PRODUTOS ───────────────────────────────────────────────────────
  function renderProdutos() {
    const busca = (document.getElementById('buscaProduto').value || '').toLowerCase();
    const tbody = document.getElementById('tabelaProdutos');
    const filtrados = produtos.filter((p, _i) =>
      p.codigo.toLowerCase().includes(busca) ||
      p.nome.toLowerCase().includes(busca) ||
      String(p.valor).includes(busca)
    );

    document.getElementById('contagem-produtos').textContent = `${filtrados.length} de ${produtos.length} produtos`;

    if (!filtrados.length) {
      tbody.innerHTML = `<tr><td colspan="6"><div class="empty"><div class="icon">📦</div>Nenhum produto encontrado</div></td></tr>`;
      return;
    }

    tbody.innerHTML = filtrados.map((p) => {
      const idx = produtos.indexOf(p);
      const est = parseInt(p.estoque);
      const min = parseInt(p.estoqueMinimo) || 0;
      const badge = est <= 0
        ? `<span class="badge badge-vermelho">❌ 0</span>`
        : est <= min
          ? `<span class="badge badge-laranja">⚠️ ${est}</span>`
          : est > 10
            ? `<span class="badge badge-verde">✅ ${est}</span>`
            : `<span class="badge badge-cinza">${est}</span>`;
      const status = est <= 0
        ? '<span class="badge badge-vermelho">Sem estoque</span>'
        : est <= min
          ? '<span class="badge badge-laranja">Repor</span>'
          : '<span class="badge badge-verde">OK</span>';
      const precoFmt = parseFloat(p.valor) > 0 ? `R$ ${fmt(p.valor)}` : `<span style="color:var(--texto-leve)">—</span>`;
      return `<tr>
        <td><strong>${p.codigo}</strong></td>
        <td>${p.nome}</td>
        <td>${precoFmt}</td>
        <td>${badge}</td>
        <td>${status}</td>
        <td class="acoes">
          <button class="btn-icon btn-repor" onclick="abrirRepor(${idx})">➕ Repor</button>
          <button class="btn-icon btn-editar" onclick="abrirEditarProduto(${idx})">✏️ Editar</button>
          <button class="btn-icon btn-excluir" onclick="abrirExcluirProduto(${idx})">🗑️ Excluir</button>
        </td>
      </tr>`;
    }).join('');
  }


  // ─── SALVAR PRODUTO ────────────────────────────────────────────────────────
  function salvarProduto() {
    const codigo  = document.getElementById('codigo').value.trim();
    const nome    = document.getElementById('nome').value.trim();
    const valor   = parseFloat(document.getElementById('valor').value);
    const estoque = parseInt(document.getElementById('estoque').value);
    const estoqueMinimo = parseInt(document.getElementById('estoqueMin').value) || 0;

    if (!codigo || !nome) { toast('⚠️ Preencha código e nome'); return; }
    if (isNaN(valor))     { toast('⚠️ Informe um preço válido'); return; }
    if (isNaN(estoque))   { toast('⚠️ Informe a quantidade em estoque'); return; }

    if (produtos.some(p => p.codigo === codigo)) { toast('⚠️ Código já cadastrado'); return; }

    produtos.push({ codigo, nome, valor, estoque, estoqueMinimo });
    salvarProdutos(produtos);
    renderProdutos();
    atualizarStats();

    document.getElementById('codigo').value = '';
    document.getElementById('nome').value = '';
    document.getElementById('valor').value = '';
    document.getElementById('estoque').value = '';
    document.getElementById('estoqueMin').value = '';
    toast('✅ Produto cadastrado!');
  }


  // ─── EDITAR PRODUTO ────────────────────────────────────────────────────────
  function abrirEditarProduto(idx) {
    editProdutoIdx = idx;
    const p = produtos[idx];
    document.getElementById('edit-codigo').value  = p.codigo;
    document.getElementById('edit-nome').value    = p.nome;
    document.getElementById('edit-valor').value   = p.valor;
    document.getElementById('edit-estoque').value = p.estoque;
    document.getElementById('edit-estoque-min').value = p.estoqueMinimo || 0;
    abrirModal('modalEditarProduto');
  }

  function confirmarEditarProduto() {
    const codigo  = document.getElementById('edit-codigo').value.trim();
    const nome    = document.getElementById('edit-nome').value.trim();
    const valor   = parseFloat(document.getElementById('edit-valor').value);
    const estoque = parseInt(document.getElementById('edit-estoque').value);
    const estoqueMinimo = parseInt(document.getElementById('edit-estoque-min').value) || 0;
    if (!codigo || !nome || isNaN(valor) || isNaN(estoque)) { toast('⚠️ Preencha todos os campos'); return; }

    // Não deixa dois produtos com o mesmo código (ignora o próprio produto em edição)
    if (produtos.some((p, i) => i !== editProdutoIdx && p.codigo === codigo)) {
      toast('⚠️ Já existe outro produto com esse código'); return;
    }

    produtos[editProdutoIdx] = { codigo, nome, valor, estoque, estoqueMinimo };
    salvarProdutos(produtos);
    fecharModal('modalEditarProduto');
    renderProdutos();
    atualizarStats();
    toast('✅ Produto atualizado!');
  }

  // ─── REPOR ESTOQUE (entrada rápida de mercadoria) ──────────────────────────
  function abrirRepor(idx) {
    reporProdutoIdx = idx;
    const p = produtos[idx];
    document.getElementById('repor-info').innerHTML = `<strong>${p.nome}</strong><br>Estoque atual: <strong>${p.estoque}</strong>`;
    document.getElementById('repor-qtd').value = '';
    abrirModal('modalRepor');
    setTimeout(() => document.getElementById('repor-qtd').focus(), 200);
  }

  function confirmarRepor() {
    const qtd = parseInt(document.getElementById('repor-qtd').value);
    if (isNaN(qtd) || qtd <= 0) { toast('⚠️ Informe uma quantidade válida'); return; }
    const p = produtos[reporProdutoIdx];
    p.estoque = parseInt(p.estoque) + qtd;
    salvarProdutos(produtos);
    fecharModal('modalRepor');
    renderProdutos();
    atualizarStats();
    toast(`✅ +${qtd} no estoque de ${p.nome} (agora: ${p.estoque})`);
  }

  // ─── EXCLUIR PRODUTO ───────────────────────────────────────────────────────
  function abrirExcluirProduto(idx) {
    excluirProdutoIdx = idx;
    document.getElementById('excluir-produto-nome').textContent = produtos[idx].nome;
    abrirModal('modalExcluirProduto');
  }

  function confirmarExcluirProduto() {
    produtos.splice(excluirProdutoIdx, 1);
    salvarProdutos(produtos);
    fecharModal('modalExcluirProduto');
    renderProdutos();
    toast('🗑️ Produto excluído!');
  }

