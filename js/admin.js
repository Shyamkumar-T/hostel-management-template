document.addEventListener('DOMContentLoaded', () => {
    // Check if admin is logged in
    if (!sessionStorage.getItem('adminLoggedIn')) {
        window.location.href = 'admin-signin.html';
        return;
    }

    // Attach logout functionality
    const logoutBtn = document.querySelector('a[href="index.html"]');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            sessionStorage.removeItem('adminLoggedIn');
        });
    }

    // Initialize settings email
    const savedEmail = localStorage.getItem('elite_stays_admin_email') || 'Shyamkumar@gmail.com';
    const emailInput = document.getElementById('new-email');
    if (emailInput) emailInput.value = savedEmail;

    loadBookings();
});

window.updateCredentials = function() {
    const newEmail = document.getElementById('new-email').value.trim();
    const newPass = document.getElementById('new-password').value.trim();
    const msg = document.getElementById('credential-msg');

    if (newEmail && newPass) {
        localStorage.setItem('elite_stays_admin_email', newEmail);
        localStorage.setItem('elite_stays_admin_pass', newPass);
        
        msg.style.display = 'block';
        msg.style.color = '#10B981'; // success green
        msg.innerText = 'Credentials updated successfully!';
        
        setTimeout(() => { msg.style.display = 'none'; }, 3000);
    } else {
        msg.style.display = 'block';
        msg.style.color = '#EF4444'; // error red
        msg.innerText = 'Both fields are required.';
    }
}

// Data seeding
function getBookings() {
    let bookings = [];
    try {
        const stored = localStorage.getItem('elite_stays_bookings');
        if (stored) {
            bookings = JSON.parse(stored);
        }
    } catch(e) {}
    
    // Seed complex dummy data if empty or missing advanced fields
    if (bookings.length === 0 || !bookings[0].paymentStatus) {
        bookings = [
            { id: '#ES-1001', name: 'Rahul Sharma', email: 'rahul@example.com', phone: '+91 9876543210', checkIn: '2026-03-29', checkOut: '2026-04-02', roomType: 'Private AC', status: 'Staying', paymentStatus: 'Paid', assignedRoom: '101' },
            { id: '#ES-1002', name: 'Anita Desai', email: 'anita@example.com', phone: '+91 8765432109', checkIn: '2026-03-30', checkOut: '2026-04-05', roomType: '4-Bed Dorm', status: 'Confirmed', paymentStatus: 'Partially Paid', assignedRoom: 'D4-A' },
            { id: '#ES-1003', name: 'Vikram Singh', email: 'vikram@example.com', phone: '+91 7654321098', checkIn: '2026-03-29', checkOut: '2026-03-29', roomType: '6-Bed Dorm', status: 'Waiting', paymentStatus: 'Pending', assignedRoom: 'Unassigned' },
            { id: '#ES-1004', name: 'Neha Gupta', email: 'neha@example.com', phone: '+91 6543210987', checkIn: '2026-03-28', checkOut: '2026-03-29', roomType: 'Private AC', status: 'Completed', paymentStatus: 'Paid', assignedRoom: '102' },
            { id: '#ES-1005', name: 'Rohan Mehta', email: 'rohan@example.com', phone: '+91 5432109876', checkIn: '2026-04-01', checkOut: '2026-04-10', roomType: '4-Bed Dorm', status: 'Cancelled', paymentStatus: 'Pending', assignedRoom: 'Unassigned' }
        ];
        localStorage.setItem('elite_stays_bookings', JSON.stringify(bookings));
    }
    return bookings;
}

function saveBookings(bookings) {
    localStorage.setItem('elite_stays_bookings', JSON.stringify(bookings));
}

function loadBookings() {
    renderDashboardStats();
    renderBookingsTable();
    if (typeof renderRoomsTable === 'function') renderRoomsTable();
    if (typeof renderGuestsTable === 'function') renderGuestsTable();
}

