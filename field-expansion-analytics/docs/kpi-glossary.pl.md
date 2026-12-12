# Słownik wskaźników MetroFresh

[English](kpi-glossary.md) · **Polski** · [Projekt](../README.pl.md)

[Instrukcja](guide.pl.md) · [Pełne definicje](metric-contract.md) · [Opis techniczny](engineering.pl.md)

**Zacznij od daty.** Zdarzenia liczymy w wybranych miesiącach. Stan portfela odczytujemy na ich ostatni dzień. Kohorta to grupa lokalizacji obserwowanych na tyle długo, by można było ocenić wynik.

## Otwarcia i portfel

| Wskaźnik | Interpretacja |
|---|---|
| Zgłoszenia i otwarcia | Lokale według daty właściwego zdarzenia. Grudniowe otwarcie może pochodzić ze styczniowego zgłoszenia. Iloraz tych dwóch liczebności miesza różne grupy. |
| Luka i realizacja planu | Otwarcia minus plan oraz otwarcia podzielone przez plan. W IV kwartale 307 − 302 = +5, a 307 ÷ 302 = 101,7%. Zmiany realizacji wyrażamy w punktach procentowych. |
| Rok do roku | Te same miesiące rok wcześniej. Cały okres odniesienia musi mieścić się w latach 2024–2025. |
| Wiek etapu | Dni od wejścia na aktualny etap do końca okresu. Cała droga od zgłoszenia do otwarcia może być dłuższa. |
| Ponad SLA | Aktywne sprawy po ponad 14 dniach w zgłoszeniu, 35 w kwalifikacji lub 90 w przygotowaniu. Dokładnie 90 dni mieści się w limicie przygotowania. |
| Udział powyżej 90 dni | Na Śląsku 4 z 34 przygotowań przekraczają próg (11,8%). W osobnej kolumnie krajowej to 4 z 10 takich spraw w Polsce (40%). |
| Pokrycie planu | Zgłoszenia × 0,42 + kwalifikacje × 0,59 + przygotowania × 0,84. Wynik dzielimy przez trzykrotność przeciętnego planu miesięcznego. Wagi scenariusza nie określają daty otwarcia. |
| Otwarcie w 180 dni | Wśród zgłoszeń z okresem obserwacji co najmniej 180 dni liczymy otwarte w tym czasie. W 2025 r. 629 z 1 694 (37,1%). Bez odpowiednich zgłoszeń wskaźnik jest pusty. |

## Pozyskanie i inwestycje

| Wskaźnik | Interpretacja |
|---|---|
| Kwalifikacja | Odsetek zgłoszeń z okresu zakwalifikowanych do daty odcięcia. Porównaj źródła, zanim zmienisz budżet pozyskania. |
| IC i M3 | IC oznacza prognozę komitetu inwestycyjnego, M3 oznacza sprzedaż w trzecim miesiącu. Uwzględniamy otwarcia z minimum 90 dniami obserwacji i zapisaną sprzedażą. |
| Obrót M3 / prognoza IC | Suma sprzedaży podzielona przez sumę prognoz. Większe sklepy mocniej wpływają na wynik. |
| WAPE | Suma bezwzględnych błędów poszczególnych sklepów podzielona przez sumę sprzedaży. Im mniej, tym lepiej. Przeszacowania i niedoszacowania nie znoszą się wzajemnie. |
| Otwarcia z co najmniej 90% prognozy | Udział sklepów ze sprzedażą wynoszącą co najmniej 0,9 prognozy. Sklep daleko powyżej celu też spełnia warunek. |
| CAPEX | Średnie nakłady na adaptację lokalu. Płace zespołu analizujemy osobno. |

## Kadra

| Wskaźnik | Interpretacja |
|---|---|
| DE / ME / PE | Dyrektor, manager i przedstawiciel ekspansji. Wyniki i plany agregujemy od rejonów PE. |
| Etatomiesiąc | Pełny etat przez miesiąc. Dwie osoby na pół etatu przez miesiąc dają jeden etatomiesiąc. |
| Produktywność | Otwarcia na etatomiesiąc PE. Pomnóż przez 12 dla porównania rocznego. Krótkie okresy mogą dawać niestabilne wyniki. |
| Mediana grupy | Inni PE tej samej klasy rynku z minimum sześcioma miesiącami stażu na początku i obsadą w każdym miesiącu okresu. Minimum pięć osób. |
| Premia naliczona i wypłacona | Pierwsza według otwarcia, druga według przelewu. W grudniu 2025 naliczono 182 410 zł, wypłacono 257 810 zł za listopad. |
| Wynagrodzenia na otwarcie | Podstawa brutto i premie naliczone podzielone przez otwarcia. Zespół obejmuje ME i PE, kraj także DE. Porównuj wiersze z tym samym zakresem. Poza kosztem pozostają m.in. czynsz i adaptacja. |

Sieć, warunki umów, osoby i progi są fikcyjne. Porównania wskazują tematy do analizy. Nie dowodzą przyczyn różnic między zespołami.
