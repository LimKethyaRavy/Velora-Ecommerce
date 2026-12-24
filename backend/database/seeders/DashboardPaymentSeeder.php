<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
class DashboardPaymentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
   
    
        DB::transaction(function () {

         
            DB::table('payments')
                ->where('md5', 'like', 'DASHBOARD-SEED-%')
                ->delete();

            $payments = [];

            for ($i = 1; $i <= 500; $i++) {

                $method = fake()->randomElement([
                    'bakong_khqr',
                    'cash_on_delivery',
                ]);

                $paidAt = fake()->dateTimeBetween(
                    '-30 days',
                    'now'
                );

                $payments[] = [
                  
                    'order_id' => null,

                    'amount' => fake()->randomFloat(2, 10, 250),
                    'currency' => 'usd',
                    'payment_method' => $method,
                    'payment_status' => 'paid',

                  
                    'md5' => 'DASHBOARD-SEED-' . Str::uuid(),

                    'qr_string' => null,

                    'bakong_txn_hash' => $method === 'bakong_khqr'
                        ? 'TEST-TXN-' . Str::uuid()
                        : null,

                    'collected_by' => null,
                    'paid_at' => $paidAt->format('Y-m-d H:i:s'),

                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }

            // Insert all 150 records.
            DB::table('payments')->insert($payments);
        });

        $this->command->info(
            'Successfully created 500 simulated confirmed payments!'
        );
    }
    
}
