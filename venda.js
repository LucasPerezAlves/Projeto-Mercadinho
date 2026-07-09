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
  // Só suprime a lista de sugestões se o atalho codigo*qtd apontar pra um
  // produto REAL — senão "mix 2", "box 5" etc. (buscas de nome terminadas em
  // x + número) ficariam sem sugestão nenhuma por engano
  const comboDigitado = parseCodigoQtd(val);
  if (comboDigitado && produtos.some(p => p.codigo.toLowerCase() === comboDigitado.codigo.toLowerCase())) {
    ultimasSugestoes = [];
    sugestaoAtual = -1;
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

  // Só trata como atalho codigo*qtd se o código extraído for um produto real —
  // senão cai no fluxo normal (evita mensagem de erro enganosa tipo "mix 2"
  // virando "código não encontrado: mi")
  const combo = parseCodigoQtd(val);
  if (combo) {
    const p = produtos.find(x => x.codigo.toLowerCase() === combo.codigo.toLowerCase());
    if (p) { adicionarProdutoAoCarrinho(p, combo.quantidade); return; }
  }

  const p = produtos.find(x => x.codigo.toLowerCase() === val.toLowerCase());
  if (p) { adicionarProdutoAoCarrinho(p, 1); return; }
  toast('⚠️ Produto não encontrado: ' + val);
}

// Leitor de código de barras (tipo teclado) + navegação por setas
function teclaVenda(e) {
  if (e.key === 'Enter' && e.ctrlKey) return; // deixa o Ctrl+Enter global (finalizar venda) tratar sozinho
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
