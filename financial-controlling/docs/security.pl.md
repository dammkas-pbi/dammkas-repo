# Projekt RLS | Dostęp według jednostki biznesowej

[English](security.md) · **Polski** · [Projekt](../README.pl.md) · [Studium przypadku](https://dammkas-pbi.github.io/dammkas-repo/case-studies/financial-controlling/) · [Modern](https://app.powerbi.com/view?r=eyJrIjoiNjBjZTU0ZTEtNWY1Ni00ZDk2LWE1ODItZGY1Y2U5NzgyNWI0IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [IBCS](https://app.powerbi.com/view?r=eyJrIjoiNjdjNTlhMGItYmUwOS00MTg2LWI5ODQtZmFlODVhZmY0MDZiIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

**Projekt i symulacja w zapytaniu DAX.** Oba publiczne raporty korzystają z jednego modelu demonstracyjnego bez RLS. Każdy wiersz musi nadawać się do publikacji. Ukryte strony i filtry drillthrough służą nawigacji. Nie zabezpieczają dostępu.

## Projekt dla użytkowników po zalogowaniu

W zamkniętym środowisku przypisałbym loginowi użytkownika konkretne klucze jednostek w odłączonej tabeli **BU Access**. Jeden wiersz odpowiada jednemu uprawnieniu. Jedna rola filtrowałaby tabelę przypisań i wymiar jednostki. Użytkownik bez przypisania powinien otrzymać zero wierszy faktów. Odbiorcom obszaru roboczego przypisałbym rolę Viewer. [Dokumentacja Microsoft](https://learn.microsoft.com/en-us/fabric/security/service-admin-row-level-security) wyjaśnia, dlaczego role z prawem edycji omijają RLS.

```mermaid
flowchart LR
    U["Viewer UPN"] --> G["BU Access"]
    G -->|DAX membership| B["Business Unit"]
    B --> F["Financial"]
    B --> I["Invoice Line"]
    B --> O["Operational"]
```

```dax
// Proposed role filter on 'BU Access'
'BU Access'[UPN] = USERPRINCIPALNAME()

// Proposed role filter on '[Dim] Business Unit'
VAR _login = USERPRINCIPALNAME()
VAR _unit = '[Dim] Business Unit'[BusinessUnitKey]
RETURN
    NOT ISBLANK(_login) && NOT ISBLANK(_unit) &&
    COUNTROWS(
        FILTER(
            'BU Access',
            'BU Access'[UPN] = _login &&
            'BU Access'[BusinessUnitKey] = _unit
        )
    ) > 0
```

Pozostałe wymiary mogą nadal ujawniać etykiety. Poufne nazwy klientów, produktów lub kont wymagają osobnego zabezpieczenia i testów. Rzeczywiste loginy oraz przypisania pozostają poza demonstracją.

## Co sprawdziłem

Uruchomiłem zapytanie DAX tylko do odczytu z fikcyjnymi użytkownikami, wirtualnymi przypisaniami i istniejącymi relacjami modelu. Liczebności obejmują wykonanie od stycznia do października 2026 r. Invoice Line obejmuje zapisy wszystkich kont. Zapytanie nie tworzyło ról ani nie logowało się w imieniu użytkowników.

| Użytkownik | Dozwolone jednostki | Financial | Invoice Line | Operational |
|---|---|---:|---:|---:|
| one | Enterprise | 61 932 | 12 621 | 4018 |
| two | Consumer i Enterprise | 116 757 | 23 325 | 7461 |
| none | Brak przypisania | 0 | 0 | 0 |

<details><summary>Zobacz zapytanie symulacyjne</summary>

```dax
EVALUATE
VAR _grants =
    DATATABLE("Login", STRING, "BU", INTEGER,
        { {"one@example.invalid", 3},
         {"two@example.invalid", 2}, {"two@example.invalid", 3} })
VAR _cases =
    DATATABLE("Subject", STRING,
        { {"one@example.invalid"}, {"two@example.invalid"}, {"none@example.invalid"} })
RETURN
    GENERATE(
        _cases,
        VAR _login = [Subject]
        VAR _allowed =
            FILTER(
                ALL('[Dim] Business Unit'),
                VAR _unit = '[Dim] Business Unit'[BusinessUnitKey]
                RETURN NOT ISBLANK(_unit) &&
                    COUNTROWS(FILTER(_grants, [Login] = _login && [BU] = _unit)) > 0
            )
        RETURN
            CALCULATETABLE(
                ROW("Units", COALESCE(COUNTROWS(_allowed), 0),
                    "Finance", COALESCE(COUNTROWS('[Fact] Financial'), 0),
                    "Invoices", COALESCE(COUNTROWS('[Fact] Invoice Line'), 0),
                    "Operations", COALESCE(COUNTROWS('[Fact] Operational'), 0)),
                _allowed, '[Dim] Date'[Year] = 2026,
                '[Dim] Date'[Date] <= DATE(2026, 10, 31),
                '[Dim] Scenario'[Scenario Name] = "Actual"
            )
    )
```

</details>

## Kryteria wdrożenia w środowisku prywatnym

Sprawdziłbym konta testowe przez **Wyświetl jako** i w oddzielnych sesjach zalogowanych użytkowników Viewer. Kontrola powinna objąć bezpośrednie linki, filtry, sumy, oba przejścia do szczegółów i dozwolone eksporty. Trzeba sprawdzić nieznany login, odebranie uprawnienia, nakładające się role oraz próbę wybrania niedozwolonej jednostki. Zrzuty działania ról powinny powstać dopiero po tych testach w zamkniętym środowisku. [Zalecenia Microsoft dotyczące RLS](https://learn.microsoft.com/en-us/power-bi/guidance/rls-guidance) opisują testy ról i nieoczekiwanych tożsamości.
