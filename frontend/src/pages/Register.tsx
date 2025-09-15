import { createSignal, type Component } from "solid-js";
import { useMutation } from "@tanstack/solid-query";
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
import { postJson } from "@/api/http";
import { A, useNavigate } from "@solidjs/router";
import { useI18n } from "@/i18n/provider";

type RegisterBody = {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
};

const Register: Component = () => {
    const { t } = useI18n();
    const [name, setName] = createSignal("");
    const [email, setEmail] = createSignal("");
    const [password, setPassword] = createSignal("");
    const [passwordConf, setPasswordConf] = createSignal("");
    const navigate = useNavigate();

    const mutation = useMutation<
        components["schemas"]["AuthRegisterEnvelope"],
        Error,
        RegisterBody
    >(() => ({
        mutationFn: async (body: RegisterBody) => {
            const data = await postJson<
                RegisterBody,
                components["schemas"]["AuthRegisterEnvelope"]
            >("/api/v1/auth/register", body);
            return data;
        },
        onSuccess: (data) => {
            const token = data.data?.token;
            if (token) localStorage.setItem("auth_token", token);
            navigate("/dashboard");
        },
    }));

    function onSubmit(e: Event) {
        e.preventDefault();
        mutation.mutate({
            name: name(),
            email: email(),
            password: password(),
            password_confirmation: passwordConf(),
        });
    }

    return (
        <section class="container mx-auto px-4 py-16 flex-1 flex items-center justify-center">
            <div class="w-full max-w-md">
                <Card>
                    <CardHeader>
                        <CardTitle>{t("register.title")}</CardTitle>
                        <CardDescription>
                            {t("register.subtitle")}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={onSubmit} class="space-y-4">
                            <div class="text-sm space-y-1">
                                <label class="block font-medium">
                                    <span class="mb-1 block">
                                        {t("register.name")}
                                    </span>
                                    <input
                                        id="name"
                                        class="w-full rounded-md border px-3 py-2 bg-background"
                                        value={name()}
                                        onInput={(e) =>
                                            setName(e.currentTarget.value)
                                        }
                                        required
                                    />
                                </label>
                            </div>
                            <div class="text-sm space-y-1">
                                <label class="block font-medium">
                                    <span class="mb-1 block">
                                        {t("register.email")}
                                    </span>
                                    <input
                                        id="email"
                                        type="email"
                                        class="w-full rounded-md border px-3 py-2 bg-background"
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
                                        {t("register.password")}
                                    </span>
                                    <input
                                        id="password"
                                        type="password"
                                        class="w-full rounded-md border px-3 py-2 bg-background"
                                        value={password()}
                                        onInput={(e) =>
                                            setPassword(e.currentTarget.value)
                                        }
                                        required
                                    />
                                </label>
                            </div>
                            <div class="text-sm space-y-1">
                                <label class="block font-medium">
                                    <span class="mb-1 block">
                                        {t("register.passwordConfirm")}
                                    </span>
                                    <input
                                        id="password2"
                                        type="password"
                                        class="w-full rounded-md border px-3 py-2 bg-background"
                                        value={passwordConf()}
                                        onInput={(e) =>
                                            setPasswordConf(
                                                e.currentTarget.value
                                            )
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
                                        ? t("register.submitting")
                                        : t("register.submit")}
                                </Button>
                                <div class="flex items-center justify-between text-xs text-muted-foreground">
                                    <A href="/login" class="hover:underline">
                                        {t("register.already")}
                                    </A>
                                </div>
                            </div>
                        </form>
                    </CardContent>
                    <CardFooter>
                        <p class="text-xs text-muted-foreground">
                            {t("register.terms")}
                        </p>
                    </CardFooter>
                </Card>
            </div>
        </section>
    );
};

export default Register;
