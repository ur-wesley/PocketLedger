<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ExportController extends Controller
{
    /**
     * @OA\Get(
     *   path="/api/v1/export/transactions",
     *   tags={"Export"},
     *   security={{"bearerAuth":{}}},
     *   summary="Export transactions as CSV",
     *   @OA\Response(
     *     response=200,
     *     description="CSV stream",
     *     @OA\Header(header="Content-Type", @OA\Schema(type="string", example="text/csv"))
     *   ),
     *   @OA\Response(response=402, description="Payment Required", @OA\JsonContent(ref="#/components/schemas/Error"))
     * )
     */
    public function transactions(Request $request)
    {
        $u = $request->user();
        if (!$u->is_premium) {
            return response()->json(['title' => 'Premium required', 'status' => 402], 402);
        }

        $response = new StreamedResponse(function () use ($u) {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['id','date','description','amount_cents','category_id','budget_id']);
            Transaction::where('user_id', $u->id)->orderBy('date')->chunk(500, function ($chunk) use ($out) {
                foreach ($chunk as $t) {
                    fputcsv($out, [$t->id, $t->date?->toDateString(), $t->description, $t->amount_cents, $t->category_id, $t->budget_id]);
                }
            });
            fclose($out);
        });
        $response->headers->set('Content-Type', 'text/csv');
        $response->headers->set('Content-Disposition', 'attachment; filename="transactions.csv"');
        return $response;
    }
}
