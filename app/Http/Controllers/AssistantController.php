<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AssistantController extends Controller
{
    public function index() {
        $assistant = Auth::user()->assistants()->latest()->get();
    }
}
