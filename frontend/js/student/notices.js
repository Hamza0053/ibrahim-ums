document.addEventListener('DOMContentLoaded', async () => {
    const user = await initPortal('student', 'Notices', 'notices');
    if (!user) return;

    const data = await apiRequest('/api/notices');
    const container = document.getElementById('stuNoticesList');
    if (!data.notices || data.notices.length === 0) {
        container.innerHTML = '<div class="card"><div class="empty-state"><i class="bi bi-megaphone"></i><div>No notices published.</div></div></div>';
        return;
    }

    container.innerHTML = data.notices
        .map(
            (n) => `
        <div class="card">
            <div class="card-body">
                <h6 class="fw-bold mb-1">${escapeHtml(n.title)}</h6>
                <p class="mb-2 small text-secondary">${escapeHtml(n.description)}</p>
                <div class="small text-muted"><i class="bi bi-clock me-1"></i>Published by ${escapeHtml(n.published_by_username)} on ${escapeHtml(n.created_at)}</div>
            </div>
        </div>`
        )
        .join('');
});
