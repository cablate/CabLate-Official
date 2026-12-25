// AMA 每一頁共用：開始時間一到，報名自動換成看回放；播放鈕；倒數；手機底部的購買列。
(() => {
  const root = document.querySelector('[data-ama]');
  if (!root) return;

  const end = Date.parse(root.dataset.closesAt || '');
  // 本機預覽才有 data-preview：網址加 ?state=none 可以看「時間過了」的樣子
  const pretend = root.hasAttribute('data-preview') && new URLSearchParams(location.search).get('state') === 'none';
  const isClosed = () => pretend || !end || Date.now() >= end;
  const update = () => {
    const closed = isClosed();
    document.querySelectorAll('[data-ama-state]').forEach((block) => { block.hidden = (block.dataset.amaState === 'none') !== closed; });
    const left = document.querySelector('[data-ama-countdown]');
    const hours = Math.floor((end - Date.now()) / 36e5);
    if (left && !closed && hours < 24 * 14) left.textContent = `離開始還有 ${hours >= 24 ? `${Math.floor(hours / 24)}\u00a0天 ` : ''}${hours % 24}\u00a0小時，額滿就關`;
  };
  update();
  // 頁面一直開著的人，時間到也會換
  if (!isClosed() && end - Date.now() < 864e5) setTimeout(update, end - Date.now() + 1000);

  const play = document.querySelector('[data-ama-play]');
  if (play) {
    const film = play.previousElementSibling;
    play.hidden = false;
    play.addEventListener('click', () => { film.play(); film.focus(); });
    film.addEventListener('play', () => { play.hidden = true; });
  }

  // 第一屏滑走後，手機底部才出現購買列；走到買票那段和最後一段就收起來，不重複擋
  const bar = document.querySelector('.buybar--ama');
  const rests = document.querySelectorAll('[data-ama-rest]');
  if (!bar || !rests.length) return;
  const visible = new Set(rests);
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target);
    bar.toggleAttribute('data-show', visible.size === 0);
  });
  rests.forEach((rest) => observer.observe(rest));
})();
