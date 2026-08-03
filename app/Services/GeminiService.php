<?php

namespace App\Services;

use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class GeminiService
{
    private const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

    private function apiKey(): ?string
    {
        return config('services.gemini.key');
    }

    public function generateProductDescription(string $name, string $category, string $features): string
    {
        $apiKey = $this->apiKey();
        if (!$apiKey) {
            return 'AI description unavailable: no Gemini API key configured.';
        }

        $prompt = "Write a professional, SEO-friendly product description (max 100 words) for an e-commerce stationary site.\n"
            . "Product Name: {$name}\nCategory: {$category}\nKey Features: {$features}\n"
            . "Tone: Professional, encouraging, and clear.";

        try {
            $response = Http::post(self::BASE_URL . "/gemini-2.5-flash:generateContent?key={$apiKey}", [
                'contents' => [['parts' => [['text' => $prompt]]]],
            ]);

            return $response->json('candidates.0.content.parts.0.text') ?? 'No description generated.';
        } catch (\Throwable $e) {
            Log::error('Gemini description generation failed: ' . $e->getMessage());
            return 'Error generating description. Please try again.';
        }
    }

    public function generateProductImage(string $name, string $category): ?string
    {
        $apiKey = $this->apiKey();
        if (!$apiKey) {
            return null;
        }

        $prompt = "Professional studio product photography of {$name} ({$category}), centered, isolated on clean white background, commercial lighting, 4k resolution, high detail, photorealistic.";

        try {
            $response = Http::post(self::BASE_URL . "/gemini-2.5-flash-image:generateContent?key={$apiKey}", [
                'contents' => [['parts' => [['text' => $prompt]]]],
            ]);

            $parts = $response->json('candidates.0.content.parts', []);
            foreach ($parts as $part) {
                if (isset($part['inlineData']['data'])) {
                    $mime = $part['inlineData']['mimeType'] ?? 'image/png';
                    $binary = base64_decode($part['inlineData']['data']);
                    $ext = str_contains($mime, 'jpeg') ? 'jpg' : 'png';
                    $filename = 'products/generated/' . uniqid('ai_') . '.' . $ext;
                    \Illuminate\Support\Facades\Storage::disk('public')->put($filename, $binary);
                    return \Illuminate\Support\Facades\Storage::url($filename);
                }
            }

            return null;
        } catch (\Throwable $e) {
            Log::error('Gemini image generation failed: ' . $e->getMessage());
            return null;
        }
    }

    /**
     * Returns ['blurb' => string, 'productIds' => array] or null on failure (caller should fall back to LIKE search).
     */
    public function searchProducts(string $query, Collection $products): ?array
    {
        $apiKey = $this->apiKey();
        if (!$apiKey) {
            return null;
        }

        $catalog = $products->map(fn ($p) => "#{$p->id}: {$p->name} ({$p->category}) - {$p->description}")->implode("\n");

        $prompt = "You are a shopping assistant for a stationery store. Given this catalog:\n{$catalog}\n\n"
            . "A customer searched: \"{$query}\"\n"
            . "Reply with ONLY a JSON object like {\"productIds\": [1,2,3], \"blurb\": \"one line recommendation\"} "
            . "using the numeric IDs of matching products, best matches first. No other text.";

        try {
            $response = Http::post(self::BASE_URL . "/gemini-2.5-flash:generateContent?key={$apiKey}", [
                'contents' => [['parts' => [['text' => $prompt]]]],
            ]);

            $text = $response->json('candidates.0.content.parts.0.text');
            if (!$text) {
                return null;
            }

            $text = trim(preg_replace('/^```json|```$/m', '', $text));
            $decoded = json_decode($text, true);

            if (!is_array($decoded) || !isset($decoded['productIds'])) {
                return null;
            }

            return [
                'productIds' => $decoded['productIds'],
                'blurb' => $decoded['blurb'] ?? null,
            ];
        } catch (\Throwable $e) {
            Log::error('Gemini search failed: ' . $e->getMessage());
            return null;
        }
    }
}
