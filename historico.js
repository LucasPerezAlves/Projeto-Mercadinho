// historico.js — tabela de vendas, editar/excluir venda, cupom

  // ─── RENDER VENDAS ─────────────────────────────────────────────────────────
  // Resumo dos itens da transação: "2× CAFÉ +1 item"
  function resumoItens(v) {
    const primeiro = v.itens[0];
    if (!primeiro) return '—';
    const txt = `${primeiro.quantidade}× ${primeiro.nome}`;
    return v.itens.length > 1
      ? `${txt} <span style="color:var(--texto-leve); white-space:nowrap;">+${v.itens.length - 1} item(ns)</span>`
      : txt;
  }

  // Resumo dos pagamentos: uma forma mostra só o nome; dividido mostra cada parte
  function resumoPagamentos(v) {
    if (v.pagamentos.length === 1) {
      const pg = v.pagamentos[0];
      return `${PAG_ICONES[pg.forma] || ''} ${pg.forma}`;
    }
    return v.pagamentos.map(pg => `${PAG_ICONES[pg.forma] || ''} ${pg.forma} <strong>R$ ${fmt(pg.valor)}</strong>`).join('<br>');
  }

  function renderVendas() {
    const busca = (document.getElementById('buscaVenda').value || '').toLowerCase();
    const tbody = document.getElementById('tabelaVendas');
    const filtradas = vendas.filter(v =>
      v.itens.some(it => (it.nome || '').toLowerCase().includes(busca)) ||
      v.pagamentos.some(pg => (pg.forma || '').toLowerCase().includes(busca)) ||
      String(v.total).includes(busca) ||
      fmt(v.total).includes(busca) ||
      (v.data || '').includes(busca) ||
      fmtData(v.data || '').includes(busca)
    );

    document.getElementById('contagem-vendas').textContent = `${filtradas.length} de ${vendas.length} vendas`;

    if (!filtradas.length) {
      tbody.innerHTML = `<tr><td colspan="6"><div class="empty"><div class="icon">🛒</div>Nenhuma venda registrada ainda</div></td></tr>`;
      return;
    }

    tbody.innerHTML = filtradas.map((v) => {
      const num = vendas.indexOf(v) + 1;
      const dataTxt = v.data ? fmtData(v.data) + (v.hora ? '<br><span style="color:var(--texto-leve); font-size:12px;">' + v.hora + '</span>' : '') : '—';
      return `<tr>
        <td><strong>#${num}</strong></td>
        <td style="white-space:nowrap;">${dataTxt}</td>
        <td>${resumoItens(v)}</td>
        <td>${resumoPagamentos(v)}</td>
        <td><strong>R$ ${fmt(v.total)}</strong></td>
        <td class="acoes">
          <button class="btn-icon btn-cupom" onclick="imprimirCupom('${v.id}')" title="Imprimir cupom">🧾</button>
          <button class="btn-icon btn-editar" onclick="abrirEditarVenda('${v.id}')">✏️ Editar</button>
          <button class="btn-icon btn-excluir" onclick="abrirExcluirVenda('${v.id}')">🗑️ Excluir</button>
        </td>
      </tr>`;
    }).join('');
  }


  // ─── EDITAR VENDA (transação: itens + pagamentos) ──────────────────────────
  // Trabalha numa CÓPIA da venda; só grava de verdade quando clicar em Salvar.
  // Como na exclusão, mexer aqui NÃO altera o estoque.
  function abrirEditarVenda(id) {
    pedirSenha(() => {
      const v = vendas.find(x => x.id === id);
      if (!v) return;
      editVendaId = id;
      edicaoVenda = JSON.parse(JSON.stringify(v));
      // Valores dos pagamentos viram texto editável (com vírgula)
      edicaoVenda.pagamentos = edicaoVenda.pagamentos.map(pg => ({ forma: pg.forma, valor: fmtValorInput(paraCentavos(pg.valor)) }));
      renderEdicaoVenda();
      abrirModal('modalEditarVenda');
    });
  }

  function totalEdicaoCent() {
    return edicaoVenda.itens.reduce((s, it) => s + paraCentavos(it.valorUnit) * it.quantidade, 0);
  }

  function renderEdicaoVenda() {
    const corpo = document.getElementById('editarVendaCorpo');

    const linhasItens = edicaoVenda.itens.map((it, i) => `
      <div style="display:flex; align-items:center; gap:8px; padding:7px 0; border-bottom:1px solid #f0f4f8; font-size:13px;">
        <div style="flex:1; min-width:0;">
          <div style="font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${it.nome}</div>
          <div style="color:var(--texto-leve); font-size:12px;">R$ ${fmt(it.valorUnit)} cada</div>
        </div>
        <input type="number" min="1" value="${it.quantidade}" onchange="mudarQtdEdicao(${i}, this.value)" style="max-width:70px; padding:7px 10px;" />
        <strong style="white-space:nowrap;">R$ ${fmtCent(paraCentavos(it.valorUnit) * it.quantidade)}</strong>
        <button onclick="removerItemEdicao(${i})" class="btn-remover-pag" title="Remover item">✕</button>
      </div>`).join('');

    const linhasPag = edicaoVenda.pagamentos.map((pg, i) => `
      <div style="display:flex; gap:8px; align-items:center; margin-bottom:8px;">
        <select onchange="edicaoVenda.pagamentos[${i}].forma = this.value" style="flex:1;">
          ${FORMAS_PAGAMENTO.map(f => `<option ${f === pg.forma ? 'selected' : ''}>${f}</option>`).join('')}
        </select>
        <input type="text" inputmode="decimal" value="${pg.valor}" oninput="edicaoVenda.pagamentos[${i}].valor = this.value; atualizarStatusEdicao()" style="max-width:110px;" />
        ${edicaoVenda.pagamentos.length > 1 ? `<button onclick="removerPagEdicao(${i})" class="btn-remover-pag">✕</button>` : ''}
      </div>`).join('');

    corpo.innerHTML = `
      <label style="display:block; font-size:12px; font-weight:600; color:var(--texto-leve); margin-bottom:5px; text-transform:uppercase; letter-spacing:0.5px;">Itens</label>
      <div style="margin-bottom:16px;">${linhasItens}</div>
      <label style="display:block; font-size:12px; font-weight:600; color:var(--texto-leve); margin-bottom:5px; text-transform:uppercase; letter-spacing:0.5px;">Formas de pagamento</label>
      ${linhasPag}
      <button onclick="adicionarPagEdicao()" class="btn-dividir">➕ Adicionar forma de pagamento</button>
      <div id="statusEdicao" style="margin-top:12px;"></div>`;
    atualizarStatusEdicao();
  }

  function atualizarStatusEdicao() {
    const totalCent = totalEdicaoCent();
    const somaCent = edicaoVenda.pagamentos.reduce((s, pg) => s + paraCentavos(pg.valor), 0);
    const dif = somaCent - totalCent;
    const ok = Math.abs(dif) <= 1;
    document.getElementById('statusEdicao').innerHTML = `
      <div class="resumo-pag" style="margin-bottom:0; border-color:${ok ? 'var(--verde)' : 'var(--vermelho)'}">
        <span>Total dos itens: <strong>R$ ${fmtCent(totalCent)}</strong></span>
        <strong style="color:${ok ? 'var(--verde)' : 'var(--vermelho)'}">
          ${ok ? '✅ Pagamentos conferem' : (dif < 0 ? `Falta R$ ${fmtCent(-dif)}` : `Passou R$ ${fmtCent(dif)}`)}
        </strong>
      </div>`;
  }

  function mudarQtdEdicao(i, val) {
    const q = parseInt(val);
    if (isNaN(q) || q < 1) { toast('⚠️ Quantidade inválida'); renderEdicaoVenda(); return; }
    edicaoVenda.itens[i].quantidade = q;
    renderEdicaoVenda();
  }

  function removerItemEdicao(i) {
    if (edicaoVenda.itens.length === 1) { toast('⚠️ A venda precisa de ao menos um item — para apagar tudo, use Excluir.'); return; }
    edicaoVenda.itens.splice(i, 1);
    renderEdicaoVenda();
  }

  function removerPagEdicao(i) {
    edicaoVenda.pagamentos.splice(i, 1);
    renderEdicaoVenda();
  }

  function adicionarPagEdicao() {
    const resta = totalEdicaoCent() - edicaoVenda.pagamentos.reduce((s, pg) => s + paraCentavos(pg.valor), 0);
    edicaoVenda.pagamentos.push({ forma: 'Dinheiro', valor: resta > 0 ? fmtValorInput(resta) : '' });
    renderEdicaoVenda();
  }

  function confirmarEditarVenda() {
    const totalCent = totalEdicaoCent();
    const pagamentos = [];
    let somaCent = 0;
    for (const pg of edicaoVenda.pagamentos) {
      const cent = paraCentavos(pg.valor);
      if (cent <= 0) { toast('⚠️ Informe o valor de cada forma de pagamento'); return; }
      pagamentos.push({ forma: pg.forma, valor: deCentavos(cent) });
      somaCent += cent;
    }
    if (Math.abs(somaCent - totalCent) > 1) { toast('⚠️ A soma dos pagamentos não bate com o total dos itens'); return; }

    const idx = vendas.findIndex(v => v.id === editVendaId);
    if (idx < 0) return;
    vendas[idx] = {
      ...vendas[idx],
      itens: edicaoVenda.itens.map(it => ({ ...it, subtotal: deCentavos(paraCentavos(it.valorUnit) * it.quantidade) })),
      pagamentos,
      total: deCentavos(totalCent)
    };
    salvarVendas(vendas);
    fecharModal('modalEditarVenda');
    renderVendas();
    atualizarStats();
    toast('✅ Venda atualizada!');
  }

  // ─── EXCLUIR VENDA ─────────────────────────────────────────────────────────
  function abrirExcluirVenda(id) {
    pedirSenha(() => {
      excluirVendaId = id;
      abrirModal('modalExcluirVenda');
    });
  }

  function confirmarExcluirVenda() {
    vendas = vendas.filter(v => v.id !== excluirVendaId);
    salvarVendas(vendas);
    fecharModal('modalExcluirVenda');
    renderVendas();
    atualizarStats();
    toast('🗑️ Venda excluída!');
  }


  // ─── CUPOM DA VENDA (impressão simples) ────────────────────────────────────
  function imprimirCupom(id) {
    const v = vendas.find(x => x.id === id);
    if (!v) { toast('⚠️ Venda não encontrada'); return; }

    const linhasItens = v.itens.map(it =>
      `<tr><td>${it.quantidade}× ${it.nome}</td><td class="dir">R$ ${fmt(it.subtotal)}</td></tr>`).join('');

    const linhasPag = v.pagamentos.map(pg => {
      let extra = '';
      if (pg.recebido !== undefined) {
        extra = `<tr class="leve"><td>&nbsp;&nbsp;Recebido</td><td class="dir">R$ ${fmt(pg.recebido)}</td></tr>` +
                `<tr class="leve"><td>&nbsp;&nbsp;Troco</td><td class="dir">R$ ${fmt(pg.troco)}</td></tr>`;
      }
      return `<tr><td>${pg.forma}</td><td class="dir">R$ ${fmt(pg.valor)}</td></tr>` + extra;
    }).join('');

    const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"/><title>Cupom da Venda</title>
<style>
  body { font-family: 'Courier New', Courier, monospace; font-size: 12px; color: #000; width: 280px; margin: 0 auto; padding: 12px 6px; }
  h1 { font-size: 15px; text-align: center; margin-bottom: 2px; }
  .centro { text-align: center; color: #333; }
  .sep { border-top: 1px dashed #000; margin: 8px 0; }
  table { width: 100%; border-collapse: collapse; }
  td { padding: 2px 0; vertical-align: top; }
  .dir { text-align: right; white-space: nowrap; }
  .leve { color: #555; }
  .total td { font-weight: bold; font-size: 13px; border-top: 1px dashed #000; padding-top: 5px; }
</style></head><body>
<h1>MINI MERCADO</h1>
<div class="centro">${v.data ? fmtData(v.data) : ''} ${v.hora || ''}</div>
<div class="sep"></div>
<table>
  ${linhasItens}
  <tr class="total"><td>TOTAL</td><td class="dir">R$ ${fmt(v.total)}</td></tr>
</table>
<div class="sep"></div>
<table>${linhasPag}</table>
<div class="sep"></div>
<div class="centro">Obrigado pela preferência!</div>
</body></html>`;

    const w = window.open('', '_blank', 'width=380,height=620');
    if (!w) { toast('⚠️ O navegador bloqueou a janela — libere pop-ups para imprimir.'); return; }
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 400);
  }

