<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
  /**
   * @OA\Get(
   *   path="/api/v1/admin/users",
   *   tags={"Admin"},
   *   summary="List users with resource counts",
   *   security={{"bearerAuth":{}}},
   *   @OA\Response(response=200, description="OK", @OA\JsonContent(ref="#/components/schemas/AdminUserListEnvelope")),
   *   @OA\Response(response=403, description="Forbidden", @OA\JsonContent(ref="#/components/schemas/Error"))
   * )
   */
  public function users(Request $request)
  {
    $auth = $request->user();
    if (!$auth || $auth->role !== 'admin') {
      return response()->json(['title' => 'Forbidden', 'status' => 403], 403);
    }
    $rows = User::query()->withCount(['budgets', 'transactions'])->get();
    $accountCounts = DB::table('accounts')
      ->selectRaw('user_id, COUNT(*) as c')
      ->groupBy('user_id')
      ->pluck('c', 'user_id');
    $data = $rows->map(function ($u) use ($accountCounts) {
      return [
        'id' => $u->id,
        'name' => $u->name,
        'email' => $u->email,
        'role' => $u->role,
        'is_premium' => (bool) $u->is_premium,
        'budgets_count' => $u->budgets_count ?? 0,
        'accounts_count' => (int) ($accountCounts[$u->id] ?? 0),
        'transactions_count' => $u->transactions_count ?? 0,
      ];
    });
    return response()->json(['data' => $data]);
  }
}
