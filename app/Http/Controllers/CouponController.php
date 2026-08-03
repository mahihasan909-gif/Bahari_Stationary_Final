<?php

namespace App\Http\Controllers;

use App\Models\Coupon;
use Illuminate\Http\Request;

class CouponController extends Controller
{
    public function index()
    {
        return response()->json(Coupon::all());
    }

    public function show(string $code)
    {
        $coupon = Coupon::find(strtoupper($code));

        if (!$coupon) {
            return response()->json(['message' => 'Invalid coupon code'], 404);
        }

        return response()->json($coupon);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:50', 'unique:coupons,code'],
            'discount_type' => ['required', 'in:PERCENT,FIXED'],
            'value' => ['required', 'numeric', 'min:0'],
        ]);

        $data['code'] = strtoupper($data['code']);

        $coupon = Coupon::create($data);

        return response()->json($coupon, 201);
    }

    public function destroy(string $code)
    {
        Coupon::where('code', strtoupper($code))->delete();

        return response()->json(['success' => true]);
    }
}
