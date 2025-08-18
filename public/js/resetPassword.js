// resetPassword.js - handles password reset

document.getElementById('reset-password-btn').addEventListener('click', async function() {
    const newPassword = document.getElementById('new-password').value.trim();
    const confirmPassword = document.getElementById('confirm-password').value.trim();
    const msg = document.getElementById('msg');
    const email = localStorage.getItem('resetEmail');
    msg.textContent = '';
    if (!newPassword || !confirmPassword) {
        msg.textContent = 'Please fill in both fields.';
        msg.style.color = 'red';
        return;
    }
    if (newPassword !== confirmPassword) {
        msg.textContent = 'Passwords do not match.';
        msg.style.color = 'red';
        return;
    }
    try {
        const res = await fetch('/api/reset-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, newPassword })
        });
        const data = await res.json();
        if (res.ok) {
            msg.textContent = 'Password reset successful!';
            msg.style.color = 'green';
            setTimeout(() => { window.location.href = 'login.html'; }, 1500);
        } else {
            msg.textContent = data.message || 'Password reset failed.';
            msg.style.color = 'red';
        }
    } catch (err) {
        msg.textContent = 'Error resetting password.';
        msg.style.color = 'red';
    }
});
