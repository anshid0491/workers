document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();

    // Check auth
    const role = localStorage.getItem('userRole');
    if (role !== 'admin') {
        window.location.href = 'index.html';
        return;
    }

    const adminName = localStorage.getItem('userName') || 'Admin';
    document.getElementById('adminName').textContent = adminName;

    // Initial fetch to check data presence
    window.WorkStore.getStore();

    // Navigation Logic
    const navSites = document.getElementById('nav-sites');
    const navWorkers = document.getElementById('nav-workers');
    const navAttendance = document.getElementById('nav-attendance');
    const navSalaries = document.getElementById('nav-salaries');

    const sitesView = document.getElementById('sites-view');
    const workersView = document.getElementById('workers-view');
    const siteDetailsView = document.getElementById('site-details-view');
    const attendanceView = document.getElementById('attendance-view');
    const salariesView = document.getElementById('salaries-view');
    const salaryDetailsView = document.getElementById('salary-details-view');

    const newSiteBtn = document.getElementById('newSiteBtn');
    const addWorkerBtn = document.getElementById('addWorkerBtn');
    const pageTitle = document.getElementById('pageTitle');

    window.switchView = (viewName) => {
        const currentStore = window.WorkStore.getStore();

        // 1. Reset all views
        const views = [
            document.getElementById('sites-view'),
            document.getElementById('workers-view'),
            document.getElementById('site-details-view'),
            document.getElementById('attendance-view'),
            document.getElementById('salaries-view'),
            document.getElementById('salary-details-view'),
            document.getElementById('settings-view')
        ];
        views.forEach(v => { if (v) v.style.display = 'none'; });

        // 2. Reset all nav links active states
        const navLinks = [
            document.getElementById('nav-sites'),
            document.getElementById('nav-workers'),
            document.getElementById('nav-attendance'),
            document.getElementById('nav-salaries'),
            document.getElementById('nav-settings')
        ];
        navLinks.forEach(l => { if (l) l.classList.remove('active'); });

        // 3. Reset common UI buttons
        const newSiteBtn = document.getElementById('newSiteBtn');
        const addWorkerBtn = document.getElementById('addWorkerBtn');
        const pageTitle = document.getElementById('pageTitle');
        if (newSiteBtn) newSiteBtn.style.display = 'none';
        if (addWorkerBtn) addWorkerBtn.style.display = 'none';

        // 4. Activate specific view logic
        if (viewName === 'sites') {
            const v = document.getElementById('sites-view');
            if (v) v.style.display = 'block';
            if (newSiteBtn) newSiteBtn.style.display = 'inline-flex';
            if (pageTitle) pageTitle.textContent = 'Sites Management';
            const n = document.getElementById('nav-sites');
            if (n) n.classList.add('active');
            renderSites(currentStore);
        } else if (viewName === 'workers') {
            const v = document.getElementById('workers-view');
            if (v) v.style.display = 'block';
            if (addWorkerBtn) addWorkerBtn.style.display = 'inline-flex';
            if (pageTitle) pageTitle.textContent = 'Worker Management';
            const n = document.getElementById('nav-workers');
            if (n) n.classList.add('active');
            renderWorkers(currentStore);
        } else if (viewName === 'details') {
            const v = document.getElementById('site-details-view');
            if (v) v.style.display = 'block';
            if (pageTitle) pageTitle.textContent = 'Site Details';
            const n = document.getElementById('nav-sites');
            if (n) n.classList.add('active');
        } else if (viewName === 'attendance') {
            const v = document.getElementById('attendance-view');
            if (v) v.style.display = 'block';
            if (pageTitle) pageTitle.textContent = 'Attendance';
            const n = document.getElementById('nav-attendance');
            if (n) n.classList.add('active');
            const dateInput = document.getElementById('attendanceDate');
            if (dateInput && !dateInput.value) dateInput.valueAsDate = new Date();
            renderAttendanceView(currentStore);
        } else if (viewName === 'salaries') {
            const v = document.getElementById('salaries-view');
            if (v) v.style.display = 'block';
            if (pageTitle) pageTitle.textContent = 'Salaries Overview';
            const n = document.getElementById('nav-salaries');
            if (n) n.classList.add('active');
            if (currentStore) renderSalaries(currentStore);
        } else if (viewName === 'salaryDetails') {
            const v = document.getElementById('salary-details-view');
            if (v) v.style.display = 'block';
            if (pageTitle) pageTitle.textContent = 'Salary Details';
            const n = document.getElementById('nav-salaries');
            if (n) n.classList.add('active');
        } else if (viewName === 'settings') {
            const v = document.getElementById('settings-view');
            if (v) v.style.display = 'block';
            if (pageTitle) pageTitle.textContent = 'Settings';
            const n = document.getElementById('nav-settings');
            if (n) n.classList.add('active');
        }

        if (window.lucide) lucide.createIcons();
    }

    // Settings Navigation
    const navSettings = document.getElementById('nav-settings');
    if (navSettings) navSettings.onclick = (e) => { e.preventDefault(); switchView('settings'); };

    // Theme Toggle Logic
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        // Load saved theme
        const savedTheme = localStorage.getItem('theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
        themeToggle.checked = savedTheme === 'light';

        themeToggle.onchange = (e) => {
            const theme = e.target.checked ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', theme);
            localStorage.setItem('theme', theme);
        };
    }

    navSites.onclick = (e) => { e.preventDefault(); switchView('sites'); };
    navWorkers.onclick = (e) => { e.preventDefault(); switchView('workers'); };
    navAttendance.onclick = (e) => { e.preventDefault(); switchView('attendance'); };
    if (navSalaries) navSalaries.onclick = (e) => { e.preventDefault(); switchView('salaries'); };

    const paySalariesBtn = document.getElementById('paySalariesBtn');
    if (paySalariesBtn) {
        paySalariesBtn.onclick = () => {
            switchView('salaries');
        };
    }

    // Stats Card Interactivity
    const cardActiveSites = document.getElementById('card-active-sites');
    const cardTotalWorkers = document.getElementById('card-total-workers');
    const cardPendingApprovals = document.getElementById('card-pending-approvals');

    if (cardActiveSites) {
        cardActiveSites.onclick = () => {
            renderSites(window.WorkStore.getStore(), 'active');
            document.getElementById('pageTitle').textContent = 'Active Sites Management';
        };
    }

    if (cardPendingApprovals) {
        cardPendingApprovals.onclick = () => {
            renderSites(window.WorkStore.getStore(), 'pending');
            document.getElementById('pageTitle').textContent = 'Pending Approvals / Interviews';
        };
    }

    if (cardTotalWorkers) {
        cardTotalWorkers.onclick = () => {
            switchView('workers');
            document.getElementById('pageTitle').textContent = 'Enterprise / Deployed Workers';
        };
    }

    document.getElementById('backToSalariesBtn').onclick = () => switchView('salaries');

    document.getElementById('attendanceDate').onchange = () => {
        renderAttendanceView(window.WorkStore.getStore());
    };

    document.getElementById('saveAttendanceBtn').onclick = saveAttendance;

    // Salary Search Logic
    const salarySearch = document.getElementById('salarySearch');
    if (salarySearch) {
        salarySearch.oninput = (e) => {
            const query = e.target.value.toLowerCase();
            const store = window.WorkStore.getStore();
            const filteredWorkers = store.workers.filter(w =>
                w.name.toLowerCase().includes(query) ||
                w.role.toLowerCase().includes(query)
            );
            renderSalaries({ ...store, workers: filteredWorkers });
        };
    }

    // Attendance Toggle Logic
    const btnWorkers = document.getElementById('btn-attendance-workers');
    const btnRenters = document.getElementById('btn-attendance-renters');

    function updateAttendanceToggleStyles() {
        if (currentAttendanceTab === 'workers') {
            btnWorkers.style.background = 'var(--primary)';
            btnWorkers.style.color = 'white';
            btnRenters.style.background = 'transparent';
            btnRenters.style.color = 'var(--text-secondary)';
        } else {
            btnWorkers.style.background = 'transparent';
            btnWorkers.style.color = 'var(--text-secondary)';
            btnRenters.style.background = 'var(--primary)';
            btnRenters.style.color = 'white';
        }
    }

    if (btnWorkers && btnRenters) {
        btnWorkers.onclick = () => {
            currentAttendanceTab = 'workers';
            updateAttendanceToggleStyles();
            renderAttendanceView(window.WorkStore.getStore());
        };
        btnRenters.onclick = () => {
            currentAttendanceTab = 'renters';
            updateAttendanceToggleStyles();
            renderAttendanceView(window.WorkStore.getStore());
        };
    }

    // Report Modal Logic
    const reportBtn = document.getElementById('attendanceReportBtn');
    const reportModal = document.getElementById('reportModalBackdrop');
    const closeReportBtn = document.getElementById('closeReportModal');

    if (reportBtn) reportBtn.onclick = () => {
        reportModal.classList.add('active');
        generateYearlyReport();
    };
    if (closeReportBtn) closeReportBtn.onclick = () => reportModal.classList.remove('active');

    // Salary Payment Modal Logic
    const paymentModal = document.getElementById('paymentModalBackdrop');
    const closePaymentBtn = document.getElementById('closePaymentModal');
    const paymentForm = document.getElementById('paymentForm');

    if (closePaymentBtn) closePaymentBtn.onclick = () => paymentModal.classList.remove('active');

    if (paymentForm) {
        paymentForm.onsubmit = (e) => {
            e.preventDefault();
            const workerId = parseInt(document.getElementById('payWorkerId').value);
            const amount = parseFloat(document.getElementById('payAmount').value);
            const date = document.getElementById('payDate').value;
            const note = document.getElementById('payNote').value;

            const store = window.WorkStore.getStore();
            const payments = store.payments || [];

            const newPayment = {
                id: Date.now(),
                workerId,
                amount,
                date,
                note
            };

            const updatedStore = { ...store, payments: [...payments, newPayment] };
            window.WorkStore.updateStore(updatedStore);

            paymentModal.classList.remove('active');
            paymentForm.reset();

            // Refresh view if needed
            const worker = store.workers.find(w => w.id === workerId);
            if (worker) viewSalaryHistory(workerId);
        };
    }

    // Initial load
    switchView('attendance');

    // Site Modal logic
    const siteModal = document.getElementById('siteModalBackdrop');
    const closeSiteBtn = document.getElementById('closeSiteModal');
    const newSiteForm = document.getElementById('newSiteForm');

    if (newSiteBtn) newSiteBtn.onclick = () => siteModal.classList.add('active');
    if (closeSiteBtn) closeSiteBtn.onclick = () => siteModal.classList.remove('active');

    if (newSiteForm) {
        newSiteForm.onsubmit = (e) => {
            e.preventDefault();
            const name = document.getElementById('siteName').value;
            const location = document.getElementById('siteLocation').value;
            const status = document.getElementById('siteStatus').value;

            const newSite = {
                id: Date.now(),
                name,
                location,
                status,
                workers: 0
            };

            const currentStore = window.WorkStore.getStore();
            const updatedSites = [...(currentStore.sites || []), newSite];
            const updatedStore = { ...currentStore, sites: updatedSites };

            window.WorkStore.updateStore(updatedStore);
            renderSites(updatedStore);

            siteModal.classList.remove('active');
            newSiteForm.reset();
        };
    }

    // Worker Actions (edit/add logic placeholders)
    const addWorkerModal = document.getElementById('addWorkerModalBackdrop');
    const closeAddWorkerBtn = document.getElementById('closeAddWorkerModal');
    const addWorkerForm = document.getElementById('addWorkerForm');

    if (addWorkerBtn) addWorkerBtn.onclick = () => addWorkerModal.classList.add('active');
    if (closeAddWorkerBtn) closeAddWorkerBtn.onclick = () => addWorkerModal.classList.remove('active');

    if (addWorkerForm) {
        addWorkerForm.onsubmit = (e) => {
            e.preventDefault();
            const name = document.getElementById('newWorkerName').value;
            const role = document.getElementById('newWorkerRole').value;
            const salary = parseInt(document.getElementById('newWorkerSalary').value) || 0;
            const hours = parseInt(document.getElementById('newWorkerHours').value) || 0;

            const newWorker = {
                id: Date.now(),
                name,
                role,
                avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name.replace(/\s+/g, '')}`, // Generate random avatar
                salary,
                attendance: 0,
                hours
            };

            const currentStore = window.WorkStore.getStore();
            const updatedWorkers = [...currentStore.workers, newWorker];
            const updatedStore = { ...currentStore, workers: updatedWorkers };

            window.WorkStore.updateStore(updatedStore);
            renderWorkers(updatedStore); // Re-render worker view if active or update state

            addWorkerModal.classList.remove('active');
            addWorkerForm.reset();
        };
    }

    document.getElementById('logoutBtn').onclick = () => {
        localStorage.clear();
        window.location.href = 'index.html';
    };

    document.getElementById('backToSitesBtn').onclick = () => switchView('sites');
});

// State for current view
let currentSiteId = null;
let currentAttendanceTab = 'workers'; // 'workers' or 'renters'

function openSiteDetails(siteId) {
    currentSiteId = siteId;
    const store = window.WorkStore.getStore();
    const site = store.sites.find(s => s.id === siteId);

    if (!site) return;

    document.getElementById('detailSiteName').textContent = site.name;
    document.getElementById('detailSiteLocation').textContent = site.location;
    document.getElementById('detailSiteStatus').textContent = site.status.toUpperCase();
    document.getElementById('detailSiteStatus').className = `status-badge`;
    document.getElementById('detailSiteStatus').style.background = `${getStatusColor(site.status)}20`;
    document.getElementById('detailSiteStatus').style.color = getStatusColor(site.status);

    renderSiteAssignments(store);

    // Switch view manually since we need to pass data not just name
    // But we can just use the function we defined if we made it accessible or just trigger the logic
    // We already moved local logic to switchView('details') inside the main scope but here we are outside using global functions likely.
    // Actually simpler: we need to trigger the UI change.
    // The switchView function above is inside DOMContentLoaded. Let's make a global helper or just move this logic up?
    // Current structure has `switchView` closed over.
    // Let's dispatch a custom event or make `switchView` global.
    window.switchView('details');
}

function renderSiteAssignments(store) {
    const assignedList = document.getElementById('assignedWorkersList');
    const availableList = document.getElementById('availableWorkersList');

    assignedList.innerHTML = '';
    availableList.innerHTML = '';

    const assignedWorkers = store.workers.filter(w => w.siteId === currentSiteId);
    const availableWorkers = store.workers.filter(w => !w.siteId);

    // Render Assigned
    if (assignedWorkers.length === 0) {
        assignedList.innerHTML = '<p style="color: var(--text-secondary); text-align: center; margin-top: 20px;">No workers assigned yet.</p>';
    } else {
        assignedWorkers.forEach(worker => {
            const el = createWorkerCard(worker, true);
            assignedList.appendChild(el);
        });
    }

    // Render Available
    if (availableWorkers.length === 0) {
        availableList.innerHTML = '<p style="color: var(--text-secondary); text-align: center; margin-top: 20px;">No available workers.</p>';
    } else {
        availableWorkers.forEach(worker => {
            const el = createWorkerCard(worker, false);
            availableList.appendChild(el);
        });
    }
    lucide.createIcons();
}

function createWorkerCard(worker, isAssigned) {
    const div = document.createElement('div');
    div.className = 'glass-card animate-fade-in';
    div.style.padding = '16px';
    div.style.display = 'flex';
    div.style.justifyContent = 'space-between';
    div.style.alignItems = 'center';
    div.style.border = '1px solid var(--glass-border)';

    div.innerHTML = `
        <div style="display: flex; align-items: center; gap: 12px;">
            <img src="${worker.avatar}" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">
            <div>
                <div style="font-weight: 600; font-size: 0.9rem;">${worker.name}</div>
                <div style="font-size: 0.75rem; color: var(--text-secondary);">${worker.role}</div>
            </div>
        </div>
        <button class="btn btn-outline" style="padding: 8px; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 50%; ${isAssigned ? 'color: var(--danger); border-color: var(--danger);' : 'color: var(--success); border-color: var(--success);'}" onclick="${isAssigned ? `unassignWorker(${worker.id})` : `assignWorker(${worker.id})`}">
            <i data-lucide="${isAssigned ? 'minus' : 'plus'}" style="width: 16px; height: 16px;"></i>
        </button>
    `;
    return div;
}

window.assignWorker = (workerId) => {
    const store = window.WorkStore.getStore();
    const updatedWorkers = store.workers.map(w => {
        if (w.id === workerId) {
            return { ...w, siteId: currentSiteId };
        }
        return w;
    });

    // Update site worker count
    const updatedSites = store.sites.map(s => {
        if (s.id === currentSiteId) {
            const count = updatedWorkers.filter(w => w.siteId === currentSiteId).length;
            return { ...s, workers: count };
        }
        return s;
    });

    const updatedStore = { ...store, workers: updatedWorkers, sites: updatedSites };
    window.WorkStore.updateStore(updatedStore);
    renderSiteAssignments(updatedStore);
};

window.unassignWorker = (workerId) => {
    const store = window.WorkStore.getStore();
    const updatedWorkers = store.workers.map(w => {
        if (w.id === workerId) {
            return { ...w, siteId: null };
        }
        return w;
    });

    // Update site worker count
    const updatedSites = store.sites.map(s => {
        if (s.id === currentSiteId) {
            const count = updatedWorkers.filter(w => w.siteId === currentSiteId).length;
            return { ...s, workers: count };
        }
        return s;
    });

    const updatedStore = { ...store, workers: updatedWorkers, sites: updatedSites };
    window.WorkStore.updateStore(updatedStore);
    renderSiteAssignments(updatedStore);
};

function renderAttendanceView(store) {
    const tableHead = document.querySelector('#attendance-view table thead');
    const tableBody = document.getElementById('attendanceTableBody');
    const dateInput = document.getElementById('attendanceDate');
    const selectedDate = dateInput.value; // YYYY-MM-DD

    if (!tableBody) return;
    tableBody.innerHTML = '';

    if (currentAttendanceTab === 'renters') {
        // Set Headers for Renters
        tableHead.innerHTML = `
            <tr>
                <th>Renter Entity</th>
                <th>Task Details</th>
                <th>Payment Made</th>
                <th>Status</th>
            </tr>
        `;

        const renters = store.renters || [];
        const history = store.renterHistory || [];

        if (renters.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding: 20px;">No renters configured.</td></tr>`;
            return;
        }

        renters.forEach(renter => {
            const record = history.find(h => h.renterId === renter.id && h.date === selectedDate);
            const task = record ? record.task : '';
            const payment = record ? record.payment : '';
            const status = record ? record.status : 'active';

            const tr = document.createElement('tr');
            tr.className = 'renter-attendance-row';
            tr.dataset.renterId = renter.id;

            tr.innerHTML = `
                <td>
                    <div style="display: flex; flex-direction: column;">
                        <span style="font-weight: 500;">${renter.name}</span>
                        <span style="font-size: 0.75rem; color: var(--text-secondary);">${renter.equipment}</span>
                    </div>
                </td>
                <td>
                    <input type="text" class="renter-task" placeholder="Enter task details..." value="${task}" style="width: 100%; padding: 8px; border: 1px solid var(--glass-border); border-radius: 4px; background: rgba(255,255,255,0.05); color: white;">
                </td>
                <td>
                    <div style="display: flex; align-items: center; gap: 4px;">
                        <span style="color: var(--text-secondary);">$</span>
                        <input type="number" class="renter-payment" placeholder="0.00" value="${payment}" style="width: 100px; padding: 8px; border: 1px solid var(--glass-border); border-radius: 4px; background: rgba(255,255,255,0.05); color: white;">
                    </div>
                </td>
                <td>
                    <select class="renter-status" style="padding: 8px; border-radius: 4px; background: rgba(255,255,255,0.05); color: white; border: 1px solid var(--glass-border);">
                        <option value="active" ${status === 'active' ? 'selected' : ''}>Active</option>
                        <option value="completed" ${status === 'completed' ? 'selected' : ''}>Completed</option>
                        <option value="issue" ${status === 'issue' ? 'selected' : ''}>Issue</option>
                    </select>
                </td>
            `;
            tableBody.appendChild(tr);
        });

    } else {
        // Set Headers for Workers
        tableHead.innerHTML = `
            <tr>
                <th>Worker</th>
                <th>Site</th>
                <th>Status</th>
                <th>Check In</th>
                <th>Check Out</th>
            </tr>
        `;

        const history = store.history || [];

        store.workers.forEach(worker => {
            // Find assigned site name
            const site = store.sites.find(s => s.id === worker.siteId);
            const siteName = site ? site.name : '<span style="color: var(--text-secondary);">Unassigned</span>';

            // Find existing record
            const record = history.find(h => h.id === worker.id && h.date === selectedDate);

            const status = record ? record.status : 'present'; // Default to present for new days
            const checkIn = record ? record.checkIn : '09:00';
            const checkOut = record ? record.checkOut : '17:00';

            const tr = document.createElement('tr');
            tr.className = 'worker-attendance-row';
            tr.dataset.workerId = worker.id;

            tr.innerHTML = `
                <td>
                    <div class="user-cell">
                        <img src="${worker.avatar}" class="avatar" alt="${worker.name}">
                        <span style="font-weight: 500;">${worker.name}</span>
                    </div>
                </td>
                <td>${siteName}</td>
                <td>
                    <select class="attendance-status" style="width: 120px; padding: 6px; font-size: 0.875rem;">
                        <option value="present" ${status === 'present' ? 'selected' : ''}>Present</option>
                        <option value="absent" ${status === 'absent' ? 'selected' : ''}>Absent</option>
                        <option value="half-day" ${status === 'half-day' ? 'selected' : ''}>Half Day</option>
                        <option value="leave" ${status === 'leave' ? 'selected' : ''}>On Leave</option>
                    </select>
                </td>
                <td>
                    <input type="time" class="attendance-checkin" value="${checkIn}" style="width: 100px; padding: 6px; font-size: 0.875rem;">
                </td>
                 <td>
                    <input type="time" class="attendance-checkout" value="${checkOut}" style="width: 100px; padding: 6px; font-size: 0.875rem;">
                </td>
            `;
            tableBody.appendChild(tr);
        });
    }
    lucide.createIcons();
}

