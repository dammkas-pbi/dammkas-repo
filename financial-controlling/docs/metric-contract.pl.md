# Definicje KPI i reguły obliczeń

[English](metric-contract.md) · **Polski** · [Projekt](../README.pl.md) · [Studium przypadku](https://dammkas-pbi.github.io/dammkas-repo/case-studies/financial-controlling/) · [Modern](https://app.powerbi.com/view?r=eyJrIjoiNjBjZTU0ZTEtNWY1Ni00ZDk2LWE1ODItZGY1Y2U5NzgyNWI0IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [IBCS](https://app.powerbi.com/view?r=eyJrIjoiNjdjNTlhMGItYmUwOS00MTg2LWI5ODQtZmFlODVhZmY0MDZiIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

**Ustawienia odniesienia** · FY 2026, od stycznia do października włącznie, wszystkie jednostki, regiony i działy. Kwoty w mln USD. AC oznacza wykonanie, PL plan, FC prognozę, a PY wykonanie z analogicznego zamkniętego okresu poprzedniego roku. Miara Reporting close wskazuje 31 października 2026 r.

| Pozycja rachunku wyników | AC | PL | Wpływ względem planu |
|---|---:|---:|---:|
| Przychody | 1 651,53 | 1 603,03 | +48,51 |
| Koszt własny sprzedaży | −501,27 | −486,46 | −14,81 |
| Zysk brutto na sprzedaży | 1 150,26 | 1 116,57 | +33,69 |
| Koszty operacyjne | −462,61 | −475,61 | +12,99 |
| EBIT | 687,65 | 640,96 | +46,69 |
| Wynik przed opodatkowaniem | 676,07 | 629,07 | +46,99 |
| Podatek dochodowy | −229,88 | −223,00 | −6,89 |
| Zysk netto | 446,18 | 406,07 | +40,11 |

Odchylenia liczę przed zaokrągleniem. Od zysku brutto na sprzedaży odejmuję dodatnią kwotę kosztów operacyjnych, otrzymując EBIT. Dodaję przychody finansowe i odejmuję koszty finansowe. Po odjęciu podatku od wyniku przed opodatkowaniem otrzymuję zysk netto. [Kwoty w USD](dax-results.csv).

## Jak interpretować odchylenia

- **Widok kosztów** prezentuje wydatki jako wartości dodatnie. dPL, dFC i dPY odejmują od wykonania odpowiednią bazę. Dla kosztów wskaźnik względny dzieli różnicę przez dodatnią bazę, gdy wykonanie jest dostępne i nieujemne. OpEx grupy był o 2,73% niższy od planu. W rachunku wyników poprawia to zysk o 12,99 mln USD.
- **Zamknięte okresy** ograniczają wykonanie i porównania za ten sam okres. Wykresy miesięczne mogą pokazywać pełny rok odniesienia. Puste wykonanie za listopad i grudzień oznacza otwarte miesiące. Dla 2024 r. brakuje PY.
- **Produkt i segment** pozwalają analizować przychody, koszt własny i zysk brutto na sprzedaży. Brakuje podstaw do przypisania kosztów centralnych do produktów. Po zawężeniu do produktu lub segmentu EBIT i zysk netto pozostają puste. W IBCS zmienia się też tytuł wykresu regionalnego.
- **Marża brutto** to zysk brutto na sprzedaży podzielony przez przychody. Dla grupy wynosi 69,65%. Przy agregacji ponownie dzielę sumy. Wspólna cena jednostkowa dla nieporównywalnych kategorii nie ma użytecznej interpretacji.
- **Udział prowizji** to koszt prowizji podzielony przez sprzedaż w tym samym zakresie. Wpływ sprzedaży liczę według niezaokrąglonego udziału z planu. Reszta to odchylenie kosztu pomniejszone o wpływ sprzedaży.
- **Liczba rekordów** zlicza zapisy źródłowe w wybranym zakresie. Kontrola faktur obejmuje pozycje sprzedaży. Zerowa różnica oznacza zgodność przychodów finansowych ze sprzedażą netto na fakturach po zaokrągleniu do centa.

[![Porównania miesięczne i odchylenie przychodów według jednostki w IBCS](screenshots/summary.png)](screenshots/summary.png)
