(function () {
    const toggleBtn = document.getElementById('ai-chat-toggle');
    const closeBtn = document.getElementById('ai-chat-close');
    const panel = document.getElementById('ai-chat-panel');
    const messages = document.getElementById('ai-chat-messages');
    const form = document.getElementById('ai-chat-form');
    const input = document.getElementById('ai-chat-input');

    toggleBtn.addEventListener('click', () => panel.classList.toggle('hidden'));
    closeBtn.addEventListener('click', () => panel.classList.add('hidden'));

    function addMessage(html, fromUser) {
        const bubble = document.createElement('div');
        bubble.className = fromUser
            ? 'bg-indigo-600 text-white rounded-xl rounded-tr-none px-4 py-2.5 text-sm shadow-sm w-fit max-w-[85%] ml-auto'
            : 'bg-white rounded-xl rounded-tl-none px-4 py-2.5 text-sm text-slate-700 shadow-sm w-fit max-w-[85%]';
        bubble.innerHTML = html;
        messages.appendChild(bubble);
        messages.scrollTop = messages.scrollHeight;
    }

    async function productResultCard(id) {
        try {
            const p = await apiFetch(`/api/products/${id}`);
            return `
                <a href="/product/${p.id}" class="flex items-center gap-3 bg-white rounded-xl border border-slate-100 p-2 hover:border-indigo-200 transition-colors">
                    <img src="${p.image}" class="w-10 h-10 rounded-lg object-cover bg-slate-100">
                    <div class="flex-1 min-w-0">
                        <p class="text-xs font-semibold text-slate-800 truncate">${p.name}</p>
                        <p class="text-xs text-slate-400">৳${p.price} • ${p.stock > 0 ? 'In stock' : 'Out of stock'}</p>
                    </div>
                </a>`;
        } catch {
            return '';
        }
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const query = input.value.trim();
        if (!query) return;

        addMessage(query, true);
        input.value = '';

        const loadingId = 'loading-' + Date.now();
        const loadingBubble = document.createElement('div');
        loadingBubble.id = loadingId;
        loadingBubble.className = 'bg-white rounded-xl rounded-tl-none px-4 py-2.5 text-sm text-slate-400 shadow-sm w-fit';
        loadingBubble.textContent = 'Searching the catalog...';
        messages.appendChild(loadingBubble);
        messages.scrollTop = messages.scrollHeight;

        try {
            const result = await apiFetch('/api/ai/search', { method: 'POST', body: JSON.stringify({ query }) });
            document.getElementById(loadingId).remove();

            const ids = (result.productIds || []).slice(0, 4);

            if (ids.length === 0) {
                addMessage("Sorry, I couldn't find anything matching that. Try browsing by category instead.", false);
                return;
            }

            const blurb = result.blurb ? `<p class="mb-2">${result.blurb}</p>` : "<p class=\"mb-2\">Here's what I found:</p>";
            const cards = (await Promise.all(ids.map(productResultCard))).join('');
            addMessage(`${blurb}<div class="space-y-2 mt-2">${cards}</div>`, false);
        } catch (e) {
            document.getElementById(loadingId)?.remove();
            addMessage('Sorry, something went wrong. Please try again.', false);
        }
    });
})();
