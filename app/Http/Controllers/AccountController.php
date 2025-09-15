<?php

namespace App\Http\Controllers;

use App\Models\Account;
use Illuminate\Http\Request;

class AccountController extends Controller
{
    /**
     * @OA\Get(
     *   path="/api/v1/accounts",
     *   tags={"Accounts"},
     *   summary="List accounts",
     *   security={{"bearerAuth":{}}},
     *   @OA\Response(response=200, description="OK", @OA\JsonContent(ref="#/components/schemas/AccountListEnvelope"))
     * )
     */
    public function index(Request $request)
    {
        $u = $request->user();
        return response()->json(['data' => Account::where('user_id', $u->id)->orderBy('name')->get()]);
    }

    /**
     * @OA\Post(
     *   path="/api/v1/accounts",
     *   tags={"Accounts"},
     *   summary="Create account",
     *   security={{"bearerAuth":{}}},
     *   @OA\RequestBody(required=true, @OA\JsonContent(required={"name"},
     *     @OA\Property(property="name", type="string"),
     *     @OA\Property(property="currency", type="string", example="EUR")
     *   )),
     *   @OA\Response(response=201, description="Created", @OA\JsonContent(ref="#/components/schemas/AccountEnvelope")),
     *   @OA\Response(response=402, description="Payment Required", @OA\JsonContent(ref="#/components/schemas/Error"))
     * )
     */
    public function store(Request $request)
    {
        $u = $request->user();
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'currency' => ['sometimes', 'string', 'size:3']
        ]);
        $count = Account::where('user_id', $u->id)->count();
        if ($count >= 1 && !$u->is_premium) {
            return response()->json(['title' => 'Premium required for multiple accounts', 'status' => 402], 402);
        }
        $acc = Account::create([
            'name' => $data['name'],
            'currency' => strtoupper($data['currency'] ?? 'EUR'),
            'user_id' => $u->id,
        ]);
        return response()->json(['data' => $acc], 201);
    }

    /**
     * @OA\Patch(
     *   path="/api/v1/accounts/{id}",
     *   tags={"Accounts"},
     *   summary="Update account",
     *   security={{"bearerAuth":{}}},
     *   @OA\Parameter(name="id", in="path", required=true, @OA\Schema(type="integer")),
     *   @OA\RequestBody(@OA\JsonContent(
     *     @OA\Property(property="name", type="string"),
     *     @OA\Property(property="currency", type="string", example="USD")
     *   )),
     *   @OA\Response(response=200, description="OK", @OA\JsonContent(ref="#/components/schemas/AccountEnvelope"))
     * )
     */
    public function update($id, Request $request)
    {
        $u = $request->user();
        $acc = Account::where('user_id', $u->id)->findOrFail($id);
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:100'],
            'currency' => ['sometimes', 'string', 'size:3']
        ]);
        $acc->fill($data)->save();
        return response()->json(['data' => $acc]);
    }

    /**
     * @OA\Delete(
     *   path="/api/v1/accounts/{id}",
     *   tags={"Accounts"},
     *   summary="Delete account",
     *   security={{"bearerAuth":{}}},
     *   @OA\Parameter(name="id", in="path", required=true, @OA\Schema(type="integer")),
     *   @OA\Response(response=200, description="OK", @OA\JsonContent(ref="#/components/schemas/OkEnvelope"))
     * )
     */
    public function destroy($id, Request $request)
    {
        $u = $request->user();
        $acc = Account::where('user_id', $u->id)->findOrFail($id);
        $acc->delete();
        return response()->json(['data' => ['ok' => true]]);
    }
}
