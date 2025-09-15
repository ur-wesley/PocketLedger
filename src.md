# Code-Herkunft & Attribution

Dieses Dokument stellt dar, welche Teile des Codes aus externen Quellen
übernommen, automatisch generiert oder aus Dokumentationen adaptiert wurden und
welche speziell für die Anforderungen des Projekts neu entwickelt sind. Dadurch
wird Transparenz geschaffen, wie der Kontoplaner technisch umgesetzt wurde.

## 1. Framework & Third‑Party Pakete

Die Anwendung basiert auf:

-   **Laravel Framework** – Anwendungs- und Projektstruktur, Routing,
    Middleware-Pipeline, Eloquent ORM, Migrationen, Validierung usw. Lizenz: MIT,
    zu finden unter `vendor/laravel/*`.
-   **Laravel Sanctum** – für API-Token und Session-Authentifizierung.
-   **Laravel Cashier (Stripe)** – zur Verwaltung von Zahlungen und Abonnements.
-   **l5-swagger** – zur automatischen Dokumentation der API mittels OpenAPI.
-   **Pest / PHPUnit** – für Unit- und Integrationstests.

## 2. Generierte / Scaffolding Dateien

Automatisch erstellt mit Laravel Artisan-Generatoren und anschließend angepasst:

-   **Models** in `app/Models/*.php`: Grundgerüst automatisiert, mit manuellen
    Ergänzungen (z. B. `fillable`, `casts`, `relations`).
-   **Migrationen**: Basisstruktur generiert, Tabellen und Spalten manuell
    erweitert.
-   **Factories & Seeders**: Grundstubs erstellt und danach ausgebaut.
-   **Test-Setup**: Dateien wie `tests/TestCase.php` oder `tests/Pest.php`.

## 3. An Dokumentationen Orientiert

Bestimmte Codeabschnitte entstanden nach gängigen Beispielen aus Framework- oder
Package-Dokumentationen:

-   Authentifizierungs-Weiterleitung in
    `app/Http/Middleware/Authenticate.php` (Standard-Pattern mit Anpassung für
    JSON-Antworten).
-   Verwendung von Cashier in `SubscriptionController`.
-   OpenAPI-Annotationen nach l5-swagger-Beispielen (`@OA\Get`, `@OA\Schema`).
-   SQLite-Migrationen mit Tabellen-Rebuild inspiriert durch Community-Ansätze.

## 4. Projektspezifische / Neue Logik

Eigenständig umgesetzt wurden insbesondere:

-   Konsolidierung des `Expense`-Domains in ein einziges `Transaction`-Model.
-   CSV-Import (`TransactionsCsvSeeder`) mit Parsing, Normalisierung,
    Kategorisierung und Kontoabhängigkeiten.
-   Algorithmus zur Aufbereitung wiederkehrender Transaktionen
    (`TransactionController::expandRecurring()`).
-   Budget-Beschränkungen für Free-/Premium-User (Gating).
-   Umgang mit Nullable-Datenfeldern bei Budgets und entsprechender SQLite-Workaround.
-   Änderung der Löschregeln für Accounts (auch bei vorhandenen Transaktionen).
-   Validierungslogik mit optionalen/nullable Feldern.
-   Zusammenführung und Anpassung des OpenAPI-Schemas.

## 5. API Design & KI-Unterstützung

Die generelle API-Struktur (Ressourcen, Endpunkt-Namenskonventionen, Request/
Response-Aufbau, Pagination- und Filter-Parameter, Free/Premium-Abgrenzungen)
ist eigenständig konzipiert. Die OpenAPI-Beschreibungen (Annotations-Blöcke)
wurden teilweise mit Unterstützung eines KI-Assistenten (GPT‑5) formuliert bzw.
vereinheitlicht. Inhaltliche Entscheidungen (welche Felder existieren, welche
optional sind, welche Fehlercodes zurückgegeben werden) stammen aus der
Projektkonzeption und wurden nicht aus externem Code kopiert.

## 6. Gewöhnliche Muster / Hilfskonstrukte

Allgemeine Laravel-Patterns wie `firstOrCreate`, Paginierungen, Collections oder
Resource-Klassen sind nicht als extern übernommen, sondern als typische
Framework-Nutzungen einzuordnen.

## 7. Unveränderte Fremddateien

Nicht eigenständig erstellt oder angepasst:

-   `vendor/` – externe Abhängigkeiten.
-   `public/index.php` – Standard-Laravel Einstiegspunkt.
-   `bootstrap/app.php` – Standard-Bootstrap.
