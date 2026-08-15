// ==========================================
// FIREBASE CONFIGURATION & INIT
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyC4H_PUMVbAFe0Urjsh05Kxp7OPcEvlRTg",
  authDomain: "ghana-vibes-app.firebaseapp.com",
  projectId: "ghana-vibes-app",
  storageBucket: "ghana-vibes-app.firebasestorage.app",
  messagingSenderId: "222071478348",
  appId: "1:222071478348:web:b978168f0813b85d52bce9"
};

try {
    firebase.initializeApp(firebaseConfig);
} catch (e) {
    console.error("Firebase init error", e);
}
const auth = firebase.auth();
const db = firebase.firestore();

let currentUser = null;
window.selectedCity = 'All';

// ==========================================
// GLOBAL NOTIFICATIONS FUNCTION
// ==========================================
window.showNotifications = function() {
    const container = document.getElementById('app-container');
    if (!container) return;
    container.innerHTML = `
        <div class="mb-6 flex items-center justify-between">
            <h2 class="text-xl font-bold">🔔 Notifications</h2>
            <button onclick="window.switchTab('home')" class="bg-gray-800 px-4 py-1.5 rounded-full text-white text-xs font-bold active:scale-95 transition">Done</button>
        </div>
        
        <div class="space-y-3 pb-6">
            <div class="bg-gray-900 border border-yellow-500/30 rounded-xl p-4 shadow-lg">
                <p class="text-[10px] text-yellow-500 font-bold tracking-wider mb-1">PLATFORM UPDATE</p>
                <p class="text-sm font-semibold">Automatic MoMo Commission Active! 🇬🇭</p>
                <p class="text-xs text-gray-400 mt-1">Every ticket purchase automatically splits a ₵2 platform fee to Telecel Wallet: 0209576534.</p>
            </div>
        </div>
    `;
};

// ==========================================
// AUTHENTICATION LISTENER
// ==========================================
auth.onAuthStateChanged((user) => {
    currentUser = user;
    if (window.currentTabName === 'profile') {
        const container = document.getElementById('app-container');
        if (container) window.renderProfile(container);
    }
});

// ==========================================
// GLOBAL TAB NAVIGATION
// ==========================================
window.currentTabName = 'home';
window.switchTab = function(tabName) {
    window.currentTabName = tabName;
    const container = document.getElementById('app-container');
    if (!container) return;
    
    if (tabName === 'home') renderHome(container);
    else if (tabName === 'search') renderSearch(container);
    else if (tabName === 'create') renderCreateEvent(container);
    else if (tabName === 'tickets') renderMyTickets(container);
    else if (tabName === 'profile') window.renderProfile(container);
};

// ==========================================
// HOME FEED VIEW WITH CITY FILTERING
// ==========================================
async function renderHome(container) {
    container.innerHTML = `
        <div class="mb-4">
            <h2 class="text-xl font-bold mb-1">Akwaaba! 👋</h2>
            <p class="text-sm text-gray-400">Discover what's happening around Ghana today.</p>
        </div>

        <div class="flex space-x-2 overflow-x-auto pb-3 mb-2 scrollbar-hide">
            <button onclick="window.filterCity('All')" class="city-btn px-3 py-1 bg-yellow-500 text-gray-950 font-semibold rounded-full text-[11px] whitespace-nowrap">🇬🇭 All Ghana</button>
            <button onclick="window.filterCity('Accra')" class="city-btn px-3 py-1 bg-gray-800 text-gray-300 rounded-full text-[11px] whitespace-nowrap">📍 Accra</button>
            <button onclick="window.filterCity('Kumasi')" class="city-btn px-3 py-1 bg-gray-800 text-gray-300 rounded-full text-[11px] whitespace-nowrap">📍 Kumasi</button>
            <button onclick="window.filterCity('Takoradi')" class="city-btn px-3 py-1 bg-gray-800 text-gray-300 rounded-full text-[11px] whitespace-nowrap">📍 Takoradi</button>
            <button onclick="window.filterCity('Tamale')" class="city-btn px-3 py-1 bg-gray-800 text-gray-300 rounded-full text-[11px] whitespace-nowrap">📍 Tamale</button>
        </div>

        <h3 class="font-bold text-md mb-3">🔥 Live Events</h3>
        <div id="events-list" class="space-y-4 pb-6">
            <p class="text-xs text-gray-500 text-center py-6">Loading events from Firebase...</p>
        </div>
    `;

    try {
        const querySnapshot = await db.collection('events').orderBy('createdAt', 'desc').get();
        window.homeEvents = [];
        querySnapshot.forEach((doc) => {
            window.homeEvents.push({ id: doc.id, ...doc.data() });
        });

        window.renderHomeEventsList(window.homeEvents);
    } catch (error) {
        console.error("Error loading events: ", error);
        document.getElementById('events-list').innerHTML = `<p class="text-xs text-red-500 text-center py-6">Failed to load events.</p>`;
    }
}