function saveAttendance() {
    const dateInput = document.getElementById('attendanceDate');
    const selectedDate = dateInput.value;
    const rows = document.querySelectorAll('.worker-attendance-row');
    const store = window.WorkStore.getStore();

    if (currentAttendanceTab === 'renters') {
        const renterRows = document.querySelectorAll('.renter-attendance-row');
        let newRenterHistory = store.renterHistory ? [...store.renterHistory] : [];
        newRenterHistory = newRenterHistory.filter(h => h.date !== selectedDate);

        renterRows.forEach(row => {
            const renterId = parseInt(row.dataset.renterId);
            const task = row.querySelector('.renter-task').value;
            const payment = parseFloat(row.querySelector('.renter-payment').value) || 0;
            const status = row.querySelector('.renter-status').value;

            // Only save if there is some data entry to avoid clutter? 
            // Better to save all to maintain state even if empty.
            if (task || payment || status) {
                newRenterHistory.push({
                    id: Date.now() + Math.random(), // Unique ID for record
                    renterId: renterId,
                    date: selectedDate,
                    task: task,
                    payment: payment,
                    status: status
                });
            }
        });

        const updatedStore = { ...store, renterHistory: newRenterHistory };
        window.WorkStore.updateStore(updatedStore);

    } else {
        let newHistory = [...store.history];
        // Remove existing records for this date to avoid duplicates (overwrite strategy)
        newHistory = newHistory.filter(h => h.date !== selectedDate);

        rows.forEach(row => {
            const workerId = parseInt(row.dataset.workerId);
            const status = row.querySelector('.attendance-status').value;
            const checkIn = row.querySelector('.attendance-checkin').value;
            const checkOut = row.querySelector('.attendance-checkout').value;

            newHistory.push({
                id: workerId,
                date: selectedDate,
                status: status,
                checkIn: checkIn,
                checkOut: checkOut
            });
        });

        const updatedStore = { ...store, history: newHistory };
        window.WorkStore.updateStore(updatedStore);
    }

    // Show feedback
    const btn = document.getElementById('saveAttendanceBtn');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i data-lucide="check"></i> Saved!';
    btn.classList.add('btn-success');
    lucide.createIcons();

    setTimeout(() => {
        btn.innerHTML = originalText;
        btn.classList.remove('btn-success');
        lucide.createIcons();
        renderAttendanceView(window.WorkStore.getStore()); // Refresh to clean up any UI inconsistencies
    }, 2000);
}

