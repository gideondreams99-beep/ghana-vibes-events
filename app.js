// ==========================================
// TICKET BOOKING & MOMO CHECKOUT MODAL
// ==========================================
window.bookTicket = async function(eventId, title, venue, date, price) {
    if (!currentUser) {
        alert("Please sign in first to book a ticket.");
        return window.switchTab('profile');
    }

    // Create a sleek modal for Mobile Money payment simulation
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
                
                <p class="text-xs text-gray-300 mb-4">You are purchasing a ticket for <span class="font-bold text-white">${title}</span> at <span class="font-bold text-yellow-400">${price}</span>.</p>
                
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
                        <label class="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">MoMo Phone Number</label>
                        <input type="tel" id="momo-phone" placeholder="024 XXX XXXX" class="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-yellow-500">
                    </div>

                    <button onclick="window.processMoMoPayment('${eventId}', '${title.replace(/'/g, "\\'")}', '${venue.replace(/'/g, "\\'")}', '${date}', '${price}')" 
                        class="w-full bg-yellow-500 text-gray-950 font-bold py-3 rounded-xl text-xs mt-2 active:opacity-75 transition">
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

    // Show a processing state
    const modal = document.getElementById('momo-modal');
    modal.innerHTML = `
        <div class="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-sm p-6 text-center shadow-2xl">
            <div class="w-10 h-10 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <h3 class="font-bold text-sm text-white">Authorizing ${network} Prompt...</h3>
            <p class="text-xs text-gray-400 mt-1">Check your phone (${phone}) and enter your PIN to approve payment.</p>
        </div>
    `;

    // Simulate network delay for MoMo USSD prompt approval
    setTimeout(async () => {
        try {
            await db.collection('tickets').add({
                userId: currentUser.uid,
                eventId: eventId,
                title: title,
                venue: venue,
                date: date,
                price: price,
                momoNetwork: network,
                momoPhone: phone,
                ticketCode: 'GV-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
                purchasedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            
            modal.remove();
            alert("Payment successful! Your ticket has been generated. 🎉");
            window.switchTab('tickets');
        } catch (e) {
            modal.remove();
            alert("Payment failed to record in database.");
        }
    }, 2500);
};
