<?php

namespace App\Http\Controllers;

use App\Models\Budget;
use App\Http\Requests\BudgetStoreRequest;
use App\Http\Requests\BudgetUpdateRequest;
use App\Http\Resources\BudgetResource;
use Illuminate\Http\Request;

class BudgetController extends Controller
{
    public function index(Request $request)
    {
        /**
         * @OA\Get(
         *   path="/api/v1/budgets",
         *   tags={"Budgets"},
         *   summary="List budgets",
         *   security={{"bearerAuth":{}}},
         *   @OA\Response(response=200, description="OK", @OA\JsonContent(ref="#/components/schemas/BudgetListEnvelope"))
         * )
         */
        $u = $request->user();
        $items = Budget::where('user_id', $u->id)
            ->orderByDesc('start_date')
            ->paginate(15);
        return response()->json([
            'data' => BudgetResource::collection($items->items()),
            'meta' => [
                'current_page' => $items->currentPage(),
                'per_page' => $items->perPage(),
                'total' => $items->total(),
            ],
            'links' => [
                'next' => $items->nextPageUrl(),
                'prev' => $items->previousPageUrl(),
            ],
        ]);
    }

    /**
     * @OA\Post(
     *   path="/api/v1/budgets",
     *   tags={"Budgets"},
     *   summary="Create budget",
     *   security={{"bearerAuth":{}}},
     *   @OA\RequestBody(required=true, @OA\JsonContent(required={"title","amount"},
     *     @OA\Property(property="title", type="string"),
     *     @OA\Property(property="amount", type="number"),
     *     @OA\Property(property="start_date", type="string", format="date", nullable=true),
     *     @OA\Property(property="end_date", type="string", format="date", nullable=true)
     *   )),
     *   @OA\Response(response=201, description="Created", @OA\JsonContent(ref="#/components/schemas/BudgetEnvelope")),
     *   @OA\Response(response=403, description="Limit reached (non-premium)", @OA\JsonContent(ref="#/components/schemas/Error"))
     * )
     */
    public function store(BudgetStoreRequest $request)
    {
        $u = $request->user();
        if (!$u->is_premium) {
            $count = Budget::where('user_id', $u->id)->count();
            if ($count >= 3) {
                return response()->json([
                    'title' => 'Budget limit reached',
                    'status' => 403,
                    'detail' => 'Upgrade to create more than 3 budgets.'
                ], 403);
            }
        }
        $validated = $request->validated();
        $budget = Budget::create([
            'title' => $validated['title'],
            'amount_limit_cents' => (int) round($validated['amount'] * 100),
            'start_date' => $validated['start_date'] ?? null,
            'end_date' => $validated['end_date'] ?? null,
            'user_id' => $u->id,
        ]);
        return response()->json(['data' => new BudgetResource($budget)], 201);
    }

    /**
     * @OA\Get(
     *   path="/api/v1/budgets/{id}",
     *   tags={"Budgets"},
     *   summary="Get budget",
     *   security={{"bearerAuth":{}}},
     *   @OA\Parameter(name="id", in="path", required=true, @OA\Schema(type="integer")),
     *   @OA\Response(response=200, description="OK", @OA\JsonContent(ref="#/components/schemas/BudgetEnvelope"))
     * )
     */
    public function show($id, Request $request)
    {
        $u = $request->user();
        $budget = Budget::where('user_id', $u->id)->findOrFail($id);
        return response()->json(['data' => new BudgetResource($budget)]);
    }

    /**
     * @OA\Patch(
     *   path="/api/v1/budgets/{id}",
     *   tags={"Budgets"},
     *   summary="Update budget",
     *   security={{"bearerAuth":{}}},
     *   @OA\Parameter(name="id", in="path", required=true, @OA\Schema(type="integer")),
     *   @OA\RequestBody(@OA\JsonContent(
     *     @OA\Property(property="title", type="string"),
     *     @OA\Property(property="amount", type="number"),
     *     @OA\Property(property="start_date", type="string", format="date"),
     *     @OA\Property(property="end_date", type="string", format="date")
     *   )),
     *   @OA\Response(response=200, description="OK", @OA\JsonContent(ref="#/components/schemas/BudgetEnvelope"))
     * )
     */
    public function update($id, BudgetUpdateRequest $request)
    {
        $u = $request->user();
        $budget = Budget::where('user_id', $u->id)->findOrFail($id);
        $validated = $request->validated();
        if (isset($validated['amount'])) {
            $validated['amount_limit_cents'] = (int) round($validated['amount'] * 100);
            unset($validated['amount']);
        }
        $budget->fill($validated)->save();
        return response()->json(['data' => new BudgetResource($budget)]);
    }

    public function destroy($id, Request $request)
    {
        $u = $request->user();
        $budget = Budget::where('user_id', $u->id)->findOrFail($id);
        $budget->delete();
        return response()->json(['data' => ['ok' => true]]);
    }
}
