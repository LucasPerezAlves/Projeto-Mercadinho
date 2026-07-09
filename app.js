// app.js — inicialização (atalhos de teclado chegam na Tarefa 3)

  // ─── INIT ──────────────────────────────────────────────────────────────────
  renderProdutos();
  renderVendas();
  atualizarStats();
  atualizarAvisoBackup();


  const buscaProdutosDebounced = debounce(renderProdutos, 250);
  const buscaVendasDebounced   = debounce(renderVendas, 250);
  const sugestoesDebounced     = debounce(filtrarSugestoes, 200);

// Foco inicial no campo de venda — é o estado de "repouso" do sistema
document.getElementById('codigoVenda').focus();

// ─── ATALHOS DE TECLADO GLOBAIS ─────────────────────────────────────────────
// Não usamos números (1-4) para escolher forma de pagamento porque colidiriam
// com a digitação de código de produto, que também é numérica.
function modalAberto() {
  return Array.from(document.querySelectorAll('.modal-overlay')).find(el => el.classList.contains('active')) || null;
}

// Verdadeiro quando o foco está num campo de texto editável QUE NÃO SEJA o
// campo principal da venda — nesse caso, Ctrl+Delete/Ctrl+Enter têm
// significado nativo do navegador (apagar palavra, etc.) que não deve ser
// sequestrado pelos atalhos globais.
function focoEmCampoDeTextoForaDaVenda() {
  const el = document.activeElement;
  if (!el) return false;
  const editavel = el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT';
  return editavel && el.id !== 'codigoVenda';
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
  // modal esteja aberto na frente e o foco não esteja num campo editável
  if (e.ctrlKey && e.key === 'Enter') {
    if (modalAberto() || focoEmCampoDeTextoForaDaVenda()) return;
    e.preventDefault();
    finalizarVenda();
    return;
  }

  // Ctrl+Delete: remove o último item do carrinho
  if (e.ctrlKey && e.key === 'Delete') {
    if (modalAberto() || focoEmCampoDeTextoForaDaVenda()) return;
    if (!carrinho.length) return;
    e.preventDefault();
    removerDoCarrinho(carrinho.length - 1);
  }
});
