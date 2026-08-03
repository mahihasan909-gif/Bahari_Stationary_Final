(function () {
    let orders = [];
    let selectedOrder = null;
    const page = document.getElementById('profile-page');
    const userName = page.dataset.userName;

    const statusColors = {
        Delivered: 'bg-emerald-100 text-emerald-700',
        Processing: 'bg-blue-100 text-blue-700',
        Shipped: 'bg-amber-100 text-amber-700',
        Ready: 'bg-purple-100 text-purple-700',
        Cancelled: 'bg-rose-100 text-rose-700',
    };

    function renderTracker(order) {
        if (order.status === 'Cancelled') {
            return `<div class="px-4 py-2.5 rounded-lg bg-rose-50 text-rose-700 text-sm font-semibold text-center">This order was cancelled.</div>`;
        }

        const steps = order.delivery_method === 'pickup' ? ['Processing', 'Ready', 'Delivered'] : ['Processing', 'Shipped', 'Delivered'];
        const stepLabels = order.delivery_method === 'pickup' ? ['Order Placed', 'Ready for Pickup', 'Picked Up'] : ['Order Placed', 'Shipped', 'Delivered'];
        const currentIndex = Math.max(0, steps.indexOf(order.status));

        return `
        <div class="flex items-center">
            ${steps
                .map((step, i) => {
                    const done = i <= currentIndex;
                    const isLast = i === steps.length - 1;
                    return `
                    <div class="flex items-center ${isLast ? '' : 'flex-1'}">
                        <div class="flex flex-col items-center">
                            <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${done ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-400'}">${i + 1}</div>
                            <span class="text-[11px] mt-1 font-medium ${done ? 'text-indigo-600' : 'text-slate-400'} whitespace-nowrap">${stepLabels[i]}</span>
                        </div>
                        ${isLast ? '' : `<div class="flex-1 h-1 mx-2 rounded ${i < currentIndex ? 'bg-indigo-600' : 'bg-slate-200'}"></div>`}
                    </div>`;
                })
                .join('')}
        </div>`;
    }

    function renderOrders() {
        const list = document.getElementById('orders-list');
        if (orders.length === 0) {
            list.innerHTML = `<div class="bg-white p-8 rounded-lg border text-center text-gray-500">No orders yet.</div>`;
            return;
        }

        list.innerHTML = orders
            .map(
                (order) => `
            <div class="bg-white border rounded-lg overflow-hidden">
                <div class="bg-gray-50 px-6 py-4 border-b flex justify-between items-center">
                    <div>
                        <span class="font-mono text-sm font-medium text-gray-900">#${order.id}</span>
                        <span class="mx-2 text-gray-300">|</span>
                        <span class="text-sm text-gray-500">${new Date(order.created_at).toLocaleDateString()}</span>
                    </div>
                    <div class="flex items-center space-x-4">
                        <span class="px-3 py-1 rounded-full text-xs font-semibold ${statusColors[order.status] || 'bg-gray-100 text-gray-700'}">${order.status}</span>
                        <button data-id="${order.id}" class="view-invoice-btn px-3 py-1.5 border-2 border-indigo-500 text-indigo-600 rounded-lg text-sm font-semibold">View Invoice</button>
                    </div>
                </div>
                <div class="px-6 pt-6">
                    ${renderTracker(order)}
                </div>
                <div class="p-6">
                    <div class="space-y-4">
                        ${order.items
                            .map(
                                (item) => `
                            <div class="flex items-center justify-between">
                                <div class="flex items-center">
                                    <img src="${item.image}" class="h-12 w-12 rounded object-cover mr-4">
                                    <div>
                                        <p class="font-medium text-gray-900">${item.product_name}</p>
                                        <p class="text-sm text-gray-500">Qty: ${item.quantity}</p>
                                    </div>
                                </div>
                                <span class="font-medium">৳${(item.price * item.quantity).toFixed(2)}</span>
                            </div>`
                            )
                            .join('')}
                    </div>
                    <div class="mt-4 pt-4 border-t flex justify-between items-center">
                        <span class="font-bold">Total Paid</span>
                        <span class="font-bold text-lg">৳${Number(order.final_total).toFixed(2)}</span>
                    </div>
                    ${
                        ['Shipped', 'Ready'].includes(order.status)
                            ? `<button data-id="${order.id}" class="mark-received-btn mt-4 w-full py-2.5 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700">I've Received This Order</button>`
                            : ''
                    }
                </div>
            </div>`
            )
            .join('');

        list.querySelectorAll('.view-invoice-btn').forEach((btn) => {
            btn.addEventListener('click', () => showInvoice(Number(btn.dataset.id)));
        });

        list.querySelectorAll('.mark-received-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                if (!confirm("Confirm you've received this order?")) return;
                btn.disabled = true;
                btn.textContent = 'Updating...';
                try {
                    await apiFetch(`/api/orders/${btn.dataset.id}/received`, { method: 'POST' });
                    orders = await apiFetch('/api/orders');
                    renderOrders();
                } catch (e) {
                    alert(e.body?.message || 'Failed to update order.');
                    btn.disabled = false;
                    btn.textContent = "I've Received This Order";
                }
            });
        });
    }

    function showInvoice(orderId) {
        selectedOrder = orders.find((o) => o.id === orderId);
        document.getElementById('invoice-order-id').textContent = `#${selectedOrder.id}`;
        document.getElementById('invoice-date').textContent = `Date: ${new Date(selectedOrder.created_at).toLocaleDateString()}`;
        document.getElementById('invoice-address').textContent = selectedOrder.shipping_address;
        document.getElementById('invoice-items').innerHTML = selectedOrder.items
            .map(
                (item) => `
            <tr class="border-b border-gray-100">
                <td class="py-4 text-gray-800">${item.product_name}</td>
                <td class="py-4 text-right text-gray-600">৳${Number(item.price).toFixed(2)}</td>
                <td class="py-4 text-right text-gray-600">${item.quantity}</td>
                <td class="py-4 text-right text-gray-900 font-medium">৳${(item.price * item.quantity).toFixed(2)}</td>
            </tr>`
            )
            .join('');
        document.getElementById('invoice-subtotal').textContent = `৳${Number(selectedOrder.total).toFixed(2)}`;
        document.getElementById('invoice-discount').textContent = `-৳${Number(selectedOrder.discount).toFixed(2)}`;
        document.getElementById('invoice-total').textContent = `৳${Number(selectedOrder.final_total).toFixed(2)}`;
        document.getElementById('invoice-modal').classList.remove('hidden');
    }

    document.getElementById('close-invoice-btn').addEventListener('click', () => {
        document.getElementById('invoice-modal').classList.add('hidden');
    });

    document.getElementById('print-btn').addEventListener('click', () => window.print());

    document.getElementById('download-btn').addEventListener('click', () => {
        if (!selectedOrder) return;
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        doc.setFontSize(22);
        doc.text('BAHARI STATIONARY', 20, 20);
        doc.setFontSize(16);
        doc.text('INVOICE', 20, 35);
        doc.setFontSize(10);
        doc.text(`Order ID: ${selectedOrder.id}`, 20, 45);
        doc.text(`Date: ${new Date(selectedOrder.created_at).toLocaleDateString()}`, 20, 50);
        doc.text(`Customer: ${userName}`, 20, 55);

        let y = 70;
        doc.setFontSize(12);
        doc.text('Item', 20, y);
        doc.text('Qty', 140, y);
        doc.text('Price', 170, y);
        doc.line(20, y + 2, 190, y + 2);
        y += 10;

        selectedOrder.items.forEach((item) => {
            doc.text(item.product_name.substring(0, 40), 20, y);
            doc.text(String(item.quantity), 140, y);
            doc.text(Number(item.price).toFixed(2), 170, y);
            y += 10;
        });

        doc.line(20, y, 190, y);
        y += 10;
        doc.text(`Total: ${Number(selectedOrder.final_total).toFixed(2)} BDT`, 140, y);

        doc.save(`invoice-${selectedOrder.id}.pdf`);
    });

    (async function init() {
        orders = await apiFetch('/api/orders');
        renderOrders();
    })();
})();