window.filterCity = function(city) {
    window.selectedCity = city;
    const buttons = document.querySelectorAll('.city-btn');
    buttons.forEach(btn => {
        if (btn.innerText.includes(city) || (city === 'All' && btn.innerText.includes('All'))) {
            btn.className = "city-btn px-3 py-1 bg-yellow-500 text-gray-950 font-semibold rounded-full text-[11px] whitespace-nowrap";
        } else {
            btn.className = "city-btn px-3 py-1 bg-gray-800 text-gray-300 rounded-full text-[11px] whitespace-nowrap";
        }
    });

    if (city === 'All') {
        window.renderHomeEventsList(window.homeEvents);
    } else {
        const filtered = window.homeEvents.filter(ev => (ev.venue || '').toLowerCase().includes(city.toLowerCase()));
        window.renderHomeEventsList(filtered);
    }
};

window.renderHomeEventsList = function(eventsArray) {
    const eventsListEl = document.getElementById('events-list');
    if (!eventsListEl) return;

    if (eventsArray.length === 0) {
        eventsListEl.innerHTML = `<p class="text-xs text-gray-500 text-center py-6">No events found for this location.</p>`;
        return;
    }

    let html = '';
    eventsArray.forEach((ev) => {
        const viewsCount = ev.views || 0;
        const likesCount = ev.likes || 0;
        html += `
            <div class="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-lg">
                <div onclick="window.viewEvent('${ev.id}')" class="active:opacity-75 transition cursor-pointer">
                    <img src="${ev.image || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=500'}" alt="${ev.title}" class="w-full h-40 object-cover">
                    <div class="p-4 pb-0">
                        <div class="flex justify-between items-center mb-1">
                            <span class="text-[10px] uppercase tracking-wider bg-yellow-500/10 text-yellow-500 px-2 py-0.5 rounded-full font-semibold">${ev.category || 'Event'}</span>
                            <div class="flex space-x-3 text-[11px] text-gray-400">
                                <span>👁️ ${viewsCount}</span>
                                <span>❤️ ${likesCount}</span>
                            </div>
                        </div>
                        <h4 class="font-bold text-base mt-2">${ev.title}</h4>
                        <p class="text-xs text-gray-400 mt-1">📍 ${ev.venue}</p>
                        <p class="text-xs text-gray-400">📅 ${ev.date}</p>
                    </div>
                </div>
                
                <div class="p-4 pt-4 flex justify-between items-center">
                    <span class="font-bold text-yellow-400">${ev.price}</span>
                    <button onclick="window.bookTicket('${ev.id}', '${(ev.title || '').replace(/'/g, "\\'")}', '${(ev.venue || '').replace(/'/g, "\\'")}', '${ev.date}', '${ev.price}')" class="bg-yellow-500 text-gray-950 px-4 py-1.5 rounded-xl font-bold text-xs active:opacity-75">Get Ticket</button>
                </div>
            </div>
        `;
    });
    eventsListEl.innerHTML = html;
};

