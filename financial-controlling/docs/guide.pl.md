# Prezentacja zarządcza w trzy minuty

[English](guide.md) · **Polski** · [Projekt](../README.pl.md) · [Studium przypadku](https://dammkas-pbi.github.io/dammkas-repo/case-studies/financial-controlling/) · [Modern](https://app.powerbi.com/view?r=eyJrIjoiNjBjZTU0ZTEtNWY1Ni00ZDk2LWE1ODItZGY1Y2U5NzgyNWI0IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [IBCS](https://app.powerbi.com/view?r=eyJrIjoiNjdjNTlhMGItYmUwOS00MTg2LWI5ODQtZmFlODVhZmY0MDZiIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

Do przejść prawym przyciskiem myszy użyj przeglądarki na komputerze. Ustaw FY 2026 i pozostaw wszystkie jednostki, regiony i działy. Wykonanie obejmuje okres do 31 października. W polskim menu opcja Drill through nazywa się **Drąż wskroś**.

## 0:00–0:40 · Wyjaśnij wynik

W **Modern → P&L Flow** pozostaw **Plan**. Szerokość strumieni pokazuje wykonanie w mln USD. Dolny wiersz wyjaśnia odchylenie od planu. Zysk brutto na sprzedaży i koszty operacyjne poprawiły EBIT o 46,69 mln USD. Saldo przychodów i kosztów finansowych poprawiło wynik o 0,31 mln USD, a wyższy podatek zmniejszył przewagę o 6,89 mln USD. Zysk netto przekroczył plan o 40,11 mln USD.

[![Przepływy wykonania i wpływ odchyleń na zysk netto](screenshots/pnl-flow.png)](screenshots/pnl-flow.png)

## 0:40–1:25 · Zmień punkt odniesienia

W **IBCS → 03 Cost Controlling** porównaj Sales przy **dPL** i **dFC**. Wydatki pozostają na poziomie 313,30 mln USD. Wobec planu są niższe o 2,49 mln USD, a wobec prognozy wyższe o 0,56 mln USD. Zieleń wskazuje korzystny wpływ na wynik. Niższe wydatki dają ujemne odchylenie kosztów.

Wróć do **dPL**. W tabeli pod wykresem kliknij prawym przyciskiem **Customer Support** i wybierz **Drąż wskroś → DT Account & Product**. Sprawdź filtr Customer Support i kwotę 78,35 mln USD. Użyj **Back**, a potem **Reset filters**.

[![Porównanie kosztów działów z planem w kwotach i procentach](screenshots/cost-controlling.png)](screenshots/cost-controlling.png)

## 1:25–2:30 · Znajdź wyjątek

W **Modern → OpEx & Cost Centers** w rankingu *Cost variance by market* kliknij prawym przyciskiem **Germany / Sales / Sales Commissions**. Wybierz **Drąż wskroś → Financial Records**. Ranking pokazuje tysiące USD, szczegóły pokazują dolary.

[![Ranking rynków z prowizjami w Niemczech](screenshots/cost-centers.png)](screenshots/cost-centers.png)

Sprawdź **525** rekordów wykonania. W filtrze Month wybierz **Oct**. Zostanie **50** zapisów. Przekroczenie budżetu o 245 350,45 USD jest mniejsze niż wpływ wzrostu sprzedaży wynoszący 289 794,95 USD. Zapytaj szefa sprzedaży, które transakcje zmieniły udział prowizji. **Clear refinements** usuwa lokalne zawężenia, a **Back to Report** wraca do widoku źródłowego.

[![Zapisy za październik i wpływ sprzedaży](screenshots/commission-records.png)](screenshots/commission-records.png)

## 2:30–3:00 · Uzgodnij przychody

W **Modern → P&L & Variance** kliknij prawym przyciskiem **Recurring Revenue** w *Account activity* i otwórz **Financial Records**. Sprawdź 1 398 057 699,31 USD. Żeby przejść do faktur, otwórz **IBCS → 04 Structure & Drivers** i kliknij prawym przyciskiem **SaaS** w tabeli produktów. Przejdź do **Invoice Lines**. Oczekiwany wynik to 6102 pozycje sprzedaży i zerowa różnica. Drugi zrzut pokazuje punkt odniesienia dla wszystkich produktów, czyli 11 178 pozycji.

[![Obroty kont pod rachunkiem wyników](screenshots/pnl-variance.png)](screenshots/pnl-variance.png)

[![Kontrola faktur dla wszystkich produktów z zerową różnicą](screenshots/invoice-lines.png)](screenshots/invoice-lines.png)

Identyfikator rekordu finansowego i identyfikator pozycji faktury mają różne znaczenie. [Zobacz granice uzgodnienia](validation.pl.md).
