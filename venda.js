// venda.js — PDV: busca/seleção de produto, carrinho, pagamentos, finalizar venda

  // ─── SUGESTÕES DE BUSCA NA VENDA ──────────────────────────────────────────
  function filtrarSugestoes() {
    const val = document.getElementById('codigoVenda').value.toLowerCase().trim();
    const div = document.getElementById('sugestoes');
    if (!val) { div.style.display = 'none'; produtoVendaSelecionado = null; document.getElementById('produtoSelecionado').style.display = 'none'; return; }

    const matches = produtos.filter(p =>
      p.codigo.toLowerCase().startsWith(val) ||
      p.nome.toLowerCase().includes(val)
    ).slice(0, 8);

    if (!matches.length) { div.style.display = 'none'; return; }

    div.style.display = 'block';
    div.innerHTML = matches.map(p => `
      <div onclick="selecionarProduto('${p.codigo}')" style="padding:10px 14px; cursor:pointer; font-size:13px; border-bottom:1px solid #f0f4f8; display:flex; justify-content:space-between;" onmouseover="this.style.background='#f0faf4'" onmouseout="this.style.background=''">
        <span><strong>${p.codigo}</strong> — ${p.nome}</span>
        <span style="color:var(--verde); font-weight:700">R$ ${fmt(p.valor)}</span>
      </div>
    `).join('');
  }

  function selecionarProduto(codigo) {
    const p = produtos.find(x => x.codigo === codigo);
    if (!p) return;
    produtoVendaSelecionado = p;
    document.getElementById('codigoVenda').value = p.codigo;
    document.getElementById('sugestoes').style.display = 'none';
    const div = document.getElementById('produtoSelecionado');
    div.style.display = 'block';
    div.innerHTML = `<strong>${p.codigo}</strong> — ${p.nome} &nbsp;|&nbsp; <strong>R$ ${fmt(p.valor)}</strong> &nbsp;|&nbsp; Estoque: <strong>${p.estoque}</strong>`;
  }

  // Enter no campo de código: fluxo do leitor de código de barras (tipo teclado).
  // O leitor digita o código e envia Enter — o item entra direto no carrinho
  // (1 unidade se a quantidade estiver vazia). Digitação manual continua igual.
  function teclaVenda(e) {
    if (e.key === 'Enter') {
      const val = document.getElementById('codigoVenda').value.trim();
      if (!val) return;
      const p = produtos.find(x => x.codigo.toLowerCase() === val.toLowerCase());
      if (p) {
        produtoVendaSelecionado = p;
        const qtdEl = document.getElementById('quantidadeVenda');
        if (!qtdEl.value) qtdEl.value = 1;
        adicionarAoCarrinho();
      }
    }
  }

  // ─── CARRINHO ──────────────────────────────────────────────────────────────
  let carrinho = []; // [{produto, quantidade, valorUnit, subtotal}]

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
          <div style="color:var(--texto-leve); font-size:12px;">R$ ${fmt(item.valorUnit)} × ${item.quantidade}</div>
        </div>
        <div style="display:flex; align-items:center; gap:8px; margin-left:8px;">
          <strong style="color:var(--verde); white-space:nowrap;">R$ ${fmt(item.subtotal)}</strong>
          <button onclick="removerDoCarrinho(${i})" style="background:#fee2e2; border:none; border-radius:6px; padding:3px 7px; cursor:pointer; color:#991b1b; font-size:12px;">✕</button>
        </div>
      </div>
    `).join('');

    totalEl.textContent = 'R$ ' + fmtCent(totalCarrinhoCent());

    // O total mudou → atualiza também a área de pagamentos
    renderPagamentos();
  }

  function totalCarrinhoCent() { return carrinho.reduce((s, it) => s + paraCentavos(it.subtotal), 0); }

  function adicionarAoCarrinho() {
    const quantidade  = parseInt(document.getElementById('quantidadeVenda').value);
    const codigoInput = document.getElementById('codigoVenda').value.trim();

    // O código digitado no campo tem prioridade sobre uma seleção anterior
    let produto = produtos.find(p => p.codigo.toLowerCase() === codigoInput.toLowerCase());
    if (!produto) produto = produtoVendaSelecionado;

    if (!produto) { toast('⚠️ Selecione um produto'); return; }
    if (isNaN(quantidade) || quantidade <= 0) { toast('⚠️ Informe uma quantidade válida'); return; }

    // soma quantidade já no carrinho pra checar estoque
    const jaNoCarrinho = carrinho.filter(it => it.codigoProduto === produto.codigo).reduce((s, it) => s + it.quantidade, 0);
    if (parseInt(produto.estoque) < jaNoCarrinho + quantidade) {
      toast('⚠️ Estoque insuficiente! Disponível: ' + (parseInt(produto.estoque) - jaNoCarrinho));
      return;
    }

    const subtotal = (parseFloat(produto.valor) * quantidade).toFixed(2);
    carrinho.push({ codigoProduto: produto.codigo, produto: produto.nome, quantidade, valorUnit: produto.valor, subtotal });
    renderCarrinho();

    document.getElementById('codigoVenda').value = '';
    document.getElementById('quantidadeVenda').value = '';
    document.getElementById('produtoSelecionado').style.display = 'none';
    document.getElementById('sugestoes').style.display = 'none';
    produtoVendaSelecionado = null;
    toast(`✅ ${produto.nome} adicionado!`);
  }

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
  let pagamentosVenda = [{ forma: 'PIX', valor: '', recebido: '' }];

  function resetarPagamentos() { pagamentosVenda = [{ forma: 'PIX', valor: '', recebido: '' }]; }

  function renderPagamentos() {
    const area = document.getElementById('areaPagamentos');
    if (!carrinho.length) { area.innerHTML = ''; document.getElementById('resumoPagamentos').style.display = 'none'; return; }
    const totalCent = totalCarrinhoCent();
    const unica = pagamentosVenda.length === 1;

    area.innerHTML = pagamentosVenda.map((pg, i) => {
      const select = `<select onchange="mudarFormaPagamento(${i}, this.value)" style="flex:1;">` +
        FORMAS_PAGAMENTO.map(f => `<option ${f === pg.forma ? 'selected' : ''}>${f}</option>`).join('') +
        `</select>`;

      // Uma forma só: o valor é sempre o total (mostrado, não digitado)
      const campoValor = unica
        ? `<div class="valor-auto">R$ ${fmtCent(totalCent)}</div>`
        : `<input type="text" inputmode="decimal" placeholder="Valor (R$)" value="${pg.valor}" oninput="mudarValorPagamento(${i}, this.value)" style="max-width:110px;" />`;

      const remover = unica ? '' : `<button onclick="removerPagamento(${i})" class="btn-remover-pag" title="Remover forma">✕</button>`;

      // Dinheiro: campo opcional "Recebido" calcula o troco na hora
      const troco = pg.forma === 'Dinheiro'
        ? `<div class="linha-troco">💵 Recebido: <input type="text" inputmode="decimal" placeholder="R$" value="${pg.recebido}" oninput="mudarRecebido(${i}, this.value)" style="max-width:90px;" /><span id="troco-${i}" class="troco-txt"></span></div>`
        : '';

      return `<div class="pagamento-linha"><div style="display:flex; gap:8px; align-items:center;">${select}${campoValor}${remover}</div>${troco}</div>`;
    }).join('') +
    `<button onclick="adicionarPagamento()" class="btn-dividir">➗ Dividir pagamento (adicionar outra forma)</button>`;

    atualizarResumoPagamentos();
  }

  function mudarFormaPagamento(i, forma) { pagamentosVenda[i].forma = forma; renderPagamentos(); }
  // Digitação de valor só recalcula o resumo — não redesenha os campos (não perde o foco)
  function mudarValorPagamento(i, valor) { pagamentosVenda[i].valor = valor; atualizarResumoPagamentos(); }
  function mudarRecebido(i, valor) { pagamentosVenda[i].recebido = valor; atualizarTroco(i); }

  // Soma alocada nas formas (com uma forma só, é automaticamente o total)
  function somaPagamentosCent() {
    if (pagamentosVenda.length === 1) return totalCarrinhoCent();
    return pagamentosVenda.reduce((s, pg) => s + paraCentavos(pg.valor), 0);
  }

  function adicionarPagamento() {
    const totalCent = totalCarrinhoCent();
    // Ao dividir, a primeira linha deixa de ser automática e assume o total (editável)
    if (pagamentosVenda.length === 1 && !pagamentosVenda[0].valor) {
      pagamentosVenda[0].valor = fmtValorInput(totalCent);
    }
    const resta = totalCent - pagamentosVenda.reduce((s, pg) => s + paraCentavos(pg.valor), 0);
    pagamentosVenda.push({ forma: 'Dinheiro', valor: resta > 0 ? fmtValorInput(resta) : '', recebido: '' });
    renderPagamentos();
  }

  function removerPagamento(i) {
    pagamentosVenda.splice(i, 1);
    if (pagamentosVenda.length === 1) pagamentosVenda[0].valor = ''; // volta ao modo automático
    renderPagamentos();
  }

  // Joga o que falta pagar na última forma da lista (atalho do resumo)
  function usarRestante() {
    const resta = totalCarrinhoCent() - somaPagamentosCent();
    if (resta <= 0) return;
    const ult = pagamentosVenda[pagamentosVenda.length - 1];
    ult.valor = fmtValorInput(paraCentavos(ult.valor) + resta);
    renderPagamentos();
  }

  // Painel "Total · Alocado · Falta/Passou" — só aparece com pagamento dividido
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
    const ok = Math.abs(resta) <= 1; // tolerância de 1 centavo (arredondamento)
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

  // Troco da linha de Dinheiro: recebido − valor devido naquela forma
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

  // Anexa recebido/troco ao pagamento em Dinheiro (para o cupom)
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

    // Monta e valida a lista de pagamentos
    let pagamentos;
    if (pagamentosVenda.length === 1) {
      // Fluxo rápido: uma forma = valor total automático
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
      // A soma das formas precisa bater com o total (tolerância de 1 centavo)
      const dif = somaCent - totalCent;
      if (Math.abs(dif) > 1) {
        toast(dif < 0
          ? `⚠️ Falta alocar R$ ${fmtCent(-dif)} nas formas de pagamento`
          : `⚠️ As formas somam R$ ${fmtCent(dif)} a mais que o total`);
        return;
      }
    }

    // Debita o estoque de cada item
    carrinho.forEach(item => {
      const p = produtos.find(x => x.codigo === item.codigoProduto);
      if (p) p.estoque = parseInt(p.estoque) - item.quantidade;
    });
    salvarProdutos(produtos);

    // Grava a venda como UMA transação única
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
    limparCarrinho();
    toast(`✅ Venda finalizada! Total: R$ ${fmtCent(totalCent)}`, { rotulo: '🧾 Cupom', onclick: `imprimirCupom('${venda.id}')` });
  }

