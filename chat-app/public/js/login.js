if (localStorage.getItem('token')) location.href = '/chat.html';

const form = document.getElementById('loginForm');
const errorEl = document.getElementById('error');
const btn = document.getElementById('loginBtn');

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEl.textContent = '';
    btn.disabled = true;

    try {
        const res = await fetch('/auth/login', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                email: form.email.value.trim(),
                password: form.password.value,
            }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Login failed');

        localStorage.setItem('token', data.data.accessToken);
        localStorage.setItem('user', JSON.stringify(data.data.user));
        location.href = '/chat.html';
    } catch (err) {
        errorEl.textContent = err.message;
    } finally {
        btn.disabled = false;
    }
});
