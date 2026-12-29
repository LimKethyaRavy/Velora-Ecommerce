<?php

use App\Http\Controllers\Api\Admin\AdminDashboardController;
use App\Http\Controllers\Api\Admin\AdminOrderController;
use App\Http\Controllers\Api\Admin\AdminPaymentController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\ProductImageController;
use App\Http\Controllers\Api\ProductVariantController;
use App\Http\Controllers\Api\SupplierController;
use App\Http\Controllers\Auth\AuthController;
use App\Models\Product_Variants;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/


Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::middleware('auth:sanctum')->post('/logout', [AuthController::class, 'logout']);

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {

    return $request->user();
});

Route::get('/auth/google', [AuthController::class, 'redirectToGoogle']);

Route::get('/auth/google/callback', [AuthController::class, 'handleGoogleCallBack']);

Route::get('/auth/facebook', [AuthController::class, 'redirectToFacebook']);

Route::get('/auth/facebook/callback', [AuthController::class, 'handelFacebookCallBack']);

Route::get('/suppliers/all', [SupplierController::class, 'index'])->name('suppliers.index');

Route::post('/suppliers/create', [SupplierController::class, 'store'])->name('suppliers.store');

Route::put('/suppliers/{id}', [SupplierController::class, 'update'])->name('suppliers.update');

Route::get('/suppliers/show/{id}', [SupplierController::class, 'show'])->name('suppliers.show');

Route::delete('/suppliers/{id}', [SupplierController::class, 'destroy'])->name('suppliers.destroy');


Route::prefix('categories')->group(function () {

    Route::get('/all', [CategoryController::class, 'index']);
    Route::post('/', [CategoryController::class, 'store']);
    Route::put('/{id}', [CategoryController::class, 'update']);
    Route::get('/{id}', [CategoryController::class, 'show']);
    Route::delete('/{id}', [CategoryController::class, 'destroy']);
});

Route::prefix('product')->group(function () {

    Route::get('/all', [ProductController::class, 'index']);
    Route::post('/create', [ProductController::class, 'store']);
    Route::get('/{id}', [ProductController::class, 'show']);
    Route::put('/update/{id}', [ProductController::class, 'update']);
    Route::delete('/delete/{id}', [ProductController::class, 'destroy']);
});

Route::prefix('variant')->group(function () {

    Route::get('/', [ProductVariantController::class, 'index']);

    Route::post('/', [ProductVariantController::class, 'store']);

    Route::get('/{id}', [ProductVariantController::class, 'show']);

    Route::put('/update/{id}', [ProductVariantController::class, 'update']);

    Route::delete('/delete/{id}', [ProductVariantController::class, 'destroy']);
});


Route::prefix('image')->group(function () {

    Route::get('/', [ProductImageController::class, 'index']);

    Route::post('/', [ProductImageController::class, 'store']);

    Route::get('/{id}', [ProductImageController::class, 'show']);

    Route::put('/update/{id}', [ProductImageController::class, 'update']);

    Route::delete('/delete/{id}', [ProductImageController::class, 'destroy']);
});


Route::middleware('auth:sanctum')->prefix('orders')->group(function () {

    Route::get('/', [OrderController::class, 'index']);
    Route::get('/{id}', [OrderController::class, 'show']);
    Route::post('/create', [OrderController::class, 'store']);
});

Route::middleware('auth:sanctum')->prefix('payments/khqr')->group(function () {

    Route::post('/generate', [PaymentController::class, 'generatePayment'])->name('generate.qr');
    Route::post('/payments/{paymentId}/verify', [PaymentController::class, 'verifyPayment']);
});


Route::middleware(['auth:sanctum'])
    ->prefix('admin')
    ->group(function () {

        Route::get('/orders', [AdminOrderController::class, 'index']);

        Route::get('/orders/statistics', [
            AdminOrderController::class,
            'statistics'
        ]);

        Route::get('/orders/{id}', [
            AdminOrderController::class,
            'show'
        ]);

        Route::patch('/orders/{id}/status', [
            AdminOrderController::class,
            'updateStatus'
        ]);

        Route::post('/orders/{orderId}/confirm-cod-payment', [PaymentController::class, 'confirmCodPayments']);
        
    });

Route::prefix('admin/payments')->group(function () {
    Route::get('/', [AdminPaymentController::class, 'index']);
    Route::get('/statistics', [AdminPaymentController::class, 'statistics']);
    Route::get('/{id}', [AdminPaymentController::class, 'show']);
});

Route::get('/admin/dashboard/statistics', [AdminDashboardController::class, 'statistics']);
Route::get('/admin/dashboard/revenue', [
    AdminDashboardController::class,
    'revenue'
]);
Route::get('/admin/dashboard/order-status', [
    AdminDashboardController::class,
    'orderStatus'
]);

Route::get('/admin/dashboard/payment-methos', [AdminDashboardController::class, 'paymentMethod']);
Route::get('/admin/dashboard/payment-methods', [AdminDashboardController::class, 'paymentMethod']);

Route::get('/admin/dashboard/top-sellings', [AdminDashboardController::class, 'topProducts']);

Route::get('/admin/dashboard/recent-order', [AdminDashboardController::class, 'recentOrder']);