function getBadgeHTML(text, type) {
    const statusMap = {
        'Waiting': 'status-waiting',
        'Confirmed': 'status-confirmed',
        'Staying': 'status-staying',
        'Completed': 'status-completed',
        'Completed (Vacated)': 'status-completed',
        'Prior Vacated': 'status-cancelled',
        'Evicted': 'status-cancelled',
        'Cancelled': 'status-cancelled',
        'No Show': 'status-noshow',
        'Pending': 'payment-pending',
        'Partially Paid': 'payment-partial',
        'Paid': 'payment-paid',
        'Refunded': 'payment-partial'
    };
    const iconMap = {
        'Waiting': 'fa-clock', 'Confirmed': 'fa-check-circle', 'Staying': 'fa-bed', 'Completed': 'fa-flag-checkered',
        'Completed (Vacated)': 'fa-door-open', 'Prior Vacated': 'fa-person-walking-arrow-right', 'Evicted': 'fa-triangle-exclamation',
        'Cancelled': 'fa-ban', 'No Show': 'fa-user-slash',
        'Pending': 'fa-circle-exclamation', 'Partially Paid': 'fa-star-half-stroke', 'Paid': 'fa-check', 'Refunded': 'fa-rotate-left'
    };
    const cls = statusMap[text] || 'status-completed';
    const icon = iconMap[text] || 'fa-circle';
    return `<span class="status-badge ${cls}"><i class="fa-solid ${icon}"></i> ${text}</span>`;
}

function renderDashboardStats() {
    const bookings = getBookings();
    
    const totalActive = bookings.filter(b => ['Waiting', 'Confirmed', 'Staying'].includes(b.status)).length;
    // For demo purposes, matching dummy data date
    const mockToday = '2026-03-29';
    const todaysCheckIns = bookings.filter(b => b.checkIn === mockToday).length;
    const todaysCheckOuts = bookings.filter(b => b.checkOut === mockToday).length;
    const occupied = bookings.filter(b => b.status === 'Staying').length;
    const pendingPayments = bookings.filter(b => b.paymentStatus === 'Pending' || b.paymentStatus === 'Partially Paid').length;
    const available = 120 - occupied;

    const el = (id, val) => { const e = document.getElementById(id); if (e) e.innerText = val; };
    el('stat-total-bookings', totalActive);
    el('stat-check-ins', todaysCheckIns);
    el('stat-check-outs', todaysCheckOuts);
    el('stat-occupied', occupied);
    el('stat-available', available);
    el('stat-pending-payments', pendingPayments);
}

window.filterBookings = function() {
    renderBookingsTable();
}

function renderBookingsTable() {
    const tbody1 = document.getElementById('admin-bookings-list'); // Dashboard short list
    const tbody2 = document.getElementById('admin-all-bookings-list'); // All Bookings list
    
    let bookings = getBookings();
    
    const search = (document.getElementById('filter-search')?.value || '').toLowerCase();
    const statusFilter = document.getElementById('filter-status')?.value || 'all';
    const paymentFilter = document.getElementById('filter-payment')?.value || 'all';

    let filtered = bookings.filter(b => {
        const matchesSearch = b.name.toLowerCase().includes(search) || (b.phone && b.phone.includes(search));
        const matchesStatus = (statusFilter === 'all' || b.status === statusFilter);
        const matchesPayment = (paymentFilter === 'all' || b.paymentStatus === paymentFilter);
        return matchesSearch && matchesStatus && matchesPayment;
    });

    function generateRows(data) {
        if(data.length === 0) return `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 2rem;">No bookings match your criteria.</td></tr>`;
        return data.map(b => `
            <tr>
                <td style="font-weight: 600;">${b.id}</td>
                <td>
                    <div style="font-weight: 500;">${b.name}</div>
                    <div style="font-size: 0.75rem; color: var(--text-muted);">${b.phone || 'No phone'}</div>
                </td>
                <td style="font-size: 0.875rem;">
                    <div>In: ${b.checkIn || 'N/A'}</div>
                    <div style="color: var(--text-muted);">Out: ${b.checkOut || 'N/A'}</div>
                </td>
                <td style="font-size: 0.875rem;">
                    <div>${b.roomType || 'Standard'}</div>
                    <div style="color: var(--text-muted);">Assigned: ${b.assignedRoom || 'Pending'}</div>
                </td>
                <td>${getBadgeHTML(b.status || 'Waiting')}</td>
                <td>${getBadgeHTML(b.paymentStatus || 'Pending')}</td>
                <td>
                    <button class="btn btn-outline" style="padding: 0.25rem 0.5rem; font-size: 0.75rem;" onclick="openDrawer('${b.id}')">Manage <i class="fa-solid fa-chevron-right" style="margin-left: 0.25rem;"></i></button>
                </td>
            </tr>
        `).join('');
    }

    if (tbody1) tbody1.innerHTML = generateRows(bookings.slice(0, 5)); 
    if (tbody2) tbody2.innerHTML = generateRows(filtered);
}

