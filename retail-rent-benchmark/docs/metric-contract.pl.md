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
