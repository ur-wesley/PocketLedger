<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Laravel\Cashier\Subscription as CashierSubscription;

class SubscriptionController extends Controller
{

    /**
     * @OA\Post(
     *   path="/api/v1/subscriptions/create",
     *   tags={"Subscriptions"},
     *   summary="Create subscription (Stripe Checkout)",
     *   security={{"bearerAuth":{}}},
     *   @OA\RequestBody(required=true, @OA\JsonContent(required={"plan"},
     *     @OA\Property(property="plan", type="string", example="basic_monthly")
     *   )),
     *   @OA\Response(response=200, description="OK", @OA\JsonContent(ref="#/components/schemas/CheckoutEnvelope"))
     * )
     */
    public function create(Request $request)
    {
        $user = $request->user();
        $validated = $request->validate([
            'plan' => ['required', 'string']
        ]);
        $priceId = match ($validated['plan']) {
            'basic_monthly' => env('STRIPE_PRICE_BASIC_MONTHLY'),
            default => null,
        };
        if (!$priceId) {
            return response()->json(['title' => 'Invalid plan', 'status' => 422], 422);
        }
        $checkout = $user->newSubscription('default', $priceId)->checkout([
            'success_url' => rtrim(env('FRONTEND_URL', ''), '/') . '/billing/success?session_id={CHECKOUT_SESSION_ID}',
            'cancel_url' => rtrim(env('FRONTEND_URL', ''), '/') . '/billing/cancel',
        ]);
        return response()->json(['data' => ['id' => $checkout->id, 'url' => $checkout->url]]);
    }

    /**
     * @OA\Get(
     *   path="/api/v1/subscriptions/status",
     *   tags={"Subscriptions"},
     *   summary="Get subscription status",
     *   security={{"bearerAuth":{}}},
     *   @OA\Response(response=200, description="OK", @OA\JsonContent(ref="#/components/schemas/SubscriptionEnvelope"))
     * )
     */
    public function status(Request $request)
    {
        $user = $request->user();
        $subscription = $user->subscription('default');
        if (!$subscription) {
            return response()->json(['data' => null]);
        }
        return response()->json(['data' => [
            'stripe_id' => $subscription->stripe_id,
            'stripe_status' => $subscription->stripe_status,
            'stripe_price' => $subscription->stripe_price,
            'ends_at' => optional($subscription->ends_at)?->toIso8601String(),
            'on_trial' => $subscription->onTrial(),
            'canceled' => $subscription->canceled(),
            'active' => $subscription->active(),
        ]]);
    }

    /**
     * @OA\Post(
     *   path="/api/v1/subscriptions/cancel",
     *   tags={"Subscriptions"},
     *   summary="Cancel subscription",
     *   security={{"bearerAuth":{}}},
     *   @OA\Response(response=200, description="OK", @OA\JsonContent(ref="#/components/schemas/SubscriptionEnvelope"))
     * )
     */
    public function cancel(Request $request)
    {
        $user = $request->user();
        $subscription = $user->subscription('default');
        if (!$subscription) {
            return response()->json(['title' => 'No active subscription', 'status' => 404], 404);
        }
        $subscription->cancel();
        return response()->json(['data' => [
            'stripe_id' => $subscription->stripe_id,
            'stripe_status' => $subscription->stripe_status,
            'stripe_price' => $subscription->stripe_price,
            'ends_at' => optional($subscription->ends_at)?->toIso8601String(),
            'on_trial' => $subscription->onTrial(),
            'canceled' => $subscription->canceled(),
            'active' => $subscription->active(),
        ]]);
    }

    /**
     * @OA\Get(
     *   path="/api/v1/subscriptions/portal",
     *   tags={"Subscriptions"},
     *   summary="Get Stripe Billing Portal URL",
     *   security={{"bearerAuth":{}}},
     *   @OA\Response(response=200, description="OK", @OA\JsonContent(
     *       @OA\Property(property="data", type="object",
     *           @OA\Property(property="url", type="string")
     *       )
     *   )),
     *   @OA\Response(response=404, description="No active subscription", @OA\JsonContent(ref="#/components/schemas/Error"))
     * )
     */
    public function portal(Request $request)
    {
        $user = $request->user();
        if (!$user->hasStripeId()) {
            return response()->json(['title' => 'No customer', 'status' => 404, 'detail' => 'User is not a Stripe customer.'], 404);
        }
        if (!$user->subscribed('default')) {
            return response()->json(['title' => 'No active subscription', 'status' => 404], 404);
        }
        $returnUrl = rtrim(env('FRONTEND_URL', ''), '/') . '/billing';
        $portalUrl = $user->redirectToBillingPortal($returnUrl)->getTargetUrl();
        return response()->json(['data' => ['url' => $portalUrl]]);
    }
}
