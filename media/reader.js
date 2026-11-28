// Script da webview de leitura. Sem dependências; toda ação vira uma mensagem validada pela extensão.
(function () {
  'use strict';
  const vscode = acquireVsCodeApi();
  const topicId = document.body.dataset.topic;

  document.addEventListener('click', function (event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const link = target.closest('a');
    if (link) {
      event.preventDefault();
      if (link.dataset.topic) vscode.postMessage({ type: 'openTopic', id: link.dataset.topic });
      else if (link.dataset.external || /^https:\/\//.test(link.getAttribute('href') || '')) {
        vscode.postMessage({ type: 'openExternal', url: link.href });
      } else if ((link.getAttribute('href') || '').startsWith('#')) {
        const el = document.getElementById(decodeURIComponent(link.getAttribute('href').slice(1)));
        if (el) el.scrollIntoView();
      }
      return;
    }

    const statusBtn = target.closest('.status-btn');
    if (statusBtn) {
      document.querySelectorAll('.status-btn').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === statusBtn));
      });
      vscode.postMessage({ type: 'setStatus', id: topicId, status: statusBtn.dataset.status });
      return;
    }

    const cardBtn = target.closest('.card-q');
    if (cardBtn) {
      const answer = document.getElementById(cardBtn.getAttribute('aria-controls'));
      const open = cardBtn.getAttribute('aria-expanded') === 'true';
      cardBtn.setAttribute('aria-expanded', String(!open));
      if (answer) answer.hidden = open;
      return;
    }

    const tplBtn = target.closest('[data-template]');
    if (tplBtn) vscode.postMessage({ type: 'scaffold', templateId: tplBtn.dataset.template });
  });

  const boxes = Array.prototype.slice.call(document.querySelectorAll('.checklist input[type=checkbox]'));
  const progress = document.getElementById('ck-progress');
  function updateProgress() {
    if (!progress) return;
    const done = boxes.filter(function (b) { return b.checked; }).length;
    progress.textContent = done + ' de ' + boxes.length + (done === boxes.length ? ' — marque o tópico como “Dominado” ✓' : '');
  }
  boxes.forEach(function (box) {
    box.addEventListener('change', function () {
      vscode.postMessage({ type: 'setCheck', id: topicId, index: Number(box.dataset.index), checked: box.checked });
      updateProgress();
    });
  });
  updateProgress();
})();
