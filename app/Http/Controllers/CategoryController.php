<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Http\Requests\CategoryStoreRequest;
use App\Http\Requests\CategoryUpdateRequest;
use App\Http\Resources\CategoryResource;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CategoryController extends Controller
{
    public function index(Request $request)
    {
    /**
     * @OA\Get(
     *   path="/api/v1/categories",
     *   tags={"Categories"},
     *   summary="List categories",
     *   security={{"bearerAuth":{}}},
     *   @OA\Response(response=200, description="OK", @OA\JsonContent(ref="#/components/schemas/CategoryListEnvelope"))
     * )
     */
        $categories = Category::query()
            ->where('user_id', $request->user()->id)
            ->orderBy('name')
            ->paginate(15);
        return response()->json([
            'data' => CategoryResource::collection($categories->items()),
            'meta' => [
                'current_page' => $categories->currentPage(),
                'per_page' => $categories->perPage(),
                'total' => $categories->total(),
            ],
            'links' => [
                'next' => $categories->nextPageUrl(),
                'prev' => $categories->previousPageUrl(),
            ],
        ]);
    }

    /**
     * @OA\Post(
     *   path="/api/v1/categories",
     *   tags={"Categories"},
     *   summary="Create category",
     *   security={{"bearerAuth":{}}},
     *   @OA\RequestBody(required=true, @OA\JsonContent(required={"name"},
     *     @OA\Property(property="name", type="string"),
     *     @OA\Property(property="description", type="string", nullable=true)
     *   )),
     *   @OA\Response(response=201, description="Created", @OA\JsonContent(ref="#/components/schemas/CategoryEnvelope"))
     * )
     */
    public function store(CategoryStoreRequest $request)
    {
        $u = $request->user();
        $validated = $request->validated();
        $category = Category::create([
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'user_id' => $u->id,
        ]);
        return response()->json(['data' => new CategoryResource($category)], 201);
    }

    /**
     * @OA\Patch(
     *   path="/api/v1/categories/{id}",
     *   tags={"Categories"},
     *   summary="Update category",
     *   security={{"bearerAuth":{}}},
     *   @OA\Parameter(name="id", in="path", required=true, @OA\Schema(type="integer")),
     *   @OA\RequestBody(required=false, @OA\JsonContent(
     *     @OA\Property(property="name", type="string"),
     *     @OA\Property(property="description", type="string", nullable=true)
     *   )),
     *   @OA\Response(response=200, description="OK", @OA\JsonContent(ref="#/components/schemas/CategoryEnvelope"))
     * )
     */
    public function update($id, CategoryUpdateRequest $request)
    {
        $u = $request->user();
        $category = Category::where('user_id', $u->id)->findOrFail($id);
        $validated = $request->validated();
        $category->fill($validated)->save();
        return response()->json(['data' => new CategoryResource($category)]);
    }

    public function destroy($id, Request $request)
    {
        $u = $request->user();
        $category = Category::where('user_id', $u->id)->findOrFail($id);
        $category->delete();
        return response()->json(['data' => ['ok' => true]]);
    }
}
