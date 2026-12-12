# Pięć minut z raportem

[English](guide.md) · **Polski** · [Projekt](../README.pl.md)

[Otwórz Power BI](https://app.powerbi.com/view?r=eyJrIjoiMjUxMWU1YTQtZTQ5My00NDZhLTliMzAtMWY2N2UwMDc5MjBhIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [Definicje](metric-contract.pl.md) · [Słownik](glossary.pl.md)

Etykiety raportu są angielskie. Na dużym ekranie łatwiej odczytać mapę, ranking i podpowiedzi. Kliknij zrzut, aby zobaczyć pełny widok.

## 1. Wybierz lokal

W **Location Selector** wybierz **LOC-10001** w Warszawie. Sprawdź etap, powierzchnię 92,19 m² i ofertę 174,53 zł za m². Location Filters zawężają listę analizowanych lokali, a Peer Filters grupę porównawczą.

![Wybór lokalu](screenshots/01_location_selector.png)

## 2. Porównaj cztery grupy

Otwórz **Executive One-Pager**. Ustaw **Rent per m²**, **Indexed Contract Rent** i 10 000 m. Spodziewany wynik to 30 działających sklepów, 25 podobnych, 30 ogłoszeń i 21 zatwierdzonych projektów. Zanim ocenisz różnice, sprawdź liczebność grup.

![Podsumowanie dla komitetu](screenshots/02_executive_one_pager.png)

## 3. Zmień promień

Otwórz analizę **Open Stores**. W Filters zmniejsz odległość z 10 000 do 5 000 i 1 000 m. Liczba sklepów spadnie z 30 do 16 i do 3. Przyjrzyj się pozostałym umowom w rankingu. Przywróć 10 000 m. Wybierz **Last 6M Actual Rent** i porównaj 150,31 zł ze średnią umowną 148,16 zł. Przywróć stawki umowne.

![Działające sklepy w okolicy](screenshots/03_benchmark_open_stores.png)

## 4. Sprawdź dopasowanie

Otwórz **Similar Stores**. Zmniejsz promień i sprawdź, czy w grupie ogólnopolskiej jest wciąż 25 sklepów. Wybierz **Top 5**, aby zobaczyć pięć najbardziej podobnych obiektów. Wyczyść ten filtr przed kolejnym porównaniem.

![Podobne sklepy w kraju](screenshots/04_benchmark_similar_stores.png)

## 5. Od wykresu do umowy

Wróć do **Open Stores**. Wybierz słupek histogramu i sprawdź przefiltrowany ranking. Jeśli menu kontekstowe udostępnia drillthrough, przejdź nim do szczegółów. Przycisk **Full Data Table** otwiera widok tabeli. Po przejściu ze słupka zmień stawkę na kwotę miesięczną. Porównaj kody sklepów przed i po zmianie. Jednostka się zmienia, a skład wybranej grupy pozostaje ten sam.

![Tabela szczegółowa](screenshots/05_detail_table_open_stores.png)

Jeśli brakuje porównań, wyczyść zaznaczenia, zwiększ promień i sprawdź filtry grupy. Pusta średnia może być prawidłowym wynikiem. [Opis walidacji](validation.pl.md) wyjaśnia zakres testów.
