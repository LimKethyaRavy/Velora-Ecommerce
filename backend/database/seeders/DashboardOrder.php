<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;
class DashboardOrder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
         DB::transaction(function () {

        
            $users = DB::table('users')->pluck('id');

            $variants = DB::table('product_variants')
                ->select('id', 'price')
                ->get();

            if ($users->isEmpty() || $variants->isEmpty()) {
                throw new RuntimeException(
                    'Please create users and product variants first.'
                );
            }

        
            $seededPayments = DB::table('payments')
                ->where('md5', 'like', 'DASHBOARD-ORDER-SEED-%');

            $seededOrderIds = (clone $seededPayments)
                ->whereNotNull('order_id')
                ->pluck('order_id');

            DB::table('order_items')
                ->whereIn('order_id', $seededOrderIds)
                ->delete();

            DB::table('payments')
                ->where('md5', 'like', 'DASHBOARD-ORDER-SEED-%')
                ->delete();

            DB::table('orders')
                ->whereIn('id', $seededOrderIds)
                ->delete();

            $groups = [
                ['status' => 'processing', 'payment_status' => 'paid', 'count' => 100],
                ['status' => 'shipped', 'payment_status' => 'paid', 'count' => 100],
                ['status' => 'delivered', 'payment_status' => 'paid', 'count' => 200],
                ['status' => 'pending', 'payment_status' => 'pending', 'count' => 20],
                ['status' => 'cancelled', 'payment_status' => 'refunded', 'count' => 50],
                ['status' => 'cancelled', 'payment_status' => 'pending', 'count' => 50],
            ];

            $orderItems = [];
            $payments = [];

            foreach ($groups as $group) {
                for ($i = 0; $i < $group['count']; $i++) {

                    $createdAt = fake()->dateTimeBetween(
                        '-30 days',
                        'now'
                    );

                    $orderId = DB::table('orders')->insertGetId([
                        'user_id' => $users->random(),
                        'total_amount' => 0,
                        'status' => $group['status'],
                        'payment_status' => $group['payment_status'],
                        'shipping_address' => json_encode([
                            'full_name' => fake()->name(),
                            'email' => fake()->safeEmail(),
                            'phone_number' => '+855' . fake()->numerify('########'),
                            'province' => fake()->randomElement([
                                'Phnom Penh',
                                'Siem Reap',
                                'Battambang',
                                'Kampong Cham',
                            ]),
                            'address' => fake()->address(),
                        ]),
                        'created_at' => $createdAt,
                        'updated_at' => $createdAt,
                    ]);

                
                    $itemCount = fake()->numberBetween(1, 3);
                    $totalAmount = 0;

                    for ($j = 0; $j < $itemCount; $j++) {

                        $variant = $variants->random();

                        $quantity = fake()->numberBetween(1, 3);
                        $unitPrice = (float) $variant->price;

                        $totalAmount += $unitPrice * $quantity;

                        $orderItems[] = [
                            'order_id' => $orderId,
                            'product_variant_id' => $variant->id,
                            'quantity' => $quantity,
                            'unit_price' => $unitPrice,
                            'created_at' => $createdAt,
                            'updated_at' => $createdAt,
                        ];
                    }

                    DB::table('orders')
                        ->where('id', $orderId)
                        ->update([
                            'total_amount' => round($totalAmount, 2),
                        ]);

                    $method = fake()->randomElement([
                        'bakong_khqr',
                        'cash_on_delivery',
                    ]);

                    $isPaid = in_array(
                        $group['payment_status'],
                        ['paid', 'refunded']
                    );

                    $payments[] = [
                        'order_id' => $orderId,
                        'amount' => round($totalAmount, 2),
                        'currency' => 'usd',
                        'payment_method' => $method,
                        'payment_status' => $group['payment_status'],
                        'md5' => 'DASHBOARD-ORDER-SEED-' . Str::uuid(),
                        'qr_string' => null,
                        'bakong_txn_hash' => null,
                        'collected_by' => null,
                        'paid_at' => $isPaid ? $createdAt : null,
                        'created_at' => $createdAt,
                        'updated_at' => $createdAt,
                    ];
                }
            }

            foreach (array_chunk($orderItems, 500) as $chunk) {
                DB::table('order_items')->insert($chunk);
            }

            foreach (array_chunk($payments, 500) as $chunk) {
                DB::table('payments')->insert($chunk);
            }
        });

        $this->command->info(
            'Successfully created 520 test orders with order items and payments!'
        );
    }
}
