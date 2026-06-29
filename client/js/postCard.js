function renderPostCard(post) {
  return `
    <article class="post" data-post-id="${post.id}">
      <a class="post-avatar" href="/profile.html?u=${post.author.id}">${avatarHtml(post.author)}</a>
      <div class="post-body">
        <div class="post-head">
          <a class="post-author" href="/profile.html?u=${post.author.id}">@${escapeHtml(post.author.username)}</a>
          <span class="post-time">· ${timeAgo(post.createdAt)}</span>
          ${post.isMine ? `<button class="post-delete" data-action="delete" title="Delete">×</button>` : ''}
        </div>
        <p class="post-content">${escapeHtml(post.content)}</p>
        <div class="post-actions">
          <button class="action like ${post.likedByMe ? 'liked' : ''}" data-action="like">
            <span class="action-icon">${post.likedByMe ? '♥' : '♡'}</span>
            <span class="action-count">${post.likeCount}</span>
          </button>
          <button class="action comment" data-action="toggle-comments">
            <span class="action-icon">💬</span>
            <span class="action-count">${post.commentCount}</span>
          </button>
        </div>
        <div class="comments" data-comments hidden></div>
      </div>
    </article>
  `;
}

function renderComment(c) {
  return `
    <div class="comment">
      <a class="comment-avatar" href="/profile.html?u=${c.author.id}">${avatarHtml(c.author)}</a>
      <div>
        <a class="comment-author" href="/profile.html?u=${c.author.id}">@${escapeHtml(c.author.username)}</a>
        <span class="comment-time">· ${timeAgo(c.createdAt)}</span>
        <p class="comment-content">${escapeHtml(c.content)}</p>
      </div>
    </div>
  `;
}

function bindPostActions(container, { onUpdate, onDelete } = {}) {
  container.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const article = btn.closest('[data-post-id]');
    if (!article) return;
    const postId = article.dataset.postId;
    const action = btn.dataset.action;

    if (action === 'like') {
      btn.disabled = true;
      try {
        const data = await api(`/posts/${postId}/like`, { method: 'POST', requireAuth: true });
        const icon = btn.querySelector('.action-icon');
        const count = btn.querySelector('.action-count');
        icon.textContent = data.liked ? '♥' : '♡';
        count.textContent = data.likeCount;
        btn.classList.toggle('liked', data.liked);
        onUpdate?.();
      } finally {
        btn.disabled = false;
      }
    } else if (action === 'delete') {
      if (!confirm('Delete this post?')) return;
      await api(`/posts/${postId}`, { method: 'DELETE', requireAuth: true });
      article.remove();
      onDelete?.(postId);
    } else if (action === 'toggle-comments') {
      await toggleComments(article);
    } else if (action === 'submit-comment') {
      await submitComment(article);
    }
  });
}

async function toggleComments(article) {
  const box = article.querySelector('[data-comments]');
  if (!box.hidden) {
    box.hidden = true;
    return;
  }
  const postId = article.dataset.postId;
  box.hidden = false;
  box.innerHTML = `<p class="muted">Loading…</p>`;
  try {
    const data = await api(`/posts/${postId}/comments`);
    box.innerHTML = `
      <div class="comment-list">${data.comments.map(renderComment).join('') || '<p class="muted">No comments yet.</p>'}</div>
      <form class="comment-form" data-comment-form>
        <input type="text" maxlength="280" placeholder="Add a comment…" required />
        <button type="submit" data-action="submit-comment">Post</button>
      </form>
    `;
    box.querySelector('[data-comment-form]').addEventListener('submit', async (e) => {
      e.preventDefault();
      await submitComment(article);
    });
  } catch (err) {
    box.innerHTML = `<p class="muted">${escapeHtml(err.message)}</p>`;
  }
}

async function submitComment(article) {
  const box = article.querySelector('[data-comments]');
  const form = box.querySelector('[data-comment-form]');
  const input = form.querySelector('input');
  const content = input.value.trim();
  if (!content) return;
  const btn = form.querySelector('button');
  btn.disabled = true;
  try {
    const data = await api(`/posts/${article.dataset.postId}/comments`, {
      method: 'POST',
      body: { content },
      requireAuth: true,
    });
    const list = box.querySelector('.comment-list');
    if (list.querySelector('.muted')) list.innerHTML = '';
    list.insertAdjacentHTML('beforeend', renderComment(data.comment));
    input.value = '';
    const countEl = article.querySelector('.comment .action-count');
    if (countEl) countEl.textContent = String(Number(countEl.textContent || 0) + 1);
  } finally {
    btn.disabled = false;
  }
}

window.renderPostCard = renderPostCard;
window.bindPostActions = bindPostActions;
