if (auth.isLoggedIn()) {
  window.location.href = '/';
}

const form = document.getElementById('register-form');
const alertBox = document.getElementById('alert');
const submitBtn = document.getElementById('submit-btn');

function showAlert(msg, kind = 'error') {
  alertBox.textContent = msg;
  alertBox.className = `alert ${kind}`;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  alertBox.className = 'alert';
  submitBtn.disabled = true;
  submitBtn.textContent = 'Creating account…';

  try {
    const body = {
      username: form.username.value.trim(),
      email: form.email.value.trim(),
      password: form.password.value,
    };
    const data = await api('/auth/register', { method: 'POST', body });
    auth.set(data.token, data.user);
    window.location.href = '/';
  } catch (err) {
    showAlert(err.message);
    submitBtn.disabled = false;
    submitBtn.textContent = 'Sign up';
  }
});
