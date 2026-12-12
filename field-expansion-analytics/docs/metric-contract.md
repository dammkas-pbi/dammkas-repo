# Jak czytać miary

[English](metric-contract.en.md) · **Polski** · [Projekt](../README.pl.md)

Okres analizy obejmuje pełne miesiące lat 2024–2025 wskazane przez obie daty suwaka. Raport liczy od pierwszego dnia miesiąca początkowego do ostatniego dnia miesiąca końcowego. W trendzie każdy punkt odpowiada jednemu miesiącowi. Dla stanu na dzień datą odcięcia jest ostatni dzień okresu lub miesiąca na osi. Historię zdarzeń zachowujemy od stycznia 2023.

| Pytanie | Definicja i przypadek brzegowy |
|---|---|
| Ile lokalizacji zgłoszono i otwarto? | Liczba różnych SiteID odpowiednio po SubmittedDate i OpenedDate w okresie. Jedna lokalizacja ma jednego właściciela PE. Otwarcie w styczniu może pochodzić ze zgłoszenia z poprzedniego roku. |
| Jak zrealizowano plan? | Suma otwarć / suma miesięcznych celów aktywnych PE w zakresie osoby lub jednostki. Luka ilościowa = otwarcia − cel. Przy celu równym 0 procent pozostaje pusty. |
| Jak czytać pasmo między liniami? | Linia ciągła przedstawia otwarcia, kreskowana plan. Etykieta dla miesiąca podaje różnicę ze znakiem. Pasmo jest zielone powyżej planu i czerwone poniżej. Między miesięcznymi obserwacjami obie linie biegną prosto, więc zmiana koloru przypada dokładnie na ich przecięcie. Położenie przecięcia wynika z interpolacji miesięcznych wyników. Przy równych wartościach szerokość pasma w tym punkcie wynosi zero. Wykres regionów i paski w macierzy stosują tę samą konwencję kierunku. |
| Ile lokali jest w przygotowaniu? | PreparationDate ≤ data odcięcia, a daty otwarcia i odrzucenia są puste lub późniejsze od daty odcięcia. Każdy lokal liczy się raz. Wcześniejsze zgłoszenia pozostają widoczne w stanie. |
| Od jak dawna sprawa czeka i kiedy przekracza SLA? | Data odcięcia minus data wejścia na aktualny etap. Flaga `Przygotowanie ponad 90 dni` dotyczy przygotowania trwającego ponad **90 dni**. Miara `Sprawy ponad SLA` sumuje zaległości na wszystkich trzech aktywnych etapach: **>14 dni** od zgłoszenia, **>35 dni** od kwalifikacji oraz **>90 dni** od wejścia w przygotowanie. |
| Jak prognozowane otwarcia z portfela mierzą pokrycie planu? | `Prognozowane otwarcia z portfela` ważą aktywne etapy założonymi współczynnikami scenariusza. Brakuje modelu czasu do otwarcia, więc wynik nie prognozuje wykonania przyszłego kwartału. Wzór to **0,84 × W przygotowaniu + 0,59 × W kwalifikacji + 0,42 × W zgłoszeniu**. `Pokrycie planu portfelem` dzieli tę prognozę przez kwartalne tempo planu (`3 × Plan otwarć / liczba miesięcy okresu`). |
| Jak mierzymy jakość lejka i czas podetapów? | `Wskaźnik kwalifikacji` dzieli zgłoszenia z okresu, które uzyskały `QualifiedDate` do końca okresu, przez wszystkie zgłoszenia okresu. `Odrzucenia` i `Odrzucenia w przygotowaniu` liczą rezygnacje według `RejectedDate`. Dla sklepów otwartych w okresie raport liczy trzy odrębne mediany: `Mediana dni do kwalifikacji`, `Mediana dni kwalifikacja–przygotowanie` oraz `Mediana dni przygotowanie–otwarcie`. |
| Jak oceniamy dyscyplinę Komitetu Inwestycyjnego (IC) i wynik po otwarciu (M3)? | `Czynsz do obrotu IC` to stosunek sumy `MonthlyRentPLN` do `ICForecastRevenuePLN` dla otwarć zakwalifikowanych przez IC. `Średni CAPEX otwarcia` to średni `CapexFitoutPLN`. Dla sklepów z pełnymi 90 dniami po otwarciu (`OpenedDate ≤ koniec wybranego okresu − 90 dni`) `Trafność prognozy obrotu IC` porównuje sumę `ActualM3RevenuePLN` z sumą `ICForecastRevenuePLN`, a `Udział trafionych otwarć` podaje odsetek otwarć z realizacją **≥90%** prognozy IC. |
| Jak czytać udział spraw powyżej 90 dni w portfelu? | Liczbę lokali powyżej tego progu dzielimy przez wszystkie lokale w przygotowaniu w wybranym zakresie. W osobnej kolumnie udziału krajowego mianownikiem są wszystkie przygotowania ponad 90 dni w Polsce. Na Śląsku to 4 z 10, czyli 40%. Dla Śląska na 31.12.2025 jest to 4/34 = 11,8%. Próg sygnalizuje sprawy do przeglądu od momentu wejścia na etap przygotowania. |
| Jak skuteczne były zgłoszenia? | W mianowniku zgłoszenia z badanego okresu, powstałe najpóźniej 180 dni przed jego końcem. W liczniku te z nich, które osiągnęły otwarcie maksymalnie 180 dni po zgłoszeniu. Przy pustej kohorcie pokazać „Brak dojrzałych zgłoszeń”. Każdy wynik ma obok liczebność kohorty. |
| Ile trwa doprowadzenie sprawy do otwarcia? | Mediana dni od zgłoszenia do otwarcia wśród lokali otwartych w okresie. Wiek aktualnych spraw w przygotowaniu jest odrębną miarą. |
| Jaka była obsada? | Liczba osób i suma FTE z końcowego miesiąca. Mianownikiem produktywności jest suma miesięcznych FTE pracujących PE w całym okresie. Przed zatrudnieniem dana osoba nie wchodzi do obsady, płac ani celów. |
| Jaki jest wynik na tle podobnych PE? | Otwarcia osoby × 12 / jej etatomiesiące w wybranym okresie. Wykres pociskowy (Bullet) zestawia ten wynik z medianą oraz pasmem międzykwartylowym **`Kwartyl 25 porównawczy PE` – `Kwartyl 75 porównawczy PE`** (`PERCENTILEX.INC` w tej samej klasie rynku z wykluczeniem badanej osoby). Wszyscy porównywani mają ≥6 miesięcy stażu na start okresu i pełną obsadę w każdym miesiącu (minimum 5 innych PE). |
| Jakie wynagrodzenie otrzymała osoba? | Na profilu Workforce każdy słupek miesięczny obejmuje podstawę brutto po uwzględnieniu FTE oraz premie wypłacone tej osobie w danym miesiącu. Pod wykresem widać jej podstawę za miesiąc końcowy i sumę premii w całym okresie. Na stronie kosztów kadry podstawy i wypłacone premie sumują się dla całego wybranego obszaru. |
| Jaki jest koszt wynagrodzeń na otwarcie i relacja do CAPEX? | `Koszt wynagrodzeń na otwarcie` dzieli sumę podstaw brutto i premii naliczonych według daty otwarcia przez unikalne otwarcia tego zakresu (wskaźnik okresowy bez narzutów pracodawcy). `Udział płac w CAPEX otwarcia` zestawia koszt wynagrodzeń na otwarcie ze `Średnim CAPEX otwarcia`. |

