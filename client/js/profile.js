const params = new URLSearchParams(window.location.search);
const userId = params.get('u');
const headerEl = document.getElementById('profile-header');
const postsEl = document.getElementById('user-posts');

if (!userId) {
  headerEl.innerHTML = `<p class="muted">No user id in URL. Try <a href="/" style="color: var(--accent);">going home</a>.</p>`;
  postsEl.innerHTML = '';
} else {
  loadProfile();
  loadPosts();
}

async function loadProfile() {
  try {
    const { user } = await api(`/users/${userId}`, { requireAuth: true });
    renderHeader(user);
  } catch (err) {
    headerEl.innerHTML = `<p class="muted">${escapeHtml(err.message)}</p>`;
  }
}

function renderHeader(user) {
  const actionBtn = user.isMe
    ? `<button class="follow-btn" id="edit-profile-btn">Edit profile</button>`
    : `<button class="follow-btn ${user.followedByMe ? 'following' : ''}" id="follow-btn">
         ${user.followedByMe ? 'Following' : 'Follow'}
       </button>`;

  headerEl.innerHTML = `
    <div class="profile-header">
      <div class="profile-top">
        ${avatarHtml(user, 'lg')}
        <div class="profile-info">
          <h1 class="profile-username">@${escapeHtml(user.username)}</h1>
          <p class="profile-bio ${user.bio ? '' : 'empty'}">${escapeHtml(user.bio || 'No bio yet.')}</p>
        </div>
        ${actionBtn}
      </div>
      <div class="profile-counts">
        <div class="profile-count"><strong>${user.postCount}</strong> <span>posts</span></div>
        <div class="profile-count"><strong id="follower-count">${user.followerCount}</strong> <span>followers</span></div>
        <div class="profile-count"><strong>${user.followingCount}</strong> <span>following</span></div>
      </div>
    </div>
  `;

  const followBtn = document.getElementById('follow-btn');
  if (followBtn) followBtn.addEventListener('click', () => toggleFollow(user));
  const editBtn = document.getElementById('edit-profile-btn');
  if (editBtn) editBtn.addEventListener('click', () => openEditModal(user));
}

async function toggleFollow(user) {
  const btn = document.getElementById('follow-btn');
  const followerCountEl = document.getElementById('follower-count');
  const wasFollowing = btn.classList.contains('following');
  btn.disabled = true;
  try {
    if (wasFollowing) {
      await api(`/users/${user.id}/follow`, { method: 'DELETE', requireAuth: true });
      btn.classList.remove('following');
      btn.textContent = 'Follow';
      followerCountEl.textContent = String(Number(followerCountEl.textContent) - 1);
    } else {
      await api(`/users/${user.id}/follow`, { method: 'POST', requireAuth: true });
      btn.classList.add('following');
      btn.textContent = 'Following';
      followerCountEl.textContent = String(Number(followerCountEl.textContent) + 1);
    }
  } catch (err) {
    alert(err.message);
  } finally {
    btn.disabled = false;
  }
}

function openEditModal(user) {
  const modal = document.createElement('div');
  modal.className = 'modal-backdrop';
  modal.innerHTML = `
    <div class="modal">
      <div class="modal-head">
        <h2>Edit profile</h2>
        <button class="modal-close" aria-label="Close">×</button>
      </div>
      <form id="edit-form" class="modal-body">
        <div class="avatar-edit">
          ${avatarHtml(user, 'lg')}
          <label class="avatar-pick-btn">
            Change photo
            <input type="file" id="avatar-input" accept="image/jpeg,image/png,image/webp" hidden />
          </label>
          <p class="muted" style="font-size: 0.8rem; margin: 0;">JPEG, PNG, or WebP · max 2 MB</p>
        </div>
        <div class="field">
          <label for="bio-input">Bio</label>
          <textarea id="bio-input" maxlength="280" rows="3">${escapeHtml(user.bio || '')}</textarea>
          <span class="char-count"><span id="bio-count">${(user.bio || '').length}</span>/280</span>
        </div>
        <div id="edit-alert" class="alert"></div>
        <button type="submit" class="primary-btn" id="save-btn">Save</button>
      </form>
    </div>
  `;
  document.body.appendChild(modal);

  const close = () => modal.remove();
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  modal.querySelector('.modal-close').addEventListener('click', close);

  const avatarInput = modal.querySelector('#avatar-input');
  const avatarPreview = modal.querySelector('.avatar-edit .avatar');
  avatarInput.addEventListener('change', () => {
    const f = avatarInput.files[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) {
      showAlert('File is larger than 2 MB');
      avatarInput.value = '';
      return;
    }
    const url = URL.createObjectURL(f);
    avatarPreview.classList.add('avatar-img');
    avatarPreview.innerHTML = `<img src="${url}" alt="" />`;
  });

  const bioInput = modal.querySelector('#bio-input');
  const bioCount = modal.querySelector('#bio-count');
  bioInput.addEventListener('input', () => {
    bioCount.textContent = bioInput.value.length;
  });

  const alertBox = modal.querySelector('#edit-alert');
  function showAlert(msg) {
    alertBox.textContent = msg;
    alertBox.className = 'alert error';
  }

  modal.querySelector('#edit-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const saveBtn = modal.querySelector('#save-btn');
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving…';

    const fd = new FormData();
    fd.append('bio', bioInput.value);
    if (avatarInput.files[0]) fd.append('avatar', avatarInput.files[0]);

    try {
      const { user: updated } = await api('/users/me', {
        method: 'PUT',
        formData: fd,
        requireAuth: true,
      });
      auth.updateUser({ avatarUrl: updated.avatarUrl, bio: updated.bio });
      close();
      loadProfile();
      loadPosts();
    } catch (err) {
      showAlert(err.message);
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save';
    }
  });
}

async function loadPosts() {
  try {
    const { posts } = await api(`/users/${userId}/posts`, { requireAuth: true });
    if (!posts.length) {
      postsEl.innerHTML = `<div class="empty-state">No posts yet.</div>`;
      return;
    }
    postsEl.innerHTML = posts.map(renderPostCard).join('');
  } catch (err) {
    postsEl.innerHTML = `<p class="muted">${escapeHtml(err.message)}</p>`;
  }
}

bindPostActions(postsEl, { onDelete: () => loadProfile() });