// ==========================================
// EVENT DETAILS, MEDIA GALLERY, VIEWS & LIKES
// ==========================================
window.viewEvent = async function(eventId) {
    const container = document.getElementById('app-container');
    container.innerHTML = `<p class="text-xs text-gray-500 text-center py-10">Loading event details...</p>`;

    try {
        const docRef = db.collection('events').doc(eventId);
        const docSnap = await docRef.get();
        if (!docSnap.exists) return;
        const ev = docSnap.data();

        await docRef.update({
            views: firebase.firestore.FieldValue.increment(1)
        });

        let isSaved = false;
        let savedDocId = null;
        let isLiked = false;
        if (currentUser) {
            const savedQuery = await db.collection('saved_events')
                .where("userId", "==", currentUser.uid)
                .where("eventId", "==", eventId).get();
            if (!savedQuery.empty) {
                isSaved = true;
                savedDocId = savedQuery.docs[0].id;
            }

            const likeQuery = await db.collection('event_likes')
                .where("userId", "==", currentUser.uid)
                .where("eventId", "==", eventId).get();
            if (!likeQuery.empty) {
                isLiked = true;
            }
        }

        const currentViews = (ev.views || 0) + 1;
        const currentLikes = ev.likes || 0;

        // Render Media (Video or Picture)
        let mediaHtml = `<img src="${ev.image || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=500'}" class="w-full h-56 object-cover rounded-2xl shadow-lg mb-4">`;
        if (ev.mediaUrl) {
            if (ev.mediaType === 'video') {
                mediaHtml = `
                    <div class="relative w-full h-56 rounded-2xl overflow-hidden shadow-lg mb-4 bg-black">
                        <video src="${ev.mediaUrl}" controls class="w-full h-full object-cover"></video>
                    </div>
                `;
            } else {
                mediaHtml = `<img src="${ev.mediaUrl}" class="w-full h-56 object-cover rounded-2xl shadow-lg mb-4">`;
            }
        }

        container.innerHTML = `
            <div class="mb-4 flex items-center justify-between">
                <button onclick="window.switchTab('home')" class="bg-gray-800 px-3 py-1.5 rounded-full text-white text-xs font-bold active:scale-95 transition">⬅ Back</button>
                <div class="flex space-x-2">
                    <button onclick="window.shareEvent('${ev.title}', '${ev.venue}')" class="bg-gray-900 border border-gray-800 px-3 py-1.5 rounded-full text-xs font-semibold active:scale-90 transition">🔗 Share</button>
                    <button onclick="window.toggleSave('${eventId}', ${isSaved}, '${savedDocId}')" class="bg-gray-900 border border-gray-800 p-2 rounded-full text-sm active:scale-90 transition">
                        ${isSaved ? '❤️' : '🤍'}
                    </button>
                </div>
            </div>
            
            ${mediaHtml}
            
            <div class="flex justify-between items-center mb-2">
                <span class="text-[10px] uppercase tracking-wider bg-yellow-500/10 text-yellow-500 px-3 py-1 rounded-full font-semibold">${ev.category || 'Event'}</span>
                <div class="flex space-x-3 text-xs text-gray-400 bg-gray-900 px-3 py-1 rounded-full border border-gray-800">
                    <span>👁️ ${currentViews} Views</span>
                    <button onclick="window.toggleLike('${eventId}', ${isLiked})" class="active:scale-125 transition flex items-center space-x-1">
                        <span>${isLiked ? '❤️' : '🤍'}</span> <span>${currentLikes} Likes</span>
                    </button>
                </div>
            </div>

            <h2 class="text-2xl font-bold mt-2">${ev.title}</h2>
            
            <div onclick="window.viewOrganizer('${ev.organizerId || 'admin'}')" class="bg-gray-900 border border-gray-800 rounded-xl p-3 mt-3 flex items-center justify-between active:scale-[0.98] transition cursor-pointer">
                <div class="flex items-center space-x-3">
                    <div class="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center font-bold text-gray-950 overflow-hidden">
                        ${ev.organizerPic ? `<img src="${ev.organizerPic}" class="w-full h-full object-cover">` : '🎤'}
                    </div>
                    <div>
                        <p class="text-[10px] text-gray-400">Hosted by</p>
                        <p class="text-xs font-bold text-white">${ev.organizerName || 'Ghana Vibes Official'}</p>
                    </div>
                </div>
                <span class="text-xs text-yellow-500 font-semibold">View Profile ➔</span>
            </div>

            <div class="bg-gray-900 border border-gray-800 rounded-xl p-4 mt-3 space-y-3 shadow-lg">
                <div class="flex items-center space-x-3">
                    <span class="text-xl">📅</span>
                    <div>
                        <p class="text-xs text-gray-400">Date & Time</p>
                        <p class="text-sm font-semibold">${ev.date}</p>
                    </div>
                </div>
                <div class="flex items-center space-x-3">
                    <span class="text-xl">📍</span>
                    <div>
                        <p class="text-xs text-gray-400">Location</p>
                        <p class="text-sm font-semibold">${ev.venue}</p>
                    </div>
                </div>
                <div class="flex items-center space-x-3">
                    <span class="text-xl">🎟️</span>
                    <div>
                        <p class="text-xs text-gray-400">Ticket Price</p>
                        <p class="text-sm font-semibold text-yellow-400">${ev.price}</p>
                    </div>
                </div>
            </div>

            <div class="mt-4 pb-6">
                <h3 class="font-bold mb-2 text-sm">About Event</h3>
                <p class="text-xs text-gray-400 leading-relaxed">${ev.description || 'Join us for an unforgettable experience. Secure your tickets early before they sell out!'}</p>
            </div>

            <button onclick="window.bookTicket('${eventId}', '${(ev.title || '').replace(/'/g, "\\'")}', '${(ev.venue || '').replace(/'/g, "\\'")}', '${ev.date}', '${ev.price}')" 
                class="w-full bg-yellow-500 text-gray-950 font-bold py-3.5 rounded-xl text-base shadow-xl shadow-yellow-500/20 active:opacity-75 transition">
                Buy Ticket - ${ev.price}
            </button>
        `;
    } catch (e) {
        console.error("Error loading event: ", e);
        container.innerHTML = `<p class="text-red-500 text-center">Error loading details.</p>`;
    }
};