## Dwie perspektywy

- **Expansion** pokazuje czas od zgłoszenia do otwarcia na profilu. **Workforce** pokazuje miesięczne wynagrodzenie. Hierarchie i język synchronizują się w obrębie jednego raportu. Każdy PBIP ma własny stan filtrów.
- **Koszt wypłat na otwarcie** uwzględnia premie według `PaymentDate`. Koszt na karcie Workforce używa `OpenedDate`. W IV kwartale 2025 dla 307 otwarć podstawa wynosi 3 437 955 zł, premie naliczone 713 220 zł, a wypłacone 794 700 zł. Daje to odpowiednio 13 522 i 13 787 zł na otwarcie. Macierz zespołów obejmuje PE i ME. Karta krajowa uwzględnia także DE.
- **WAPE M3** to suma bezwzględnych różnic między miesięcznym obrotem M3 a prognozą IC w lokalach, podzielona przez sumę obrotów M3. Mniej oznacza lepiej. Techniczna miara `Trafność prognozy obrotu IC` wyraża relację sum i w raporcie ma etykietę „Obrót M3 / prognoza IC”. Wynik 100% może ukrywać kompensujące się błędy. Brak dojrzałych otwarć daje pustą wartość. W samym IV kwartale kwalifikuje się tylko 12 sklepów.
- Bloker w kolejce pojawia się na etapie przygotowania po 45 dniach, jeśli przypisano powód. Przyczyny są symulowane. Dane nie obejmują dziennika zmian blokera.