function generateYearlyReport() {
    const store = window.WorkStore.getStore();
    const tableBody = document.getElementById('reportTableBody');
    if (!tableBody) return;
    tableBody.innerHTML = '';

    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth(); // 0-indexed

    document.getElementById('currentYearDisplay').textContent = currentYear;

    store.workers.forEach(worker => {
        const history = store.history || [];

        // Calculate Yearly Leaves
        const yearlyLeaves = history.filter(h => {
            // h.date is YYYY-MM-DD
            const d = new Date(h.date);
            return h.id === worker.id && d.getFullYear() === currentYear && (h.status === 'leave' || h.status === 'absent');
        }).length;

        // Calculate Monthly Present & Earnings
        const monthlyStats = history.filter(h => {
            const d = new Date(h.date);
            return h.id === worker.id && d.getFullYear() === currentYear && d.getMonth() === currentMonth;
        });

        const daysPresent = monthlyStats.reduce((acc, curr) => {
            if (curr.status === 'present') return acc + 1;
            if (curr.status === 'half-day') return acc + 0.5;
            return acc;
        }, 0);

        // Estimate earnings: (MonthlySalary / 30) * DaysPresent
        // Assuming 30 days standard for calculation simplicity
        const dailyRate = worker.salary / 30;
        const estimatedEarnings = Math.round(dailyRate * daysPresent);

        const monthlyPayments = (store.payments || []).filter(p => {
            const d = new Date(p.date);
            return p.workerId === worker.id && d.getFullYear() === currentYear && d.getMonth() === currentMonth;
        });
        const totalPaid = monthlyPayments.reduce((acc, p) => acc + p.amount, 0);
        const balance = estimatedEarnings - totalPaid;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div class="user-cell">
                    <img src="${worker.avatar}" class="avatar" alt="${worker.name}">
                    <span style="font-weight: 500;">${worker.name}</span>
                </div>
            </td>
            <td>
                <span style="color: var(--danger); font-weight: 600;">${yearlyLeaves}d</span>
            </td>
            <td>
                <span style="color: var(--success); font-weight: 600;">${daysPresent}d</span>
            </td>
            <td>
                <span style="font-weight: 700;">$${estimatedEarnings.toLocaleString()}</span>
            </td>
             <td>
                <span style="font-weight: 700; color: var(--success);">$${totalPaid.toLocaleString()}</span>
            </td>
             <td>
                <span style="font-weight: 700; color: ${balance > 0 ? 'var(--warning)' : 'var(--text-secondary)'};">$${balance.toLocaleString()}</span>
            </td>
        `;
        tableBody.appendChild(tr);
    });
}

function renderSites(store, statusFilter = null) {
    const tableBody = document.getElementById('sitesTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = '';
    const sites = store.sites || [];

    let activeCount = 0;
    let pendingCount = 0;
    let totalWorkers = 0;

    sites.forEach(site => {
        if (site.status === 'active') activeCount++;
        if (site.status === 'pending') pendingCount++;
        totalWorkers += site.workers || 0;

        // Apply filtering
        if (statusFilter && site.status !== statusFilter) return;

        const tr = document.createElement('tr');
        tr.className = 'animate-fade-in';
        tr.innerHTML = `
            <td style="font-weight: 500;">${site.name}</td>
            <td style="color: var(--text-secondary);">${site.location}</td>
            <td>
                <span class="status-badge" style="background: ${getStatusColor(site.status)}20; color: ${getStatusColor(site.status)}">
                    ${site.status.toUpperCase()}
                </span>
            </td>
            <td>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <i data-lucide="users" style="width: 14px; opacity: 0.7;"></i>
                    ${site.workers}
                </div>
            </td>
            <td>
                <div style="display: flex; gap: 8px;">
                    <button class="btn btn-outline" style="padding: 6px 12px; font-size: 0.75rem;" onclick="openSiteDetails(${site.id})">
                        Manage
                    </button>
                    <button class="btn btn-outline" style="padding: 6px 12px; font-size: 0.75rem; color: var(--danger); border-color: var(--danger);" onclick="deleteSite(${site.id})">
                        <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(tr);
    });

    if (document.getElementById('activeSites')) document.getElementById('activeSites').textContent = activeCount;
    if (document.getElementById('deployedWorkers')) document.getElementById('deployedWorkers').textContent = totalWorkers;
    if (document.getElementById('pendingSites')) document.getElementById('pendingSites').textContent = pendingCount;
    lucide.createIcons();
}

