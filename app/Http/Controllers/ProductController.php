<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Support\ProductImageResolver;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        return view('store.product-list');
    }

    public function apiIndex(Request $request)
    {
        $query = Product::query();

        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($cat = $request->query('cat')) {
            $query->where('category', $cat);
        }

        $products = $query->get()->map(fn ($p) => $this->withReviews($p));

        return response()->json($products);
    }

    public function search(Request $request)
    {
        $q = $request->query('q', '');
        if (strlen($q) < 2) {
            return response()->json([]);
        }

        $products = Product::where('name', 'like', "%{$q}%")->limit(5)->get();

        return response()->json($products);
    }

    public function show(Request $request, Product $product)
    {
        return view('store.product-details', ['product' => $product]);
    }

    public function apiShow(Product $product)
    {
        return response()->json($this->withReviews($product));
    }

    public function store(Request $request)
    {
        $data = $this->validateData($request);

        if (empty($data['image'])) {
            $data['image'] = ProductImageResolver::resolve($data['category'], $data['name']);
        }

        $product = Product::create($data);

        return response()->json($product, 201);
    }

    public function update(Request $request, Product $product)
    {
        $data = $this->validateData($request);

        if (empty($data['image'])) {
            $data['image'] = ProductImageResolver::resolve($data['category'], $data['name']);
        }

        $product->update($data);

        return response()->json($product);
    }

    public function destroy(Product $product)
    {
        $product->delete();

        return response()->json(['success' => true]);
    }

    private function validateData(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'price' => ['required', 'numeric'],
            'category' => ['required', 'string'],
            'stock' => ['required', 'integer'],
            'image' => ['nullable', 'string'],
        ]);
    }

    private function withReviews(Product $product): array
    {
        $reviews = $product->reviews();

        return array_merge($product->toArray(), [
            'reviews' => $reviews->map(fn ($r) => [
                'id' => (string) $r->_id,
                'userId' => $r->user_id,
                'userName' => $r->user_name,
                'rating' => $r->rating,
                'comment' => $r->comment,
                'date' => $r->date,
            ])->values(),
        ]);
    }
}
