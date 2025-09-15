import * as i18n from "@solid-primitives/i18n";
import {
    type ParentComponent,
    createContext,
    createMemo,
    createSignal,
    useContext,
} from "solid-js";
import enDict from "./en";
import deDict from "./de";

export type Locale = "en" | "de";
export type RawDictionary = typeof enDict;
export type Dictionary = i18n.Flatten<RawDictionary>;

const dictionaries: Record<Locale, RawDictionary> = {
    en: enDict,
    de: deDict,
};

interface I18nContextType {
    t: i18n.Translator<Dictionary>;
    dict: () => Dictionary;
    locale: () => Locale;
    setLocale: (next: Locale) => void;
}

const I18nContext = createContext<I18nContextType>();

export const I18nProvider: ParentComponent = (props) => {
    const initial = (localStorage.getItem("locale") as Locale) || "en";
    const [currentLocale, setCurrentLocale] = createSignal<Locale>(
        initial === "de" || initial === "en" ? initial : "en"
    );

    const dict = createMemo<Dictionary>(() =>
        i18n.flatten(dictionaries[currentLocale()])
    );

    const t = i18n.translator(dict, i18n.resolveTemplate);

    function setLocale(next: Locale) {
        setCurrentLocale(next);
        localStorage.setItem("locale", next);
    }

    const value: I18nContextType = {
        t,
        dict,
        locale: currentLocale,
        setLocale,
    };

    return (
        <I18nContext.Provider value={value}>
            {props.children}
        </I18nContext.Provider>
    );
};

export const useI18n = () => {
    const context = useContext(I18nContext);
    if (!context) {
        throw new Error("useI18n must be used within an I18nProvider");
    }
    return context;
};