## Porównanie rok do roku na kartach przeglądu

Wybór miesiąca na wykresie otwarć zawęża nagłówki kart, porównania, słupki, regiony i macierz. Miary nagłówków i porównań korzystają z `ALLSELECTED('Kalendarz'[Miesiąc])`, aby zachować filtr zewnętrzny i pominąć podział na miesiące wewnątrz samej karty. Ponowne kliknięcie punktu przywraca zakres suwaka.

Trzy karty obejmują zgłoszenia, otwarcia i realizację planu. Zgłoszenia i otwarcia sumują zdarzenia w całym wybranym okresie. Realizacja planu dzieli łączne otwarcia przez łączny cel. Liczba przygotowań w macierzy jest stanem z ostatniego dnia wybranego okresu. Wykres pod kartami pokazuje przebieg otwarć i planu miesiąc po miesiącu.

Porównanie przesuwa cały przedział o 12 miesięcy i zachowuje zakres kadrowy. Karty zgłoszeń i otwarć pokazują liczbę sprzed roku oraz zmianę w lokalizacjach. Dla niezerowej wartości sprzed roku w nawiasie pojawia się też zmiana procentowa. Zmianę realizacji planu wyrażamy w punktach procentowych. Karty otwarć i realizacji planu pokazują również różnice względem celu za cały okres. Na obu kartach można przełączyć miesięczne słupki między odchyleniem rok do roku a odchyleniem od planu. Porównanie rok do roku jest dostępne, gdy cały wcześniejszy przedział mieści się w okresie raportowym 2024–2025. Dla zakresu wymagającego danych za rok rozruchowy 2023 karta wyświetla „Brak porównania rok do roku”. [Przykłady kodu](engineering.pl.md)

## Podległość i geografia

Profil otrzymuje jeden EmployeeID. Wynik operacyjny PE obejmuje jego własne lokale. Dla ME miara operuje na zbiorze podległych PE, dla DE na zbiorze PE wszystkich jego zespołów. Cele i etatomiesiące operacyjne stosują identyczny zbiór PE. Osobista płaca każdego użytkownika profilu dotyczy jednego beneficjenta. Tabela kosztów pokazuje pełne kwoty według rozłącznych makroregionów. Każda osoba pracuje w jednym makroregionie, także gdy jej zespół obsługuje więcej niż jedno województwo.

W demie przynależność do zespołu jest stała po zatrudnieniu. Wcześniejsze miesiące bez zatrudnionego PE oznaczają wolną obsadę zaplanowanego rejonu. Jednostką geograficzną jest rejon bazowy z przypisanym województwem. Współrzędne punktują bazę. Pojedynczy lokal ma ustalony TerritoryID.

Filtry **DE → ME → PE** i **Makroregion → Zespół → Baza** łączą Przegląd, Lejek, Portfel i Strukturę w Expansion oraz Wynagrodzenia i Strukturę w Workforce. Wybór z obu hierarchii — zarówno poprzez wymiar `Osoby`, jak i mapę lub hierarchię `Terytoria` — wyznacza w miarę zakresu część wspólną właścicieli PE, co zapewnia spójną propagację filtra `Terytoria` na `Plan otwarć`, `PE-etatomiesiące` i otwarcia. Organigram i spis pokazują aktywne osoby oraz ich podległość według stanu na koniec okresu. Portfel zawęża KPI, wykresy i kolejkę do lokalizacji przypisanych wybranym przedstawicielom.

Na stronie wynagrodzeń wybór PE obejmuje jego wypłaty, wybór ME obejmuje wypłaty managera i jego zespołu, a wybór DE obejmuje dyrektora i całą jego strukturę. Przy wyborze terytorium płace i premie DE lub ME wchodzą do wyniku raz, jeśli zaznaczenie obejmuje cały ich obszar. Przykładowo pojedyncza baza obejmuje wypłaty jej PE. Profil osoby korzysta z pracownika wskazanego przy przejściu do szczegółów. [Testy przejść i filtrów](layout-review.md)

## Stan kolejki na koniec miesiąca

Tabela `Kolejka` powstaje w modelu z historii zdarzeń w `Lokalizacje`. Para `SiteID` i data końca miesiąca identyfikuje jedną aktywną sprawę. Jeżeli lokal otwarto albo odrzucono w dniu odcięcia, wypada z kolejki tego miesiąca. Etap wynika z ostatniego osiągniętego kamienia milowego, a każdy wiersz niesie także pola operacyjne: `DealType`, `StoreFormat`, `Bloker`, `Status SLA` (`>14d`/`>35d`/`>90d`) oraz `ICForecastRevenuePLN`. Liczba dni liczy się od daty wejścia na etap.

