# MetroFresh | Retail Rent Benchmark

[English](README.md) · **Polski** · [Power BI PL/EN](https://app.powerbi.com/view?r=eyJrIjoiMjUxMWU1YTQtZTQ5My00NDZhLTliMzAtMWY2N2UwMDc5MjBhIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [Interaktywna analiza](https://dammkas-pbi.github.io/dammkas-repo/case-studies/retail-rent-benchmark/pl.html) · [Zobacz film · 56 s](https://dammkas-pbi.github.io/dammkas-repo/case-studies/retail-rent-benchmark/pl.html#film)

## Niższa stawka za m², a wyższy czynsz?

We wniosku inwestycyjnym dla warszawskiego lokalu **LOC-10002** przyjęto 138,61 zł/m² miesięcznie. To **o 5,5% mniej** niż średnia z indeksowanych umów 32 sklepów w okolicy. Lokal jest jednak o 25,15 m² większy od średniej. Miesięczny czynsz jest **o 18,4% wyższy**.

**Skierowałbym lokal do pełnej oceny inwestycyjnej.** Miesięczny budżet jest wyższy o 2 857 zł. Z 25,15 m² dodatkowej powierzchni aż 24,92 m² przypada na salę sprzedaży. Koszt **169,45 zł za m² sali** jest **o 10,3% niższy** od średniej lokalnej. Negocjowałbym w kierunku kwoty z wniosku. Przed podpisaniem umowy sprawdziłbym prognozy popytu, sprzedaży i marży oraz udział kosztów lokalu w sprzedaży.

## Czy dobór sklepów zmienia ocenę?

Powierzchnia sali sprzedaży (PSS) wynosi 108,67 m² przy powierzchni całkowitej (PC) 132,85 m². Średnie lokalne to odpowiednio 83,75 i 107,70 m². Zawężenie PSS do ±10% zmienia znak różnicy w budżecie. W próbie zostaje osiem sklepów. Przy ±15% różnica znów jest dodatnia. Koszt za m² PSS pozostaje poniżej średniej lokalnej w każdym z czterech wariantów. Na tle grupy krajowej jest **o 4,6% wyższy**. Demo nie zawiera wyników sprzedaży.

| PSS względem lokalu | Sklepy | Śr. czynsz miesięczny (zł) | Lokal a średnia | Śr. koszt / m² PSS (zł) | Lokal a średnia |
|---|---:|---:|---:|---:|---:|
| Bez ograniczeń | 32 | 15 557,19 | +18,4% | 188,83 | -10,3% |
| ±10% | 8 | 19 081,18 | -3,5% | 184,82 | -8,3% |
| ±15% | 15 | 17 012,62 | +8,2% | 170,93 | -0,9% |
| ±20% | 18 | 17 229,77 | +6,9% | 176,27 | -3,9% |

[![Sala sprzedaży](docs/screenshots/10_sala_sprzedazy.png)](docs/screenshots/10_sala_sprzedazy.png)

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
