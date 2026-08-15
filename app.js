// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC4H_PUMVbAFe0Urjsh05Kxp7OPcEvlRTg",
  authDomain: "ghana-vibes-app.firebaseapp.com",
  projectId: "ghana-vibes-app",
  storageBucket: "ghana-vibes-app.firebasestorage.app",
  messagingSenderId: "222071478348",
  appId: "1:222071478348:web:b978168f0813b85d52bce9"
};

// Initialize Firebase Safely
try {
    firebase.initializeApp(firebaseConfig);
} catch (e) {
    console.error("Firebase init error", e);
}
const auth = firebase.auth();
const db = firebase.firestore();

let currentUser = null;

// Track logged-in user state
auth.onAuthStateChanged((user) => {
    currentUser = user;
    if (window.currentTabName === 'profile') {
        const container = document.getElementById('app-container');
        if (container) renderProfile(container);
    }
});

// GLOBAL: Switch Tabs Logic
window.currentTabName = 'home';
window.switchTab = function(tabName) {
    window.currentTabName = tabName;
    const container = document.getElementById('app-container');
    if (!container) return;
    
    if (tabName === 'home') renderHome(container);
    else if (tabName === 'search') renderSearch(container);
    else if (tabName === 'create') renderCreateEvent(container);
    else if (tabName === 'tickets') renderMyTickets(container);
    else if (tabName === 'profile') renderProfile(container);
};

// Render Home View
async function renderHome(container) {
    container.innerHTML = `
        <div class="mb-6">
            <h2 class="text-xl font-bold mb-1">Akwaaba! 👋</h2>
            <p class="text-sm text-gray-400">Discover what's happening around Ghana today.</p>
        </div>

        <div class="flex space-x-2 overflow-x-auto pb-3 mb-4">
            <button class="px-4 py-1.5 bg-yellow-500 text-gray-950 font-semibold rounded-full text-xs whitespace-nowrap">All</button>
            <button class="px-4 py-1.5 bg-gray-800 text-gray-300 rounded-full text-xs whitespace-nowrap">🔥 Trending</button>
        </div>

        <h3 class="font-bold text-md mb-3">🔥 Live Events</h3>
        <div id="events-list" class="space-y-4">
            <p class="text-xs text-gray-500 text-center py-6">Loading events from Firebase...</p>
        </div>
    `;

    try {
        const querySnapshot = await db.collection('events').get();
        const eventsListEl = document.getElementById('events-list');
        
        if (querySnapshot.empty) {
            eventsListEl.innerHTML = `<p class="text-xs text-gray-500 text-center py-6">No events found in database yet. Tap Create to add one!</p>`;
            return;
        }

        let html = '';
        querySnapshot.forEach((doc) => {
            const ev = doc.data();
            const eventId = doc.id;
            html += `
                <div class="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-lg">
                    <img src="${ev.image || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=500'}" alt="${ev.title}" class="w-full h-40 object-cover">
                    <div class="p-4">
                        <span class="text-[10px] uppercase tracking-wider bg-yellow-500/10 text-yellow-500 px-2 py-0.5 rounded-full font-semibold">${ev.category || 'Event'}</span>
                        <h4 class="font-bold text-base mt-2">${ev.title}</h4>
                        <p class="text-xs text-gray-400 mt-1">📍 ${ev.venue}</p>
                        <p class="text-xs text-gray-400">📅 ${ev.date}</p>
                        <div class="mt-4 flex justify-between items-center">
                            <span class="font-bold text-yellow-400">${ev.price}</span>
                            <button onclick="window.bookTicket('${eventId}', '${ev.title.replace(/'/g, "\\'")}', '${ev.venue}', '${ev.date}', '${ev.price}')" class="bg-yellow-500 text-gray-950 px-4 py-1.5 rounded-xl font-bold text-xs">Get Ticket</button>
                        </div>
                    </div>
                </div>
            `;
        });
        eventsListEl.innerHTML = html;
    } catch (error) {
        console.error("Error loading events: ", error);
        document.getElementById('events-list').innerHTML = `<p class="text-xs text-red-500 text-center py-6">Failed to load events.</p>`;
    }
}

