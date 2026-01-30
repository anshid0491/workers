document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();

    // Check auth
    const role = localStorage.getItem('userRole');
    if (role !== 'worker') {
        window.location.href = 'index.html';
        return;
    }

    const userName = localStorage.getItem('userName') || 'John Doe';
    const store = window.WorkStore.getStore();
    const workerData = store.workers.find(w => w.name === userName) || store.workers[0];

    // Profile info
    document.getElementById('workerName').textContent = workerData.name;
    document.getElementById('workerRole').textContent = workerData.role;
    document.getElementById('workerAvatar').src = workerData.avatar;

    // Stats
    document.getElementById('currentSalary').textContent = `$${workerData.salary.toLocaleString()}`;
    document.getElementById('currentAttendance').textContent = workerData.attendance;
    document.getElementById('currentHours').textContent = `${workerData.hours}h`;

    // Clock
    setInterval(updateClock, 1000);
    updateClock();

    // History
    renderHistory(store.history);

    // Upload simulation
    const dropZone = document.getElementById('dropZone');
    const previewGrid = document.getElementById('previewGrid');

    dropZone.onclick = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.multiple = true;
        input.onchange = (e) => handleFiles(e.target.files);
        input.click();
    };

    function handleFiles(files) {
        Array.from(files).forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = document.createElement('img');
                img.src = e.target.result;
                img.className = 'preview-img animate-fade-in';
                previewGrid.appendChild(img);
            };
            reader.readAsDataURL(file);
        });
    }

    document.getElementById('logoutBtn').onclick = () => {
        localStorage.clear();
        window.location.href = 'index.html';
    };
});

function updateClock() {
    const now = new Date();
    document.getElementById('currentTime').textContent = now.toLocaleTimeString();
}

function renderHistory(history) {
    const tbody = document.getElementById('historyTableBody');
    tbody.innerHTML = '';

    history.forEach(item => {
        const tr = document.createElement('tr');
        tr.className = 'animate-fade-in';
        tr.innerHTML = `
            <td>${item.date}</td>
            <td>
                <span class="status-badge status-${item.status}">${item.status.toUpperCase()}</span>
            </td>
            <td>${item.checkIn} - ${item.checkOut}</td>
        `;
        tbody.appendChild(tr);
    });
}
