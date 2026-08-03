<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class AdminPageController extends Controller
{
    public function dashboard()
    {
        return view('admin.dashboard');
    }

    public function login()
    {
        if (auth()->check() && auth()->user()->isAdmin()) {
            return redirect('/admin');
        }
        return view('admin.login');
    }
}
