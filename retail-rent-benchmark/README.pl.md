# MetroFresh | Retail Rent Benchmark

[English](README.md) · **Polski** · [Power BI PL/EN](https://app.powerbi.com/view?r=eyJrIjoiMjUxMWU1YTQtZTQ5My00NDZhLTliMzAtMWY2N2UwMDc5MjBhIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [Interaktywna analiza](https://dammkas-pbi.github.io/dammkas-repo/case-studies/retail-rent-benchmark/pl.html) · [Zobacz film · 56 s](https://dammkas-pbi.github.io/dammkas-repo/case-studies/retail-rent-benchmark/pl.html#film)

## Niższa stawka za m², a wyższy czynsz?

We wniosku inwestycyjnym dla warszawskiego lokalu **LOC-10002** przyjęto 138,61 zł/m² miesięcznie. To **o 5,5% mniej** niż średnia z indeksowanych umów 32 sklepów w okolicy. Lokal jest jednak o 25,15 m² większy od średniej. Miesięczny czynsz jest **o 18,4% wyższy**.

Kontynuowałbym negocjacje. Dla 132,85 m² stawka z wniosku daje o 1 068 zł niższy koszt miesięczny niż średnia lokalna zastosowana do tego samego metrażu. Zespół musi jednak zaplanować 18 414 zł wobec średniego czynszu 15 557 zł. Przed podpisaniem umowy porównałbym prognozę dodatkowej marży z **różnicą 2 857 zł miesięcznie**.

[![LOC-10002 · Czynsz miesięczny](docs/screenshots/07_miesiecznie.png)](https://app.powerbi.com/view?r=eyJrIjoiMjUxMWU1YTQtZTQ5My00NDZhLTliMzAtMWY2N2UwMDc5MjBhIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

## Które stawki wziąć do negocjacji?

| Grupa | Liczba | Średnia zł/m² | Lokal względem średniej | Średnia zł/mies. |
|---|---:|---:|---:|---:|
| Sklepy w okolicy | 32 | 146,65 | -5,5% | 15 557,19 |
| Podobne sklepy w Polsce | 25 | 125,85 | +10,1% | 16 531,13 |
| Oferty najmu | 30 | 155,27 | -10,7% | 17 042,07 |
| Zatwierdzone projekty | 24 | 148,86 | -6,9% | 16 490,22 |

Średnia lokalna jest stabilna przy 5 km (22 sklepy, 146,21 zł/m²) i 10 km. W promieniu 1 km jest tylko jeden sklep. W rankingu krajowym pomijam odległość i czynsz. Sprawdziłbym, czy ekspozycja lub ruch pieszy uzasadniają wyższą stawkę. Oferty pokazują alternatywy, a projekty wcześniejsze decyzje. Trzy sklepy występują w rankingu krajowym i grupie lokalnej, dlatego analizuję średnie oddzielnie.

**[20 / 60](https://dammkas-pbi.github.io/dammkas-repo/case-studies/retail-rent-benchmark/pl.html#sites)** · W sześciu lokalizacjach stawka jest niższa, a miesięczny czynsz wyższy. W czternastu jest odwrotnie. W tabeli można wyświetlić wszystkie 60 lokalizacji lub tylko te 20 przypadków.

## Jak zbudowałem i sprawdziłem raport

- [Instrukcja ze zrzutami 4K](docs/guide.pl.md) · [Słownik](docs/glossary.pl.md)
- [Definicje miar i obliczenia](docs/metric-contract.pl.md)
- [Model, odległości, ranking podobieństwa i DAX](docs/engineering.pl.md)
- [Weryfikacja dla 1 920 kombinacji filtrów](docs/validation.pl.md) · [102 testy DAX](docs/dax-results.csv)

Odtworzyłem problem znany mi z pracy w ekspansji na syntetycznych danych z 1 listopada 2026 r. Lokalizacje i warunki najmu są przykładowe. Różnice scenariuszowe nie są zrealizowanymi oszczędnościami. Film ma angielskiego lektora, animowane interakcje oraz opcjonalne napisy PL i EN.

[MetroFresh Expansion & Workforce](../field-expansion-analytics/README.pl.md) · [Damian Kasperski](https://www.linkedin.com/in/damian-kasperski-2b4ba0177/)
