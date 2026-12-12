# Kontrola raportów w Power BI Desktop

[English](layout-review.en.md) · **Polski** · [Projekt](../README.pl.md)

Weryfikacja obejmuje dwa pliki PBIP z jednym modelem. Widok domyślny otwiera 2025 r. i język EN. Galeria zawiera zrzuty Desktop. Widoki mapy, otwartego panelu i profilu zostały wywołane z przygotowanym stanem testowym PBIR, a po eksporcie przywrócono ustawienia domyślne. Test stanu nie zastępuje ręcznego przejścia każdej ścieżki.

| Widok | Co sprawdzono |
|---|---|
| [Menu](screenshots/Menu%20główne.png) | Cztery ścieżki operacyjne i roczne wyniki krajowe. Wariant kadrowy zaczyna się od kosztów. |
| [Przegląd](screenshots/Przegląd%20ekspansji.png) | Trzy karty, odchylenia od planu i roku poprzedniego, porównanie czterech regionów i macierz ME. |
| [Filtry](screenshots/Filtry.png) | Suwak dat oraz hierarchie pracowników i terytoriów. Zakładki sterują widocznością, zachowując filtry. |
| [Lejek](screenshots/Lejek%20i%20komitet.png) | Trzy mediany etapów, źródła, odrzucenia i WAPE. Wybór powodu odrzucenia nie powinien zmieniać mianownika kwalifikacji ani wyniku M3. |
| [Portfel](screenshots/Portfel%20lokalizacji.png) | Widoczność właściciela, etapu, wieku, rodzaju inwestycji, formatu, blokera i statusu SLA. |
| [Organigram](screenshots/Struktura%20i%20terytoria.png) i [mapa](screenshots/Mapa%20baz.png) | Rozdzielone układy zakładek. Punkty oznaczają bazy, obrys Polski jest schematyczny. Tabela mieści liczbę otwarć, wykonanie celu i przygotowania. |
| [Profil PL](screenshots/Profil%20osoby%20PL.png) i [EN](screenshots/Profil%20osoby.png) | PE053, 8 otwarć, mediana grupy 13, pasmo międzykwartylowe, czas do otwarcia. Ukryty profil wymaga kontekstu jednej osoby. |
| [Workforce](screenshots/Wynagrodzenia%20i%20efektywność.png) i [profil](screenshots/Profil%20kadrowy.png) | Koszt naliczony, premie wypłacone, podpisane osie rozrzutu, etykiety zespołów poniżej planu, płace PE053. |

## Zasady odbioru

[Wyniki 194 kontroli](dax-results.csv) · [Pomiar zapytania](queue-timings.csv) Walidator sprawdza między innymi wspólny model, nawigację, zakładki, pola, układ tabel, powiązania profili i występowanie pól płacowych w raporcie operacyjnym. Poniżej opisano wykonane scenariusze. W Desktop natywne kontrolki Power BI, nazwy kart stron, separator dziesiętny i tekst wyboru „All” mogą korzystać z ustawień hosta lub modelu. Treść analityczna ma tłumaczenia EN i PL.

## Próby w Power BI Desktop z 12 grudnia 2026 r.

Próby objęły wszystkie dziewięć stron. Przyciski w edytorze uruchamiano przez zaznaczenie i Ctrl+Enter. Przetestowano reprezentatywne ścieżki, bez wyczerpania wszystkich kombinacji filtrów.

