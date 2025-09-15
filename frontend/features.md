missing:

-   disable the add account button (when 1 account exists) and make it not clickable if user is not premium and show a popover message [completed] (dialog explaining Pro with link to Profile)
-   reloading the page logs user out, this should not happen! working with laravel sanctum based auth (laravel-session cookie). [completed]
-   the header+footer should not be visible on the profile page, analyze page and account page -> header and footer should only be visible on the index page [completed]
-   add more information on the profile page for subscription information (pricing, features, etc.) [completed]
-   remove the role param from the profile page [completed]

-   cleanup transaction creation:
    -   amount, desc, date, optional: select budget, select or create category. both should be selctable without knowing the id. the account id should be set automatically. [completed]
-   delete account should have a confirmation dialog (ui/alert-dialog). [completed]

-   when the is no subscription, show inside the analyze page a button to the profile to start a subscription [completed]

New:

-   Budget management page: create, edit, delete budgets; list budgets in sidebar or dedicated page. Pro users: unlimited budgets; Free users: up to 3 budgets. [completed]

---

-   update the labels on the delete dialogs to be more specific (account, budget)
