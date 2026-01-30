const mockWorkers = [
    { id: 1, name: 'Anshid', role: 'Developer', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=anshid', salary: 5000, attendance: 22, hours: 160, siteId: 1 },
    { id: 2, name: 'Rahul', role: 'Designer', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rahul', salary: 4500, attendance: 20, hours: 150, siteId: 1 },
    { id: 3, name: 'Sarah', role: 'Manager', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah', salary: 6000, attendance: 25, hours: 180, siteId: 2 },
    { id: 4, name: 'Kevin', role: 'Intern', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=kevin', salary: 2000, attendance: 18, hours: 140, siteId: null }
];

const attendanceHistory = [
    { id: 1, date: '2026-01-21', status: 'present', checkIn: '09:00 AM', checkOut: '06:00 PM' },
    { id: 2, date: '2026-01-20', status: 'present', checkIn: '09:15 AM', checkOut: '06:30 PM' },
    { id: 3, date: '2026-01-19', status: 'absent', checkIn: '-', checkOut: '-' },
    { id: 4, date: '2026-01-18', status: 'present', checkIn: '08:50 AM', checkOut: '05:45 PM' },
];

const mockSites = [
    { id: 1, name: 'Downtown Complex', location: '123 Main St', status: 'active', workers: 2 },
    { id: 2, name: 'Riverside Mall', location: '45 River Rd', status: 'pending', workers: 1 },
    { id: 3, name: 'Tech Park Zone A', location: '88 Innovation Dr', status: 'active', workers: 0 },
];

const mockRenters = [
    { id: 1, name: 'Heavy Machinery Co.', contact: '555-0123', equipment: 'Excavator' },
    { id: 2, name: 'SafeBuild Scaffolding', contact: '555-0124', equipment: 'Scaffolding' },
    { id: 3, name: 'City Cranes', contact: '555-0125', equipment: 'Mobile Crane' }
];

const renterHistory = [
    { id: 1, date: '2026-01-21', renterId: 1, task: 'Excavation Site B', payment: 500, status: 'active' },
    { id: 2, date: '2026-01-21', renterId: 2, task: 'Block A Installation', payment: 200, status: 'active' }
];

function getStore() {
    const store = localStorage.getItem('workForceData');
    if (!store) {
        const initialData = {
            workers: mockWorkers,
            history: attendanceHistory,
            sites: mockSites,
            renters: mockRenters,
            renterHistory: renterHistory
        };
        localStorage.setItem('workForceData', JSON.stringify(initialData));
        return initialData;
    }
    return JSON.parse(store);
}

function updateStore(data) {
    localStorage.setItem('workForceData', JSON.stringify(data));
}

window.WorkStore = { getStore, updateStore };
