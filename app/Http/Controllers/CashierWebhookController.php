<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Laravel\Cashier\Http\Controllers\WebhookController as CashierBase;
use App\Models\User;

class CashierWebhookController extends CashierBase
{
    /**
     * @OA\Post(
     *   path="/api/v1/stripe/webhook",
     *   tags={"Webhooks"},
     *   summary="Stripe webhook (Cashier)",
     *   @OA\Response(response=200, description="OK", @OA\JsonContent(ref="#/components/schemas/OkEnvelope"))
     * )
     */
    /**
     * Handle a Stripe webhook call.
     */
    public function handleWebhook(Request $request)
    {
        $response = parent::handleWebhook($request);

        try {
            $payload = $request->all();
            $type = $payload['type'] ?? null;
            if (in_array($type, ['customer.subscription.updated', 'customer.subscription.created', 'customer.subscription.deleted'])) {
                $object = $payload['data']['object'] ?? [];
                $userId = (int)($object['metadata']['user_id'] ?? 0);
                if ($userId) {
                    $active = ($object['status'] ?? '') === 'active';
                    if ($type === 'customer.subscription.deleted') {
                        $active = false;
                    }
                    User::where('id', $userId)->update(['is_premium' => $active]);
                }
            }
        } catch (\Throwable $e) {
            // ignore
        }

        return $response;
    }

    public function __invoke(Request $request)
    {
        return $this->handleWebhook($request);
    }
}
