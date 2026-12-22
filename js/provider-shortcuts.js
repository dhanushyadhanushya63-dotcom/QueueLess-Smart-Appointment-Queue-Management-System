/**
 * QueueLess – Service Provider Keyboard Shortcuts
 * Speeds up counter desk operations without needing the mouse:
 *   N : Call Next Token
 *   C : Complete Current Token
 *   S : Skip Current Token
 *   P : Pause / Resume Queue
 *   ? : Show Shortcuts Help Toast
 */

(function () {
  function isTypingTarget(el) {
    if (!el) return false;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
  }

  function clickIfEnabled(id) {
    const btn = document.getElementById(id);
    if (btn && !btn.disabled) btn.click();
  }

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || isTypingTarget(e.target)) return;
    const key = e.key.toLowerCase();
    if (key === 'n') clickIfEnabled('mainCallNextBtn');
    else if (key === 'c') clickIfEnabled('completeCurrentBtn');
    else if (key === 's') clickIfEnabled('skipCurrentBtn');
    else if (key === 'p') clickIfEnabled('pauseQueueBtn');
    else if (e.key === '?' && window.QLUI) {
      QLUI.toast(
        'Keyboard Shortcuts',
        'N: Call Next · C: Complete · S: Skip · P: Pause/Resume',
        'info'
      );
    }
  });
})();
