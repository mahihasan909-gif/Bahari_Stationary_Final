<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class UserController extends Controller
{
    public function index()
    {
        return response()->json(User::all());
    }

    public function updateProfile(Request $request)
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'address' => ['sometimes', 'nullable', 'string'],
            'phone' => ['sometimes', 'nullable', 'string'],
        ]);

        $user = Auth::user();
        $user->update($data);

        return response()->json($user);
    }

    public function revenueStats()
    {
        $stats = Order::selectRaw('DATE(created_at) as date, SUM(final_total) as amount')
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(fn ($row) => [
                'name' => \Carbon\Carbon::parse($row->date)->format('M j'),
                'amount' => (float) $row->amount,
            ])
            ->take(-7)
            ->values();

        return response()->json($stats);
    }

    public function revenueByProduct()
    {
        $stats = OrderItem::selectRaw('product_name, SUM(price * quantity) as revenue, SUM(quantity) as units_sold')
            ->groupBy('product_name')
            ->orderByDesc('revenue')
            ->get()
            ->map(fn ($row) => [
                'product_name' => $row->product_name,
                'revenue' => (float) $row->revenue,
                'units_sold' => (int) $row->units_sold,
            ]);

        return response()->json($stats);
    }

    public function usersDetail()
    {
        $users = User::where('role', 'CUSTOMER')
            ->withCount('orders')
            ->with(['orders' => function ($q) {
                $q->latest()->with('items');
            }])
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'points' => $user->points,
                    'order_count' => $user->orders_count,
                    'total_spent' => (float) $user->orders->sum('final_total'),
                    'orders' => $user->orders->map(fn ($o) => [
                        'id' => $o->id,
                        'final_total' => (float) $o->final_total,
                        'status' => $o->status,
                        'delivery_method' => $o->delivery_method,
                        'created_at' => $o->created_at,
                        'items' => $o->items->map(fn ($i) => [
                            'product_name' => $i->product_name,
                            'quantity' => $i->quantity,
                            'price' => (float) $i->price,
                        ]),
                    ]),
                ];
            });

        return response()->json($users);
    }
}
