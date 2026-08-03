(function () {
    const page = document.getElementById('product-details-page');
    const productId = Number(page.dataset.id);
    let product = null;
    let selectedRating = 5;

    const reviewsList = document.getElementById('reviews-list');
    const reviewCount = document.getElementById('review-count');
    const addToCartBtn = document.getElementById('add-to-cart-btn');
    const writeReviewBtn = document.getElementById('write-review-btn');
    const reviewForm = document.getElementById('review-form');
    const starPicker = document.getElementById('star-picker');
    const submitReviewBtn = document.getElementById('submit-review-btn');

    function renderStarPicker() {
        starPicker.innerHTML = [1, 2, 3, 4, 5]
            .map((n) => `<button type="button" data-star="${n}" class="star-btn text-3xl ${n <= selectedRating ? 'text-amber-400' : 'text-slate-300'}">★</button>`)
            .join('');
        starPicker.querySelectorAll('.star-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                selectedRating = Number(btn.dataset.star);
                document.getElementById('review-rating').value = selectedRating;
                renderStarPicker();
            });
        });
    }

    function renderReviews(reviews) {
        reviewCount.textContent = reviews.length;
        if (reviews.length === 0) {
            reviewsList.innerHTML = `<div class="col-span-2 text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
                <p class="text-slate-500 font-medium">No reviews yet. Be the first to share your thoughts!</p>
            </div>`;
            return;
        }
        reviewsList.innerHTML = reviews
            .map(
                (r) => `
            <div class="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div class="flex items-center justify-between mb-4">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm">${r.userName.charAt(0)}</div>
                        <div>
                            <p class="font-bold text-slate-900 text-sm">${r.userName}</p>
                            <p class="text-xs text-slate-400">${new Date(r.date).toLocaleDateString()}</p>
                        </div>
                    </div>
                    <span class="text-amber-500 font-bold">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>
                </div>
                <p class="text-slate-600 leading-relaxed text-sm">${r.comment}</p>
            </div>`
            )
            .join('');
    }

    if (writeReviewBtn) {
        writeReviewBtn.addEventListener('click', () => {
            reviewForm.classList.toggle('hidden');
            renderStarPicker();
        });
    }

    if (submitReviewBtn) {
        submitReviewBtn.addEventListener('click', async () => {
            const comment = document.getElementById('review-comment').value.trim();
            if (!comment) return alert('Please enter a comment.');
            try {
                await apiFetch(`/api/products/${productId}/reviews`, {
                    method: 'POST',
                    body: JSON.stringify({ rating: selectedRating, comment }),
                });
                alert('Review submitted successfully!');
                reviewForm.classList.add('hidden');
                document.getElementById('review-comment').value = '';
                await loadProduct();
            } catch (e) {
                alert('Failed to submit review. Please try again.');
            }
        });
    }

    addToCartBtn.addEventListener('click', () => {
        if (product) Cart.add(product);
    });

    async function loadProduct() {
        product = await apiFetch(`/api/products/${productId}`);
        renderReviews(product.reviews || []);
    }

    loadProduct();
})();
