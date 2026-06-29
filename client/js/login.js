if (auth.isLoggedIn()) {
  window.location.href = '/';
}

const form = document.getElementById('login-form');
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
  submitBtn.textContent = 'Logging in…';

  try {
    const body = {
      email: form.email.value.trim(),
      password: form.password.value,
    };
    const data = await api('/auth/login', { method: 'POST', body });
    auth.set(data.token, data.user);
    window.location.href = '/';
  } catch (err) {
    showAlert(err.message);
    submitBtn.disabled = false;
    submitBtn.textContent = 'Log in';
  }
});
