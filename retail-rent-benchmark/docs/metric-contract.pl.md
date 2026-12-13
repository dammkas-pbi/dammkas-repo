# Czynsz, metraż i mianowniki

[English](metric-contract.md) · **Polski** · [Projekt](../README.pl.md)

## LOC-10002 · Warszawa · 10 km

Każdy sklep ma taką samą wagę. Stawka lokalu pochodzi z wniosku inwestycyjnego, a stawki 32 sklepów w okolicy z umów po indeksacji. Kwoty miesięczne w złotych. Obliczenia wykorzystują wartości przed zaokrągleniem.

| Pytanie | Obliczenie | Wynik |
|---|---|---:|
| Czy stawka jest konkurencyjna? | (138,61 - 146,6515625) / 146,6515625 | -5,5% |
| O ile średnia jest wyższa od stawki lokalu? | (146,6515625 - 138,61) / 138,61 | +5,8% |
| Ile wynosi różnica przy stałym metrażu? | (138,61 - 146,6515625) × 132,85 | -1 068,32 |
| Jaką różnicę uwzględnić w budżecie? | 18 414,34 - 15 557,1890625 | +2 857,15 |
| O ile procent jest wyższy czynsz? | 2 857,1509375 / 15 557,1890625 | +18,4% |

Tabela decyzyjna odnosi stawkę do **średniej grupy**. Karty szczegółowe i tabela sklepów odnoszą wartości do **analizowanego lokalu**. Zmieniają się znak i mianownik. Średni czynsz miesięczny to średnia z indywidualnych kwot. Iloczyn średniej powierzchni i średniej stawki może dać inny wynik.

## Reguły doboru

- Przy ocenie lokalu obowiązuje oferta, po zatwierdzeniu przez komitet i podczas negocjacji wniosek inwestycyjny, a dla otwartego sklepu umowa. W tym przykładzie oferta wynosi 150,41 zł/m². Użycie oferty odwróciłoby wynik porównania z lokalną średnią.
- Promień obejmuje granicę i dotyczy sklepów w okolicy, ofert oraz projektów. Ranking 25 podobnych sklepów zależy od cech lokalu. Każdą grupę analizuję osobno.
- Umowy indeksowane oraz koszty z sześciu miesięcy dotyczą działających sklepów. Dla kosztów liczę średnią z zamkniętych miesięcy od maja do października 2026 r. dla każdego sklepu, a potem średnią sklepów. Lokalnie daje to 148,80 zł/m². Oferty zachowują ceny ofertowe. W projektach decyduje etap.
- Pusta grupa nie daje wyniku. Przy niedodatnim mianowniku procent stawki pozostaje pusty. Przy mniej niż pięciu obserwacjach sprawdź poszczególne rekordy.
- Przy stałym metrażu badam wpływ stawki. Przy rzeczywistych metrażach porównuję budżety. Ocena rentowności wymaga dodatkowo prognozy marży, kosztów adaptacji, zachęt i opłat eksploatacyjnych.

[Power BI](https://app.powerbi.com/view?r=eyJrIjoiMjUxMWU1YTQtZTQ5My00NDZhLTliMzAtMWY2N2UwMDc5MjBhIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [DAX](engineering.pl.md) · [CSV](dax-results.csv)

## Ile kosztuje metr sali sprzedaży?

Dzielę czynsz każdego obiektu przez jego PSS, a następnie liczę nieważoną średnią prawidłowych ilorazów. PSS musi być dodatnia i nie może przekraczać PC. Tak samo uśredniam udziały PSS w PC. Lokal ma 18 414,34 zł / 108,67 m². Dla 32 umów indeksowanych do 10 km średnia to 188,83 zł/m² PSS. Pozostała powierzchnia wynosi 24,18 m² wobec 23,95 m². Różnice liczę przed zaokrągleniem.

Zakres ±10% obejmuje od 90% do 110% PSS lokalu w obrębie każdej dostępnej grupy. Ranking krajowy zachowuje kolejność bez dobierania kolejnych sklepów. Ogłoszenia nie mają PSS. Pusta grupa nie ma średniej.

Oferta właściciela to 19 981,97 zł miesięcznie, o 1 567,63 zł więcej od wniosku inwestycyjnego. Przy stałych warunkach daje to 18 811,56 zł rocznie do negocjacji. Różnicę budżetową 2 857,15 zł miesięcznie liczę względem średniego czynszu lokalnego. Obie kwoty to scenariusze.

| PSS względem lokalu | Sklepy | Śr. czynsz miesięczny (zł) | Lokal a średnia | Śr. koszt / m² PSS (zł) | Lokal a średnia |
|---|---:|---:|---:|---:|---:|
| Bez ograniczeń | 32 | 15 557,19 | +18,4% | 188,83 | -10,3% |
| ±10% | 8 | 19 081,18 | -3,5% | 184,82 | -8,3% |
| ±15% | 15 | 17 012,62 | +8,2% | 170,93 | -0,9% |
| ±20% | 18 | 17 229,77 | +6,9% | 176,27 | -3,9% |