function renderWorkers(store) {
    const tableBody = document.getElementById('workerTableBody');
    if (!tableBody) return;
    tableBody.innerHTML = '';

    store.workers.forEach(worker => {
        const tr = document.createElement('tr');
        tr.className = 'animate-fade-in';
        tr.innerHTML = `
            <td>
                <div class="user-cell">
                    <img src="${worker.avatar}" class="avatar" alt="${worker.name}">
                    <span style="font-weight: 500;">${worker.name}</span>
                </div>
            </td>
            <td>${worker.role}</td>
            <td>
                <div style="display: flex; flex-direction: column; gap: 4px;">
                    <span style="font-size: 0.875rem;">${worker.attendance} days</span>
                    <div style="width: 100px; height: 4px; background: var(--glass-border); border-radius: 2px;">
                        <div style="width: ${(worker.attendance / 30) * 100}%; height: 100%; background: var(--primary); border-radius: 2px;"></div>
                    </div>
                </div>
            </td>
            <td>${worker.hours}h</td>
            <td style="font-weight: 600;">$${worker.salary.toLocaleString()}</td>
            <td>
                <div style="display: flex; gap: 8px;">
                     <button class="btn btn-outline" style="padding: 6px 12px; font-size: 0.75rem;" onclick="editWorker(${worker.id})">
                        Edit
                    </button>
                    <button class="btn btn-outline" style="padding: 6px 12px; font-size: 0.75rem; color: var(--danger); border-color: var(--danger);" onclick="deleteWorker(${worker.id})">
                         <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(tr);
    });
    lucide.createIcons();
}

function renderSalaries(store) {
    const tableBody = document.getElementById('salariesTableBody');
    if (!tableBody) {
        console.error('salariesTableBody not found');
        return;
    }
    tableBody.innerHTML = '';

    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth(); // 0-indexed

    if (!store.workers || store.workers.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 20px;">No workers found.</td></tr>';
        return;
    }

    store.workers.forEach(worker => {
        const history = store.history || [];
        // Calculate Monthly Stats
        const monthlyStats = history.filter(h => {
            // h.date is YYYY-MM-DD
            if (h.id !== worker.id) return false;
            const d = new Date(h.date);
            return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
        });

        const daysWorked = monthlyStats.reduce((acc, curr) => {
            if (curr.status === 'present') return acc + 1;
            if (curr.status === 'half-day') return acc + 0.5;
            return acc;
        }, 0);

        const dailyRate = worker.salary / 30;
        const estimatedEarnings = Math.round(dailyRate * daysWorked);

        const monthlyPayments = (store.payments || []).filter(p => {
            const d = new Date(p.date);
            return p.workerId === worker.id && d.getFullYear() === currentYear && d.getMonth() === currentMonth;
        });
        const totalPaid = monthlyPayments.reduce((acc, p) => acc + p.amount, 0);
        const balance = estimatedEarnings - totalPaid;

        const tr = document.createElement('tr');
        tr.className = 'animate-fade-in salary-row';
        tr.innerHTML = `
            <td>
                <div class="user-cell">
                    <img src="${worker.avatar}" class="avatar" alt="${worker.name}" style="width: 44px; height: 44px; border: 2px solid rgba(255,255,255,0.1);">
                    <span style="font-weight: 600; font-size: 1rem;">${worker.name}</span>
                </div>
            </td>
            <td style="color: var(--text-secondary); font-weight: 500;">${worker.role}</td>
            <td style="font-weight: 600;">$${worker.salary.toLocaleString()}</td>
            <td>
                <span style="font-weight: 700; color: #818cf8;">${daysWorked}d</span>
            </td>
            <td>
                <span style="font-weight: 700; color: #34d399;">$${estimatedEarnings.toLocaleString()}</span>
            </td>
            <td>
                <span style="font-weight: 700; color: var(--success);">$${totalPaid.toLocaleString()}</span>
            </td>
            <td>
                <span style="font-weight: 700; color: ${balance > 0 ? 'var(--warning)' : 'var(--text-secondary)'};">$${balance.toLocaleString()}</span>
            </td>
            <td>
                <div style="display: flex; gap: 12px;">
                    <button class="btn btn-pay" onclick="openPaymentModal(${worker.id})">
                        <i data-lucide="dollar-sign" style="width: 16px;"></i> Pay
                    </button>
                    <button class="btn btn-history" onclick="viewSalaryHistory(${worker.id})">
                        <i data-lucide="clipboard-list" style="width: 16px;"></i> History
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(tr);
    });
    console.log('Salaries Rendered for', store.workers.length, 'workers');
    lucide.createIcons();
}