| Scenariusz | Zaobserwowany wynik |
|---|---|
| Expansion, PL w menu → Przegląd → suwak IV kw. 2025 → Południe → Śląsk | 307 otwarć w kraju, po wyborze zespołu 16 przy celu 25. |
| Lejek → powód odrzucenia → EN → Portfel | Odrzucenia spadły z 35 do 10, kwalifikacja pozostała na poziomie 50%. Portfel zachował okres i zespół. |
| Ponad 90 dni → tabela → Drill through → Person profile → Back | 4 sprawy z 34 przygotowań. PE053 miała 9 zgłoszeń i 3 otwarcia. Powrót zachował filtry panelu, zaznaczenie słupka trzeba ponowić. |
| Organigram → rozwinięcie ME → kliknięcie PE053 → przycisk profilu | Spis zawęził się do Anny Sikory. Profil pokazał te same wyniki co przejście z portfela. |
| Przegląd → grudzień na wykresie → odznaczenie | Po poprawce 266 zgłoszeń, 80 otwarć przy planie 88 i 90,9% realizacji. Po odznaczeniu wróciło 1 284 otwarć. |
| Przegląd → Plan na obu kartach, poprzedni rok na wykresach | Słupki przełączyły punkt odniesienia. Tło poprzedniego roku pojawiło się w Przeglądzie i obu profilach. Po zmianie kontekstu Deneb może wrócić do ustawień domyślnych. |
| Macierz → Śląsk → Drill through → struktura → powrót | 65 otwarć z planu 101. Struktura pokazała managera i jego PE. Kliknięcie Południa na wykresie dało 304 otwarcia i 95% planu. Logo otworzyło menu. |
| Workforce → PL → punkt Śląska, następnie filtr DE03 → ME08 | Obie ścieżki dały 1 014 690 zł podstaw, 150 290 zł wypłaconych premii i 17 839 zł kosztu na otwarcie. Zamknięcie panelu zachowało wybór. |
| Struktura → mapa → Częstochowa → spis → profil → EN → Back | PE053 miała 29 zgłoszeń i 8 otwarć w 2025 r. Zmiana języka zachowała osobę. Powrót otworzył mapę. |
| Wyczyszczenie filtra ME → organigram → wynagrodzenia → grudzień | Wróciły cztery regiony i 12 886 zł na otwarcie. W grudniu koszt wyniósł 16 605 zł. Ponowne kliknięcie przywróciło roczne wyniki. |

[Aktualny opis demonstracji](../README.pl.md) · [Instrukcja](guide.pl.md)

## Kontrola ustawień w Power BI Service po publikacji 12.12.2026

Oba raporty korzystają z jednego modelu MetroFresh Expansion. Kontrolę rozpoczęto od adresów raportów bez wskazania konkretnej strony. Domyślne ustawienia to język EN, cały rok 2025, zamknięte panele filtrów i pełny zakres terytoriów. Profile są ukryte i wymagają wyboru osoby.

| Raport | Strona | Wynik kontroli |
|---|---|---|
| Expansion | Main menu | Strona startowa z czterema sekcjami i podsumowaniem sieci. |
| Expansion | Expansion overview | 3 289 zgłoszeń, 1 284 otwarcia, 109,5% planu. Karty w trybie YoY, tło poprzedniego roku wyłączone. |
| Expansion | Funnel and IC quality | 64,4% kwalifikacji, 1 952 odrzucenia, WAPE 7,2%. |
| Expansion | Location pipeline | Na 31 grudnia 310 przygotowań, w tym 10 ponad 90 dni. Łącznie 68 przekroczeń SLA na wszystkich etapach. |
| Expansion | Structure and territories | Wejście z menu pokazuje Polskę i czterech dyrektorów. Drillthrough z wiersza Kujawy pokazuje managerkę i sześciu przedstawicieli. |
| Expansion | Person profile | Adam Dudek, 21 zgłoszeń, 16 otwarć i 145,5% planu. Widoczny czas do otwarcia. |
| Workforce | Pay and productivity | Strona startowa. 13 555 130 zł podstaw, 3 037 300 zł wypłaconych premii, 12 886 zł na otwarcie. |
| Workforce | Structure and territories | Pełne drzewo z czterema dyrektorami. Obie hierarchie bez ograniczeń. |
| Workforce | Person profile | Wyniki operacyjne Adama Dudka zgodne z Expansion. Widoczny wykres miesięcznych wynagrodzeń. |

Po drillthrough do zespołu Power BI może zachować ten zespół przy ponownym wejściu na stronę w tej samej sesji. W Service użycie „Przywróć domyślne” przywróciło pełną strukturę.

## Kontrola wersji publicznej

W oknie prywatnym bez logowania sprawdzono wejście bezpośrednio i przez osadzone raporty w portfolio. W Expansion wybór grudnia zawęził karty, a odznaczenie przywróciło pełny rok. W Workforce zaznaczenie Śląska dało 17 839 zł na otwarcie. Ze spisu otwarto profil PE053 z ośmioma otwarciami.

Plik wyników zawiera 194 porównania z odświeżonym modelem, wszystkie z wynikiem pozytywnym. Niezależnie uzgodniono 72 kombinacje miesiąca i etapu oraz odtworzono 314 plików projektu. Trzy lokalne odczyty po 645 wierszy zajęły 113, 158 i 152 ms. To czasy zapytania z odczytem wierszy. Pełne ładowanie raportu w przeglądarce obejmuje dodatkowe czynności.
