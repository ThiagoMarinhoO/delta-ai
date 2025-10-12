<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Assistant;
use App\Models\Message;
use Illuminate\Support\Facades\Log;

class WebhookController extends Controller
{
    public function handle(Request $request) {
        $data = $request->all();
        Log::info('Webhook received:', $data);
        return response()->json(['status' => 'success'], 200);
    }
}
