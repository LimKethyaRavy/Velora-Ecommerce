<?php

namespace App\Listeners;

use App\Events\OrderCreated;
use App\Service\TelegramBotService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;

class SendTelegramOrderAlert
{
    /**
     * Create the event listener.
     */
    public function __construct(
   protected TelegramBotService $telegram

    )


    {

    }

    /**
     * Handle the event.
     */
    public function handle(OrderCreated $event): void
    {
        $order = $event->order;

        $payment = $order->latestpayments;
        $paymentMethod = match($payment?->payment_method) {
        'cash_on_delivery' => 'Cash on delivery 💵',
        'bakong_khqr' => 'bakong_khqr',
        default => 'Unknown',

        };

       $message = "🛍️ NEW VELORA ORDER\n\n"
            . "Order ID: #{$order->id}\n"
            . "Total: $" . number_format((float) $order->total_amount, 2) . "\n"
            . "Order Status: {$order->status}\n"
            . "Payment Status: {$order->payment_status}\n\n"
            ."Payment_Method: {$paymentMethod}"
            . "Date:" .$order->created_at->format('d M Y') . "\n"
            ."Time:" .$order->created_at->format('h:i:A'). "\n\n"
            . "Please check the admin dashboard.";

            $this->telegram->sendMessage($message);

    }
}
