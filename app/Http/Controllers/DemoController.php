<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class DemoController extends Controller
{
    /**
     * @OA\Get(
     *   path="/api/v1/demo/budgets",
     *   tags={"Demo"},
     *   summary="Demo budgets (guest)",
     *   @OA\Response(response=200, description="OK", @OA\JsonContent(ref="#/components/schemas/BudgetListEnvelope"))
     * )
     */
    public function budgets()
    {
        return response()->json([
            'data' => [
                ['id' => 1, 'title' => 'Sample Budget', 'amount_limit_cents' => 500000, 'start_date' => '2025-01-01', 'end_date' => '2025-12-31'],
            ],
        ]);
    }

    /**
     * @OA\Post(
     *   path="/api/v1/demo/transactions",
     *   tags={"Demo"},
     *   summary="Demo create transaction (echo only)",
     *   @OA\RequestBody(required=true, @OA\JsonContent(required={"amount","description","date"},
     *     @OA\Property(property="amount", type="number"),
     *     @OA\Property(property="description", type="string"),
     *     @OA\Property(property="date", type="string", format="date")
     *   )),
     *   @OA\Response(response=201, description="Created", @OA\JsonContent(ref="#/components/schemas/TransactionEnvelope"))
     * )
     */
    public function createTransaction(Request $request)
    {
        $validated = $request->validate([
        'amount' => ['required', 'numeric', 'not_in:0'],
            'description' => ['required', 'string', 'max:255'],
            'date' => ['required', 'date'],
        ]);
        return response()->json([
            'data' => [
                'amount_cents' => (int) round($validated['amount'] * 100),
                'description' => $validated['description'],
                'date' => $validated['date'],
                'demo' => true,
            ],
        ], 201);
    }
}
