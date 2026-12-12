# Kontrakt miar | Czynsz, porównywalność i mianowniki

[English](metric-contract.md) · **Polski** · [Projekt](../README.pl.md)

Stan na 1 listopada 2026 r. Kwoty podano w złotych za miesiąc. Wybierz jeden lokal i porównuj stawki w tej samej jednostce. [Opis techniczny](engineering.pl.md) · [Słownik](glossary.pl.md)

## Definicje lokalu i grup

| Miara | Reguła | Przykład lub wyjątek |
|---|---|---|
| Czynsz lokalu | Przy ocenie obowiązuje oferta właściciela, przy zatwierdzeniu lub negocjacjach kwota z wniosku do komitetu, po podpisaniu umowy i dla otwartego sklepu stawka umowna. | LOC-10001 jest w ocenie. 174,53 zł × 92,19 m² daje po zaokrągleniu 16 089,92 zł. |
| Czynsz za m² | Stawka miesięczna za metr powierzchni całkowitej. | Przy tej samej stawce budżety mogą być różne. Powierzchnia sprzedaży to osobna cecha dopasowania. |
| Czynsz miesięczny | Kwota za cały lokal o jego własnym metrażu. | Średnia kwot za lokale różni się od średniej stawki przemnożonej przez metraż analizowanego lokalu. |
| Indexed Contract Rent | Bieżący czynsz z umowy po indeksacji. | Przy 10 km średnia przed zaokrągleniem wynosi 148,164. |
| Last 6M Actual Rent | Średnia zaksięgowanych czynszów dla każdego sklepu z zamkniętych miesięcy od maja do października 2026 r., następnie średnia sklepów. | Dla pobliskich sklepów wynik to 150,3115 zł za m². Źródło dotyczy działających sklepów. |
| Open Stores | Unikalne działające sklepy w promieniu do wybranej odległości włącznie. | 0 przy 500 m, 3 przy 1 km, 16 przy 5 km i 30 przy 10 km. |
| Similar Stores | Do 25 podobnych sklepów w kraju na podstawie cech pozacenowych. | Promień nie zmienia tej grupy. Filtry pozycji w rankingu lub metrażu mogą ją zawęzić. |
| Market Listings | Aktywne oferty najmu komercyjnego w PLN w wybranym promieniu. | Cena ofertowa może się zmienić w negocjacjach. |
| Approved Projects | Lokalne projekty po decyzji komitetu. | Kwota zatwierdzona może się różnić od stawki podpisanej. Sprawdź etap projektu. |
| Średnia arytmetyczna i mediana | Każdy porównywalny obiekt ma taką samą wagę. Mediana opisuje środek uporządkowanego zbioru. | Przy wysokiej średniej sprawdź duże obserwacje. Nie łącz wszystkich grup w jedną. |

## Jak uzgodnić wynik

* **Odchylenie kwotowe** = średnia grupy − stawka lokalu. 148,164 − 174,53 = −26,366 zł za m². Raport pokazuje −26,37 zł.
* **Odchylenie procentowe** = różnica ÷ stawka lokalu. Średnia grupy jest o 15,1% niższa od oferty. Po zmianie mianownika na średnią grupy oferta jest o 17,8% wyższa. Każdy wynik odpowiada na inne pytanie.
* **Scenariusz miesięczny** = (oferta − średnia stawka) × powierzchnia lokalu. 26,366 × 92,19 ≈ 2 431 zł. Średni całkowity czynsz lokali porównawczych wynosi 15 783,03 zł. Odjęcie go od kwoty oferty porównywałoby lokale o różnych powierzchniach.
* **Brak porównywalnych obiektów** oznacza brak średniej i odchylenia. Przy brakującym lub zerowym mianowniku procent pozostaje pusty. Warto wtedy ponownie sprawdzić filtry.
* **Przedział 143–155 zł** to propozycja negocjacyjna oparta na dwóch punktach odniesienia. Nie ma przypisanego poziomu ufności. W scenariuszu nie uwzględniam wakacji czynszowych, zachęt właściciela ani opłat eksploatacyjnych.

[Odtwórz przykład](guide.pl.md) · [Sprawdź zapisane wyniki](dax-results.csv)
