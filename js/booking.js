document.addEventListener('DOMContentLoaded', () => {
    try {
        const storedParams = localStorage.getItem('elite_stays_search_params');
        if (storedParams) {
            const data = JSON.parse(storedParams);
            const checkinInput = document.getElementById('booking-checkin');
            const checkoutInput = document.getElementById('booking-checkout');
            if (checkinInput && data.checkIn) checkinInput.value = data.checkIn;
            if (checkoutInput && data.checkOut) checkoutInput.value = data.checkOut;
            
            const summaryRoom = document.getElementById('summary-room');
            const summaryDuration = document.getElementById('summary-duration');
            
            if (summaryDuration && data.duration) {
                summaryDuration.innerText = data.duration;
            } else if (summaryDuration && data.checkIn && data.checkOut) {
                const ci = new Date(data.checkIn);
                const co = new Date(data.checkOut);
                const ms = co - ci;
                if (ms > 0) {
                    const days = Math.ceil(ms / (1000 * 60 * 60 * 24));
                    summaryDuration.innerText = days + ' Days';
                }
            }
            if (summaryRoom && data.roomType && data.roomType !== 'any') {
                let text = data.roomType.replace(/-/g, ' ');
                if (text === 'single') text = 'Single Room';
                if (text === 'double') text = 'Double Sharing';
                if (text === 'dorm') text = 'Dormitory';
                if (data.acPref === 'ac' && !text.includes('AC')) text += ' AC';
                summaryRoom.innerText = text;
            }

            if (typeof roomsData !== 'undefined' && summaryRoom) {
                const foundRoom = roomsData.find(r => r.title.toLowerCase() === summaryRoom.innerText.toLowerCase());
                if (foundRoom) {
                    const formatCurrency = (val) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
                    
                    const monthlyRent = foundRoom.price;
                    const deposit = foundRoom.deposit;
                    const totalDue = monthlyRent + deposit;

                    const summaryMonthly = document.getElementById('summary-monthly');
                    const summaryAdvance = document.getElementById('summary-advance');
                    const summaryDeposit = document.getElementById('summary-deposit');
                    const summaryTotal = document.getElementById('summary-total');
                    const paymentBtnAmt = document.getElementById('payment-btn-amount');

                    if (summaryMonthly) summaryMonthly.innerText = formatCurrency(monthlyRent) + ' / mo';
                    if (summaryAdvance) summaryAdvance.innerText = formatCurrency(monthlyRent);
                    if (summaryDeposit) summaryDeposit.innerText = formatCurrency(deposit);
                    if (summaryTotal) summaryTotal.innerText = formatCurrency(totalDue);
                    if (paymentBtnAmt) paymentBtnAmt.innerText = formatCurrency(totalDue);
                }
            }
        }
    } catch(e) {}
});

function handleBookingConfirm() {
    // Basic validation check
    const agreeCheckbox = document.getElementById('agree-rules');
    if (agreeCheckbox && !agreeCheckbox.checked) {
        alert("Please agree to the house rules and refund policy in Step 2.");
        return;
    }

    // Extract values
    const nameInput = document.getElementById('guest-name');
    const emailInput = document.getElementById('guest-email');
    const phoneInput = document.getElementById('guest-phone');
    const checkinInput = document.getElementById('booking-checkin');
    const checkoutInput = document.getElementById('booking-checkout');
    
    // Check if name is there
    if (!nameInput || !nameInput.value.trim()) {
        alert("Please ensure step 1 is fully completed.");
        return;
    }

    const summaryRoom = document.getElementById('summary-room')?.innerText || 'Any Room';
    const summaryDuration = document.getElementById('summary-duration')?.innerText || 'Unknown Duration';

    const newBooking = {
        id: '#ES-' + Math.floor(1000 + Math.random() * 9000), // Random ID
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        phone: phoneInput.value.trim(),
        checkIn: checkinInput ? checkinInput.value : '',
        checkOut: checkoutInput ? checkoutInput.value : '',
        roomType: summaryRoom, 
        paymentStatus: "Paid",
        duration: summaryDuration,
        status: "Confirmed",
        assignedRoom: "Unassigned",
        timestamp: Date.now()
    };

    // Save to localStorage
    let bookings = [];
    try {
        const stored = localStorage.getItem('elite_stays_bookings');
        if (stored) {
            bookings = JSON.parse(stored);
        }
    } catch (e) {
        console.error("Error parsing bookings:", e);
    }

    bookings.push(newBooking);
    localStorage.setItem('elite_stays_bookings', JSON.stringify(bookings));

    // Redirect to confirmation
    window.location.href = 'booking-confirm.html';
}
