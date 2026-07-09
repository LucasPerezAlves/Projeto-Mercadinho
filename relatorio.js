// relatorio.js — filtro de período/forma e impressão do relatório

  // ─── RELATÓRIO DE VENDAS ──────────────────────────────────────────────────
  function fmtData(d) {
    // retorna dd/mm/aaaa
    if (!d) return '';
    const [y,m,dia] = d.split('-');
    return `${dia}/${m}/${y}`;
  }

  function hoje() { return dataLocalISO(); } // sempre a data LOCAL do computador

  function setPeriodo(tipo, botao) {
    document.querySelectorAll('.periodo-btn').forEach(b => b.classList.remove('ativo'));
    if (botao) botao.classList.add('ativo');
    const now = new Date();
    let ini, fim = hoje();
    if (tipo === 'hoje') { ini = hoje(); }
    else if (tipo === 'ontem') {
      const d = new Date(now); d.setDate(d.getDate()-1);
      ini = fim = dataLocalISO(d);
    } else if (tipo === 'semana') {
      const d = new Date(now); d.setDate(d.getDate() - d.getDay());
      ini = dataLocalISO(d);
    } else if (tipo === 'mes') {
      ini = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-01`;
    } else { ini = ''; fim = ''; }
    document.getElementById('relDtInicio').value = ini;
    document.getElementById('relDtFim').value = fim;
    atualizarPreview();
  }

  function filtrarVendasRelatorio() {
    const ini = document.getElementById('relDtInicio').value;
    const fim = document.getElementById('relDtFim').value;
    const pag = document.getElementById('relPagamento').value;
    return vendas.filter(v => {
      const dt = v.data || null;
      if (ini && dt && dt < ini) return false;
      if (fim && dt && dt > fim) return false;
      // Entra no filtro se QUALQUER parte do pagamento for da forma escolhida
      if (pag && !v.pagamentos.some(p => p.forma === pag)) return false;
      return true;
    });
  }

  // Valor da venda considerado no relatório: com filtro de forma de pagamento,
  // conta só a PARTE paga naquela forma (venda dividida não é contada em dobro)
  function valorVendaCent(v, pag) {
    if (!pag) return paraCentavos(v.total);
    return v.pagamentos.filter(p => p.forma === pag).reduce((s, p) => s + paraCentavos(p.valor), 0);
  }

  function atualizarPreview() {
    const filtradas = filtrarVendasRelatorio();
    const pag = document.getElementById('relPagamento').value;
    const totalCent = filtradas.reduce((s, v) => s + valorVendaCent(v, pag), 0);
    const prev = document.getElementById('relPreview');
    prev.style.display = 'flex';
    document.getElementById('relPreviewTxt').textContent = `${filtradas.length} venda(s) encontrada(s)`;
    document.getElementById('relPreviewTotal').textContent = `R$ ${fmtCent(totalCent)}`;
  }

  function abrirRelatorio() {
    // Seta padrão: mês atual
    const now = new Date();
    document.getElementById('relDtInicio').value = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-01`;
    document.getElementById('relDtFim').value = hoje();
    document.getElementById('relPagamento').value = '';
    document.querySelectorAll('.periodo-btn').forEach(b => b.classList.remove('ativo'));
    atualizarPreview();
    abrirModal('modalRelatorio');
  }

  function gerarRelatorio() {
    const filtradas = filtrarVendasRelatorio();
    const ini = document.getElementById('relDtInicio').value;
    const fim = document.getElementById('relDtFim').value;
    const pag = document.getElementById('relPagamento').value;
    // Com filtro de forma, o total é só a parte paga naquela forma
    const totalCent = filtradas.reduce((s, v) => s + valorVendaCent(v, pag), 0);

    // Por forma de pagamento: soma os valores PARCIAIS de cada forma em todas
    // as transações (venda dividida conta cada parte na sua forma)
    const porPag = {};
    filtradas.forEach(v => v.pagamentos.forEach(p => {
      if (pag && p.forma !== pag) return;
      porPag[p.forma] = (porPag[p.forma] || 0) + paraCentavos(p.valor);
    }));

    // Produtos mais vendidos (por valor), a partir dos itens de cada transação
    const porProd = {};
    filtradas.forEach(v => v.itens.forEach(it => {
      if (!porProd[it.nome]) porProd[it.nome] = { qtd: 0, totalCent: 0 };
      porProd[it.nome].qtd += parseInt(it.quantidade) || 0;
      porProd[it.nome].totalCent += paraCentavos(it.subtotal);
    }));
    const topProds = Object.entries(porProd).sort((a,b) => b[1].totalCent - a[1].totalCent).slice(0,10);

    const dataGeracao = new Date().toLocaleString('pt-BR');
    const periodoTxt = ini || fim
      ? `${ini ? fmtData(ini) : '—'}  até  ${fim ? fmtData(fim) : '—'}`
      : 'Todo o histórico';

    const linhasVendas = filtradas.length === 0
      ? `<tr><td colspan="5" style="text-align:center;padding:20px;color:#888;">Nenhuma venda no período</td></tr>`
      : filtradas.map((v, i) => `
        <tr style="background:${i%2===0?'#fff':'#f9fbfc'};">
          <td>${i+1}</td>
          <td style="white-space:nowrap;">${v.data ? fmtData(v.data) : '—'}${v.hora ? ' ' + v.hora : ''}</td>
          <td>${v.itens.map(it => `${it.quantidade}× ${it.nome}`).join('<br>')}</td>
          <td>${v.pagamentos.map(p => v.pagamentos.length > 1 ? `${p.forma} (R$ ${fmt(p.valor)})` : p.forma).join('<br>')}</td>
          <td style="text-align:right; font-weight:600;">R$ ${fmt(v.total)}</td>
        </tr>`).join('');

    const linhasPag = Object.entries(porPag).map(([p, valCent]) => `
      <tr>
        <td>${PAG_ICONES[p]||''} ${p}</td>
        <td style="text-align:right; font-weight:700; color:#1a7a3c;">R$ ${fmtCent(valCent)}</td>
        <td style="text-align:right; color:#888;">${totalCent ? ((valCent/totalCent)*100).toFixed(1) : '0.0'}%</td>
      </tr>`).join('');

    const linhasTop = topProds.map(([nome, d], i) => `
      <tr style="background:${i%2===0?'#fff':'#f9fbfc'};">
        <td style="color:#888; font-size:11px;">${i+1}º</td>
        <td>${nome}</td>
        <td style="text-align:center;">${d.qtd}</td>
        <td style="text-align:right; font-weight:600; color:#1a7a3c;">R$ ${fmtCent(d.totalCent)}</td>
      </tr>`).join('');

    const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"/>
<title>Relatório de Vendas</title>
<style>
  * { box-sizing:border-box; margin:0; padding:0; }
  body { font-family: Arial, sans-serif; font-size: 13px; color: #1a2236; background: white; padding: 32px; }
  .cabecalho { border-bottom: 3px solid #1a7a3c; padding-bottom: 16px; margin-bottom: 24px; display:flex; justify-content:space-between; align-items:flex-end; }
  .cabecalho h1 { font-size: 22px; color: #1a7a3c; font-weight: 800; }
  .cabecalho .sub { font-size: 12px; color: #888; margin-top:4px; }
  .cabecalho .gerado { font-size: 11px; color: #aaa; text-align:right; }
  .resumo-cards { display:flex; gap:16px; margin-bottom:24px; }
  .card { flex:1; border:1.5px solid #e0e6ed; border-radius:10px; padding:14px 18px; }
  .card .lbl { font-size:10px; text-transform:uppercase; letter-spacing:0.8px; color:#888; font-weight:700; }
  .card .val { font-size:22px; font-weight:800; color:#1a7a3c; margin-top:4px; }
  .card .val.azul { color:#1a4fa0; }
  .card .val.preto { color:#1a2236; }
  .secao { margin-bottom:24px; }
  .secao h2 { font-size:13px; font-weight:800; text-transform:uppercase; letter-spacing:0.8px; color:#1a2236; margin-bottom:10px; padding-bottom:6px; border-bottom:2px solid #f0f4f8; }
  table { width:100%; border-collapse:collapse; font-size:12.5px; }
  th { background:#f0f4f8; padding:9px 10px; text-align:left; font-size:10px; text-transform:uppercase; letter-spacing:0.6px; color:#6b7a90; font-weight:700; }
  td { padding:8px 10px; border-bottom:1px solid #f0f4f8; }
  .total-row { background:#e8f5ee !important; font-weight:800; font-size:13px; }
  .total-row td { padding:10px; border-top:2px solid #1a7a3c; }
  .rodape { margin-top:32px; padding-top:12px; border-top:1px solid #e0e6ed; font-size:11px; color:#aaa; text-align:center; }
  @media print { body { padding:16px; } }
</style></head><body>

<div class="cabecalho">
  <div>
    <h1>🛒 Relatório de Vendas</h1>
    <div class="sub">Período: <strong>${periodoTxt}</strong>${pag ? ' · Pagamento: <strong>'+pag+'</strong>' : ''}</div>
  </div>
  <div class="gerado">Gerado em: ${dataGeracao}<br>Mini Mercado</div>
</div>

<div class="resumo-cards">
  <div class="card"><div class="lbl">Total faturado${pag ? ' em ' + pag : ''}</div><div class="val">R$ ${fmtCent(totalCent)}</div></div>
  <div class="card"><div class="lbl">Nº de vendas</div><div class="val azul">${filtradas.length}</div></div>
  <div class="card"><div class="lbl">Ticket médio</div><div class="val preto">R$ ${filtradas.length ? fmtCent(Math.round(totalCent/filtradas.length)) : '0,00'}</div></div>
</div>

${Object.keys(porPag).length ? `
<div class="secao">
  <h2>💳 Por Forma de Pagamento</h2>
  <table>
    <thead><tr><th>Forma</th><th style="text-align:right">Total</th><th style="text-align:right">%</th></tr></thead>
    <tbody>${linhasPag}
      <tr class="total-row"><td><strong>TOTAL GERAL</strong></td><td style="text-align:right">R$ ${fmtCent(totalCent)}</td><td style="text-align:right">100%</td></tr>
    </tbody>
  </table>
</div>` : ''}

${topProds.length ? `
<div class="secao">
  <h2>🏆 Produtos Mais Vendidos (Top ${topProds.length})</h2>
  <table>
    <thead><tr><th>#</th><th>Produto</th><th style="text-align:center">Qtd</th><th style="text-align:right">Total</th></tr></thead>
    <tbody>${linhasTop}</tbody>
  </table>
</div>` : ''}

<div class="secao">
  <h2>📋 Detalhamento de Vendas</h2>
  <table>
    <thead><tr><th>#</th><th>Data</th><th>Itens</th><th>Pagamento</th><th style="text-align:right">Total</th></tr></thead>
    <tbody>
      ${linhasVendas}
      ${filtradas.length ? `<tr class="total-row"><td colspan="4"><strong>TOTAL ${pag ? 'EM ' + pag.toUpperCase() : 'DO PERÍODO'}</strong></td><td style="text-align:right">R$ ${fmtCent(totalCent)}</td></tr>` : ''}
    </tbody>
  </table>
</div>

<div class="rodape">Sistema Mini Mercado · Relatório gerado automaticamente em ${dataGeracao}</div>
</body></html>`;

    const w = window.open('', '_blank', 'width=900,height=700');
    if (!w) { toast('⚠️ O navegador bloqueou a janela — libere pop-ups para imprimir.'); return; }
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 600);
    fecharModal('modalRelatorio');
  }

