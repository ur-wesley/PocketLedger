<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class MeController extends Controller
{
    /**
     * @OA\Get(
     *   path="/api/v1/users/me",
     *   tags={"Users"},
     *   summary="Get current user",
     *   security={{"bearerAuth":{}}},
     *   @OA\Response(response=200, description="OK", @OA\JsonContent(ref="#/components/schemas/UserEnvelope"))
     * )
     */
    public function show(Request $request)
    {
        $u = $request->user();
        return response()->json(['data' => [
            'id' => $u->id,
            'name' => $u->name,
            'email' => $u->email,
            'role' => $u->role,
            'is_premium' => (bool) ($u->is_premium ?? false),
        ]]);
    }

    /**
     * @OA\Patch(
     *   path="/api/v1/users/me",
     *   tags={"Users"},
     *   summary="Update current user",
     *   security={{"bearerAuth":{}}},
     *   @OA\RequestBody(required=false, @OA\JsonContent(
     *     @OA\Property(property="name", type="string")
     *   )),
     *   @OA\Response(response=200, description="OK", @OA\JsonContent(ref="#/components/schemas/UserEnvelope"))
     * )
     */
    public function update(Request $request)
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
        ]);
        $u = $request->user();
        $u->fill($validated);
        $u->save();
        return $this->show($request);
    }
}
