/* Chemistry Galaxy Quest - share buttons (WhatsApp, Facebook, copy link, phone share sheet)
   (c) 2026 Shady Shalaby - All Rights Reserved. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const url = () => location.protocol.startsWith('http') ? location.origin + location.pathname : '';
  function text(fromResults) {
    let s = '';
    if (fromResults) { try { const st = window.CGQ_debug && CGQ_debug.state; if (st) s = 'I just finished Chemistry Galaxy Quest! Can you beat my score? '; } catch (e) { } }
    return s || 'Play Chemistry Galaxy Quest - a free 3D space adventure that teaches chemistry! ';
  }
  function open(fromResults) {
    const link = url(), msg = text(fromResults);
    if (!link) { $('#share-msg').textContent = 'Sharing works once the game is hosted online (the link will appear here).'; }
    else $('#share-msg').textContent = 'Send your friends and family the link:';
    const full = encodeURIComponent(msg + link);
    $('#share-wa').href = 'https://wa.me/?text=' + full;
    $('#share-fb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(link);
    $('#share').classList.remove('hidden');
  }
  async function start(fromResults) {
    const link = url();
    if (link && navigator.share) { try { await navigator.share({ title: 'Chemistry Galaxy Quest', text: text(fromResults), url: link }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    open(fromResults);
  }
  document.addEventListener('DOMContentLoaded', () => {
    const b1 = $('#btn-share'), b2 = $('#btn-share-results');
    if (b1) b1.addEventListener('click', () => start(false)); if (b2) b2.addEventListener('click', () => start(true));
    $('#share-close').addEventListener('click', () => $('#share').classList.add('hidden'));
    $('#share-copy').addEventListener('click', async () => {
      const link = url(); if (!link) return;
      try { await navigator.clipboard.writeText(link); } catch (e) { const t = document.createElement('input'); t.value = link; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
      $('#share-copy').textContent = '✓ Link copied!'; setTimeout(() => $('#share-copy').textContent = '🔗 Copy link', 2000);
    });
  });
})();
