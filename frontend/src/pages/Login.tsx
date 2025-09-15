import { createSignal, type Component } from "solid-js";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import type { components } from "@/api/client";
import { useNavigate, A } from "@solidjs/router";
import { useMutation } from "@tanstack/solid-query";
import { postJson } from "@/api/http";
import { useUser } from "@/store/user";
import { useI18n } from "@/i18n/provider";

export const Login: Component = () => {
    const { t } = useI18n();
    const [email, setEmail] = createSignal("");
    const [password, setPassword] = createSignal("");
    const navigate = useNavigate();
    const [, userActions] = useUser();

    type LoginBody = { email: string; password: string };
    const mutation = useMutation<
        components["schemas"]["AuthLoginEnvelope"],
        Error,
        LoginBody
    >(() => ({
        mutationFn: async (body: LoginBody) => {
            return await postJson<
                LoginBody,
                components["schemas"]["AuthLoginEnvelope"]
            >("/api/v1/auth/login", body);
        },
        onSuccess: async (data) => {
            const token = data.data?.token;
            if (token) localStorage.setItem("auth_token", token);
            await userActions.fetchMe();
            navigate("/dashboard", { replace: true });
        },
    }));

    function onSubmit(e: Event) {
        e.preventDefault();
        mutation.mutate({ email: email(), password: password() });
    }

    return (
        <section class="container mx-auto px-4 py-16 flex-1 flex items-center justify-center">
            <div class="w-full max-w-md">
                <Card>
                    <CardHeader>
                        <CardTitle>{t("login.title")}</CardTitle>
                        <CardDescription>{t("login.subtitle")}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={onSubmit} class="space-y-4">
                            <div class="text-sm space-y-1">
                                <label class="block font-medium">
                                    <span class="mb-1 block">
                                        {t("login.email")}
                                    </span>
                                    <input
                                        id="email"
                                        type="email"
                                        class="w-full rounded-md border px-3 py-2 bg-background"
                                        placeholder={t(
                                            "login.emailPlaceholder"
                                        )}
                                        value={email()}
                                        onInput={(e) =>
                                            setEmail(e.currentTarget.value)
                                        }
                                        required
                                    />
                                </label>
                            </div>
                            <div class="text-sm space-y-1">
                                <label class="block font-medium">
                                    <span class="mb-1 block">
                                        {t("login.password")}
                                    </span>
                                    <input
                                        id="password"
                                        type="password"
                                        class="w-full rounded-md border px-3 py-2 bg-background"
                                        placeholder="••••••••"
                                        value={password()}
                                        onInput={(e) =>
                                            setPassword(e.currentTarget.value)
                                        }
                                        required
                                    />
                                </label>
                            </div>
                            {mutation.error && (
                                <p class="text-destructive text-sm">
                                    {mutation.error.message}
                                </p>
                            )}
                            <div class="pt-2 space-y-3">
                                <Button
                                    type="submit"
                                    class="w-full"
                                    disabled={mutation.isPending}
                                >
                                    {mutation.isPending
                                        ? t("login.submitting")
                                        : t("login.submit")}
                                </Button>
                                <div class="flex items-center justify-between text-xs text-muted-foreground">
                                    <A
                                        href="/password/forgot"
                                        class="hover:underline"
                                    >
                                        {t("login.forgot")}
                                    </A>
                                    <span>
                                        {t("login.noAccount")}{" "}
                                        <A
                                            href="/register"
                                            class="hover:underline"
                                        >
                                            {t("login.registerNow")}
                                        </A>
                                    </span>
                                </div>
                            </div>
                        </form>
                    </CardContent>
                    <CardFooter>
                        <p class="text-xs text-muted-foreground">
                            {t("login.footerNote")}
                        </p>
                    </CardFooter>
                </Card>
            </div>
        </section>
    );
};

export default Login;
