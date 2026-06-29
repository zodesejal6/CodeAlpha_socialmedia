const feedEl = document.getElementById('feed');

async function load() {
  try {
    const data = await api('/posts');
    if (!data.posts.length) {
      feedEl.innerHTML = `<div class="empty-state">No posts yet — be the first!</div>`;
      return;
    }
    feedEl.innerHTML = data.posts.map(renderPostCard).join('');
  } catch (err) {
    feedEl.innerHTML = `<p class="muted">Failed to load: ${escapeHtml(err.message)}</p>`;
  }
}

bindPostActions(feedEl);
load();
