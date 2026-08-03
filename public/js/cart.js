(function () {
    let appliedCoupon = null;
    let deliveryMethod = 'delivery';
    let paymentMethod = 'card';

    const itemsList = document.getElementById('cart-items');
    const subtotalEl = document.getElementById('subtotal');
    const orderTotalEl = document.getElementById('order-total');
    const couponInput = document.getElementById('coupon-input');
    const couponAppliedBox = document.getElementById('coupon-applied');
    const discountAmountEl = document.getElementById('discount-amount');

    function subtotal() {
        return Cart.get().reduce((sum, i) => sum + i.price * i.quantity, 0);
    }

    function discount() {
        if (!appliedCoupon) return 0;
        const sub = subtotal();
        return appliedCoupon.discount_type === 'PERCENT' ? sub * (appliedCoupon.value / 100) : Number(appliedCoupon.value);
    }

    function total() {
        return Math.max(0, subtotal() - discount());
    }

    function render() {
        const items = Cart.get();

        if (items.length === 0) {
            document.getElementById('cart-page').innerHTML = `
                <div class="col-span-full text-center py-20 w-full">
                    <h2 class="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
                    <a href="/" class="inline-block px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700">Continue Shopping</a>
                </div>`;
            return;
        }

        itemsList.innerHTML = items
            .map(
                (item) => `
            <li class="flex py-6 sm:py-10">
                <img src="${item.image}" alt="${item.name}" class="w-24 h-24 rounded-md object-cover sm:w-32 sm:h-32 flex-shrink-0">
                <div class="ml-4 flex-1 flex flex-col justify-between sm:ml-6">
                    <div class="relative pr-9 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:pr-0">
                        <div>
                            <h3 class="text-sm font-medium text-gray-700">${item.name}</h3>
                            <p class="mt-1 text-sm text-gray-500">${item.category}</p>
                            <p class="mt-1 text-lg font-medium text-gray-900">৳${item.price.toFixed(2)}</p>
                        </div>
                        <div class="mt-4 sm:mt-0 sm:pr-9">
                            <div class="flex items-center space-x-2">
                                <button data-id="${item.id}" data-action="dec" class="qty-btn p-1 rounded-md hover:bg-gray-100">−</button>
                                <span class="text-gray-900 font-medium w-8 text-center">${item.quantity}</span>
                                <button data-id="${item.id}" data-action="inc" class="qty-btn p-1 rounded-md hover:bg-gray-100">+</button>
                            </div>
                            <button data-id="${item.id}" class="remove-btn absolute top-0 right-0 p-2 text-gray-400 hover:text-red-500">Remove</button>
                        </div>
                    </div>
                </div>
            </li>`
            )
            .join('');

        itemsList.querySelectorAll('.qty-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const id = Number(btn.dataset.id);
                const item = Cart.get().find((i) => i.id === id);
                const delta = btn.dataset.action === 'inc' ? 1 : -1;
                Cart.updateQuantity(id, item.quantity + delta);
                render();
            });
        });

        itemsList.querySelectorAll('.remove-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                Cart.remove(Number(btn.dataset.id));
                render();
            });
        });

        subtotalEl.textContent = `৳${subtotal().toFixed(2)}`;
        orderTotalEl.textContent = `৳${total().toFixed(2)}`;

        if (appliedCoupon) {
            couponAppliedBox.classList.remove('hidden');
            discountAmountEl.textContent = `-৳${discount().toFixed(2)}`;
        } else {
            couponAppliedBox.classList.add('hidden');
        }
    }

    document.getElementById('apply-coupon-btn').addEventListener('click', async () => {
        const code = couponInput.value.trim().toUpperCase();
        if (!code) return;
        try {
            appliedCoupon = await apiFetch(`/api/coupons/${code}`);
            render();
        } catch {
            alert('Invalid coupon code. Try WELCOME10 or TEACHER20');
            appliedCoupon = null;
        }
    });

    document.getElementById('checkout-btn').addEventListener('click', () => {
        if (!window.IS_AUTHENTICATED) {
            window.location.href = window.LOGIN_URL;
            return;
        }
        document.getElementById('checkout-modal').classList.remove('hidden');
        document.getElementById('modal-total').textContent = `৳${total().toFixed(2)}`;
    });

    document.getElementById('close-modal-btn').addEventListener('click', () => {
        document.getElementById('checkout-modal').classList.add('hidden');
    });
    document.getElementById('modal-backdrop').addEventListener('click', () => {
        document.getElementById('checkout-modal').classList.add('hidden');
    });

    document.querySelectorAll('.delivery-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            deliveryMethod = btn.dataset.delivery;
            document.querySelectorAll('.delivery-btn').forEach((b) => b.classList.remove('border-indigo-500', 'bg-indigo-50', 'text-indigo-700'));
            btn.classList.add('border-indigo-500', 'bg-indigo-50', 'text-indigo-700');
            document.getElementById('address-field').classList.toggle('hidden', deliveryMethod === 'pickup');
        });
    });

    document.querySelectorAll('.payment-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            paymentMethod = btn.dataset.payment;
            document.querySelectorAll('.payment-btn').forEach((b) => b.classList.remove('border-teal-500', 'bg-teal-50', 'text-teal-700'));
            btn.classList.add('border-teal-500', 'bg-teal-50', 'text-teal-700');
        });
    });

    document.getElementById('checkout-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const address = deliveryMethod === 'pickup' ? 'Store Pickup' : document.getElementById('address-input').value;

        try {
            await apiFetch('/api/orders', {
                method: 'POST',
                body: JSON.stringify({
                    items: Cart.get().map((i) => ({ id: i.id, quantity: i.quantity })),
                    payment_method: paymentMethod,
                    shipping_address: address,
                    delivery_method: deliveryMethod,
                    coupon_code: appliedCoupon ? appliedCoupon.code : null,
                }),
            });
            Cart.clear();
            window.location.href = '/profile';
        } catch (err) {
            alert(err.body?.message || 'Failed to place order. Ensure you are logged in and items are in stock.');
        }
    });

    render();
})();
