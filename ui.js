// ui.js — toast, modais, sistema de senha, utilitário de debounce

  // ─── MODAL HELPERS ─────────────────────────────────────────────────────────
  function abrirModal(id)  { document.getElementById(id).classList.add('active'); }
  function fecharModal(id) { document.getElementById(id).classList.remove('active'); }
  window.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.modal-overlay').forEach(el => {
      el.addEventListener('click', e => {
        if (e.target === el) {
          if (el.id === 'modalSenha') fecharModalSenha();
          else fecharModal(el.id);
        }
      });
    });
  });


  // ─── SISTEMA DE SENHA ──────────────────────────────────────────────────────
  const SENHA_CORRETA = '38734500';
  let senhaAcaoCallback = null;

  function pedirSenha(callback) {
    senhaAcaoCallback = callback;
    document.getElementById('inputSenha').value = '';
    document.getElementById('senhaErro').style.display = 'none';
    abrirModal('modalSenha');
    setTimeout(() => document.getElementById('inputSenha').focus(), 200);
  }

  function confirmarSenha() {
    const digitada = document.getElementById('inputSenha').value;
    if (digitada === SENHA_CORRETA) {
      const cb = senhaAcaoCallback;
      senhaAcaoCallback = null;
      fecharModalSenha();
      // Pequeno delay para o CSS de fechamento terminar antes de abrir o próximo modal
      setTimeout(() => { if (cb) cb(); }, 120);
    } else {
      document.getElementById('senhaErro').style.display = 'block';
      document.getElementById('inputSenha').value = '';
      document.getElementById('inputSenha').focus();
    }
  }

  function fecharModalSenha() {
    fecharModal('modalSenha');
    senhaAcaoCallback = null;
  }


  // ─── TOAST ─────────────────────────────────────────────────────────────────
  // toast('mensagem') ou toast('mensagem', { rotulo: '🧾 Cupom', onclick: "imprimirCupom('V-...')" })
  function toast(msg, acao) {
    const el = document.getElementById('toast');
    el.innerHTML = acao
      ? msg + ` <button onclick="${acao.onclick}" style="margin-left:10px; background:var(--verde); color:white; border:none; border-radius:20px; padding:6px 14px; font-size:13px; font-weight:600; cursor:pointer; font-family:inherit;">${acao.rotulo}</button>`
      : msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), acao ? 7000 : 3000);
  }


  // ─── DESEMPENHO: BUSCAS COM DEBOUNCE ───────────────────────────────────────
  // Espera o usuário parar de digitar antes de redesenhar a tabela inteira —
  // faz muita diferença em computadores fracos.
  function debounce(fn, ms) {
    let timer;
    return function () { clearTimeout(timer); timer = setTimeout(fn, ms); };
  }
