<?php

namespace App\Http\Controllers;

use App\Models\Coupon;
use App\Models\Mongo\OrderActivityLog;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();

        $orders = $user->isAdmin()
            ? Order::with('items')->latest()->get()
            : Order::with('items')->where('user_id', $user->id)->latest()->get();

        $orders->each(fn ($o) => $o->activity = $o->activityLogs());

        return response()->json($orders);
    }

    public function show(Order $order)
    {
        $this->authorizeOrder($order);
        $order->load('items');
        $order->activity = $order->activityLogs();

        return response()->json($order);
    }

    public function store(Request $request)
    {
        $user = Auth::user();

        $data = $request->validate([
            'items' => ['required', 'array', 'min:1'],
            'items.*.id' => ['required', 'integer'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'payment_method' => ['required', 'string'],
            'shipping_address' => ['required', 'string'],
            'delivery_method' => ['required', 'in:delivery,pickup'],
            'coupon_code' => ['nullable', 'string'],
        ]);

        $order = DB::transaction(function () use ($data, $user) {
            $subtotal = 0;
            $lineItems = [];

            foreach ($data['items'] as $item) {
                $product = Product::lockForUpdate()->findOrFail($item['id']);

                if ($product->stock < $item['quantity']) {
                    abort(422, "Insufficient stock for {$product->name}. Available: {$product->stock}");
                }

                $product->decrement('stock', $item['quantity']);

                $lineItems[] = [
                    'product' => $product,
                    'quantity' => $item['quantity'],
                ];
                $subtotal += $product->price * $item['quantity'];
            }

            $discount = 0;
            if (!empty($data['coupon_code'])) {
                $coupon = Coupon::find(strtoupper($data['coupon_code']));
                if ($coupon) {
                    $discount = $coupon->discount_type === 'PERCENT'
                        ? $subtotal * ($coupon->value / 100)
                        : $coupon->value;
                }
            }

            $finalTotal = max(0, $subtotal - $discount);

            $order = Order::create([
                'user_id' => $user->id,
                'total' => $subtotal,
                'discount' => $discount,
                'final_total' => $finalTotal,
                'status' => 'Processing',
                'payment_method' => $data['payment_method'],
                'shipping_address' => $data['shipping_address'],
                'delivery_method' => $data['delivery_method'],
            ]);

            foreach ($lineItems as $line) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $line['product']->id,
                    'product_name' => $line['product']->name,
                    'price' => $line['product']->price,
                    'quantity' => $line['quantity'],
                    'image' => $line['product']->image,
                ]);
            }

            OrderActivityLog::create([
                'order_id' => $order->id,
                'status' => 'Processing',
                'changed_at' => now()->toIso8601String(),
                'note' => 'Order placed',
                'changed_by' => null,
            ]);

            // Reward points: 1 point per 100 currency spent
            $user->increment('points', intdiv((int) $finalTotal, 100));

            return $order;
        });

        $order->load('items');

        return response()->json($order, 201);
    }

    public function updateStatus(Request $request, Order $order)
    {
        $data = $request->validate([
            'status' => ['required', 'in:Processing,Ready,Shipped,Delivered,Cancelled'],
        ]);

        $order->update(['status' => $data['status']]);

        OrderActivityLog::create([
            'order_id' => $order->id,
            'status' => $data['status'],
            'changed_at' => now()->toIso8601String(),
            'note' => 'Status updated by admin',
            'changed_by' => Auth::id(),
        ]);

        return response()->json($order);
    }

    public function activity(Order $order)
    {
        $this->authorizeOrder($order);

        return response()->json($order->activityLogs());
    }

    public function markReceived(Order $order)
    {
        $user = Auth::user();

        if ($order->user_id !== $user->id) {
            abort(403);
        }

        if (!in_array($order->status, ['Shipped', 'Ready'], true)) {
            abort(422, 'This order cannot be marked as received yet.');
        }

        $order->update(['status' => 'Delivered']);

        OrderActivityLog::create([
            'order_id' => $order->id,
            'status' => 'Delivered',
            'changed_at' => now()->toIso8601String(),
            'note' => 'Customer confirmed receipt',
            'changed_by' => $user->id,
        ]);

        return response()->json($order);
    }

    private function authorizeOrder(Order $order): void
    {
        $user = Auth::user();
        if (!$user->isAdmin() && $order->user_id !== $user->id) {
            abort(403);
        }
    }
}
