document.addEventListener('DOMContentLoaded', async () => {
    const user = await initPortal(null, 'Change Password', 'change-password');
    if (!user) return;
    setupChangePasswordForm();
});