window.viewSalaryHistory = (workerId) => {
    const store = window.WorkStore.getStore();
    const worker = store.workers.find(w => w.id === workerId);
    if (!worker) return;

    // Update Details Header
    document.getElementById('salaryDetailName').textContent = worker.name;
    document.getElementById('salaryDetailRole').textContent = worker.role;
    document.getElementById('salaryDetailAvatar').src = worker.avatar;
    document.getElementById('salaryDetailBase').textContent = `$${worker.salary.toLocaleString()}`;

    window.switchView('salaryDetails');

    // Render History Table
    const tableBody = document.getElementById('salaryHistoryTableBody');
    tableBody.innerHTML = '';

    const history = store.history || [];
    const workerHistory = history.filter(h => h.id === worker.id).sort((a, b) => new Date(b.date) - new Date(a.date));

    const dailyRate = worker.salary / 30;
    let totalEarned = 0;

    workerHistory.forEach(record => {
        let earned = 0;
        if (record.status === 'present') earned = dailyRate;
        else if (record.status === 'half-day') earned = dailyRate / 2;

        totalEarned += earned;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="color: var(--text-secondary);">${record.date}</td>
            <td>
                <span class="status-badge" style="background: rgba(255,255,255,0.05); color: white; text-transform: capitalize;">
                    ${record.status}
                </span>
            </td>
            <td>$${Math.round(dailyRate).toLocaleString()}</td>
            <td style="font-weight: 600; color: ${earned > 0 ? 'var(--success)' : 'var(--text-secondary)'};">
                $${Math.round(earned).toLocaleString()}
            </td>
        `;
        tableBody.appendChild(tr);
    });

    document.getElementById('salaryDetailEarned').textContent = `$${Math.round(totalEarned).toLocaleString()}`;

    // Add Payments Summary
    const payments = store.payments || [];
    const workerPayments = payments.filter(p => p.workerId === worker.id).sort((a, b) => new Date(b.date) - new Date(a.date));

    // Check if we already have a payments section or need to append
    let paymentsContainer = document.getElementById('salaryPaymentsSection');
    if (!paymentsContainer) {
        paymentsContainer = document.createElement('div');
        paymentsContainer.id = 'salaryPaymentsSection';
        paymentsContainer.className = 'glass-card table-container';
        paymentsContainer.style.marginTop = '24px';
        salaryDetailsView.appendChild(paymentsContainer);
    }

    paymentsContainer.innerHTML = `
        <div style="padding: 24px; border-bottom: 1px solid var(--glass-border);">
            <h3 style="font-weight: 600;">Payment History</h3>
        </div>
        <table>
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Note</th>
                </tr>
            </thead>
            <tbody>
                ${workerPayments.length === 0 ? '<tr><td colspan="3" style="text-align:center; padding: 20px;">No payments recorded yet.</td></tr>' : workerPayments.map(p => `
                    <tr>
                        <td style="color: var(--text-secondary);">${p.date}</td>
                        <td style="font-weight: 600; color: var(--success);">$${p.amount.toLocaleString()}</td>
                        <td style="font-size: 0.875rem;">${p.note || '-'}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;

    lucide.createIcons();
};

function getStatusColor(status) {
    switch (status) {
        case 'active': return '#22c55e';
        case 'pending': return '#f59e0b';
        case 'completed': return '#6366f1';
        default: return '#94a3b8';
    }
}

// Global functions for inline onclicks
window.openPaymentModal = (workerId) => {
    const store = window.WorkStore.getStore();
    const worker = store.workers.find(w => w.id === workerId);
    if (!worker) return;

    document.getElementById('payWorkerName').textContent = worker.name;
    document.getElementById('payWorkerId').value = worker.id;
    document.getElementById('payDate').valueAsDate = new Date();

    document.getElementById('paymentModalBackdrop').classList.add('active');
};

window.editWorker = (id) => {
    // Placeholder for edit logic
    console.log('Edit worker', id);
};

window.deleteSite = (id) => {
    if (confirm('Are you sure you want to delete this site?')) {
        const store = window.WorkStore.getStore();
        const updatedSites = store.sites.filter(s => s.id !== id);
        const updatedStore = { ...store, sites: updatedSites };
        window.WorkStore.updateStore(updatedStore);
        renderSites(updatedStore);
    }
};

window.deleteWorker = (id) => {
    if (confirm('Are you sure you want to delete this worker?')) {
        const store = window.WorkStore.getStore();
        const updatedWorkers = store.workers.filter(w => w.id !== id);
        const updatedStore = { ...store, workers: updatedWorkers };
        window.WorkStore.updateStore(updatedStore);
        renderWorkers(updatedStore);
    }
};

window.clearCollection = (type) => {
    const messages = {
        'attendance': 'This will permanently delete ALL attendance history. Continue?',
        'salaries': 'This will permanently delete ALL payment history. Continue?',
        'workers': 'This will permanently delete ALL worker records. Continue?',
        'sites': 'This will permanently delete ALL site records. Continue?'
    };

    if (confirm(messages[type])) {
        const store = window.WorkStore.getStore();
        if (type === 'attendance') {
            store.history = [];
        } else if (type === 'salaries') {
            store.payments = [];
        } else if (type === 'workers') {
            store.workers = [];
        } else if (type === 'sites') {
            store.sites = [];
            // Also reset siteId for all workers if sites are cleared
            store.workers.forEach(w => w.siteId = null);
        }
        window.WorkStore.updateStore(store);
        alert(`${type.charAt(0).toUpperCase() + type.slice(1)} records have been cleared.`);

        // Refresh views
        if (type === 'attendance') renderAttendanceView(store);
        if (type === 'salaries') renderSalaries(store);
        if (type === 'workers') renderWorkers(store);
        if (type === 'sites') renderSites(store);
    }
};

window.resetSystem = () => {
    if (confirm('CRITICAL ACTION: This will delete ALL data (Sites, Workers, History, Payments) and reset the system to factory settings. This CANNOT be undone. Proceed?')) {
        localStorage.removeItem('workForceData');
        localStorage.removeItem('theme');
        alert('System reset successful. The application will now reload.');
        window.location.reload();
    }
};
