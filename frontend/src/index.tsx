import { render } from "solid-js/web";

import App from "./App";
import { Route, Router } from "@solidjs/router";
import { QueryClient, QueryClientProvider } from "@tanstack/solid-query";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import ForgotPassword from "@/pages/ForgotPassword";
import Register from "@/pages/Register";
import { AppProvider } from "@/store/app";
import { UserProvider } from "@/store/user";
import Profile from "@/pages/Profile";
import { I18nProvider } from "@/i18n/provider";
import BillingSuccess from "@/pages/BillingSuccess";
import AccountPage from "@/pages/Account";
import Analyze from "@/pages/Analyze";
import BudgetsPage from "@/pages/Budgets";
import AdminPage from "@/pages/Admin";

import "./app.css";
import "virtual:uno.css";

const root = document.getElementById("root");

if (import.meta.env.DEV && !(root instanceof HTMLElement)) {
    throw new Error(
        "Root element not found. Did you forget to add it to your index.html? Or maybe the id attribute got misspelled?"
    );
}

const queryClient = new QueryClient();

render(
    () => (
        <I18nProvider>
            <QueryClientProvider client={queryClient}>
                <UserProvider>
                    <AppProvider>
                        <Router>
                            <Route component={App} path="/">
                                <Route path="/" component={Home} />
                                <Route path="/login" component={Login} />
                                <Route path="/register" component={Register} />
                                <Route
                                    path="/password/forgot"
                                    component={ForgotPassword}
                                />
                                <Route
                                    path="/dashboard"
                                    component={Dashboard}
                                />
                                <Route path="/profile" component={Profile} />
                                <Route
                                    path="/billing/success"
                                    component={BillingSuccess}
                                />
                                <Route
                                    path="/accounts/:id"
                                    component={AccountPage}
                                />
                                <Route path="/analyze" component={Analyze} />
                                <Route
                                    path="/budgets"
                                    component={BudgetsPage}
                                />
                                <Route path="/admin" component={AdminPage} />
                            </Route>
                        </Router>
                    </AppProvider>
                </UserProvider>
            </QueryClientProvider>
        </I18nProvider>
    ),
    root
);
