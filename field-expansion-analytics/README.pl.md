# MetroFresh | Ekspansja sieci i efektywność kadry terenowej

[English](README.md) · [Instrukcja](docs/guide.pl.md) · [Słownik KPI](docs/kpi-glossary.pl.md) · [Architektura i kod](docs/engineering.pl.md) · [Kontrakt miar](docs/metric-contract.md) · [Testy](docs/layout-review.md)

**307 otwarć przy planie 302. Dlaczego mimo to dyrektorka regionu powinna zacząć przegląd od Śląska?**

[Obejrzyj Expansion](https://dammkas-pbi.github.io/dammkas-repo/case-studies/field-expansion-analytics/#expansion-film) · [Obejrzyj Workforce](https://dammkas-pbi.github.io/dammkas-repo/case-studies/field-expansion-analytics/#workforce-film) · Każdy film trwa 56 s · Angielski lektor i opcjonalne napisy PL lub EN

W IV kwartale 2025 r. Śląsk otworzył 16 z 25 planowanych sklepów. Na koniec roku w przygotowaniu były tam 34 lokale. Cztery czekały na tym etapie ponad 90 dni, czyli 40% wszystkich takich spraw w kraju. Rekomenduję w pierwszej kolejności ustalić terminy usunięcia przeszkód dla tych czterech lokalizacji. Samo zwiększenie liczby zgłoszeń nie skróci oczekiwania na przyłącze energetyczne.

[![Otwarcia i plan, podział regionalny i wyniki zespołów](docs/screenshots/Przegląd%20ekspansji.png)](docs/screenshots/Przegląd%20ekspansji.png)

[Raport Expansion](https://app.powerbi.com/view?r=eyJrIjoiZTAxZGZhNzgtMzU4MS00NTJlLWI5NWQtYmQzMTNjZDYyNzE0IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [Raport Workforce](https://app.powerbi.com/view?r=eyJrIjoiZmQ2OGU5ZGMtMmZmNS00ZmNhLTg4MmMtYTk1Mzg4NTM3NDk2IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [Case study](https://dammkas-pbi.github.io/dammkas-repo/case-studies/field-expansion-analytics/)

## Dwa raporty, jeden model Power BI

| Odbiorca | Projekt | Decyzja |
|---|---|---|
| Dyrekcja ekspansji, managerowie i przedstawiciele | [MetroFresh Expansion](https://app.powerbi.com/view?r=eyJrIjoiZTAxZGZhNzgtMzU4MS00NTJlLWI5NWQtYmQzMTNjZDYyNzE0IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · 6 stron | Które zespoły potrzebują wsparcia? Co blokuje lokal? Jak wypada sprzedaż po otwarciu? |
| Controlling i kadry | [MetroFresh Workforce](https://app.powerbi.com/view?r=eyJrIjoiZmQ2OGU5ZGMtMmZmNS00ZmNhLTg4MmMtYTk1Mzg4NTM3NDk2IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · 3 strony | Ile kosztuje otwarcie? Jak rozdzielić premię za wynik od wypłaty w danym miesiącu? |

To autorskie studium przypadku na syntetycznych danych. Fikcyjna sieć, osoby, kwoty i reguły ilustrują decyzje analityka ekspansji. Wyniki nie opisują pracodawcy ani efektów rzeczywiście wdrożonej interwencji.

W przeglądarce wybierz **PL**. Raporty otwierają się w języku angielskim z pełnym rokiem 2025 i wszystkimi zespołami.

### 1. Od luki w planie do konkretnej lokalizacji

1. W **Expansion → Przegląd ekspansji** otwórz panel filtrów i wybierz październik–grudzień 2025 r. Spośród zespołów poniżej celu wybierz ten z największą liczbą przygotowań starszych niż 90 dni. Przy remisie decyduje głębszy niedobór, a następnie ID managera.
2. Wybierz **Południe → Śląsk** w hierarchii terytoriów i przejdź do **Portfela lokalizacji**. Na trzech etapach łącznie 20 spraw przekracza umowne progi. Wybierz słupek **Ponad 90 dni**, aby sprawdzić cztery najstarsze przygotowania. Ten próg liczymy od wejścia w przygotowanie.
3. Ze spisu w **Strukturze i terytoriach** otwórz profil Anny Sikory (PE053). Dla pełnego roku 2025 uzyskała 8 otwarć na 12 etatomiesięcy wobec mediany 13 wśród 45 innych PE z porównywalnych rynków. Przyczyny opóźnień sprawdź przed oceną pracy pracownika.

| Lokalizacja | Właściciel | Początek przygotowania | Dni na etapie na 31.12.2025 | Bloker przygotowania |
|---|---|---|---:|---|
| L04746 | Anna Sikora · PE053 | 14.08.2025 | 139 | Przyłącze mocy OSD |
| L04349 | Patrycja Witek · PE049 | 16.08.2025 | 137 | Ekipa budowlana fit-out |
| L04554 | Agata Konieczna · PE051 | 13.09.2025 | 109 | Pozwolenia i Sanepid |
| L04753 | Anna Sikora · PE053 | 28.09.2025 | 94 | Negocjacje techniczne najmu |

Mediana czasu od zgłoszenia do otwarcia w IV kwartale wyniosła 149 dni na Śląsku i 109 dni w Polsce. Wskaźnik pokrycia portfelem 199,8% oznacza 49,9 ważonych spraw wobec tempa 25 otwarć na kwartał. To scenariusz oparty na wagach etapów. Nie określa terminu otwarcia. Po 30 dniach warto ponownie sprawdzić cztery sprawy oraz liczbę nowych przekroczeń. Zbiór kończy się 31 grudnia 2025 r.

### 2. Jakość pozyskania i prognozy sprzedaży

W **Lejku i komitecie** porównaj cały 2025 r. po wyczyszczeniu obu hierarchii. Mazowsze miało 448 zgłoszeń i 53,3% kwalifikacji wobec 64,4% w kraju. W skali sieci zakwalifikowano 33,1% zgłoszeń internetowych i 83,3% wskazań GIS. Zacząłbym od sprawdzenia duplikatów i kosztu kwalifikacji w każdym kanale. Generator symuluje zależności między źródłem a wynikiem. Nie można z nich wywnioskować przyczynowej skuteczności kampanii.

Dla 989 sklepów z 90 dniami obserwacji łączny obrót M3 osiągnął **100,4% prognozy komitetu inwestycyjnego (IC)**. Bezwzględny błąd ważony sprzedażą (WAPE) wyniósł **7,2%**, a **87,5%** sklepów osiągnęło co najmniej 90% prognozy. Sprawdź zespoły i źródła poniżej progu. W samym IV kwartale dostępne są wyniki M3 tylko dla 12 otwarć w kraju.

### 3. Koszt wyniku a wypłaty

W **Workforce** porównaj naliczenia i przelewy. Za grudniowe otwarcia naliczono 182 410 zł, a w grudniu wypłacono 257 810 zł za listopad. Wskaźnik kosztu na otwarcie uwzględnia naliczenia. Za cały 2025 r. wynosi **12 886 zł**. Koszty zespołów obejmują PE i ME. Do kosztu całej sieci dochodzą podstawy i premie dyrektorów. W profilu managera wyniki dotyczą zespołu, a wynagrodzenie tylko wskazanej osoby.

## Widoki z Power BI Desktop

| Ekspansja | Praca w terenie |
|---|---|
| [Menu główne](docs/screenshots/Menu%20główne.png) | [Panel filtrów](docs/screenshots/Filtry.png) |
| ![Lejek i komitet](docs/screenshots/Lejek%20i%20komitet.png) | ![Portfel](docs/screenshots/Portfel%20lokalizacji.png) |
| ![Struktura](docs/screenshots/Struktura%20i%20terytoria.png) | ![Mapa baz](docs/screenshots/Mapa%20baz.png) |
| ![Profil operacyjny](docs/screenshots/Profil%20osoby%20PL.png) | ![Profil kadrowy](docs/screenshots/Profil%20kadrowy.png) |
| [Profil operacyjny po angielsku](docs/screenshots/Profil%20osoby.png) | [Wynagrodzenia i efektywność](docs/screenshots/Wynagrodzenia%20i%20efektywność.png) |


## Od pięciu tabel do dwóch raportów

`Python` → `Power Query` → `TMDL / DAX` → `Power BI + Deneb / Vega`

Wygenerowałem dane dla 4 dyrektorów, 14 managerów i 95 przedstawicieli. Na koniec 2025 r. to 113 osób i 110,5 etatu. W latach 2024–2025 zarejestrowano 6 122 zgłoszenia i 2 369 otwarć. Historia z 2023 r. pozwala odtworzyć początkowy stan portfela i styczniowe wypłaty.

| Decyzja projektowa | Przed jakim błędem chroni | Dokumentacja |
|---|---|---|
| Jeden model dla sześciu stron Expansion i trzech Workforce | Rozbieżne liczby otwarć między działami | [Przepływ danych i relacje](docs/engineering.pl.md) |
| Osobne daty otwarcia, wypłaty i odcięcia | Liczenie trzech premii jako trzech sklepów lub uznanie świeżych zgłoszeń za porażki | [Definicje i przypadki brzegowe](docs/metric-contract.md) |
| Część wspólna filtrów kadrowych i geograficznych | Przypisanie całej pensji managera jednej bazie | [Kontekst filtrów i DAX](docs/engineering.pl.md#kontekst-filtrów) |
| Podział pasma w punkcie przecięcia linii | Błędne oznaczenie całego miesiąca jednym kolorem | [Przykład Vega](docs/engineering.pl.md#wykres-odchyleń) |
| Porównanie oczekiwań z wynikiem silnika Desktop | Zastępowanie braku danych zerem | [194 zapisane kontrole](docs/dax-results.csv) · [Przegląd Desktop i Service](docs/layout-review.md) |

**Zakres publikacji.** Publicznie udostępniam dema, dokumentację, wybrane fragmenty kodu i wyniki testów. Pełne projekty edytowalne oraz generatory przechowuję osobno. Oba dema korzystają z jednego modelu bez zabezpieczeń RLS i OLS. W rzeczywistym wdrożeniu płace wymagałyby osobnych uprawnień i testów dostępu.

Powiązany projekt · [Retail Rent Benchmark](../retail-rent-benchmark/) wykorzystuje niezależne dane syntetyczne do oceny czynszu.
