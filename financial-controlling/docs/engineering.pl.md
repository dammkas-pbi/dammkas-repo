# Architektura | Wspólna definicja wyniku

[English](engineering.md) · **Polski** · [Projekt](../README.pl.md) · [Studium przypadku](https://dammkas-pbi.github.io/dammkas-repo/case-studies/financial-controlling/) · [Modern](https://app.powerbi.com/view?r=eyJrIjoiNjBjZTU0ZTEtNWY1Ni00ZDk2LWE1ODItZGY1Y2U5NzgyNWI0IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [IBCS](https://app.powerbi.com/view?r=eyJrIjoiNjdjNTlhMGItYmUwOS00MTg2LWI5ODQtZmFlODVhZmY0MDZiIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

Oba raporty korzystają z modelu **Financial Controlling** w jednym obszarze roboczym Power BI. Migawka w trybie Import ma 24 tabele i 23 relacje. Wśród 450 miar są również etykiety, kolory i miary prezentacyjne. Model zawiera logikę finansową. Każdy raport ma własną nawigację, zakładki i układ stron.

```mermaid
flowchart TD
    D["Date · Scenario · Business Unit · Department<br/>Geography · Product · Customer Segment"] --> F["Financial"]
    D --> I["Invoice Line"]
    D --> O["Operational"]
    A["Account"] --> F
    A --> I
    F --> M["Financial Controlling · DAX"]
    I --> M
    O --> M
    M --> E["Modern Executive Controlling"]
    M --> C["IBCS Financial Controlling"]
```

## Poziom szczegółowości i filtrowanie

| Tabela faktów | Znaczenie wiersza | Ryzyko |
|---|---|---|
| Financial | Rekord finansowy dla scenariusza i konta z identyfikatorem źródłowym | Dodanie sum pośrednich rachunku wyników do kont składowych podwaja wynik. |
| Invoice Line | Zapis pozycji faktury przypisany do konta | Ilość powtarza się na różnych kontach. Liczę ją raz na wierszu przychodowym. |
| Operational | Wskaźniki operacyjne dla daty i kombinacji wymiarów | Sumowanie stanów zatrudnienia lub liczby aktywnych klientów po miesiącach zawyża wynik. |

Siedem wspólnych wymiarów filtruje wszystkie trzy fakty. Konto filtruje tylko Financial i Invoice Line. Oddzieliłem tabele faktów i uzgadniam kwoty na wspólnym poziomie szczegółowości. Bezpośrednie łączenie po produkcie lub dacie mogłoby powielić zapisy. Pozostałe tabele obsługują miary, selektory, parametry pól i układ rachunku wyników.

## Wybrane miary

Filtr daty zamknięcia przecina się z wybranym okresem. Po przejściu z wyniku narastającego na październik pozostaje więc sam październik. W mianowniku udziału prowizji zdejmuję filtr konta, zachowując rynek, dział i okres. Mianownik planu działa analogicznie z miarą Revenue PL.

```dax
Revenue AC =
VAR _reportEnd = [Reporting close]
RETURN
    CALCULATE(
        [Revenue],
        '[Dim] Scenario'[Scenario Name] = "Actual",
        KEEPFILTERS('[Dim] Date'[Date] <= _reportEnd)
    )

Total Quantity =
CALCULATE(
    SUM('[Fact] Invoice Line'[Quantity]),
    KEEPFILTERS('[Dim] Account'[AccountType] = "Revenue")
)
```

```dax
Trace sales actual =
CALCULATE([Revenue AC], REMOVEFILTERS('[Dim] Account'))

Trace plan rate =
DIVIDE([Trace plan amount], [Trace sales plan])

Trace sales effect =
IF(
    NOT ISBLANK([Trace plan rate]) && NOT ISBLANK([Trace sales actual]),
    ([Trace sales actual] - [Trace sales plan]) * [Trace plan rate]
)

Trace mix effect =
IF(
    NOT ISBLANK([Trace sales effect]),
    [Trace cost difference] - [Trace sales effect]
)
```

Wewnętrzna miara *Trace mix effect* wylicza resztę. W raporcie wyświetlam ją jako **Remaining variance**, ponieważ z samej różnicy nie da się oddzielić wpływu stawek, struktury sprzedaży i terminów rozliczeń.

## Prezentacja i utrzymanie

- **Modern** pokazuje wykonanie na diagramie Deneb. Oddzielne miary liczą wpływ na wynik. Szerokość strumienia zawsze przedstawia kwotę nieujemną.
- **IBCS** zestawia w jednym wierszu koszty działu, różnicę w USD oraz odchylenie względne. Kolory korzystnych i niekorzystnych odchyleń to #006B38 oraz #B5122B. Znaczenie przekazują również znaki i etykiety. Projekt czerpie z zasad IBCS.
- Oba raporty korzystają z jednego importu i wspólnej daty zamknięcia. Kolejna migawka wymaga kontroli kompletności źródeł, zmiany daty zamknięcia, powtórzenia [testów](validation.pl.md) oraz przeglądu obu raportów. W demonstracji lokalne pliki CSV nie mają harmonogramu odświeżania w chmurze.

[Reguły obliczeń](metric-contract.pl.md) · [Projekt uprawnień](security.pl.md)
