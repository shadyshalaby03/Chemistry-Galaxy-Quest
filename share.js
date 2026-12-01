/* Chemistry Galaxy Quest - share your score on WhatsApp / Facebook (results page only)
   (c) 2026 Shady Shalaby - All Rights Reserved. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const url = () => location.protocol.startsWith('http') ? location.origin + location.pathname : '';
  function message() {
    const s = window.CGQ_score;
    if (!s) return 'Play Chemistry Galaxy Quest - a free 3D space adventure that teaches chemistry! ';
    return '\uD83D\uDE80 I scored ' + s.points + ' points and got ' + s.correct + '/30 chemistry questions right (' + s.acc + '%) in Chemistry Galaxy Quest! Can you beat me? ';
  }
  function openDialog() {
    const link = url(), msg = message(), s = window.CGQ_score;
    $('#share-score').textContent = s ? s.name + ' \u00B7 ' + s.points + ' pts \u00B7 ' + s.correct + '/30 correct' : '';
    $('#share-msg').textContent = link ? 'Post your score for friends and family:' : 'Sharing works once the game is hosted online (then the link is included automatically).';
    $('#share-wa').href = 'https://wa.me/?text=' + encodeURIComponent(msg + link);
    $('#share-fb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(link) + '&quote=' + encodeURIComponent(msg.trim());
    $('#share').classList.remove('hidden');
  }
  async function start() {
    const link = url();
    if (link && navigator.share) { try { await navigator.share({ title: 'Chemistry Galaxy Quest', text: message(), url: link }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    openDialog();
  }
  document.addEventListener('DOMContentLoaded', () => {
    $('#btn-share-results').addEventListener('click', start);
    $('#share-close').addEventListener('click', () => $('#share').classList.add('hidden'));
    $('#share-copy').addEventListener('click', async () => {
      const t = message() + url();
      try { await navigator.clipboard.writeText(t); } catch (e) { const i = document.createElement('textarea'); i.value = t; document.body.appendChild(i); i.select(); document.execCommand('copy'); i.remove(); }
      $('#share-copy').textContent = '\u2713 Copied!'; setTimeout(() => $('#share-copy').textContent = '\uD83D\uDD17 Copy score + link', 2000);
    });
  });
})();
