import type { components } from "@/api/client";
import { createProvider } from "@ur-wesley/solid-helper";

export type AppState = {
    budgets: components["schemas"]["Budget"][];
    categories: components["schemas"]["Category"][];
    transactions: components["schemas"]["Transaction"][];
    accounts: components["schemas"]["Account"][];
    isLoaded: boolean;
};

type AppActions = {
    setBudgets: (list: components["schemas"]["Budget"][]) => void;
    setCategories: (list: components["schemas"]["Category"][]) => void;
    setTransactions: (list: components["schemas"]["Transaction"][]) => void;
    setAccounts: (list: components["schemas"]["Account"][]) => void;
    markLoaded: () => void;
};

export const { Provider: AppProvider, useStore: useApp } = createProvider<
    AppState,
    AppActions
>(
    {
        budgets: [],
        categories: [],
        transactions: [],
        accounts: [],
        isLoaded: false,
    },
    (store, setStore) => {
        return {
            setBudgets(list) {
                setStore("budgets", list);
            },
            setCategories(list) {
                setStore("categories", list);
            },
            setTransactions(list) {
                setStore("transactions", list);
            },
            setAccounts(list) {
                setStore("accounts", list);
            },
            markLoaded() {
                setStore("isLoaded", true);
            },
        };
    }
);
