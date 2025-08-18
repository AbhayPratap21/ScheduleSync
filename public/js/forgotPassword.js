// forgotPassword.js - handles email entry and OTP sending

document.getElementById('send-otp-btn').addEventListener('click', async function() {
    const email = document.getElementById('email').value.trim();
    const msg = document.getElementById('msg');
    msg.textContent = '';
    if (!email) {
        msg.textContent = 'Please enter your email.';
        msg.style.color = 'red';
        return;
    }
    try {
        const res = await fetch('/api/forgot-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
        });
        const data = await res.json();
        if (res.ok) {
            // Save email to localStorage for next step
            localStorage.setItem('resetEmail', email);
            window.location.href = 'verifyOtp.html';
        } else {
            msg.textContent = data.message || 'Failed to send OTP.';
            msg.style.color = 'red';
        }
    } catch (err) {
        msg.textContent = 'Error sending OTP.';
        msg.style.color = 'red';
    }
});
