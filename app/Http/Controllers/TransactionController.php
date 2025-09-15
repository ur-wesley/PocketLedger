<?php

namespace App\Http\Controllers;

use App\Http\Requests\TransactionStoreRequest;
use App\Http\Requests\TransactionUpdateRequest;
use App\Http\Resources\TransactionResource;
use App\Models\Transaction;
use Illuminate\Http\Request;

class TransactionController extends Controller
{
    /**
     * @OA\Get(
     *   path="/api/v1/transactions",
     *   tags={"Transactions"},
     *   summary="List transactions",
     *   security={{"bearerAuth":{}}},
     *   @OA\Parameter(name="budget_id", in="query", @OA\Schema(type="integer")),
     *   @OA\Parameter(name="category_id", in="query", @OA\Schema(type="integer")),
     *   @OA\Parameter(name="date_from", in="query", @OA\Schema(type="string", format="date")),
     *   @OA\Parameter(name="date_to", in="query", @OA\Schema(type="string", format="date")),
     *   @OA\Parameter(name="recurring", in="query", @OA\Schema(type="boolean")),
     *   @OA\Parameter(name="sort", in="query", @OA\Schema(type="string", example="-date,amount_cents")),
     *   @OA\Response(response=200, description="OK", @OA\JsonContent(ref="#/components/schemas/TransactionListEnvelope"))
     * )
     */
    public function index(Request $request)
    {
        $u = $request->user();
        $q = Transaction::query()->where('user_id', $u->id);

        if ($request->filled('budget_id')) {
            $q->where('budget_id', $request->integer('budget_id'));
        }
        if ($request->filled('category_id')) {
            $q->where('category_id', $request->integer('category_id'));
        }
        if ($request->filled('date_from')) {
            $q->where('date', '>=', $request->date('date_from'));
        }
        if ($request->filled('date_to')) {
            $q->where('date', '<=', $request->date('date_to'));
        }
        if ($request->has('recurring')) {
            $want = filter_var($request->query('recurring'), FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
            if ($want === true) {
                $q->whereNotNull('recurring_interval');
            }
            if ($want === false) {
                $q->whereNull('recurring_interval');
            }
        }

        $sort = $request->string('sort', '-date');
        foreach (explode(',', $sort) as $part) {
            $dir = str_starts_with($part, '-') ? 'desc' : 'asc';
            $col = ltrim($part, '-');
            if (in_array($col, ['date', 'amount_cents'])) {
                $q->orderBy($col, $dir);
            }
        }

        $dateFrom = $request->date('date_from') ?? now()->subMonth();
        $dateTo = $request->date('date_to') ?? now();
        $items = $q->paginate(15);
        $base = collect($items->items());
        $expanded = $this->expandRecurring($base, $dateFrom, $dateTo, $request->string('sort', '-date'));

        return response()->json([
            'data' => TransactionResource::collection($expanded['collection']),
            'meta' => [
                'current_page' => $items->currentPage(),
                'per_page' => $items->perPage(),
                'total' => $items->total(),
                'expanded_count' => $expanded['count_generated'],
            ],
            'links' => [
                'next' => $items->nextPageUrl(),
                'prev' => $items->previousPageUrl(),
            ],
        ]);
    }

    private function expandRecurring($collection, $dateFrom, $dateTo, string $sort)
    {
        $result = [];
        $generated = 0;
        foreach ($collection as $tx) {
            $result[] = $tx;
            if (!$tx->recurring_interval) {
                continue;
            }
            $cursor = $tx->date?->copy();
            $loopGuard = 0;
            while ($cursor) {
                $next = match ($tx->recurring_interval) {
                    'weekly' => $cursor->copy()->addWeek(),
                    'monthly' => $cursor->copy()->addMonth(),
                    'yearly' => $cursor->copy()->addYear(),
                    default => null,
                };
                if (!$next) {
                    break;
                }
                if ($next->gt($dateTo)) {
                    break;
                }
                if ($next->lt($dateFrom)) {
                    $cursor = $next;
                    continue;
                }
                $clone = $tx->replicate();
                $clone->id = $tx->id;
                $clone->date = $next;
                $clone->setAttribute('is_generated', true);
                $result[] = $clone;
                $generated++;
                $cursor = $next;
                $loopGuard++;
                if ($loopGuard > 100 || count($result) > 500) {
                    break;
                }
            }
        }
        $primarySort = explode(',', $sort)[0];
        $dir = str_starts_with($primarySort, '-') ? 'desc' : 'asc';
        $sorted = collect($result)->sortBy(fn($t) => $t->date, descending: $dir === 'desc')->values();
        return ['collection' => $sorted, 'count_generated' => $generated];
    }

    /**
     * @OA\Post(
     *   path="/api/v1/transactions",
     *   tags={"Transactions"},
     *   summary="Create transaction",
     *   security={{"bearerAuth":{}}},
     *   @OA\RequestBody(required=true, @OA\JsonContent(required={"amount","date","account_id"},
     *     @OA\Property(property="amount", type="number"),
     *     @OA\Property(property="description", type="string", nullable=true),
     *     @OA\Property(property="date", type="string", format="date"),
     *     @OA\Property(property="budget_id", type="integer", nullable=true),
     *     @OA\Property(property="category_id", type="integer", nullable=true),
     *     @OA\Property(property="account_id", type="integer"),
     *     @OA\Property(property="recurring_interval", type="string", enum={"monthly","weekly","yearly"}, nullable=true)
     *   )),
     *   @OA\Response(response=201, description="Created", @OA\JsonContent(ref="#/components/schemas/TransactionEnvelope"))
     * )
     */
    public function store(TransactionStoreRequest $request)
    {
        $u = $request->user();
        $validated = $request->validated();

        if (!empty($validated['recurring_interval']) && !$u->is_premium) {
            return response()->json(['title' => 'Premium required', 'status' => 402], 402);
        }
        if (isset($validated['budget_id']) && !\App\Models\Budget::where('id', (int) $validated['budget_id'])->where('user_id', $u->id)->exists()) {
            abort(404);
        }
        if (isset($validated['account_id']) && !\App\Models\Account::where('id', (int) $validated['account_id'])->where('user_id', $u->id)->exists()) {
            abort(404);
        }
        if (array_key_exists('category_id', $validated) && !is_null($validated['category_id']) && !\App\Models\Category::where('id', (int) $validated['category_id'])->where('user_id', $u->id)->exists()) {
            abort(404);
        }

        $tx = new Transaction();
        $tx->user_id = $u->id;
        $tx->amount_cents = (int) round($validated['amount'] * 100);
        $tx->description = $validated['description'] ?? null;
        $tx->date = $validated['date'];
        $tx->budget_id = $validated['budget_id'] ?? null;
        $tx->category_id = $validated['category_id'] ?? null;
        $tx->account_id = $validated['account_id'];
        $tx->recurring_interval = $validated['recurring_interval'] ?? null;
        $tx->save();

        return response()->json(['data' => new TransactionResource($tx)], 201);
    }

    /**
     * @OA\Patch(
     *   path="/api/v1/transactions/{id}",
     *   tags={"Transactions"},
     *   summary="Update transaction",
     *   security={{"bearerAuth":{}}},
     *   @OA\Parameter(name="id", in="path", required=true, @OA\Schema(type="integer")),
     *   @OA\RequestBody(@OA\JsonContent(
     *     @OA\Property(property="amount", type="number"),
     *     @OA\Property(property="description", type="string"),
     *     @OA\Property(property="date", type="string", format="date"),
     *     @OA\Property(property="budget_id", type="integer"),
     *     @OA\Property(property="category_id", type="integer", nullable=true),
     *     @OA\Property(property="recurring_interval", type="string", enum={"monthly","weekly","yearly"}, nullable=true)
     *   )),
     *   @OA\Response(response=200, description="OK", @OA\JsonContent(ref="#/components/schemas/TransactionEnvelope"))
     * )
     */
    public function update($id, TransactionUpdateRequest $request)
    {
        $u = $request->user();
        $tx = Transaction::where('user_id', $u->id)->findOrFail($id);
        $validated = $request->validated();

        if (isset($validated['amount'])) {
            $validated['amount_cents'] = (int) round($validated['amount'] * 100);
            unset($validated['amount']);
        }
        if (!empty($validated['recurring_interval']) && !$u->is_premium) {
            return response()->json(['title' => 'Premium required', 'status' => 402], 402);
        }
        if (isset($validated['budget_id']) && !\App\Models\Budget::where('id', (int) $validated['budget_id'])->where('user_id', $u->id)->exists()) {
            abort(404);
        }
        if (isset($validated['account_id']) && !\App\Models\Account::where('id', (int) $validated['account_id'])->where('user_id', $u->id)->exists()) {
            abort(404);
        }
        if (array_key_exists('category_id', $validated) && !is_null($validated['category_id']) && !\App\Models\Category::where('id', (int) $validated['category_id'])->where('user_id', $u->id)->exists()) {
            abort(404);
        }

        $tx->fill($validated)->save();
        return response()->json(['data' => new TransactionResource($tx)]);
    }

    public function destroy($id, Request $request)
    {
        $u = $request->user();
        $tx = Transaction::where('user_id', $u->id)->findOrFail($id);
        $tx->delete();
        return response()->json(['data' => ['ok' => true]]);
    }
}
