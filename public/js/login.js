let emailId=document.getElementById("email")
let pass=document.getElementById("password")
let btn=document.getElementById('btn')
let selectroll =document.getElementById("selectroll")
btn.addEventListener('click', () => {
 console.log("hello");
     fetch('/login',{
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: emailId.value,
            password: pass.value,
            select : selectroll.value
        })
    })

    .then(res => res.json())
    .then(result => {
        if (result.success) {
            window.location= result.redirect;
        } else {
            alert(result.message);
        }
    })

    .catch(err => {
        console.error('Error:', err);
    });
});

// // Forgot Password handler
// let forgotBtn = document.getElementById('forgot-password');
// if (forgotBtn) {
//     forgotBtn.addEventListener('click', async function() {
//         const email = emailId.value.trim();
//         if (!email) {
//             alert('Please enter your email to reset password.');
//             return;
//         }
//         try {
//             const res = await fetch('/api/forgot-password', {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json' },
//                 body: JSON.stringify({ email })
//             });
//             const data = await res.json();
//             if (res.ok) {
//                 alert('Password reset email sent! Please check your inbox.');
//             } else {
//                 alert(data.message || 'Failed to send reset email.');
//             }
//         } catch (err) {
//             alert('Error sending reset email.');
//         }
//     });
// }
    