// Drawer Logic
window.openDrawer = function(id) {
    const bookings = getBookings();
    const b = bookings.find(x => x.id === id);
    if (!b) return;

    document.getElementById('drawer-hidden-id').value = b.id;
    document.getElementById('drawer-title').innerText = `Booking ${b.id}`;
    document.getElementById('drawer-badges').innerHTML = getBadgeHTML(b.status) + ' ' + getBadgeHTML(b.paymentStatus);
    
    document.getElementById('drawer-guest-name').innerText = b.name;
    document.getElementById('drawer-phone').innerText = b.phone || 'N/A';
    document.getElementById('drawer-email').innerText = b.email || 'N/A';
    
    document.getElementById('drawer-checkin').innerText = b.checkIn || 'N/A';
    document.getElementById('drawer-checkout').innerText = b.checkOut || 'N/A';
    document.getElementById('drawer-room-type').innerText = b.roomType || 'N/A';
    document.getElementById('drawer-assigned').innerText = b.assignedRoom || 'Unassigned';

    document.getElementById('drawer-action-status').innerText = b.status || 'Waiting';
    document.getElementById('drawer-action-payment').innerText = b.paymentStatus || 'Pending';
    document.getElementById('drawer-action-room').innerText = b.assignedRoom && b.assignedRoom !== 'Unassigned' ? b.assignedRoom : 'Unassigned';

    document.getElementById('booking-drawer-overlay').classList.add('active');
}

window.closeDrawer = function(e) {
    if (e) {
        if (e.target.closest('.drawer') && !e.target.closest('.drawer-header button')) return;
    }
    const overlay = document.getElementById('booking-drawer-overlay');
    if (overlay) overlay.classList.remove('active');
}

window.openUpdatePopup = function(type) {
    const id = document.getElementById('drawer-hidden-id').value;
    const bookings = getBookings();
    const b = bookings.find(x => x.id === id);
    if (!b) return;

    document.getElementById('update-popup-id').value = id;
    document.getElementById('update-popup-type').value = type;
    
    const contentDiv = document.getElementById('update-popup-content');
    const title = document.getElementById('update-popup-title');

    if (type === 'status') {
        title.innerText = 'Update Booking Status';
        let possibleStatuses = [];
        if (b.status === 'Waiting') possibleStatuses = ['Confirmed', 'Cancelled'];
        else if (b.status === 'Confirmed') possibleStatuses = ['Vacated', 'Prior Vacated', 'Cancelled'];
        else if (b.status === 'Staying') possibleStatuses = ['Completed (Vacated)', 'Evicted'];
        else possibleStatuses = [b.status];

        let html = '<select id="update-popup-input" class="form-control" style="width: 100%;">';
        if (possibleStatuses.length === 1 && possibleStatuses[0] === b.status) {
            html += `<option value="${b.status}">No further updates logically possible</option>`;
        } else {
            possibleStatuses.forEach(s => html += `<option value="${s}">${s}</option>`);
        }
        html += '</select>';
        contentDiv.innerHTML = html;

    } else if (type === 'payment') {
        title.innerText = 'Update Payment Status';
        let possiblePays = [];
        if (b.paymentStatus === 'Pending' || b.paymentStatus === 'Partially Paid') {
            possiblePays = ['Paid'];
        } else if (b.paymentStatus === 'Paid') {
            possiblePays = ['Refunded'];
        } else {
            possiblePays = [b.paymentStatus];
        }

        let html = '<select id="update-popup-input" class="form-control" style="width: 100%;">';
        if (possiblePays.length === 1 && possiblePays[0] === b.paymentStatus) {
            html += `<option value="${b.paymentStatus}">No further updates possible</option>`;
        } else {
            possiblePays.forEach(p => html += `<option value="${p}">${p}</option>`);
        }
        html += '</select>';
        contentDiv.innerHTML = html;

    } else if (type === 'room') {
        title.innerText = 'Assign / Change Room No.';
        contentDiv.innerHTML = `<input type="text" id="update-popup-input" class="form-control" style="width: 100%;" value="${b.assignedRoom && b.assignedRoom !== 'Unassigned' ? b.assignedRoom : ''}" placeholder="Type room standard or number...">`;
    }

    document.getElementById('update-popup-overlay').classList.add('active');
}

