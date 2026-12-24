<?php

namespace App\Service;

use Telegram\Bot\Laravel\Facades\Telegram;

class TelegramBotService
{
    public function sendMessage(string $message): void
    {
        Telegram::bot('mybot')->sendMessage([
            'chat_id' => config('services.telegram.chat_id'),
            'text' => $message,
        ]);
    }
}
