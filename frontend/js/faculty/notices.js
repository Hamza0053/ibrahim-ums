document.addEventListener('DOMContentLoaded', async () => {
    const user = await initPortal('faculty', 'Notices', 'notices');
    if (!user) return;

    document.getElementById('facultyNoticeForm').addEventListener('submit', publishNotice);
    await loadNotices();
});

async function loadNotices() {
    const data = await apiRequest('/api/notices');
    const container = document.getElementById('facultyNoticesList');
    if (data.notices.length === 0) {
        container.innerHTML = '<div class="card"><div class="empty-state"><i class="bi bi-megaphone"></i><div>No notices published yet.</div></div></div>';
        return;
    }

    container.innerHTML = data.notices
        .map(
            (n) => `
        <div class="card">
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
                    <h6 class="fw-bold mb-0">${escapeHtml(n.title)}</h6>
                    <span class="badge bg-light text-dark border">${escapeHtml(n.published_by_role.toUpperCase())}</span>
                </div>
                <p class="mb-2 small text-secondary">${escapeHtml(n.description)}</p>
                <div class="small text-muted"><i class="bi bi-clock me-1"></i>Published by ${escapeHtml(n.published_by_username)} on ${escapeHtml(n.created_at)}</div>
            </div>
        </div>`
        )
        .join('');
}

async function publishNotice(e) {
    e.preventDefault();
    const title = document.getElementById('noticeTitle').value.trim();
    const description = document.getElementById('noticeDescription').value.trim();
    try {
        await apiRequest('/api/notices', {
            method: 'POST',
            body: JSON.stringify({ title, description }),
        });
        showAlert('pageAlert', 'Notice published successfully.', 'success');
        document.getElementById('facultyNoticeForm').reset();
        await loadNotices();
    } catch (err) {
        showAlert('pageAlert', err.message, 'danger');
    }
}
