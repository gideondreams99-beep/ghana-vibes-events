// Render Search View & Logic
async function renderSearch(container) {
    container.innerHTML = `
        <h2 class="text-xl font-bold mb-4">Search Events</h2>
        
        <!-- Search Input -->
        <div class="relative mb-4">
            <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">🔎</span>
            <input type="text" id="search-input" placeholder="Search artists, venues, or cities..." 
                class="w-full bg-gray-900 border border-gray-800 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-yellow-500 transition-colors">
        </div>

        <!-- Category Pills -->
        <div class="flex space-x-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
            <button onclick="window.filterCategory('All')" class="category-btn px-4 py-1.5 bg-yellow-500 text-gray-950 font-semibold rounded-full text-xs whitespace-nowrap">All</button>
            <button onclick="window.filterCategory('Music')" class="category-btn px-4 py-1.5 bg-gray-800 text-gray-300 rounded-full text-xs whitespace-nowrap">🎵 Music</button>
            <button onclick="window.filterCategory('Culture')" class="category-btn px-4 py-1.5 bg-gray-800 text-gray-300 rounded-full text-xs whitespace-nowrap">🎭 Culture</button>
            <button onclick="window.filterCategory('Tech')" class="category-btn px-4 py-1.5 bg-gray-800 text-gray-300 rounded-full text-xs whitespace-nowrap">💻 Tech</button>
        </div>

        <!-- Search Results Container -->
        <div id="search-results" class="space-y-4 pb-6">
            <p class="text-xs text-gray-500 text-center py-10">Loading events...</p>
        </div>
    `;

    try {
        // Fetch all events once for the search view
        const querySnapshot = await db.collection('events').get();
        window.allEvents = []; // Store globally for filtering
        
        querySnapshot.forEach((doc) => {
            window.allEvents.push({ id: doc.id, ...doc.data() });
        });

        // Initial render of all events
        window.renderSearchResults(window.allEvents);

        // Add real-time typing listener
        document.getElementById('search-input').addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const filtered = window.allEvents.filter(ev => 
                ev.title.toLowerCase().includes(searchTerm) || 
                ev.venue.toLowerCase().includes(searchTerm) ||
                (ev.category && ev.category.toLowerCase().includes(searchTerm))
            );
            window.renderSearchResults(filtered);
        });

    } catch (error) {
        console.error("Error loading search events: ", error);
        document.getElementById('search-results').innerHTML = `<p class="text-xs text-red-500 text-center">Failed to load events.</p>`;
    }
}

// GLOBAL: Render the filtered search results
window.renderSearchResults = function(eventsArray) {
    const resultsContainer = document.getElementById('search-results');
    
    if (eventsArray.length === 0) {
        resultsContainer.innerHTML = `
            <div class="text-center py-10">
                <p class="text-gray-500 text-sm">No events found.</p>
                <p class="text-xs text-gray-600 mt-1">Try a different search term or category.</p>
            </div>
        `;
        return;
    }

    let html = '';
    eventsArray.forEach(ev => {
        html += `
            <div class="bg-gray-900 border border-gray-800 rounded-xl p-3 flex space-x-3 items-center">
                <img src="${ev.image || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=150'}" alt="${ev.title}" class="w-20 h-20 object-cover rounded-lg">
                <div class="flex-1">
                    <span class="text-[9px] uppercase tracking-wider text-yellow-500 font-semibold block mb-0.5">${ev.category || 'Event'}</span>
                    <h4 class="font-bold text-sm leading-tight truncate w-48">${ev.title}</h4>
                    <p class="text-[11px] text-gray-400 mt-1 truncate w-48">📍 ${ev.venue}</p>
                    <div class="flex justify-between items-center mt-2">
                        <span class="text-xs font-bold text-yellow-400">${ev.price}</span>
                        <button onclick="window.bookTicket('${ev.id}', '${ev.title.replace(/'/g, "\\'")}', '${ev.venue}', '${ev.date}', '${ev.price}')" class="bg-gray-800 text-white px-3 py-1 rounded-lg text-[10px] font-bold border border-gray-700">Get Ticket</button>
                    </div>
                </div>
            </div>
        `;
    });
    resultsContainer.innerHTML = html;
};

// GLOBAL: Handle Category Pill Clicks
window.filterCategory = function(category) {
    // Update button styling visually (Optional but good UX)
    const buttons = document.querySelectorAll('.category-btn');
    buttons.forEach(btn => {
        if (btn.innerText.includes(category) || (category === 'All' && btn.innerText === 'All')) {
            btn.className = "category-btn px-4 py-1.5 bg-yellow-500 text-gray-950 font-semibold rounded-full text-xs whitespace-nowrap";
        } else {
            btn.className = "category-btn px-4 py-1.5 bg-gray-800 text-gray-300 rounded-full text-xs whitespace-nowrap";
        }
    });

    // Filter the data
    const searchInput = document.getElementById('search-input');
    searchInput.value = ''; // clear text search when tapping a pill

    if (category === 'All') {
        window.renderSearchResults(window.allEvents);
    } else {
        const filtered = window.allEvents.filter(ev => ev.category === category);
        window.renderSearchResults(filtered);
    }
};