window.closeUpdatePopup = function(e) {
    if (e && e.target.closest('.drawer') && !e.target.closest('.drawer-header button')) return;
    document.getElementById('update-popup-overlay').classList.remove('active');
}

window.confirmUpdatePopup = function() {
    const id = document.getElementById('update-popup-id').value;
    const type = document.getElementById('update-popup-type').value;
    const val = document.getElementById('update-popup-input').value.trim();

    if (!val && type !== 'room') return; // Empty dropdown fallback

    if (type === 'status') modifyBooking(id, b => b.status = val);
    else if (type === 'payment') modifyBooking(id, b => b.paymentStatus = val);
    else if (type === 'room') modifyBooking(id, b => b.assignedRoom = val || 'Unassigned');

    showPopup('Update Successful', `${type.charAt(0).toUpperCase() + type.slice(1)} modified successfully.`);
    closeUpdatePopup();
}

window.showPopup = function(title, text) {
    // Custom popup logic
    const popup = document.createElement('div');
    popup.style.position = 'fixed';
    popup.style.top = '20px';
    popup.style.right = '20px';
    popup.style.background = '#10B981';
    popup.style.color = '#fff';
    popup.style.padding = '1rem 1.5rem';
    popup.style.borderRadius = '8px';
    popup.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
    popup.style.zIndex = '9999';
    popup.style.fontFamily = 'var(--font-main, sans-serif)';
    popup.innerHTML = `<strong>${title}</strong><div style="font-size: 0.875rem; margin-top: 0.25rem;">${text}</div>`;
    document.body.appendChild(popup);
    setTimeout(() => {
        popup.style.transition = 'opacity 0.5s ease';
        popup.style.opacity = '0';
        setTimeout(() => document.body.removeChild(popup), 500);
    }, 3000);
}

function modifyBooking(id, modifierFn) {
    let bookings = getBookings();
    const b = bookings.find(x => x.id === id);
    if (b) {
        modifierFn(b);
        saveBookings(bookings);
        renderDashboardStats();
        renderBookingsTable();
        openDrawer(id); // refresh drawer state
    }
}

