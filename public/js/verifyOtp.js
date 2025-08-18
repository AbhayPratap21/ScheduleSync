// verifyOtp.js - handles OTP verification

document.getElementById('verify-otp-btn').addEventListener('click', async function() {
    const otp = document.getElementById('otp').value.trim();
    const msg = document.getElementById('msg');
    const email = localStorage.getItem('resetEmail');
    msg.textContent = '';
    if (!otp) {
        msg.textContent = 'Please enter the OTP.';
        msg.style.color = 'red';
        return;
    }
    try {
        const res = await fetch('/api/verify-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, otp })
        });
        const data = await res.json();
        if (res.ok) {
            window.location.href = 'resetPassword.html';
        } else {
            msg.textContent = data.message || 'OTP verification failed.';
            msg.style.color = 'red';
        }
    } catch (err) {
        msg.textContent = 'Error verifying OTP.';
        msg.style.color = 'red';
    }
});
