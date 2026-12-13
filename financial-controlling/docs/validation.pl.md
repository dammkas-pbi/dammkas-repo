# Weryfikacja | Co udało się uzgodnić?

[English](validation.md) · **Polski** · [Projekt](../README.pl.md) · [Studium przypadku](https://dammkas-pbi.github.io/dammkas-repo/case-studies/financial-controlling/) · [Modern](https://app.powerbi.com/view?r=eyJrIjoiNjBjZTU0ZTEtNWY1Ni00ZDk2LWE1ODItZGY1Y2U5NzgyNWI0IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [IBCS](https://app.powerbi.com/view?r=eyJrIjoiNjdjNTlhMGItYmUwOS00MTg2LWI5ODQtZmFlODVhZmY0MDZiIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

**13 z 13** zapytań kontrolnych dało 13 grudnia 2026 r. zgodne wyniki w Desktop i w opublikowanym modelu po ujednoliceniu kolejności wierszy, formatów i zaokrągleniu liczb do pięciu miejsc. Kwoty uzgadniam do centa. [Wybrane wyniki zbiorcze](dax-results.csv) zawierają jednostki i kwoty w USD.

| Test | Wynik |
|---|---|
| Domyślny okres i rachunek wyników | Przychody 1 651 532 377,76 USD, EBIT 687 647 177,98 USD i zysk netto 446 182 293,75 USD. |
| Zakres produktowy | Dla SaaS pozostał zysk brutto na sprzedaży 1 054 424 478,10 USD. OpEx, EBIT i zysk netto pozostały puste. |
| Dział Sales | Wykonanie minus prognoza +563 294,04 USD. Wykonanie minus plan −2 488 249,46 USD. |
| Prowizje w Niemczech | 525 rekordów wykonania i 469 rekordów planu. Sumy odpowiadają kwotom obu scenariuszy. |
| Sprzedaż i koszty na fakturach | Zero rozbieżności w 36 340 grupach od stycznia 2024 do października 2026 r. |
| Dostęp publiczny | Obie strony startowe dostępne bez logowania. Modern otwiera zapisy Recurring Revenue, a IBCS zachowuje Customer Support w szczegółach działu. |

## Jak sprawdziłem faktury

Pogrupowałem dane według daty, segmentu, produktu, działu, kraju i jednostki biznesowej. W każdej grupie porównałem przychody z finansów ze sprzedażą netto na fakturach oraz koszt własny sprzedaży z kosztem pozycji faktur dla wykonania. Przed zliczeniem niezgodności zaokrągliłem każdą różnicę do centa. Same sumy mogłyby ukryć znoszące się błędy. Kontrola faktur obejmuje sprzedaż i koszt własny. Pozostałe koszty, podatki i korekty księgowe są poza jej zakresem.

[![Szczegóły produktów i wpływ wyboru na miary regionalne](screenshots/structure.png)](screenshots/structure.png)

## Odtworzenie testu prowizji

Poniższe zapytanie wymaga dostępu do modelu. Żeby sprawdzić październik, dodaj filtr Month_Name_Short równy "Oct". [Instrukcja demonstracji](guide.pl.md) pokazuje analogiczne kroki w publicznym raporcie.

```dax
EVALUATE
CALCULATETABLE(
    ROW(
        "Actual", [Trace amount], "Plan", [Trace plan amount],
        "Variance", [Trace amount]-[Trace plan amount],
        "Records", [Trace financial rows],
        "Actual rate", [Trace rate], "Plan rate", [Trace plan rate],
        "Sales effect", [Trace sales effect], "Residual", [Trace mix effect]
    ),
    '[Dim] Date'[Year] = 2026,
    '[Dim] Department'[Department Name] = "Sales",
    DimGeography[CountryName] = "Germany",
    '[Dim] Account'[Account Level 3] = "Sales Commissions"
)
```

Rekord finansowy ma identyfikator, ale brakuje wspólnego klucza dziennika wiążącego każdy zapis z konkretną fakturą. Pełne uzgodnienie wyniku księgowego z zarządczym wymaga dekretów Wn/Ma, mapowania, korekt i niezależnej sumy kontrolnej z księgi. [Symulacja dostępu](security.pl.md) stanowi odrębny element projektu.
