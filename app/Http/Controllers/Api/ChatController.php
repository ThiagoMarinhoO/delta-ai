<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Chat;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use OpenAI;

class ChatController extends Controller
{
    public function index()
    {
        if (! Auth::check()) {
            return response()->json([]);
        }

        $chats = Auth::user()->chats()
            ->latest()
            ->get()
            ->map(function ($chat) {
                return [
                    'id' => $chat->id,
                    'title' => $chat->title ?? 'Untitled Chat',
                    'created_at' => $chat->created_at,
                    'updated_at' => $chat->updated_at,
                ];
            });

        return response()->json($chats);
    }

    // public function stream(Request $request)
    // {
    //     return response()->stream(function () use ($request) {
    //         try {
    //             $chunks = [
    //                 'This is a message test response from the API.',
    //                 ' Here is some more data being streamed.',
    //                 ' And finally, this is the end of the response.',
    //                 ' My name is DeltaAI, your AI assistant.'
    //             ];

    //             foreach ($chunks as $chunk) {
    //                 echo $chunk;
    //                 ob_flush();
    //                 flush();
    //                 sleep(1);
    //             };
    //         } catch (\Exception $e) {
    //             $fullResponse = 'Error: Unable to generate response.';
    //             echo $fullResponse;
    //             ob_flush();
    //             flush();
    //         }
    //     }, 200, [
    //         'Cache-Control' => 'no-cache',
    //         'Content-Type' => 'text/event-stream',
    //         'X-Accel-Buffering' => 'no',
    //     ]);
    // }

    public function stream(Request $request)
    {
        /**
         * DEPRECATED
         */
        // $request->validate([
        //     'chat_id' => 'nullable|string',
        //     'messages' => 'required|array|min:1',
        // ]);

        $request->validate([
            'chat_id' => 'nullable|string',
            'message' => 'required|array|max:1',
        ]);

        $chat = null;

        if ($request->chat_id) {
            $chat = Chat::find($request->chat_id);
        }

        if (! $chat) {
            $chat = Chat::create([
                'title' => 'Web Chat',
                'user_id' => 1,
                // 'assistant_id' => '', Aqui vai entrar o assistant_id futuramente
            ]);
        }

        return response()->stream(function () use ($request, $chat) {
            $messages = [];

            if ($chat) {
                $messages = $chat->messages()->get()->toArray();
            }
            Log::info('Messages ', ['messages' => $messages]);

            $messages = array_merge($messages, $request->input('message', []));

            Log::info('Received messages for streaming', ['messages' => $messages]);
            // die();

            /**
             *  DEPRECATED
             */


            // $messages = $request->input('messages', []);

            // if (empty($messages)) {
            //     return;
            // }

            // Only save messages if we have an existing chat (authenticated user with saved chat)
            if ($chat) {
                foreach ($messages as $message) {
                    // Only save if message doesn't have an ID (not from database)
                    if (! isset($message['id'])) {
                        $chat->messages()->create([
                            'type' => $message['type'],
                            'content' => $message['content'],
                        ]);
                    }
                }
            }

            // Prepare messages for OpenAI
            $openAIMessages = collect($messages)
                ->map(fn($message) => [
                    'role' => $message['type'] === 'prompt' ? 'user' : 'assistant',
                    'content' => $message['content'],
                ])
                ->toArray();

            // Stream response from OpenAI
            $fullResponse = '';

            if (app()->environment('testing') || ! config('openai.api_key')) {
                // Mock response for testing or when API key is not set
                $fullResponse = 'This is a test response.';
                echo $fullResponse;
                ob_flush();
                flush();
            } else {
                try {
                    $stream = OpenAI::chat()->createStreamed([
                        'model' => 'gpt-4.1-nano',
                        'messages' => $openAIMessages,
                    ]);

                    foreach ($stream as $response) {
                        $chunk = $response->choices[0]->delta->content;
                        if ($chunk !== null) {
                            $fullResponse .= $chunk;
                            echo $chunk;
                            ob_flush();
                            flush();
                        }
                    }
                } catch (\Exception $e) {
                    $fullResponse = 'Error: Unable to generate response.';
                    echo $fullResponse;
                    ob_flush();
                    flush();
                }
            }

            // Save the AI response to database if authenticated
            if ($chat && $fullResponse) {
                $chat->messages()->create([
                    'type' => 'response',
                    'content' => $fullResponse,
                ]);

                // Generate title if this is a new chat with "Untitled" title
                Log::info('Checking if should generate title', ['chat_title' => $chat->title]);
                if ($chat->title === 'Untitled') {
                    Log::info('Generating title in background for chat', ['chat_id' => $chat->id]);
                    // $this->generateTitleInBackground($chat);
                } else {
                    Log::info('Not generating title', ['current_title' => $chat->title]);
                }
            }
        }, 200, [
            'Cache-Control' => 'no-cache',
            'Content-Type' => 'text/event-stream',
            'X-Accel-Buffering' => 'no',
            'X-Chat-Id' => $chat->id,
            'Access-Control-Expose-Headers' => 'X-Chat-Id'
        ]);
    }
}
