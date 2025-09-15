import { createSignal, onMount, type ParentComponent } from "solid-js";
import { A, useLocation } from "@solidjs/router";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/provider";
import { useUser } from "@/store/user";

const App: ParentComponent = (props) => {
    const [theme, setTheme] = createSignal<"light" | "dark">("light");
    const location = useLocation();
    const { t, locale, setLocale } = useI18n();
    const [, userActions] = useUser();

    onMount(() => {
        const saved = localStorage.getItem("theme");
        const initial = saved === "dark" || saved === "light" ? saved : "light";
        setTheme(initial);
        document.documentElement.setAttribute("data-kb-theme", initial);
        userActions.fetchMe().catch(() => {});
    });

    function toggleTheme() {
        const next = theme() === "dark" ? "light" : "dark";
        setTheme(next);
        document.documentElement.setAttribute("data-kb-theme", next);
        localStorage.setItem("theme", next);
    }

    const hideChrome = () =>
        location.pathname !== "/" && !location.pathname.startsWith("/login");

    return (
        <main class="min-h-screen flex flex-col bg-background">
            {!hideChrome() && (
                <header class="bg-muted/60 backdrop-blur supports-backdrop-blur:backdrop-blur container mx-auto px-4 py-4 flex items-center justify-between rounded-b-xl">
                    <A href="/" class="flex items-center gap-2">
                        <span class="i-mdi-cash-multiple text-2xl text-primary" />
                        <span class="text-lg font-semibold tracking-tight">
                            {t("app.name")}
                        </span>
                    </A>
                    <div class="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={toggleTheme}
                            aria-label={t("common.themeToggleLabel")}
                        >
                            <span
                                class={
                                    theme() === "dark"
                                        ? "i-mdi-weather-sunny text-xl"
                                        : "i-mdi-weather-night text-xl"
                                }
                            />
                        </Button>
                        <select
                            class="border bg-background text-foreground rounded px-2 py-1 text-sm"
                            value={locale()}
                            onChange={(e) => {
                                const next = e.currentTarget.value as
                                    | "en"
                                    | "de";
                                setLocale(next);
                                localStorage.setItem("locale", next);
                            }}
                            aria-label={t("common.language")}
                        >
                            <option value="en">{t("common.english")}</option>
                            <option value="de">{t("common.german")}</option>
                        </select>
                        <Button
                            as={A}
                            href="/login"
                            variant="default"
                            size="sm"
                        >
                            {t("auth.login")}
                        </Button>
                    </div>
                </header>
            )}

            {props.children}

            {!hideChrome() && (
                <footer class="mt-auto">
                    <div class="container mx-auto px-4 py-8 text-sm text-muted-foreground flex items-center justify-between rounded-t-xl bg-muted/50">
                        <span>
                            {t("common.copyright", {
                                year: new Date().getFullYear(),
                            })}
                        </span>
                        <A class="hover:underline" href="/">
                            {t("nav.start")}
                        </A>
                    </div>
                </footer>
            )}
        </main>
    );
};

export default App;
