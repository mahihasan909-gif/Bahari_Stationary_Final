<?php

namespace App\Http\Controllers;

use App\Models\Mongo\Review;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ReviewController extends Controller
{
    public function store(Request $request, Product $product)
    {
        $data = $request->validate([
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'comment' => ['required', 'string'],
        ]);

        $user = Auth::user();

        Review::create([
            'product_id' => $product->id,
            'user_id' => $user->id,
            'user_name' => $user->name,
            'rating' => $data['rating'],
            'comment' => $data['comment'],
            'date' => now()->toIso8601String(),
        ]);

        $reviews = Review::where('product_id', $product->id)->get();
        $product->update([
            'rating' => round($reviews->avg('rating'), 1),
        ]);

        return response()->json(['success' => true, 'rating' => $product->rating]);
    }
}
