let departmentsCache = [];
let departmentModal;

document.addEventListener('DOMContentLoaded', async () => {
    const user = await initPortal('admin', 'Departments', 'departments');
    if (!user) return;

    departmentModal = new bootstrap.Modal(document.getElementById('departmentModal'));
    document.getElementById('addDepartmentBtn').addEventListener('click', () => openDepartmentModal());
    document.getElementById('departmentForm').addEventListener('submit', saveDepartment);

    await loadDepartments();
});

async function loadDepartments() {
    const data = await apiRequest('/api/admin/departments');
    departmentsCache = data.departments;

    const tbody = document.getElementById('departmentsTableBody');
    if (departmentsCache.length === 0) {
        tbody.innerHTML = renderEmptyRow(3, 'No departments found.', 'bi-building');
        return;
    }

    tbody.innerHTML = departmentsCache
        .map(
            (d) => `
        <tr>
            <td><span class="badge bg-primary-subtle text-primary border border-primary-subtle">${escapeHtml(d.code)}</span></td>
            <td class="fw-medium">${escapeHtml(d.name)}</td>
            <td class="text-end text-nowrap">
                <button class="btn btn-outline-secondary btn-sm me-1" onclick="editDepartment(${d.id})">
                    <i class="bi bi-pencil"></i> Edit
                </button>
                <button class="btn btn-outline-danger btn-sm" onclick="deleteDepartment(${d.id})">
                    <i class="bi bi-trash"></i> Delete
                </button>
            </td>
        </tr>`
        )
        .join('');
}

function openDepartmentModal(dept = null) {
    document.getElementById('departmentModalTitle').textContent = dept ? 'Edit Department' : 'Add Department';
    document.getElementById('departmentId').value = dept ? dept.id : '';
    document.getElementById('departmentCode').value = dept ? dept.code : '';
    document.getElementById('departmentName').value = dept ? dept.name : '';
    departmentModal.show();
}

window.editDepartment = (id) => {
    const dept = departmentsCache.find((d) => d.id === id);
    if (dept) openDepartmentModal(dept);
};

async function saveDepartment(e) {
    e.preventDefault();
    const id = document.getElementById('departmentId').value;
    const payload = {
        code: document.getElementById('departmentCode').value.trim(),
        name: document.getElementById('departmentName').value.trim(),
    };

    try {
        if (id) {
            await apiRequest(`/api/admin/departments/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
            showAlert('pageAlert', 'Department updated successfully.', 'success');
        } else {
            await apiRequest('/api/admin/departments', { method: 'POST', body: JSON.stringify(payload) });
            showAlert('pageAlert', 'Department added successfully.', 'success');
        }
        departmentModal.hide();
        await loadDepartments();
    } catch (err) {
        showAlert('pageAlert', err.message, 'danger');
    }
}

window.deleteDepartment = async (id) => {
    const confirmed = await confirmDialog('Delete Department', 'Are you sure you want to delete this department?');
    if (!confirmed) return;
    try {
        await apiRequest(`/api/admin/departments/${id}`, { method: 'DELETE' });
        showAlert('pageAlert', 'Department deleted successfully.', 'success');
        await loadDepartments();
    } catch (err) {
        showAlert('pageAlert', err.message, 'danger');
    }
};