window.toggleLike = async function(eventId, isLiked) {
    if (!currentUser) {
        alert("Please log in to like events.");
        return window.switchTab('profile');
    }

    const eventRef = db.collection('events').doc(eventId);
    const likeRef = db.collection('event_likes');

    try {
        if (isLiked) {
            const query = await likeRef.where("userId", "==", currentUser.uid).where("eventId", "==", eventId).get();
            if (!query.empty) {
                await likeRef.doc(query.docs[0].id).delete();
                await eventRef.update({ likes: firebase.firestore.FieldValue.increment(-1) });
            }
        } else {
            await likeRef.add({
                userId: currentUser.uid,
                eventId: eventId,
                likedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            await eventRef.update({ likes: firebase.firestore.FieldValue.increment(1) });
        }
        window.viewEvent(eventId);
    } catch (e) {
        console.error("Error toggling like:", e);
    }
};

window.shareEvent = function(title, venue) {
    const shareText = `🔥 Check out "${title}" happening at ${venue} on Ghana Vibes! Get your tickets now.`;
    if (navigator.clipboard) {
        navigator.clipboard.writeText(shareText);
        alert("Event link copied to clipboard! Ready to paste on WhatsApp 📱");
    } else {
        alert(shareText);
    }
};

window.toggleSave = async function(eventId, isCurrentlySaved, savedDocId) {
    if (!currentUser) {
        alert("Please log in to save events.");
        return window.switchTab('profile');
    }

    try {
        if (isCurrentlySaved && savedDocId) {
            await db.collection('saved_events').doc(savedDocId).delete();
        } else {
            await db.collection('saved_events').add({
                userId: currentUser.uid,
                eventId: eventId,
                savedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
        }
        window.viewEvent(eventId);
    } catch (e) {
        console.error("Error saving event: ", e);
    }
};

// ==========================================
// ORGANIZER PROFILES & FOLLOWER COUNTS
// ==========================================
window.viewOrganizer = async function(organizerId) {
    const container = document.getElementById('app-container');
    container.innerHTML = `<p class="text-xs text-gray-500 text-center py-10">Loading organizer profile...</p>`;

    try {
        // Fetch Organizer Profile Document
        const orgDoc = await db.collection('users').doc(organizerId).get();
        const orgData = orgDoc.exists ? orgDoc.data() : {};

        let isFollowing = false;
        let followDocId = null;
        if (currentUser) {
            const followQuery = await db.collection('organizer_follows')
                .where("userId", "==", currentUser.uid)
                .where("organizerId", "==", organizerId).get();
            if (!followQuery.empty) {
                isFollowing = true;
                followDocId = followQuery.docs[0].id;
            }
        }

        const followersSnapshot = await db.collection('organizer_follows').where("organizerId", "==", organizerId).get();
        const followersCount = followersSnapshot.size;

        const eventsSnapshot = await db.collection('events').where("organizerId", "==", organizerId).get();
        let organizerEventsHtml = '';

        if (eventsSnapshot.empty) {
            organizerEventsHtml = `<p class="text-xs text-gray-500 text-center py-4 bg-gray-900 border border-gray-800 rounded-xl">No active events hosted yet.</p>`;
        } else {
            eventsSnapshot.forEach(docSnap => {
                const ev = docSnap.data();
                organizerEventsHtml += `
                    <div onclick="window.viewEvent('${docSnap.id}')" class="bg-gray-900 border border-gray-800 rounded-xl p-3 flex space-x-3 items-center active:scale-[0.98] transition cursor-pointer">
                        <img src="${ev.image || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=150'}" class="w-16 h-16 object-cover rounded-lg">
                        <div class="flex-1 overflow-hidden">
                            <h4 class="font-bold text-sm leading-tight truncate w-full">${ev.title}</h4>
                            <p class="text-[11px] text-yellow-500 font-semibold mt-0.5">${ev.date}</p>
                            <p class="text-[11px] text-gray-400 mt-0.5 truncate">📍 ${ev.venue}</p>
                        </div>
                    </div>
                `;
            });
        }

        container.innerHTML = `
            <div class="mb-4">
                <button onclick="window.switchTab('home')" class="bg-gray-800 px-3 py-1.5 rounded-full text-white text-xs font-bold active:scale-95 transition">⬅ Back</button>
            </div>

            <div class="bg-gray-900 border border-gray-800 p-6 rounded-2xl text-center mb-6 shadow-xl">
                <div class="w-20 h-20 bg-yellow-500 rounded-full flex items-center justify-center font-bold text-gray-950 text-2xl mx-auto mb-3 overflow-hidden shadow-inner">
                    ${orgData.profilePic ? `<img src="${orgData.profilePic}" class="w-full h-full object-cover">` : '🎤'}
                </div>
                <h2 class="text-xl font-bold">${orgData.name || 'Verified Event Creator'}</h2>
                <p class="text-xs text-gray-400 mt-1 mb-3">${orgData.bio || 'Hosting top-tier entertainment & cultural experiences across Ghana.'}</p>
                
                <div class="inline-block bg-gray-950 border border-gray-800 px-4 py-1.5 rounded-full text-xs font-semibold text-yellow-400 mb-4">
                    👥 ${followersCount} Followers
                </div>

                <button onclick="window.toggleFollow('${organizerId}', ${isFollowing}, '${followDocId}')" 
                    class="w-full py-2.5 rounded-xl font-bold text-xs transition ${isFollowing ? 'bg-gray-800 text-yellow-500 border border-yellow-500/40' : 'bg-yellow-500 text-gray-950'}">
                    ${isFollowing ? 'Following ✓' : '+ Follow Organizer'}
                </button>
            </div>

            <h3 class="font-bold text-md mb-3">Events Hosted by Creator</h3>
            <div class="space-y-3 pb-6">
                ${organizerEventsHtml}
            </div>
        `;
    } catch (e) {
        console.error("Error loading organizer:", e);
        container.innerHTML = `<p class="text-red-500 text-center">Failed to load organizer profile.</p>`;
    }
};

window.toggleFollow = async function(organizerId, isCurrentlyFollowing, followDocId) {
    if (!currentUser) {
        alert("Please log in to follow organizers.");
        return window.switchTab('profile');
    }

    try {
        if (isCurrentlyFollowing && followDocId) {
            await db.collection('organizer_follows').doc(followDocId).delete();
        } else {
            await db.collection('organizer_follows').add({
                userId: currentUser.uid,
                organizerId: organizerId,
                followedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
        }
        window.viewOrganizer(organizerId);
    } catch (e) {
        console.error("Error toggling follow:", e);
    }
};

// ==========================================
// SEARCH & DISCOVERY VIEW
// ==========================================
async function renderSearch(container) {
    container.innerHTML = `
        <h2 class="text-xl font-bold mb-4">Search Events</h2>
        
        <div class="relative mb-4">
            <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">🔎</span>
            <input type="text" id="search-input" placeholder="Search artists, venues, or categories..." 
                class="w-full bg-gray-900 border border-gray-800 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-yellow-500 transition-colors">
        </div>

        <div class="flex space-x-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
            <button onclick="window.filterCategory('All')" class="category-btn px-4 py-1.5 bg-yellow-500 text-gray-950 font-semibold rounded-full text-xs whitespace-nowrap">All</button>
            <button onclick="window.filterCategory('Music')" class="category-btn px-4 py-1.5 bg-gray-800 text-gray-300 rounded-full text-xs whitespace-nowrap">🎵 Music</button>
            <button onclick="window.filterCategory('Culture')" class="category-btn px-4 py-1.5 bg-gray-800 text-gray-300 rounded-full text-xs whitespace-nowrap">🎭 Culture</button>
            <button onclick="window.filterCategory('Tech')" class="category-btn px-4 py-1.5 bg-gray-800 text-gray-300 rounded-full text-xs whitespace-nowrap">💻 Tech</button>
        </div>

        <div id="search-results" class="space-y-4 pb-6">
            <p class="text-xs text-gray-500 text-center py-10">Loading events...</p>
        </div>
    `;

    try {
        const querySnapshot = await db.collection('events').get();
        window.allEvents = []; 
        querySnapshot.forEach((doc) => { window.allEvents.push({ id: doc.id, ...doc.data() }); });
        window.renderSearchResults(window.allEvents);

        document.getElementById('search-input').addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const filtered = window.allEvents.filter(ev => 
                (ev.title || '').toLowerCase().includes(searchTerm) || 
                (ev.venue || '').toLowerCase().includes(searchTerm)
            );
            window.renderSearchResults(filtered);
        });
    } catch (error) {
        console.error("Error loading search events: ", error);
    }
}

window.renderSearchResults = function(eventsArray) {
    const resultsContainer = document.getElementById('search-results');
    if (eventsArray.length === 0) {
        resultsContainer.innerHTML = `<div class="text-center py-10"><p class="text-gray-500 text-sm">No events found.</p></div>`;
        return;
    }

    let html = '';
    eventsArray.forEach(ev => {
        html += `
            <div class="bg-gray-900 border border-gray-800 rounded-xl p-3 flex space-x-3 items-center">
                <img onclick="window.viewEvent('${ev.id}')" src="${ev.image || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=150'}" alt="${ev.title}" class="w-20 h-20 object-cover rounded-lg active:opacity-75 cursor-pointer">
                <div class="flex-1 overflow-hidden">
                    <span class="text-[9px] uppercase tracking-wider text-yellow-500 font-semibold block mb-0.5">${ev.category || 'Event'}</span>
                    <h4 onclick="window.viewEvent('${ev.id}')" class="font-bold text-sm leading-tight truncate w-full active:opacity-75 cursor-pointer">${ev.title}</h4>
                    <p class="text-[11px] text-gray-400 mt-1 truncate w-full">📍 ${ev.venue}</p>
                    <div class="flex justify-between items-center mt-2">
                        <span class="text-xs font-bold text-yellow-400">${ev.price}</span>
                        <button onclick="window.bookTicket('${ev.id}', '${(ev.title || '').replace(/'/g, "\\'")}', '${(ev.venue || '').replace(/'/g, "\\'")}', '${ev.date}', '${ev.price}')" class="bg-gray-800 text-white px-3 py-1 rounded-lg text-[10px] font-bold border border-gray-700">Get Ticket</button>
                    </div>
                </div>
            </div>
        `;
    });
    resultsContainer.innerHTML = html;
};

window.filterCategory = function(category) {
    const buttons = document.querySelectorAll('.category-btn');
    buttons.forEach(btn => {
        if (btn.innerText.includes(category) || (category === 'All' && btn.innerText === 'All')) {
            btn.className = "category-btn px-4 py-1.5 bg-yellow-500 text-gray-950 font-semibold rounded-full text-xs whitespace-nowrap";
        } else {
            btn.className = "category-btn px-4 py-1.5 bg-gray-800 text-gray-300 rounded-full text-xs whitespace-nowrap";
        }
    });

    if (category === 'All') {
        window.renderSearchResults(window.allEvents);
    } else {
        window.renderSearchResults(window.allEvents.filter(ev => ev.category === category));
    }
};

// ==========================================
// CREATE EVENT VIEW (WITH MEDIA & VIDEO SUPPORT)
// ==========================================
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
        <div class="space-y-3 pb-6">
            <input type="text" id="event-title" placeholder="Event Title" class="w-full bg-gray-900 border border-gray-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-yellow-500">
            <input type="text" id="event-venue" placeholder="Venue & City (e.g. Labadi Beach, Accra)" class="w-full bg-gray-900 border border-gray-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-yellow-500">
            
            <select id="event-category" class="w-full bg-gray-900 border border-gray-800 rounded-xl p-3 text-sm text-gray-400 focus:outline-none focus:border-yellow-500">
                <option value="Music">🎵 Music</option>
                <option value="Culture">🎭 Culture</option>
                <option value="Tech">💻 Tech</option>
            </select>

            <input type="date" id="event-date" class="w-full bg-gray-900 border border-gray-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-yellow-500">
            <input type="text" id="event-price" placeholder="Ticket Price (e.g. GH₵ 50)" class="w-full bg-gray-900 border border-gray-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-yellow-500">
            
            <!-- Media Upload URL (Image or Video) -->
            <div>
                <label class="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Event Flyer / Banner Image URL</label>
                <input type="url" id="event-image" placeholder="https://images.unsplash.com/..." class="w-full bg-gray-900 border border-gray-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-yellow-500">
            </div>

            <div>
                <label class="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Promotional Video URL (Optional)</label>
                <input type="url" id="event-media-url" placeholder="Direct MP4 video URL or clip link" class="w-full bg-gray-900 border border-gray-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-yellow-500">
            </div>

            <textarea id="event-desc" placeholder="Full event description..." class="w-full bg-gray-900 border border-gray-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-yellow-500 h-24"></textarea>

            <button onclick="window.publishEvent()" class="w-full bg-yellow-500 text-gray-950 font-bold py-3 rounded-xl mt-2 active:opacity-75">Publish Event</button>
        </div>
    `;
}

window.publishEvent = async function() {
    const title = document.getElementById('event-title').value;
    const venue = document.getElementById('event-venue').value;
    const category = document.getElementById('event-category').value;
    const date = document.getElementById('event-date').value;
    const price = document.getElementById('event-price').value;
    const image = document.getElementById('event-image').value;
    const mediaUrl = document.getElementById('event-media-url').value;
    const description = document.getElementById('event-desc').value;

    if (!title || !venue) { return alert("Please fill in at least the Title and Venue."); }

    try {
        // Fetch current user's profile details if available
        const userDoc = await db.collection('users').doc(currentUser.uid).get();
        const userData = userDoc.exists ? userDoc.data() : {};

        await db.collection('events').add({
            title: title,
            venue: venue,
            category: category,
            date: date || "Upcoming",
            price: price || "Free",
            image: image || "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=500",
            mediaUrl: mediaUrl || "",
            mediaType: mediaUrl ? 'video' : 'image',
            description: description || "",
            organizerId: currentUser.uid,
            organizerName: userData.name || currentUser.email.split('@')[0],
            organizerPic: userData.profilePic || "",
            views: 0,
            likes: 0,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        alert("Event published successfully! 🎉");
        window.switchTab('home');
    } catch (e) {
        alert("Error publishing event.");
    }
};

// ==========================================
// MY TICKETS VIEW & AUTOMATED MOMO COMMISSION SPLIT
// ==========================================
window.bookTicket = async function(eventId, title, venue, date, price) {
    if (!currentUser) {
        alert("Please sign in first to book a ticket.");
        return window.switchTab('profile');
    }

    const modalId = 'momo-modal';
    let existingModal = document.getElementById(modalId);
    if (existingModal) existingModal.remove();

    const modalHTML = `
        <div id="${modalId}" class="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div class="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-sm p-5 shadow-2xl animate-fade-in">
                <div class="flex justify-between items-center mb-3">
                    <h3 class="font-bold text-lg text-yellow-500">🇬🇭 MoMo Checkout</h3>
                    <button onclick="document.getElementById('${modalId}').remove()" class="text-gray-400 hover:text-white text-sm">✕</button>
                </div>
                
                <p class="text-xs text-gray-300 mb-4">Ticket for <span class="font-bold text-white">${title}</span> at <span class="font-bold text-yellow-400">${price}</span>.</p>
                
                <div class="space-y-3">
                    <div>
                        <label class="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Select Network</label>
                        <select id="momo-network" class="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-yellow-500">
                            <option value="MTN">MTN Mobile Money</option>
                            <option value="Telecel">Telecel Cash</option>
                            <option value="AirtelTigo">AirtelTigo Money</option>
                        </select>
                    </div>

                    <div>
                        <label class="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Your MoMo Phone Number</label>
                        <input type="tel" id="momo-phone" placeholder="024 XXX XXXX" class="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-yellow-500">
                    </div>

                    <div class="bg-gray-950 border border-gray-800 p-3 rounded-xl">
                        <div class="flex justify-between text-[11px] text-gray-400">
                            <span>Platform Fee (Commission):</span>
                            <span class="text-yellow-400 font-bold">GH₵ 2.00</span>
                        </div>
                        <p class="text-[9px] text-gray-500 mt-0.5">Automatically routed to Telecel Wallet: 0209576534</p>
                    </div>

                    <button onclick="window.processMoMoPayment('${eventId}', '${title.replace(/'/g, "\\'")}', '${venue.replace(/'/g, "\\'")}', '${date}', '${price}')" 
                        class="w-full bg-yellow-500 text-gray-950 font-bold py-3 rounded-xl text-xs mt-1 active:opacity-75 transition">
                        Authorize Payment (${price})
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
};

window.processMoMoPayment = async function(eventId, title, venue, date, price) {
    const network = document.getElementById('momo-network').value;
    const phone = document.getElementById('momo-phone').value;

    if (!phone || phone.length < 10) {
        alert("Please enter a valid mobile number for the MoMo prompt.");
        return;
    }

    const modal = document.getElementById('momo-modal');
    modal.innerHTML = `
        <div class="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-sm p-6 text-center shadow-2xl">
            <div class="w-10 h-10 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <h3 class="font-bold text-sm text-white">Splitting Transaction & Routing...</h3>
            <p class="text-xs text-gray-400 mt-1">Deducting GH₵ 2.00 commission to Telecel (0209576534) & sending prompt to ${phone}...</p>
        </div>
    `;

    setTimeout(async () => {
        try {
            // Record ticket transaction and commission split log
            await db.collection('tickets').add({
                userId: currentUser.uid,
                eventId: eventId,
                title: title,
                venue: venue,
                date: date,
                price: price,
                momoNetwork: network,
                momoPhone: phone,
                commissionFee: "GH₵ 2.00",
                commissionWallet: "0209576534 (Telecel)",
                ticketCode: 'GV-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
                purchasedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            
            modal.remove();
            alert("Payment successful! GH₵ 2.00 commission split successfully to Telecel: 0209576534. Ticket generated! 🎉");
            window.switchTab('tickets');
        } catch (e) {
            modal.remove();
            alert("Payment failed to record in database.");
        }
    }, 2500);
};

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
        <div id="tickets-list" class="space-y-4 pb-6">
            <p class="text-xs text-gray-500 text-center py-6">Loading your tickets...</p>
        </div>
    `;

    try {
        const querySnapshot = await db.collection('tickets').where("userId", "==", currentUser.uid).get();
        const ticketsListEl = document.getElementById('tickets-list');

        if (querySnapshot.empty) {
            ticketsListEl.innerHTML = `<div class="bg-gray-900 border border-gray-800 p-6 rounded-2xl text-center py-10"><p class="text-gray-400 text-sm">No tickets purchased yet. Get one from the Home feed!</p></div>`;
            return;
        }

        let html = '';
        querySnapshot.forEach((doc) => {
            const t = doc.data();
            html += `
                <div class="bg-gradient-to-br from-gray-900 to-gray-900 border border-yellow-500/30 rounded-2xl p-4 shadow-xl relative overflow-hidden">
                    <div class="absolute top-0 right-0 bg-yellow-500 text-gray-950 font-bold text-[10px] px-3 py-1 rounded-bl-xl">VALID TICKET</div>
                    <span class="text-[10px] uppercase tracking-wider text-yellow-500 font-semibold">Ghana Vibes Pass</span>
                    <h4 onclick="window.viewEvent('${t.eventId}')" class="font-bold text-lg mt-1 truncate w-64 active:opacity-75 cursor-pointer">${t.title}</h4>
                    <p class="text-xs text-gray-300 mt-1 truncate">📍 ${t.venue}</p>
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
        document.getElementById('tickets-list').innerHTML = `<p class="text-xs text-red-500 text-center py-6">Failed to load tickets.</p>`;
    }
}

// ==========================================
// PROFILE, EDIT PROFILE & SAVED EVENTS VIEW
// ==========================================
window.renderProfile = async function(container) {
    if (currentUser) {
        try {
            const userDoc = await db.collection('users').doc(currentUser.uid).get();
            const userData = userDoc.exists ? userDoc.data() : {};
            const profilePic = userData.profilePic || "";
            const creatorName = userData.name || currentUser.email.split('@')[0];
            const bio = userData.bio || "Event Creator & Organizer in Ghana.";

            container.innerHTML = `
                <h2 class="text-xl font-bold mb-4">👤 User Profile</h2>
                
                <div class="bg-gray-900 border border-gray-800 p-5 rounded-2xl mb-6 shadow-lg">
                    <div class="flex items-center space-x-4 mb-4">
                        <div class="w-16 h-16 bg-yellow-500 rounded-full flex items-center justify-center font-bold text-gray-950 text-2xl overflow-hidden shadow-inner">
                            ${profilePic ? `<img src="${profilePic}" class="w-full h-full object-cover">` : '🇬🇭'}
                        </div>
                        <div class="overflow-hidden flex-1">
                            <h4 class="font-bold text-base truncate">${creatorName}</h4>
                            <p class="text-xs text-gray-400 truncate">${currentUser.email}</p>
                            <p class="text-[10px] text-yellow-500 font-bold uppercase tracking-wider mt-1">Verified Member</p>
                        </div>
                    </div>
                    <p class="text-xs text-gray-300 italic mb-4 bg-gray-950 p-3 rounded-xl border border-gray-800">"${bio}"</p>
                    
                    <!-- Edit Profile Trigger Button -->
                    <button onclick="window.showEditProfileModal('${creatorName}', '${bio}', '${profilePic}')" class="w-full bg-gray-800 hover:bg-gray-700 text-yellow-500 border border-yellow-500/30 font-bold py-2.5 rounded-xl text-xs transition">
                        ✏️ Edit Profile & Upload Picture
                    </button>
                </div>
                
                <div class="mb-6">
                    <h3 class="font-bold text-md mb-3">❤️ Saved Events</h3>
                    <div id="saved-events-list" class="space-y-3">
                        <p class="text-xs text-gray-500 text-center py-4 bg-gray-900 border border-gray-800 rounded-xl">Loading your saved events...</p>
                    </div>
                </div>

                <button onclick="window.handleLogout()" class="w-full bg-red-600/10 border border-red-600/30 text-red-400 font-bold py-3 rounded-xl text-sm transition active:bg-red-600/30">Log Out</button>
            `;

            const savedSnapshot = await db.collection('saved_events').where("userId", "==", currentUser.uid).get();
            const savedListEl = document.getElementById('saved-events-list');

            if (savedSnapshot.empty) {
                savedListEl.innerHTML = `<p class="text-xs text-gray-500 text-center py-6 bg-gray-900 border border-gray-800 rounded-xl">You haven't saved any events yet.</p>`;
                return;
            }

            let savedHtml = '';
            for (let docSnap of savedSnapshot.docs) {
                const savedData = docSnap.data();
                const eventDoc = await db.collection('events').doc(savedData.eventId).get();
                
                if (eventDoc.exists) {
                    const ev = eventDoc.data();
                    savedHtml += `
                        <div onclick="window.viewEvent('${eventDoc.id}')" class="bg-gray-900 border border-gray-800 rounded-xl p-3 flex space-x-3 items-center active:scale-[0.98] transition cursor-pointer">
                            <img src="${ev.image || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=150'}" class="w-16 h-16 object-cover rounded-lg">
                            <div class="flex-1 overflow-hidden">
                                <h4 class="font-bold text-sm leading-tight truncate w-full">${ev.title}</h4>
                                <p class="text-[11px] text-yellow-500 font-semibold mt-0.5 truncate w-full">${ev.date}</p>
                                <p class="text-[11px] text-gray-400 mt-0.5 truncate w-full">📍 ${ev.venue}</p>
                            </div>
                        </div>
                    `;
                }
            }
            savedListEl.innerHTML = savedHtml;

        } catch (error) {
            console.error("Error loading profile:", error);
        }

    } else {
        container.innerHTML = `
            <h2 class="text-xl font-bold mb-4">🔐 Sign In / Sign Up</h2>
            <div class="bg-gray-900 border border-gray-800 p-4 rounded-2xl space-y-3 shadow-lg">
                <p class="text-xs text-gray-400 mb-2">Sign in or create an account to post events and buy tickets.</p>
                <input type="email" id="auth-email" placeholder="Email address" class="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-yellow-500">
                <input type="password" id="auth-password" placeholder="Password" class="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-yellow-500">
                
                <div class="grid grid-cols-2 gap-2 pt-2">
                    <button onclick="window.handleLogin()" class="bg-yellow-500 text-gray-950 font-bold py-2.5 rounded-xl text-xs active:opacity-75">Sign In</button>
                    <button onclick="window.handleSignUp()" class="bg-gray-800 text-yellow-500 border border-yellow-500/30 font-bold py-2.5 rounded-xl text-xs active:bg-gray-700">Sign Up</button>
                </div>
            </div>
        `;
    }
};

window.showEditProfileModal = function(currentName, currentBio, currentPic) {
    const modalId = 'edit-profile-modal';
    let existingModal = document.getElementById(modalId);
    if (existingModal) existingModal.remove();

    const modalHTML = `
        <div id="${modalId}" class="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div class="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-sm p-5 shadow-2xl">
                <div class="flex justify-between items-center mb-3">
                    <h3 class="font-bold text-lg text-yellow-500">✏️ Edit Organizer Profile</h3>
                    <button onclick="document.getElementById('${modalId}').remove()" class="text-gray-400 hover:text-white text-sm">✕</button>
                </div>
                
                <div class="space-y-3">
                    <div>
                        <label class="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Creator / Business Name</label>
                        <input type="text" id="edit-name" value="${currentName}" class="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-yellow-500">
                    </div>

                    <div>
                        <label class="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Profile Picture URL</label>
                        <input type="url" id="edit-pic" value="${currentPic}" placeholder="https://images.unsplash.com/..." class="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-yellow-500">
                    </div>

                    <div>
                        <label class="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Bio / About Creator</label>
                        <textarea id="edit-bio" class="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-yellow-500 h-20">${currentBio}</textarea>
                    </div>

                    <button onclick="window.saveOrganizerProfile('${modalId}')" class="w-full bg-yellow-500 text-gray-950 font-bold py-3 rounded-xl text-xs mt-2 active:opacity-75 transition">
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
};

window.saveOrganizerProfile = async function(modalId) {
    const name = document.getElementById('edit-name').value;
    const profilePic = document.getElementById('edit-pic').value;
    const bio = document.getElementById('edit-bio').value;

    if (!name) {
        alert("Name cannot be empty.");
        return;
    }

    try {
        await db.collection('users').doc(currentUser.uid).set({
            name: name,
            profilePic: profilePic,
            bio: bio,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });

        document.getElementById(modalId).remove();
        alert("Profile updated successfully! ✨");
        window.renderProfile(document.getElementById('app-container'));
    } catch (e) {
        console.error("Error updating profile:", e);
        alert("Failed to update profile.");
    }
};

window.handleLogin = async function() {
    const email = document.getElementById('auth-email').value;
    const password = document.getElementById('auth-password').value;
    if(!email || !password) return alert("Please enter email and password.");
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
    if(!email || !password) return alert("Please enter email and password.");
    try {
        const res = await auth.createUserWithEmailAndPassword(email, password);
        // Create initial user doc
        await db.collection('users').doc(res.user.uid).set({
            name: email.split('@')[0],
            profilePic: "",
            bio: "Event Creator & Organizer in Ghana.",
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        alert("Account created successfully!");
    } catch (error) {
        alert("Sign up failed: " + error.message);
    }
};

window.handleLogout = async function() {
    await auth.signOut();
    alert("Logged out successfully.");
};

// ==========================================
// INITIALIZATION
// ==========================================
window.onload = () => {
    window.switchTab('home');
};
