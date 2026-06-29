(function renderNav() {
  const user = auth.getUser();
  if (!user) {
    window.location.href = '/login.html';
    return;
  }

  const nav = document.createElement('nav');
  nav.className = 'nav';
  nav.innerHTML = `
    <div class="nav-inner">
      <div class="nav-row nav-row-top">
        <a href="/" class="nav-brand">Mini Social</a>
        <div class="nav-search" id="nav-search">
          <input type="search" id="search-input" placeholder="Search users…" autocomplete="off" />
          <div class="search-results" id="search-results" hidden></div>
        </div>
        <button class="nav-bell" id="nav-bell" aria-label="Notifications">
          🔔
          <span class="bell-badge" id="bell-badge" hidden>0</span>
        </button>
        <button id="nav-logout" class="nav-logout" aria-label="Log out">↩</button>
      </div>
      <div class="nav-row nav-tabs">
        <a href="/" data-route="home">Home</a>
        <a href="/explore.html" data-route="explore">Explore</a>
        <a href="/profile.html?u=${user.id}" data-route="profile">Profile</a>
      </div>
    </div>
    <div class="notif-panel" id="notif-panel" hidden>
      <div class="notif-head">
        <span>Notifications</span>
        <button id="mark-all-read" class="link-btn">Mark all read</button>
      </div>
      <div class="notif-list" id="notif-list"></div>
    </div>
  `;
  document.body.prepend(nav);

  document.getElementById('nav-logout').addEventListener('click', () => {
    auth.clear();
    window.location.href = '/login.html';
  });

  highlightActiveTab(nav);
  wireSearch();
  wireNotifications();
})();

function highlightActiveTab(nav) {
  const path = window.location.pathname;
  const route =
    path === '/' || path.endsWith('/index.html') ? 'home'
    : path.endsWith('/explore.html') ? 'explore'
    : path.endsWith('/profile.html') ? 'profile'
    : null;
  if (route) {
    const active = nav.querySelector(`a[data-route="${route}"]`);
    if (active) active.classList.add('active');
  }
}

function wireSearch() {
  const input = document.getElementById('search-input');
  const results = document.getElementById('search-results');
  let timer;
  let lastQuery = '';

  function close() {
    results.hidden = true;
    results.innerHTML = '';
  }

  input.addEventListener('input', () => {
    const q = input.value.trim();
    clearTimeout(timer);
    if (!q) { close(); return; }
    timer = setTimeout(async () => {
      if (q === lastQuery) return;
      lastQuery = q;
      try {
        const data = await api(`/users?q=${encodeURIComponent(q)}`);
        renderResults(data.users);
      } catch (err) {
        results.innerHTML = `<div class="search-empty">${escapeHtml(err.message)}</div>`;
        results.hidden = false;
      }
    }, 250);
  });

  input.addEventListener('focus', () => {
    if (input.value.trim() && results.innerHTML) results.hidden = false;
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#nav-search')) close();
  });

  function renderResults(users) {
    if (!users.length) {
      results.innerHTML = `<div class="search-empty">No users found</div>`;
    } else {
      results.innerHTML = users
        .map(
          (u) => `
        <a class="search-item" href="/profile.html?u=${u.id}">
          ${avatarHtml(u)}
          <div>
            <div class="search-name">@${escapeHtml(u.username)}</div>
            ${u.bio ? `<div class="search-bio">${escapeHtml(u.bio)}</div>` : ''}
          </div>
        </a>`
        )
        .join('');
    }
    results.hidden = false;
  }
}

function wireNotifications() {
  const bell = document.getElementById('nav-bell');
  const badge = document.getElementById('bell-badge');
  const panel = document.getElementById('notif-panel');
  const list = document.getElementById('notif-list');
  const markAll = document.getElementById('mark-all-read');

  async function refreshCount() {
    try {
      const { count } = await api('/notifications/unread-count', { requireAuth: true });
      if (count > 0) {
        badge.textContent = count > 99 ? '99+' : String(count);
        badge.hidden = false;
      } else {
        badge.hidden = true;
      }
    } catch {
      // Silent.
    }
  }

  async function loadList() {
    list.innerHTML = `<div class="notif-empty">Loading…</div>`;
    try {
      const { notifications } = await api('/notifications', { requireAuth: true });
      if (!notifications.length) {
        list.innerHTML = `<div class="notif-empty">No notifications yet.</div>`;
        return;
      }
      list.innerHTML = notifications.map(renderNotif).join('');
    } catch (err) {
      list.innerHTML = `<div class="notif-empty">${escapeHtml(err.message)}</div>`;
    }
  }

  bell.addEventListener('click', async (e) => {
    e.stopPropagation();
    if (panel.hidden) {
      await loadList();
      panel.hidden = false;
    } else {
      panel.hidden = true;
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#notif-panel') && !e.target.closest('#nav-bell')) {
      panel.hidden = true;
    }
  });

  markAll.addEventListener('click', async () => {
    await api('/notifications/read-all', { method: 'PATCH', requireAuth: true });
    refreshCount();
    loadList();
  });

  refreshCount();
  setInterval(refreshCount, 30000);
}

function renderNotif(n) {
  const username = n.actor ? `@${n.actor.username}` : 'Someone';
  const text =
    n.type === 'follow' ? `${username} started following you`
    : n.type === 'like' ? `${username} liked your post`
    : n.type === 'comment' ? `${username} commented on your post`
    : `${username} did something`;

  const href = n.post ? `/?post=${n.post}` : (n.actor ? `/profile.html?u=${n.actor.id}` : '#');

  return `
    <a class="notif-item ${n.read ? '' : 'unread'}" href="${href}">
      ${n.actor ? avatarHtml(n.actor) : '<div class="avatar avatar-sm">?</div>'}
      <div class="notif-body">
        <div class="notif-text">${escapeHtml(text)}</div>
        <div class="notif-time">${escapeHtml(timeAgo(n.createdAt))}</div>
      </div>
    </a>
  `;
}
