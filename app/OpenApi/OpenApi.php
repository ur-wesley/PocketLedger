<?php

namespace App\OpenApi;

/**
 * @OA\Info(title="Budget Planner API", version="1.0.0")
 * @OA\Server(url="/")
 * @OA\SecurityScheme(
 *     securityScheme="bearerAuth",
 *     type="http",
 *     scheme="bearer",
 *     bearerFormat="Token"
 * )
 *
 * @OA\Tag(name="Auth")
 * @OA\Tag(name="Users")
 * @OA\Tag(name="Categories")
 * @OA\Tag(name="Budgets")
 * @OA\Tag(name="Accounts")
 * @OA\Tag(name="Transactions")
 * @OA\Tag(name="Statistics")
 * @OA\Tag(name="Export")
 * @OA\Tag(name="Subscriptions")
 * @OA\Tag(name="Demo")
 * @OA\Tag(name="Webhooks")
 * @OA\Tag(name="Admin")
 *
 * @OA\Schema(
 *   schema="User",
 *   type="object",
 *   @OA\Property(property="id", type="integer"),
 *   @OA\Property(property="name", type="string"),
 *   @OA\Property(property="email", type="string"),
 *   @OA\Property(property="role", type="string", enum={"guest","customer","admin"}),
 *   @OA\Property(property="is_premium", type="boolean")
 * )
 *
 * @OA\Schema(
 *   schema="AdminUserStats",
 *   type="object",
 *   @OA\Property(property="id", type="integer"),
 *   @OA\Property(property="name", type="string"),
 *   @OA\Property(property="email", type="string"),
 *   @OA\Property(property="role", type="string"),
 *   @OA\Property(property="is_premium", type="boolean"),
 *   @OA\Property(property="budgets_count", type="integer"),
 *   @OA\Property(property="accounts_count", type="integer"),
 *   @OA\Property(property="transactions_count", type="integer")
 * )
 * @OA\Schema(
 *   schema="AdminUserListEnvelope",
 *   type="object",
 *   @OA\Property(property="data", type="array", @OA\Items(ref="#/components/schemas/AdminUserStats"))
 * )
 *
 * @OA\Schema(
 *   schema="Category",
 *   type="object",
 *   @OA\Property(property="id", type="integer"),
 *   @OA\Property(property="name", type="string"),
 *   @OA\Property(property="description", type="string", nullable=true),
 *   @OA\Property(property="is_income", type="boolean")
 * )
 *
 * @OA\Schema(
 *   schema="Budget",
 *   type="object",
 *   @OA\Property(property="id", type="integer"),
 *   @OA\Property(property="title", type="string"),
 *   @OA\Property(property="amount_limit_cents", type="integer"),
 *   @OA\Property(property="amount_limit", type="string"),
 *   @OA\Property(property="start_date", type="string", format="date"),
 *   @OA\Property(property="end_date", type="string", format="date")
 * )
 *
 * @OA\Schema(
 *   schema="Transaction",
 *   type="object",
 *   @OA\Property(property="id", type="integer"),
 *   @OA\Property(property="amount_cents", type="integer"),
 *   @OA\Property(property="amount", type="string"),
 *   @OA\Property(property="description", type="string"),
 *   @OA\Property(property="date", type="string", format="date"),
 *   @OA\Property(property="category_id", type="integer", nullable=true),
 *   @OA\Property(property="budget_id", type="integer"),
 *   @OA\Property(property="account_id", type="integer")
 * )

 * @OA\Schema(
 *   schema="Account",
 *   type="object",
 *   @OA\Property(property="id", type="integer"),
 *   @OA\Property(property="name", type="string"),
 *   @OA\Property(property="currency", type="string"),
 *   @OA\Property(property="user_id", type="integer")
 * )
 *
 *
 * @OA\Schema(
 *   schema="Subscription",
 *   type="object",
 *   @OA\Property(property="id", type="integer"),
 *   @OA\Property(property="user_id", type="integer"),
 *   @OA\Property(property="type", type="string", example="default"),
 *   @OA\Property(property="stripe_id", type="string"),
 *   @OA\Property(property="stripe_status", type="string"),
 *   @OA\Property(property="stripe_price", type="string", nullable=true),
 *   @OA\Property(property="quantity", type="integer", nullable=true),
 *   @OA\Property(property="trial_ends_at", type="string", format="date-time", nullable=true),
 *   @OA\Property(property="ends_at", type="string", format="date-time", nullable=true)
 * )
 *
 * @OA\Schema(
 *   schema="Error",
 *   type="object",
 *   @OA\Property(property="type", type="string"),
 *   @OA\Property(property="title", type="string"),
 *   @OA\Property(property="status", type="integer"),
 *   @OA\Property(property="detail", type="string"),
 *   @OA\Property(property="errors", type="object", additionalProperties=true, nullable=true)
 * )
 *
 * @OA\Schema(
 *   schema="PageMeta",
 *   type="object",
 *   @OA\Property(property="current_page", type="integer"),
 *   @OA\Property(property="per_page", type="integer"),
 *   @OA\Property(property="total", type="integer")
 * )
 *
 * @OA\Schema(
 *   schema="PageLinks",
 *   type="object",
 *   @OA\Property(property="next", type="string", nullable=true),
 *   @OA\Property(property="prev", type="string", nullable=true)
 * )
 *
 * @OA\Schema(
 *   schema="OkEnvelope",
 *   type="object",
 *   @OA\Property(property="data", type="object",
 *     @OA\Property(property="ok", type="boolean")
 *   )
 * )
 *
 * @OA\Schema(
 *   schema="AuthRegisterEnvelope",
 *   type="object",
 *   @OA\Property(property="data", type="object",
 *     @OA\Property(property="token", type="string"),
 *     @OA\Property(property="user", ref="#/components/schemas/User")
 *   )
 * )
 *
 * @OA\Schema(
 *   schema="AuthLoginEnvelope",
 *   type="object",
 *   @OA\Property(property="data", type="object",
 *     @OA\Property(property="token", type="string")
 *   )
 * )
 *
 * @OA\Schema(
 *   schema="UserEnvelope",
 *   type="object",
 *   @OA\Property(property="data", ref="#/components/schemas/User")
 * )
 *
 * @OA\Schema(
 *   schema="CategoryEnvelope",
 *   type="object",
 *   @OA\Property(property="data", ref="#/components/schemas/Category")
 * )
 * @OA\Schema(
 *   schema="CategoryListEnvelope",
 *   type="object",
 *   @OA\Property(property="data", type="array", @OA\Items(ref="#/components/schemas/Category")),
 *   @OA\Property(property="meta", ref="#/components/schemas/PageMeta"),
 *   @OA\Property(property="links", ref="#/components/schemas/PageLinks")
 * )
 *
 * @OA\Schema(
 *   schema="BudgetEnvelope",
 *   type="object",
 *   @OA\Property(property="data", ref="#/components/schemas/Budget")
 * )
 * @OA\Schema(
 *   schema="BudgetListEnvelope",
 *   type="object",
 *   @OA\Property(property="data", type="array", @OA\Items(ref="#/components/schemas/Budget")),
 *   @OA\Property(property="meta", ref="#/components/schemas/PageMeta"),
 *   @OA\Property(property="links", ref="#/components/schemas/PageLinks")
 * )
 *
 * @OA\Schema(
 *   schema="TransactionEnvelope",
 *   type="object",
 *   @OA\Property(property="data", ref="#/components/schemas/Transaction")
 * )
 * @OA\Schema(
 *   schema="TransactionListEnvelope",
 *   type="object",
 *   @OA\Property(property="data", type="array", @OA\Items(ref="#/components/schemas/Transaction")),
 *   @OA\Property(property="meta", ref="#/components/schemas/PageMeta"),
 *   @OA\Property(property="links", ref="#/components/schemas/PageLinks")
 * )

 * @OA\Schema(
 *   schema="AccountEnvelope",
 *   type="object",
 *   @OA\Property(property="data", ref="#/components/schemas/Account")
 * )
 * @OA\Schema(
 *   schema="AccountListEnvelope",
 *   type="object",
 *   @OA\Property(property="data", type="array", @OA\Items(ref="#/components/schemas/Account"))
 * )
 *
 *
 * @OA\Schema(
 *   schema="SubscriptionEnvelope",
 *   type="object",
 *   @OA\Property(property="data", oneOf={
 *     @OA\Schema(type="null"),
 *     @OA\Schema(type="object",
 *       @OA\Property(property="stripe_id", type="string"),
 *       @OA\Property(property="stripe_status", type="string"),
 *       @OA\Property(property="stripe_price", type="string", nullable=true),
 *       @OA\Property(property="ends_at", type="string", format="date-time", nullable=true),
 *       @OA\Property(property="on_trial", type="boolean"),
 *       @OA\Property(property="canceled", type="boolean"),
 *       @OA\Property(property="active", type="boolean")
 *     )
 *   })
 * )
 *
 * @OA\Schema(
 *   schema="CheckoutEnvelope",
 *   type="object",
 *   @OA\Property(property="data", type="object",
 *     @OA\Property(property="id", type="string"),
 *     @OA\Property(property="url", type="string")
 *   )
 * )
 */
class OpenApi {}
