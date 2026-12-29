function showAlert(containerId, message, type = 'success') {
    const container = document.getElementById(containerId);
    if (!container) return;

    const icon = type === 'success' ? 'bi-check-circle-fill' : type === 'danger' ? 'bi-exclamation-triangle-fill' : 'bi-info-circle-fill';
    container.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show shadow-sm d-flex align-items-center gap-2" role="alert">
            <i class="bi ${icon}"></i>
            <div>${escapeHtml(message)}</div>
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    `;
    container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function renderEmptyRow(colSpan, message, icon = 'bi-inbox') {
    return `
        <tr>
            <td colspan="${colSpan}">
                <div class="empty-state">
                    <i class="bi ${icon}"></i>
                    <div>${escapeHtml(message)}</div>
                </div>
            </td>
        </tr>
    `;
}

let confirmModalInstance = null;
function confirmDialog(title, message, confirmText = 'Delete', confirmVariant = 'danger') {
    return new Promise((resolve) => {
        let modalEl = document.getElementById('umsConfirmModal');
        if (!modalEl) {
            modalEl = document.createElement('div');
            modalEl.id = 'umsConfirmModal';
            modalEl.className = 'modal fade';
            modalEl.tabIndex = -1;
            modalEl.innerHTML = `
                <div class="modal-dialog modal-dialog-centered modal-sm">
                    <div class="modal-content">
                        <div class="modal-header border-0 pb-0">
                            <h6 class="modal-title fw-bold" id="umsConfirmTitle">Confirm</h6>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body small text-muted" id="umsConfirmMessage"></div>
                        <div class="modal-footer border-0 pt-0">
                            <button type="button" class="btn btn-light btn-sm" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" class="btn btn-danger btn-sm" id="umsConfirmOkBtn">Confirm</button>
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(modalEl);
        }

        if (!confirmModalInstance) {
            confirmModalInstance = new bootstrap.Modal(modalEl);
        }

        document.getElementById('umsConfirmTitle').textContent = title;
        document.getElementById('umsConfirmMessage').textContent = message;
        const okBtn = document.getElementById('umsConfirmOkBtn');
        okBtn.textContent = confirmText;
        okBtn.className = `btn btn-${confirmVariant} btn-sm`;

        let resolved = false;
        const onConfirm = () => {
            resolved = true;
            confirmModalInstance.hide();
            resolve(true);
        };
        const onHidden = () => {
            okBtn.removeEventListener('click', onConfirm);
            modalEl.removeEventListener('hidden.bs.modal', onHidden);
            if (!resolved) resolve(false);
        };

        okBtn.addEventListener('click', onConfirm);
        modalEl.addEventListener('hidden.bs.modal', onHidden);
        confirmModalInstance.show();
    });
}
