// backup.js — exportar/importar JSON, exportar CSV, aviso de backup

  // ─── BACKUP / EXPORTAÇÃO / IMPORTAÇÃO ──────────────────────────────────────
  function baixarArquivo(nome, conteudo, tipo) {
    const blob = new Blob([conteudo], { type: tipo });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 200);
  }

  // Baixa um .json com TUDO (produtos + vendas) para levar a outro computador
  function exportarBackup() {
    const backup = {
      app: 'mini-mercado',
      schema: 3,
      geradoEm: new Date().toISOString(),
      produtos,
      vendas
    };
    baixarArquivo(`backup-mercadinho-${dataLocalISO()}.json`, JSON.stringify(backup, null, 2), 'application/json');
    localStorage.setItem(STORAGE_KEY_BACKUP, String(Date.now()));
    atualizarAvisoBackup();
    toast('✅ Backup exportado! Guarde o arquivo em local seguro (pendrive, nuvem...).');
  }

  function importarBackup() { document.getElementById('arquivoImportar').click(); }

  // Confere se o arquivo é mesmo um backup deste sistema antes de aplicar
  function validarBackup(d) {
    if (!d || typeof d !== 'object' || Array.isArray(d)) return 'não é um arquivo de backup deste sistema';
    if (!Array.isArray(d.produtos)) return 'lista de produtos ausente';
    if (!Array.isArray(d.vendas)) return 'lista de vendas ausente';
    if (d.produtos.some(p => !p || p.codigo === undefined || p.nome === undefined)) return 'há produto sem código ou nome';
    if (d.vendas.some(v => !v || !Array.isArray(v.itens) || !Array.isArray(v.pagamentos))) return 'as vendas não estão no formato deste sistema';
    return null; // válido
  }

  function arquivoImportarSelecionado(input) {
    const arquivo = input.files[0];
    input.value = ''; // permite escolher o mesmo arquivo de novo depois
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = () => {
      try {
        const dados = JSON.parse(leitor.result);
        const erro = validarBackup(dados);
        if (erro) { toast('⚠️ Arquivo inválido: ' + erro + '.'); return; }
        backupPendente = dados;
        document.getElementById('importar-detalhes').innerHTML =
          `O arquivo contém <strong>${dados.produtos.length} produto(s)</strong> e <strong>${dados.vendas.length} venda(s)</strong>` +
          (dados.geradoEm ? `, gerado em <strong>${new Date(dados.geradoEm).toLocaleString('pt-BR')}</strong>` : '') +
          `.<br><br>⚠️ Ao confirmar, os <strong>${produtos.length} produto(s)</strong> e <strong>${vendas.length} venda(s)</strong> atuais serão <strong>substituídos</strong>. Esta ação não pode ser desfeita.`;
        abrirModal('modalImportar');
      } catch (e) {
        toast('⚠️ Arquivo inválido: não foi possível ler o conteúdo.');
      }
    };
    leitor.onerror = () => toast('⚠️ Não foi possível abrir o arquivo.');
    leitor.readAsText(arquivo, 'utf-8');
  }

  function cancelarImportar() {
    backupPendente = null;
    fecharModal('modalImportar');
  }

  function confirmarImportar() {
    if (!backupPendente) return;
    produtos = backupPendente.produtos.map(p => ({
      codigo: String(p.codigo),
      nome: p.nome,
      valor: parseFloat(p.valor) || 0,
      estoque: parseInt(p.estoque) || 0,
      estoqueMinimo: parseInt(p.estoqueMinimo) || 0
    }));
    vendas = backupPendente.vendas;
    salvarProdutos(produtos);
    salvarVendas(vendas);
    backupPendente = null;
    fecharModal('modalImportar');
    renderProdutos();
    renderVendas();
    atualizarStats();
    atualizarAvisoBackup();
    toast('✅ Backup importado com sucesso!');
  }

  // ─── EXPORTAÇÃO CSV (abre no Excel em português) ───────────────────────────
  // Separador ";" e decimal com vírgula — padrão do Excel brasileiro.
  function csvCampo(v) {
    v = String(v === null || v === undefined ? '' : v);
    return (v.includes(';') || v.includes('"') || v.includes('\n')) ? '"' + v.replace(/"/g, '""') + '"' : v;
  }

  function baixarCSV(nome, linhas) {
    // O '﻿' (BOM) no início faz o Excel reconhecer os acentos corretamente
    const conteudo = '\ufeff' + linhas.map(l => l.map(csvCampo).join(';')).join('\r\n');
    baixarArquivo(nome, conteudo, 'text/csv;charset=utf-8');
    toast('✅ CSV exportado!');
  }

  function exportarCSVProdutos() {
    const linhas = [['Código', 'Produto', 'Preço (R$)', 'Estoque', 'Estoque Mínimo']];
    produtos.forEach(p => linhas.push([
      p.codigo, p.nome, fmtValorInput(paraCentavos(p.valor)), p.estoque, p.estoqueMinimo || 0
    ]));
    baixarCSV(`produtos-mercadinho-${dataLocalISO()}.csv`, linhas);
  }

  function exportarCSVVendas() {
    // Uma linha por item, repetindo os dados da transação (fácil de filtrar na planilha)
    const linhas = [['Venda', 'Data', 'Hora', 'Código', 'Produto', 'Qtd', 'Valor Unit (R$)', 'Subtotal (R$)', 'Pagamentos', 'Total da Venda (R$)']];
    vendas.forEach((v, n) => {
      const pagTxt = v.pagamentos.map(pg => `${pg.forma} R$ ${fmt(pg.valor)}`).join(' + ');
      v.itens.forEach(it => linhas.push([
        '#' + (n + 1),
        v.data ? fmtData(v.data) : '',
        v.hora || '',
        it.codigo || '',
        it.nome,
        it.quantidade,
        fmtValorInput(paraCentavos(it.valorUnit)),
        fmtValorInput(paraCentavos(it.subtotal)),
        pagTxt,
        fmtValorInput(paraCentavos(v.total))
      ]));
    });
    baixarCSV(`vendas-mercadinho-${dataLocalISO()}.csv`, linhas);
  }

  // ─── AVISO DISCRETO DE BACKUP ──────────────────────────────────────────────
  // Os dados vivem só no navegador deste computador; lembra o dono de exportar.
  function atualizarAvisoBackup() {
    const el = document.getElementById('avisoBackup');
    if (!el) return;
    const ultimo = parseInt(localStorage.getItem(STORAGE_KEY_BACKUP) || '0');
    el.classList.remove('alerta');
    if (!vendas.length && !ultimo) {
      el.textContent = 'Os dados ficam salvos só neste navegador — exporte backups regularmente.';
      return;
    }
    if (!ultimo) {
      el.classList.add('alerta');
      el.textContent = '⚠️ Nenhum backup feito ainda — os dados ficam só neste navegador.';
      return;
    }
    const dias = Math.floor((Date.now() - ultimo) / 86400000);
    if (dias >= 7) {
      el.classList.add('alerta');
      el.textContent = `⚠️ Último backup há ${dias} dia(s) — recomendamos exportar de novo.`;
    } else {
      el.textContent = `Último backup: ${new Date(ultimo).toLocaleDateString('pt-BR')}.`;
    }
  }
