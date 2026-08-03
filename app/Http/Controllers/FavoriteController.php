<?php

namespace App\Http\Controllers;

use App\Models\Favorite;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class FavoriteController extends Controller
{
    public function page()
    {
        return view('store.favorites');
    }

    public function index()
    {
        $productIds = Favorite::where('user_id', Auth::id())->pluck('product_id');

        return response()->json($productIds);
    }

    public function store(Request $request)
    {
        $data = $request->validate(['product_id' => ['required', 'integer', 'exists:products,id']]);

        Favorite::firstOrCreate([
            'user_id' => Auth::id(),
            'product_id' => $data['product_id'],
        ]);

        return response()->json(['success' => true]);
    }

    public function destroy(int $productId)
    {
        Favorite::where('user_id', Auth::id())->where('product_id', $productId)->delete();

        return response()->json(['success' => true]);
    }
}