// Sidebar Tab switching logic
window.switchTab = function(tabId) {
    // Hide all tabs
    const tabs = document.querySelectorAll('.admin-tab');
    tabs.forEach(tab => {
        tab.style.display = 'none';
        tab.classList.remove('active');
    });

    // Remove active class from all nav items
    const navItems = document.querySelectorAll('.admin-nav .nav-item');
    navItems.forEach(item => {
        item.classList.remove('active');
    });

    // Show the targeted tab
    const targetTab = document.getElementById('tab-' + tabId);
    if (targetTab) {
        targetTab.style.display = 'block';
        targetTab.classList.add('active');
    }

    // Add active class to the clicked nav item
    const targetNav = document.getElementById('nav-' + tabId);
    if (targetNav) {
        targetNav.classList.add('active');
    }

window.downloadReportsCSV = function() {
    const bookings = getBookings();
    if (bookings.length === 0) return alert("No bookings to generate report.");
    
    // Create CSV header
    const headers = ["Booking ID", "Name", "Email", "Phone", "Check-in", "Check-out", "Room Type", "Assigned Room", "Status", "Payment Status"];
    
    // Create CSV rows
    const rows = bookings.map(b => [
        b.id, b.name, b.email, b.phone, b.checkIn, b.checkOut, b.roomType, b.assignedRoom, b.status, b.paymentStatus
    ].map(item => `"${(item || '').toString().replace(/"/g, '""')}"`).join(","));
    
    // Combine
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.join("\n");
    
    // Trigger download
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `elitestays_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function renderRoomsTable() {
    const tbody = document.getElementById('admin-rooms-list');
    if (!tbody || typeof roomsData === 'undefined') return;

    tbody.innerHTML = roomsData.map(r => `
        <tr>
            <td style="font-weight: 500; font-size: 0.875rem;">${r.title}</td>
            <td style="font-size: 0.875rem; color: var(--text-muted); text-transform: capitalize;">${r.type} Sharing</td>
            <td style="font-size: 0.875rem;">${r.ac ? '<span style="color: #059669; background: #D1FAE5; padding: 0.25rem 0.5rem; border-radius: 4px; font-weight: 500;"><i class="fa-solid fa-snowflake"></i> AC</span>' : '<span style="color: #4B5563; background: #F3F4F6; padding: 0.25rem 0.5rem; border-radius: 4px; font-weight: 500;">Non-AC</span>'}</td>
            <td style="font-weight: 600; font-size: 0.875rem;">₹${r.price.toLocaleString('en-IN')}/mo</td>
            <td style="font-size: 0.875rem;">
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <div style="width: 100%; height: 6px; background: #E5E7EB; border-radius: 4px; overflow: hidden; max-width: 60px;">
                        <div style="height: 100%; background: ${r.available > 0 ? '#10B981' : '#EF4444'}; width: ${(r.available / 20) * 100}%;"></div>
                    </div>
                    <span>${r.available}</span>
                </div>
            </td>
            <td>
                <button class="btn btn-outline" style="padding: 0.25rem 0.5rem; font-size: 0.75rem;" onclick="alert('Room modifier module locked for demo')">Edit Capacity <i class="fa-solid fa-chevron-right" style="margin-left: 0.25rem;"></i></button>
            </td>
        </tr>
    `).join('');
}

function renderGuestsTable() {
    const tbody = document.getElementById('admin-guests-list');
    if (!tbody) return;

    let bookings = getBookings();
    
    // Get unique guests (filter duplicates based on identical emails)
    const uniqueGuests = [];
    const seen = new Set();
    
    bookings.sort((a,b) => b.timestamp - a.timestamp).forEach(b => {
        const key = b.email || b.phone || b.name;
        if (!seen.has(key)) {
            seen.add(key);
            uniqueGuests.push(b);
        }
    });

    if(uniqueGuests.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 2rem;">No guests found.</td></tr>`;
        return;
    }

    tbody.innerHTML = uniqueGuests.map(g => `
        <tr>
            <td>
                <div style="font-weight: 600; font-size: 0.875rem;">${g.name}</div>
            </td>
            <td style="font-size: 0.875rem; color: var(--text-muted);">${g.email || 'N/A'}</td>
            <td style="font-size: 0.875rem; color: var(--text-muted);">${g.phone || 'N/A'}</td>
            <td>${g.status === 'Staying' ? '<span class="status-badge status-staying">Active Resident</span>' : '<span class="status-badge status-completed">Past/Future Guest</span>'}</td>
            <td>
                <button class="btn btn-outline" style="padding: 0.25rem 0.5rem; font-size: 0.75rem;" onclick="filterAndSwitchToBookings('${g.name}')">View Activity <i class="fa-solid fa-chevron-right" style="margin-left: 0.25rem;"></i></button>
            </td>
        </tr>
    `).join('');
}

window.filterAndSwitchToBookings = function(name) {
    switchTab('bookings');
    const searchInput = document.getElementById('filter-search');
    if (searchInput) {
        searchInput.value = name;
        filterBookings();
    }
}}
