<?php

namespace App\Http\Controllers;

use App\Models\Subscription;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Stripe\Webhook;

class StripeWebhookController extends Controller
{
    /**
     * @OA\Post(
     *   path="/api/v1/stripe/webhook",
     *   tags={"Webhooks"},
     *   summary="Stripe webhook",
     *   @OA\Response(response=200, description="OK", @OA\JsonContent(ref="#/components/schemas/OkEnvelope"))
     * )
     */
    public function handle(Request $request)
    {
        $payload = $request->getContent();
        $sigHeader = $request->header('Stripe-Signature');
        $secret = env('STRIPE_WEBHOOK_SECRET');

        try {
            $event = Webhook::constructEvent($payload, $sigHeader, $secret);
        } catch (\Throwable $e) {
            return response('Invalid signature', 400);
        }

        switch ($event->type) {
            case 'checkout.session.completed':
                $session = $event->data->object;
                $userId = (int) ($session->metadata['user_id'] ?? 0);
                break;
            case 'customer.subscription.updated':
            case 'customer.subscription.created':
                $sub = $event->data->object;
                $userId = (int) ($sub->metadata['user_id'] ?? 0);
                if ($userId > 0) {
                    Subscription::updateOrCreate(
                        ['user_id' => $userId],
                        [
                            'stripe_subscription_id' => $sub->id,
                            'status' => $sub->status,
                            'plan' => $sub->items->data[0]->price->id ?? 'unknown',
                            'valid_until' => isset($sub->current_period_end) ? date('Y-m-d', $sub->current_period_end) : null,
                        ]
                    );
                    User::where('id', $userId)->update(['is_premium' => $sub->status === 'active']);
                }
                break;
            case 'customer.subscription.deleted':
                $sub = $event->data->object;
                Subscription::where('stripe_subscription_id', $sub->id)->update(['status' => 'canceled']);
                if (isset($sub->metadata['user_id'])) {
                    User::where('id', (int) $sub->metadata['user_id'])->update(['is_premium' => false]);
                }
                break;
            default:
                Log::info('Unhandled Stripe event', ['type' => $event->type]);
        }

        return response()->json(['data' => ['ok' => true]]);
    }
}
