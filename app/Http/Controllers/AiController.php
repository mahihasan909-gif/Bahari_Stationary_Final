<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Services\GeminiService;
use Illuminate\Http\Request;

class AiController extends Controller
{
    public function __construct(private GeminiService $gemini)
    {
    }

    public function generateDescription(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string'],
            'category' => ['required', 'string'],
            'features' => ['nullable', 'string'],
        ]);

        $description = $this->gemini->generateProductDescription(
            $data['name'],
            $data['category'],
            $data['features'] ?? 'High quality, durable, best value'
        );

        return response()->json(['description' => $description]);
    }

    public function generateImage(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string'],
            'category' => ['required', 'string'],
        ]);

        $url = $this->gemini->generateProductImage($data['name'], $data['category']);

        if (!$url) {
            return response()->json(['message' => 'Failed to generate image. Check API key configuration.'], 422);
        }

        return response()->json(['url' => $url]);
    }

    public function search(Request $request)
    {
        $data = $request->validate(['query' => ['required', 'string']]);

        $products = Product::all(['id', 'name', 'category', 'description', 'price']);

        $result = $this->gemini->searchProducts($data['query'], $products);

        if ($result === null) {
            // Fallback to plain LIKE search
            $q = $data['query'];
            $result = [
                'blurb' => null,
                'productIds' => Product::where('name', 'like', "%{$q}%")
                    ->orWhere('description', 'like', "%{$q}%")
                    ->pluck('id'),
            ];
        }

        return response()->json($result);
    }
}
