document.addEventListener('DOMContentLoaded', async () => {
    const user = await initPortal('admin', 'Notices', 'notices');
    if (!user) return;

    document.getElementById('adminNoticeForm').addEventListener('submit', publishAdminNotice);
    await loadAdminNotices();
});

async function loadAdminNotices() {
    const data = await apiRequest('/api/notices');
    const container = document.getElementById('adminNoticesList');
    if (data.notices.length === 0) {
        container.innerHTML = '<div class="card"><div class="empty-state"><i class="bi bi-megaphone"></i><div>No notices published yet.</div></div></div>';
        return;
    }

    container.innerHTML = data.notices
        .map(
            (n) => `
        <div class="card">
            <div class="card-body d-flex justify-content-between align-items-start gap-3">
                <div>
                    <div class="d-flex align-items-center gap-2 mb-1">
                        <h6 class="fw-bold mb-0">${escapeHtml(n.title)}</h6>
                        <span class="badge bg-light text-dark border">${escapeHtml(n.published_by_role.toUpperCase())}</span>
                    </div>
                    <p class="mb-2 small text-secondary">${escapeHtml(n.description)}</p>
                    <div class="small text-muted"><i class="bi bi-clock me-1"></i>Published by ${escapeHtml(n.published_by_username)} on ${escapeHtml(n.created_at)}</div>
                </div>
                <button class="btn btn-outline-danger btn-sm text-nowrap" onclick="deleteAdminNotice(${n.id})">
                    <i class="bi bi-trash"></i> Delete
                </button>
            </div>
        </div>`
        )
        .join('');
}

async function publishAdminNotice(e) {
    e.preventDefault();
    const title = document.getElementById('adminNoticeTitle').value.trim();
    const description = document.getElementById('adminNoticeDescription').value.trim();
    try {
        await apiRequest('/api/notices', {
            method: 'POST',
            body: JSON.stringify({ title, description }),
        });
        showAlert('pageAlert', 'Notice published successfully.', 'success');
        document.getElementById('adminNoticeForm').reset();
        await loadAdminNotices();
    } catch (err) {
        showAlert('pageAlert', err.message, 'danger');
    }
}

window.deleteAdminNotice = async (id) => {
    const confirmed = await confirmDialog('Delete Notice', 'Are you sure you want to delete this notice?');
    if (!confirmed) return;
    try {
        await apiRequest(`/api/notices/${id}`, { method: 'DELETE' });
        showAlert('pageAlert', 'Notice deleted successfully.', 'success');
        await loadAdminNotices();
    } catch (err) {
        showAlert('pageAlert', err.message, 'danger');
    }
};