// GLOBAL: Book Ticket
window.bookTicket = async function(eventId, title, venue, date, price) {
    if (!currentUser) {
        alert("Please sign in first to book a ticket.");
        window.switchTab('profile');
        return;
    }

    try {
        await db.collection('tickets').add({
            userId: currentUser.uid,
            eventId: eventId,
            title: title,
            venue: venue,
            date: date,
            price: price,
            ticketCode: 'GV-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
            purchasedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        alert("Ticket booked successfully! Check 'My Tickets'. 🎉");
        window.switchTab('tickets');
    } catch (e) {
        console.error("Error booking ticket: ", e);
        alert("Failed to book ticket.");
    }
}

// Render Search View
function renderSearch(container) {
    container.innerHTML = `
        <h2 class="text-xl font-bold mb-4">Search Events</h2>
        <input type="text" placeholder="Search artists, venues, or cities..." class="w-full bg-gray-900 border border-gray-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-yellow-500 mb-4">
        <div class="text-center text-gray-500 py-10 text-sm">Find events near Accra, Kumasi, & beyond.</div>
    `;
}

// Render Create Event View
function renderCreateEvent(container) {
    if (!currentUser) {
        container.innerHTML = `
            <h2 class="text-xl font-bold mb-4">➕ Create Event</h2>
            <div class="bg-gray-900 border border-gray-800 p-6 rounded-2xl text-center">
                <p class="text-sm text-gray-300 mb-4">You must be logged in to create and publish events.</p>
                <button onclick="window.switchTab('profile')" class="bg-yellow-500 text-gray-950 font-bold px-6 py-2.5 rounded-xl text-xs">Go to Login</button>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <h2 class="text-xl font-bold mb-4">➕ Create Event</h2>
        <div class="space-y-3">
            <input type="text" id="event-title" placeholder="Event Title" class="w-full bg-gray-900 border border-gray-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-yellow-500">
            <input type="text" id="event-venue" placeholder="Venue (e.g. Labadi Beach, Accra)" class="w-full bg-gray-900 border border-gray-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-yellow-500">
            <input type="date" id="event-date" class="w-full bg-gray-900 border border-gray-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-yellow-500">
            <input type="text" id="event-price" placeholder="Ticket Price (e.g. GH₵ 50)" class="w-full bg-gray-900 border border-gray-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-yellow-500">
            <button onclick="window.publishEvent()" class="w-full bg-yellow-500 text-gray-950 font-bold py-3 rounded-xl mt-2">Publish Event</button>
        </div>
    `;
}

// GLOBAL: Publish Event
window.publishEvent = async function() {
    const title = document.getElementById('event-title').value;
    const venue = document.getElementById('event-venue').value;
    const date = document.getElementById('event-date').value;
    const price = document.getElementById('event-price').value;

    if (!title || !venue) {
        alert("Please fill in at least the Title and Venue.");
        return;
    }

    try {
        await db.collection('events').add({
            title: title,
            venue: venue,
            date: date || "Upcoming",
            price: price || "Free",
            category: "Music",
            organizerId: currentUser.uid,
            image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=500",
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        alert("Event published successfully! 🎉");
        window.switchTab('home');
    } catch (e) {
        console.error("Error adding document: ", e);
        alert("Error publishing event.");
    }
}

// Render Tickets View
async function renderMyTickets(container) {
    if (!currentUser) {
        container.innerHTML = `
            <h2 class="text-xl font-bold mb-4">🎫 My Tickets</h2>
            <div class="bg-gray-900 border border-gray-800 p-6 rounded-2xl text-center">
                <p class="text-sm text-gray-300 mb-4">Please log in to view your tickets.</p>
                <button onclick="window.switchTab('profile')" class="bg-yellow-500 text-gray-950 font-bold px-6 py-2.5 rounded-xl text-xs">Go to Login</button>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <h2 class="text-xl font-bold mb-4">🎫 My Tickets</h2>
        <div id="tickets-list" class="space-y-4">
            <p class="text-xs text-gray-500 text-center py-6">Loading your tickets...</p>
        </div>
    `;

    try {
        const querySnapshot = await db.collection('tickets').where("userId", "==", currentUser.uid).get();
        const ticketsListEl = document.getElementById('tickets-list');

        if (querySnapshot.empty) {
            ticketsListEl.innerHTML = `
                <div class="bg-gray-900 border border-gray-800 p-6 rounded-2xl text-center py-10">
                    <p class="text-gray-400 text-sm">No tickets purchased yet. Get one from the Home feed!</p>
                </div>`;
            return;
        }

        let html = '';
        querySnapshot.forEach((doc) => {
            const t = doc.data();
            html += `
                <div class="bg-gradient-to-br from-gray-900 to-gray-900 border border-yellow-500/30 rounded-2xl p-4 shadow-xl relative overflow-hidden">
                    <div class="absolute top-0 right-0 bg-yellow-500 text-gray-950 font-bold text-[10px] px-3 py-1 rounded-bl-xl">VALID TICKET</div>
                    <span class="text-[10px] uppercase tracking-wider text-yellow-500 font-semibold">Ghana Vibes Pass</span>
                    <h4 class="font-bold text-lg mt-1">${t.title}</h4>
                    <p class="text-xs text-gray-300 mt-1">📍 ${t.venue}</p>
                    <p class="text-xs text-gray-400">📅 ${t.date}</p>
                    
                    <div class="mt-4 pt-4 border-t border-gray-800 flex justify-between items-center">
                        <div>
                            <span class="text-[10px] text-gray-500 block">TICKET CODE</span>
                            <span class="font-mono font-bold text-sm text-yellow-400">${t.ticketCode}</span>
                        </div>
                        <div class="bg-white p-2 rounded-xl">
                            <div class="w-12 h-12 bg-gray-950 grid grid-cols-3 gap-0.5 p-1">
                                <div class="bg-white"></div><div class="bg-gray-950"></div><div class="bg-white"></div>
                                <div class="bg-gray-950"></div><div class="bg-white"></div><div class="bg-gray-950"></div>
                                <div class="bg-white"></div><div class="bg-gray-950"></div><div class="bg-white"></div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
        ticketsListEl.innerHTML = html;
    } catch (error) {
        console.error("Error loading tickets:", error);
        document.getElementById('tickets-list').innerHTML = `<p class="text-xs text-red-500 text-center py-6">Failed to load tickets.</p>`;
    }
}

// Render Profile & Auth View
function renderProfile(container) {
    if (currentUser) {
        container.innerHTML = `
            <h2 class="text-xl font-bold mb-4">👤 User Profile</h2>
            <div class="bg-gray-900 border border-gray-800 p-4 rounded-2xl flex items-center space-x-4 mb-4">
                <div class="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center font-bold text-gray-950 text-xl">🇬🇭</div>
                <div class="overflow-hidden">
                    <h4 class="font-bold truncate">${currentUser.email}</h4>
                    <p class="text-xs text-gray-400">Verified Ghana Vibes Member</p>
                </div>
            </div>
            <button onclick="window.handleLogout()" class="w-full bg-red-600/20 border border-red-600/40 text-red-400 font-bold py-3 rounded-xl text-sm">Log Out</button>
        `;
    } else {
        container.innerHTML = `
            <h2 class="text-xl font-bold mb-4">🔐 Sign In / Sign Up</h2>
            <div class="bg-gray-900 border border-gray-800 p-4 rounded-2xl space-y-3">
                <p class="text-xs text-gray-400 mb-2">Sign in or create an account to post events and buy tickets.</p>
                <input type="email" id="auth-email" placeholder="Email address" class="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-yellow-500">
                <input type="password" id="auth-password" placeholder="Password" class="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-yellow-500">
                
                <div class="grid grid-cols-2 gap-2 pt-2">
                    <button onclick="window.handleLogin()" class="bg-yellow-500 text-gray-950 font-bold py-2.5 rounded-xl text-xs">Sign In</button>
                    <button onclick="window.handleSignUp()" class="bg-gray-800 text-yellow-500 border border-yellow-500/30 font-bold py-2.5 rounded-xl text-xs">Sign Up</button>
                </div>
            </div>
        `;
    }
}

// GLOBAL: Auth Actions
window.handleLogin = async function() {
    const email = document.getElementById('auth-email').value;
    const password = document.getElementById('auth-password').value;
    try {
        await auth.signInWithEmailAndPassword(email, password);
        alert("Welcome back!");
    } catch (error) {
        alert("Login failed: " + error.message);
    }
};

window.handleSignUp = async function() {
    const email = document.getElementById('auth-email').value;
    const password = document.getElementById('auth-password').value;
    try {
        await auth.createUserWithEmailAndPassword(email, password);
        alert("Account created successfully!");
    } catch (error) {
        alert("Sign up failed: " + error.message);
    }
};

window.handleLogout = async function() {
    await auth.signOut();
    alert("Logged out successfully.");
};

// Initialize App When Window Loads (Prevents timing errors)
window.onload = () => {
    window.switchTab('home');
};
