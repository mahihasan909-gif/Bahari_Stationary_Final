(function () {
    const input = document.getElementById('navbar-search');
    const suggestionsBox = document.getElementById('navbar-suggestions');
    if (!input || !suggestionsBox) return;

    let debounceTimer;

    input.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        const q = input.value.trim();
        if (q.length < 2) {
            suggestionsBox.classList.add('hidden');
            suggestionsBox.innerHTML = '';
            return;
        }
        debounceTimer = setTimeout(async () => {
            try {
                const results = await apiFetch(`/api/products/search?q=${encodeURIComponent(q)}`);
                if (!results.length) {
                    suggestionsBox.classList.add('hidden');
                    return;
                }
                suggestionsBox.innerHTML = results
                    .map(
                        (p) => `
                        <a href="/product/${p.id}" class="px-5 py-3 hover:bg-slate-50 cursor-pointer flex justify-between items-center transition-colors">
                            <div class="flex items-center gap-3">
                                <img src="${p.image}" alt="" class="w-8 h-8 rounded-md object-cover bg-slate-100">
                                <span class="text-sm font-medium text-slate-700">${p.name}</span>
                            </div>
                            <span class="text-xs font-semibold text-slate-400">৳${p.price}</span>
                        </a>`
                    )
                    .join('');
                suggestionsBox.classList.remove('hidden');
            } catch {
                suggestionsBox.classList.add('hidden');
            }
        }, 300);
    });

    input.addEventListener('blur', () => {
        setTimeout(() => suggestionsBox.classList.add('hidden'), 200);
    });
})();
