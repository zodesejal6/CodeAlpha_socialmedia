const me = auth.getUser();
document.getElementById('compose-avatar').textContent = me.username[0].toUpperCase();

const composeForm = document.getElementById('compose');
const composeInput = document.getElementById('compose-input');
const composeBtn = document.getElementById('compose-btn');
const charCount = document.getElementById('char-count');
const feedEl = document.getElementById('feed');
const alertBox = document.getElementById('alert');

composeInput.addEventListener('input', () => {
  const len = composeInput.value.length;
  charCount.textContent = len;
  charCount.parentElement.classList.toggle('warn', len > 260);
  composeBtn.disabled = len === 0 || len > 280;
});

composeForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const content = composeInput.value.trim();
  if (!content) return;
  composeBtn.disabled = true;
  try {
    const data = await api('/posts', { method: 'POST', body: { content }, requireAuth: true });
    composeInput.value = '';
    charCount.textContent = '0';
    feedEl.insertAdjacentHTML('afterbegin', renderPostCard(data.post));
    removeEmptyPlaceholder();
  } catch (err) {
    showAlert(err.message);
  } finally {
    composeBtn.disabled = false;
  }
});

function showAlert(msg) {
  alertBox.textContent = msg;
  alertBox.className = 'alert error';
  setTimeout(() => { alertBox.className = 'alert'; }, 4000);
}

function removeEmptyPlaceholder() {
  const empty = feedEl.querySelector('.empty-state');
  if (empty) empty.remove();
}

async function loadFeed() {
  try {
    const data = await api('/feed', { requireAuth: true });
    if (!data.posts.length) {
      feedEl.innerHTML = `<div class="empty-state">Your feed is empty. Follow someone on <a href="/explore.html" style="color: var(--accent); text-decoration: none;">Explore</a> to see their posts here.</div>`;
      return;
    }
    feedEl.innerHTML = data.posts.map(renderPostCard).join('');
  } catch (err) {
    feedEl.innerHTML = `<p class="muted">Failed to load feed: ${escapeHtml(err.message)}</p>`;
  }
}

bindPostActions(feedEl);
loadFeed();
