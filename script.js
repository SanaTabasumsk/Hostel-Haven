// Room Data
const rooms = [
    {
        id: 1,
        name: "Standard Dorm",
        type: "dorm",
        basePrice: 150,
        amenities: ["WiFi", "Shared Bath", "Locker"],
    image: "dorm_room.png"
    },
    {
        id: 2,
        name: "Premium Pod",
        type: "dorm",
        basePrice: 200,
        amenities: ["WiFi", "Privacy Blinds", "Reading Light", "Locker"],
    image: "premium_pod.png"
    },
    {
        id: 3,
        name: "Private Room",
        type: "private",
        basePrice: 400,
        amenities: ["WiFi", "En-suite Bath", "Desk", "Queen Bed"],
    image: "private_room.png"
    },
    {
        id: 4,
        name: "Luxury Suite",
        type: "suite",
        basePrice: 650,
        amenities: ["WiFi", "Sea View", "King Bed", "Mini Fridge", "TV"],
    image: "luxury_suite.png"
    }
];

// Constants
const MESS_FEE = 50;
const LAUNDRY_FEE = 20;

// Login Handler
function handleLogin(event) {
    event.preventDefault();
    const username = document.getElementById('username').value;

    // Simple mock validation
    if (username.length > 0) {
        localStorage.setItem('user', username);
        // Add a slight delay for effect
        const btn = event.target.querySelector('button');
        const originalText = btn.innerText;
        btn.innerText = "Logging in...";

        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 800);
    }
}

// Global State
let messIncluded = false;
let laundryIncluded = false;

// Toggle Mess Fees
function toggleMessFees() {
    messIncluded = document.getElementById('messToggle').checked;
    renderRooms();
}

// Toggle Laundry Fees
function toggleLaundryFees() {
    laundryIncluded = document.getElementById('laundryToggle').checked;
    renderRooms();
}

// Render Rooms
function renderRooms() {
    const grid = document.getElementById('roomGrid');
    if (!grid) return; // Guard for login page

    grid.innerHTML = ''; // Clear existing

    rooms.forEach(room => {
        let totalPrice = room.basePrice;
        if (messIncluded) totalPrice += MESS_FEE;
        if (laundryIncluded) totalPrice += LAUNDRY_FEE;

        const card = document.createElement('div');
        card.className = `room-card glass room-${room.type}`;

        // Generate amenities HTML
        const amenitiesHtml = room.amenities.map(a => `<li class="tag">${a}</li>`).join('');

        // Breakdown HTML
        let breakdownHtml = `
            <div class="price-breakdown">
                <span>Base Rent</span>
                <span>$${room.basePrice}</span>
            </div>
        `;
        if (messIncluded) {
            breakdownHtml += `
                <div class="price-breakdown" style="border:none; margin-top:0; padding-top:0;">
                    <span style="color: #34d399;">+ Mess Fee</span>
                    <span>$${MESS_FEE}</span>
                </div>
            `;
        }
        if (laundryIncluded) {
            breakdownHtml += `
                <div class="price-breakdown" style="border:none; margin-top:0; padding-top:0;">
                    <span style="color: #60a5fa;">+ Laundry Fee</span>
                    <span>$${LAUNDRY_FEE}</span>
                </div>
            `;
        }

        card.innerHTML = `
            <div class="room-image" style="background-image: url('${room.image}');"></div>
            <div class="room-details">
                <div class="room-header">
                    <span class="room-title">${room.name}</span>
                    <span class="room-price">$${totalPrice}<span style="font-size:0.8rem; color: var(--text-muted); font-weight:400;">/mo</span></span>
                </div>
                <ul class="amenities">
                    ${amenitiesHtml}
                </ul>
                ${breakdownHtml}
                <button class="btn" onclick="bookRoom('${room.name}', ${totalPrice})">Book Now</button>
            </div>
        `;

        grid.appendChild(card);
    });
}

// Book Room Handler
let currentBooking = null;

function bookRoom(roomName, price) {
    currentBooking = { roomName, price };
    const modal = document.getElementById('paymentModal');
    const details = document.getElementById('paymentDetails');
    
    let addons = [];
    if (messIncluded) addons.push("mess");
    if (laundryIncluded) addons.push("laundry");
    const feeText = addons.length > 0 ? `(includes ${addons.join(" & ")})` : "(rent only)";
    
    details.textContent = `${roomName} - $${price}/mo ${feeText}`;
    
    // Reset form
    const form = document.getElementById('paymentForm');
    if(form) {
        form.style.display = 'block';
        form.reset();
        document.getElementById('payBtn').innerText = `Pay $${price}`;
        document.getElementById('payBtn').disabled = false;
        
        // Remove success message if exists
        const existingSuccess = document.querySelector('.success-msg');
        if(existingSuccess) existingSuccess.remove();
    }
    
    // Auto-format card number as user types
    const cardInput = document.getElementById('cardNumber');
    if(cardInput) {
        cardInput.addEventListener('input', function (e) {
            e.target.value = e.target.value.replace(/[^\d]/g, '').replace(/(.{4})/g, '$1 ').trim();
        });
    }

    // Auto-format expiry date
    const expInput = document.getElementById('expDate');
    if(expInput) {
        expInput.addEventListener('input', function (e) {
            let val = e.target.value.replace(/[^\d]/g, '');
            if(val.length >= 2) {
                val = val.substring(0,2) + '/' + val.substring(2);
            }
            e.target.value = val;
        });
    }
    
    modal.classList.add('show');
}

function closePaymentModal() {
    const modal = document.getElementById('paymentModal');
    modal.classList.remove('show');
    setTimeout(() => {
        currentBooking = null;
    }, 300);
}

function processPayment(event) {
    event.preventDefault();
    const btn = document.getElementById('payBtn');
    btn.innerText = "Processing...";
    btn.disabled = true;
    
    // Simulate API call for payment gateway
    setTimeout(() => {
        const form = document.getElementById('paymentForm');
        form.style.display = 'none';
        
        const successHtml = `
            <div class="success-msg">
                <div class="success-icon">✓</div>
                <h3>Payment Successful!</h3>
                <p style="color: var(--text-muted); margin-top: 10px;">Your booking for ${currentBooking.roomName} is confirmed.</p>
                <button class="btn" style="margin-top: 20px;" onclick="closePaymentModal()">Done</button>
            </div>
        `;
        
        form.insertAdjacentHTML('beforebegin', successHtml);
    }, 1500);
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('paymentModal');
    if (event.target == modal) {
        closePaymentModal();
    }
}