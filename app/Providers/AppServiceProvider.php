<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Stripe\StripeClient;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(StripeClient::class, function () {
            return new StripeClient(config('services.stripe.secret'));
        });
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        if (config('app.env') !== 'production' && config('l5-swagger.defaults.generate_always') || env('L5_SWAGGER_GENERATE_ALWAYS')) {
            try {
                if (class_exists(\L5Swagger\L5SwaggerServiceProvider::class)) {
                    \Artisan::call('l5-swagger:generate');
                }
            } catch (\Throwable $e) {
                logger()->warning('Swagger generation failed', ['error' => $e->getMessage()]);
            }
        }
    }
}