Zakres 2024–2025 zawiera 13 329 obserwacji lokal–miesiąc. Dla każdej z 72 kombinacji miesiąc × otwarty etap uzgodniono zarówno liczbę spraw, jak i sumę dni z datami w źródłowych CSV. Na 31 grudnia 2025 r. aktywnych było 645 lokalizacji na wszystkich trzech etapach, w tym 310 w przygotowaniu. [Model kolejki](engineering.pl.md)

Pomiar kolejki obejmuje wykonanie zapytania w lokalnym silniku i odczyt wszystkich 645 wierszy. Skrypt kontrolny zapisuje czasy trzech kolejnych wykonań wraz z ich liczebnościami. [Wyniki pomiaru](queue-timings.csv)

## Przykłady do odbioru raportu

| Ustawienie | Oczekiwany wynik |
|---|---|
| Polska, X–XII 2025 oraz analogiczny okres 2024 | 307 otwarć przy planie 302 wobec 283 przy planie 280. Otwarcia +8,5% r/r, realizacja planu +0,6 p.p. Zgłoszenia 875 wobec 802, stan przygotowań na 31 grudnia 310 wobec 293. |
| ME08, X–XII 2025 | 16 otwarć podległych PE, cel 25, 34 przygotowania. Grudniowa podstawa managera 17 500 zł, jego premie wypłacone w kwartale 5 670 zł. |
| Śląsk, portfel ponad 90 dni, stan 31.12.2025 | Cztery lokale, w tym L04746 w przygotowaniu od 14 sierpnia. Wiek 139 dni. |
| PE053, I–XII 2025 | 8 otwarć przy 12 etatomiesiącach wobec mediany 13 otwarć na 12 etatomiesięcy. Grupa porównawcza liczy 45 innych PE. |
| L00083 na przełomie roku | Przygotowanie 07.12.2024, otwarcie 21.01.2025 i trzy wypłaty dla różnych beneficjentów 10.02.2025. Operacje obejmują jedno otwarcie. |
| L00133 w grudniu 2025 | Otwarcie 20.12.2025. Do daty odcięcia zestawu wypłacona premia za ten lokal wynosi 0 zł. |
| PE003 w sierpniu i wrześniu 2025 | Pierwszy zapis zatrudnienia i podstawy przypada na wrzesień. |
| Konwersja, Polska | W okresie I–XII 2025 dojrzało 1 694 zgłoszeń, 629 osiągnęło otwarcie w 180 dni (37,1%). Dla X–XII 2025 przy odcięciu 31 grudnia brak dojrzałych zgłoszeń. |
| Lejek i Komitet Inwestycyjny, Polska, I–XII 2025 | Wskaźnik kwalifikacji 64,4%, mediany etapów 14,5 / 30 / 63 dni, Czynsz do obrotu IC 8,1%, Średni CAPEX 307 579 zł, stosunek sumy sprzedaży M3 do prognozy 100,4% dla 989 otwarć, WAPE 7,2% (87,5% trafionych otwarć), koszt wynagrodzeń na otwarcie 12 886 zł (4,2% CAPEX). |
| Mazowsze vs White-spot GIS, I–XII 2025 | Kwalifikacja na Mazowszu 53,3% (efekt kanału WWW: 33,1% w kraju vs White-spot GIS: 83,3% kwalifikacji i 97,1% otwarć ≥90% IC). |
| Pokrycie planu portfelem i SLA, Śląsk, X–XII 2025 | Pokrycie planu 199,8% (49,9 ważonych spraw vs cel 25), 20 spraw ponad SLA na wszystkich etapach, mediana przygotowanie–otwarcie 78,5 dni; pasmo P25–P75 grupy porównawczej dla PE053 (rok 2025): 8,2–18,0 przy medianie 13,0. |

Wartości kontrolne wyliczono bezpośrednio z CSV. Zapytanie regresyjne porównuje je z wynikiem tego samego scenariusza w odświeżonym modelu Power BI Desktop. Kolumny `Expected`, `Actual` i `Pass` pozwalają prześledzić każdą asercję, w tym rozróżnienie między pustym wynikiem a zerem. [Wyniki kontroli Desktop](dax-results.csv)
