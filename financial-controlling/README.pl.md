# Financial Controlling | Jedno zamknięcie, dwa raporty Power BI

[English](README.md) · **Polski** · [Studium przypadku](https://dammkas-pbi.github.io/dammkas-repo/case-studies/financial-controlling/) · [Modern](https://app.powerbi.com/view?r=eyJrIjoiNjBjZTU0ZTEtNWY1Ni00ZDk2LWE1ODItZGY1Y2U5NzgyNWI0IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [IBCS](https://app.powerbi.com/view?r=eyJrIjoiNjdjNTlhMGItYmUwOS00MTg2LWI5ODQtZmFlODVhZmY0MDZiIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

**Czy po przekroczeniu budżetu o 1,09 mln USD obniżyć stawki prowizji?** Na razie zostawiłbym stawki bez zmian i sprawdził strukturę sprzedaży. Do końca października 2026 r. dział Sales w Niemczech wydał na prowizje 8,09 mln USD przy planie 7,00 mln USD. Udział prowizji w sprzedaży wyniósł **4,49%** wobec planowanych **4,78%**.

Projekt nawiązuje do mojej pracy w controllingu Volkswagen Group Polska. Kiedy w skonsolidowanym raporcie widziałem kwotę wymagającą wyjaśnienia, potrzebowałem szybkiego dostępu do zapisów źródłowych. W portfolio odtworzyłem ten proces na danych demonstracyjnych. Podane wyniki nie dotyczą Volkswagena.

**[Obejrzyj film o raportach Modern i IBCS (58 s)](https://dammkas-pbi.github.io/dammkas-repo/case-studies/financial-controlling/#film)**<br>Angielski lektor · opcjonalne napisy PL i EN

[![Modern P&L Flow pokazuje drogę od przychodów do zysku netto](docs/screenshots/pnl-flow.png)](https://app.powerbi.com/view?r=eyJrIjoiNjBjZTU0ZTEtNWY1Ni00ZDk2LWE1ODItZGY1Y2U5NzgyNWI0IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

## 1. Pytanie na spotkanie z zarządem

Od stycznia do października 2026 r. EBIT grupy przekroczył plan o **46,69 mln USD**. Wyższy zysk brutto na sprzedaży dał 33,69 mln USD, a niższe koszty operacyjne kolejne 12,99 mln USD. Sumy liczę przed zaokrągleniem. Korzystny wynik grupy może ukryć przekroczenie budżetu na konkretnym rynku.

| Odbiorca | Widok | Pytanie |
|---|---|---|
| Dyrektor finansowy | Modern → P&L Flow | Dlaczego przewaga nad planem na poziomie zysku netto wynosi już tylko 40,11 mln USD? |
| Szef działu | IBCS → 03 Cost Controlling | Czy wydatki Customer Support niższe od planu o 8,05 mln USD utrzymają się w kolejnych miesiącach? |
| Kontroler sprzedaży | Modern → OpEx & Cost Centers → Financial Records | Czy w Niemczech prowizje rosły szybciej niż sprzedaż? |

## 2. Weryfikacja hipotezy

| Niemcy · Sales | Styczeń–październik | Sam październik |
|---|---:|---:|
| Liczba rekordów wykonania | 525 | 50 |
| Prowizje wykonane | 8 088 274,07 USD | 778 777,65 USD |
| Plan prowizji | 6 996 977,54 USD | 533 427,20 USD |
| **Przekroczenie budżetu** | **+1 091 296,53 USD** | **+245 350,45 USD** |
| Zmiana sprzedaży × planowany udział prowizji | +1 620 362,70 USD | +289 794,95 USD |
| Pozostałe odchylenie | −529 066,17 USD | −44 444,50 USD |

Przeliczyłem zmianę sprzedaży według planowanego udziału prowizji. W obu okresach sam wzrost sprzedaży uzasadniałby wyższy koszt niż faktycznie poniesiony. Przed zmianą prognozy sprawdziłbym z działem sprzedaży strukturę transakcji, warunki umów i terminy rozliczeń. Sama kalkulacja nie rozstrzyga, który czynnik zadziałał.

[![Październikowe przejście do 50 rekordów prowizji w Niemczech](docs/screenshots/commission-records.png)](docs/guide.pl.md)

## 3. Co można potwierdzić w modelu

Jeden model semantyczny obsługuje oba raporty. Definiuje datę zamknięcia, znaki, okresy porównawcze oraz sposób prezentacji kosztów bez alokacji. Po wyborze produktu widać zysk brutto na sprzedaży. EBIT pozostaje pusty, jeśli nie można przypisać kosztów centralnych. Publiczne raporty korzystają z dopuszczonych do publikacji danych demonstracyjnych bez RLS.

| Materiał | Co można sprawdzić |
|---|---|
| [Prezentacja w trzy minuty](docs/guide.pl.md) | Przejście od wyniku do zapisów i pozycji faktur. |
| [Architektura i DAX](docs/engineering.pl.md) | Wspólne wymiary, tabele faktów i analiza odchyleń. |
| [Definicje KPI i reguły obliczeń](docs/metric-contract.pl.md) | Zakres, jednostki, znaki i granice okresu. |
| [Testy i ograniczenia](docs/validation.pl.md) | Porównanie Desktop i Service oraz uzgodnienie 36 340 grup. |
| [Projekt zabezpieczeń RLS](docs/security.pl.md) | Symulacja macierzy dostępu i testy wymagane przed wdrożeniem. |
