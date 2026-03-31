document.addEventListener('DOMContentLoaded', () => {
    const signinForm = document.getElementById('admin-signin-form');
    const errorMessage = document.getElementById('error-message');

    if (signinForm) {
        signinForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            const savedEmail = localStorage.getItem('elite_stays_admin_email') || 'Shyamkumar@gmail.com';
            const savedPass = localStorage.getItem('elite_stays_admin_pass') || 'qWsTu98124$$';

            // Simple mock authentication
            if (email === savedEmail && password === savedPass) {
                errorMessage.style.display = 'none';
                
                // Set a session flag
                sessionStorage.setItem('adminLoggedIn', 'true');
                
                // Redirect to dashboard
                window.location.href = 'admin.html';
            } else {
                errorMessage.style.display = 'block';
            }
        });
    }
});
