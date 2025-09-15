<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use Illuminate\Http\Request;

class StatisticsController extends Controller
{
    private function requirePremium($user)
    {
        if (!$user->is_premium) {
            abort(response()->json(['title' => 'Premium required', 'status' => 402], 402));
        }
    }

    /**
     * @OA\Get(
     *   path="/api/v1/statistics/overview",
     *   tags={"Statistics"},
     *   security={{"bearerAuth":{}}},
     *   summary="Overview totals",
     *   @OA\Response(response=200, description="OK", @OA\JsonContent(type="object",
     *     @OA\Property(property="data", type="object",
     *       @OA\Property(property="net_cents", type="integer"),
     *       @OA\Property(property="income_cents", type="integer"),
     *       @OA\Property(property="expense_cents", type="integer")
     *     )
     *   )),
     * )
     */
    public function overview(Request $request)
    {
        $u = $request->user();
        $sum = Transaction::where('user_id', $u->id)->sum('amount_cents');
        $income = Transaction::where('user_id', $u->id)->where('amount_cents', '>', 0)->sum('amount_cents');
        $expense = Transaction::where('user_id', $u->id)->where('amount_cents', '<', 0)->sum('amount_cents');
        return response()->json(['data' => [
            'net_cents' => (int) $sum,
            'income_cents' => (int) $income,
            'expense_cents' => (int) $expense,
        ]]);
    }

    /**
     * @OA\Get(
     *   path="/api/v1/statistics/categories",
     *   tags={"Statistics"},
     *   security={{"bearerAuth":{}}},
     *   summary="Totals grouped by category (premium)",
     *   @OA\Response(response=200, description="OK", @OA\JsonContent(type="object",
     *     @OA\Property(property="data", type="array", @OA\Items(type="object",
     *       @OA\Property(property="category_id", type="integer", nullable=true),
     *       @OA\Property(property="total_cents", type="integer")
     *     ))
     *   )),
     *   @OA\Response(response=402, description="Payment Required", @OA\JsonContent(ref="#/components/schemas/Error"))
     * )
     */
    public function byCategory(Request $request)
    {
        $u = $request->user();
        $this->requirePremium($u);
        $rows = Transaction::selectRaw('category_id, SUM(amount_cents) as total_cents')
            ->where('user_id', $u->id)
            ->groupBy('category_id')
            ->get();
        return response()->json(['data' => $rows]);
    }

    /**
     * @OA\Get(
     *   path="/api/v1/statistics/trends",
     *   tags={"Statistics"},
     *   security={{"bearerAuth":{}}},
     *   summary="Monthly trends (premium)",
     *   @OA\Response(response=200, description="OK", @OA\JsonContent(type="object",
     *     @OA\Property(property="data", type="array", @OA\Items(type="object",
     *       @OA\Property(property="period", type="string"),
     *       @OA\Property(property="total_cents", type="integer")
     *     ))
     *   )),
     *   @OA\Response(response=402, description="Payment Required", @OA\JsonContent(ref="#/components/schemas/Error"))
     * )
     */
    public function trends(Request $request)
    {
        $u = $request->user();
        $this->requirePremium($u);
        $rows = Transaction::selectRaw("strftime('%Y-%m', date) as period, SUM(amount_cents) as total_cents")
            ->where('user_id', $u->id)
            ->groupBy('period')
            ->orderBy('period')
            ->get();
        return response()->json(['data' => $rows]);
    }
}
