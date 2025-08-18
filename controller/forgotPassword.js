const nodemailer = require('nodemailer');
const { user } = require('../modals/schema');

// Send OTP to email
async function sendOtp(req, res) {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required.' });
    try {
        const foundUser = await user.findOne({ email });
        if (!foundUser) return res.status(404).json({ message: 'No user found with this email.' });

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
        foundUser.otp = otp;
        foundUser.otpExpiry = otpExpiry;
        await foundUser.save();

        // Configure nodemailer
        let transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: 'ayush0487negi0487@gmail.com', // replace with your email
                pass: 'vqss jrie ymel gpyx' // replace with your app password
            }
        });

        let mailOptions = {
            from: 'ayush0487negi0487@gmail.com',
            to: email,
            subject: 'Your OTP for Password Reset',
            text: `Your OTP for password reset is: ${otp}`
        };

        await transporter.sendMail(mailOptions);
        res.json({ message: 'OTP sent to your email.' });
    } catch (err) {
        console.error('Forgot password error:', err);
        res.status(500).json({ message: 'Failed to send OTP.' });
    }
}

// Verify OTP
async function verifyOtp(req, res) {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ message: 'Email and OTP are required.' });
    try {
        const foundUser = await user.findOne({ email });
        if (!foundUser || !foundUser.otp || !foundUser.otpExpiry) return res.status(400).json({ message: 'OTP not found. Please request again.' });
        if (foundUser.otp !== otp) return res.status(400).json({ message: 'Invalid OTP.' });
        if (foundUser.otpExpiry < new Date()) return res.status(400).json({ message: 'OTP expired.' });
        // OTP is valid
    foundUser.otp = null;
    foundUser.otpExpiry = null;
    foundUser.canResetPassword = true;
    await foundUser.save();
    res.json({ message: 'OTP verified. You can now reset your password.' });
    } catch (err) {
        res.status(500).json({ message: 'OTP verification failed.' });
    }
}

// Reset password
async function resetPassword(req, res) {
    const { email, newPassword } = req.body;
    if (!email || !newPassword) return res.status(400).json({ message: 'Email and new password are required.' });
    try {
        const foundUser = await user.findOne({ email });
        if (!foundUser) return res.status(404).json({ message: 'User not found.' });
        if (!foundUser.canResetPassword) return res.status(403).json({ message: 'OTP verification required before resetting password.' });
        const bcrypt = require('bcrypt');
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
        foundUser.password = hashedPassword;
        foundUser.canResetPassword = false;
        await foundUser.save();
        res.json({ message: 'Password reset successful.' });
    } catch (err) {
        res.status(500).json({ message: 'Password reset failed.' });
    }
}

module.exports = { sendOtp, verifyOtp, resetPassword };