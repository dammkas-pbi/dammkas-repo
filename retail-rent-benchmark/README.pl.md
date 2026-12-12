# Retail Rent Benchmark | MetroFresh Express

[English](README.md) · **Polski** · [Interaktywny raport Power BI](https://app.powerbi.com/view?r=eyJrIjoiMjUxMWU1YTQtZTQ5My00NDZhLTliMzAtMWY2N2UwMDc5MjBhIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [Ilustrowane studium przypadku po angielsku](https://dammkas-pbi.github.io/dammkas-repo/case-studies/retail-rent-benchmark/)

**Czy zaakceptować ofertę najmu w Warszawie za 174,53 zł za m² miesięcznie?** Wróciłbym do negocjacji. Trzydzieści działających sklepów w promieniu 10 km płaci średnio 148,16 zł za m² po indeksacji. Dla proponowanego lokalu o powierzchni 92,19 m² oznacza to **około 2 431 zł miesięcznie** różnicy.

Projekt powstał na podstawie decyzji, którą wspierałem zawodowo w ekspansji sieci handlowej. Na potrzeby portfolio odtworzyłem analizę na danych syntetycznych. Lokale, warunki najmu i wyniki są fikcyjne. Kwota pokazuje potencjał negocjacji. Faktyczna oszczędność zależałaby od zawartej umowy.

[![Podsumowanie dla LOC-10001 z czterema grupami porównawczymi](docs/screenshots/02_executive_one_pager.png)](https://app.powerbi.com/view?r=eyJrIjoiMjUxMWU1YTQtZTQ5My00NDZhLTliMzAtMWY2N2UwMDc5MjBhIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

## 1. Cztery perspektywy w negocjacjach jednej umowy

Wybierz **LOC-10001** (MF-0001), lokal przy ulicy handlowej na etapie oceny. Ustaw czynsz za m², stawki umowne po indeksacji i promień 10 km. Kwoty w tabeli oznaczają miesięczny czynsz w zł za m² według stanu na 1 listopada 2026 r.

| Grupa | Liczba | Średnia | Mediana | Średnia względem oferty | Zastosowanie |
|---|---:|---:|---:|---:|---|
| Działające sklepy w pobliżu | 30 | 148,16 | 143,30 | −15,1% | Punkt odniesienia z lokalnych umów. |
| Podobne sklepy w Polsce | 25 | 123,80 | 114,67 | −29,1% | Sprawdzenie, czy metraż i format uzasadniają wyższą stawkę. |
| Ogłoszenia rynkowe | 30 | 155,27 | 152,24 | −11,0% | Ocena dostępnych ofert wynajmujących. |
| Zatwierdzone projekty | 21 | 150,16 | 143,66 | −14,0% | Porównanie z nowszymi decyzjami inwestycyjnymi z uwzględnieniem etapu umowy. |

Do negocjacji przyjąłbym roboczo **143–155 zł za m²**. Zaokrąglone granice wynikają z mediany lokalnych umów i średniej z ogłoszeń. Przed ustaleniem maksymalnej stawki sprawdziłbym z negocjatorem ekspozycję lokalu, ruch pieszy, udział właściciela w kosztach adaptacji i opłaty eksploatacyjne. Podobne sklepy z całego kraju ułatwiają ocenę wpływu formatu, ale działają na rynkach o różnym popycie.

## 2. Czy mniejszy promień zmienia rekomendację?

Przy 5 km średnia rośnie do 154,77 zł dla 16 sklepów. Przy 1 km spada do 140,17 zł, ale pozostają tylko trzy sklepy. Przed oparciem negocjacji na tak małej próbie przejrzałbym każdą umowę. W każdym z tych ustawień grupa ogólnopolska nadal liczy 25 sklepów.

[![Sklepy w pobliżu, histogram, mapa i ranking umów](docs/screenshots/03_benchmark_open_stores.png)](docs/guide.pl.md)

## 3. Od danych do decyzji komitetu

Interaktywne demo Power BI korzysta z osadzonych danych syntetycznych. Dokumentacja pokazuje również, jak zrealizowałbym dobór geograficzny w Snowflake. Publiczny raport nie wysyła zapytań do hurtowni.

| Pytanie | Decyzja projektowa | Dokumentacja |
|---|---|---|
| Jak dobrać grupę? | Rozdzielam odległość od podobieństwa w skali kraju. Wyłączam czynsz z oceny podobieństwa. | [Architektura i kod](docs/engineering.pl.md) |
| Jak rozumieć różnicę? | Mianownikiem jest oferta. Rozróżniam stawkę umowną i czynsz zaksięgowany. | [Kontrakt miar](docs/metric-contract.pl.md) |
| Jak uzasadnić wynik? | Ze słupka histogramu przechodzę do konkretnych rekordów i zmieniam jednostkę przy stałej grupie. | [Instrukcja i zrzuty ekranów](docs/guide.pl.md) |
| Jak sprawdziłem rozwiązanie? | Uzgodniłem zbiory źródłowe, odległości, histogram i powiązania raportu. | [Walidacja](docs/validation.pl.md) · [68 zapisanych testów DAX](docs/dax-results.csv) |

**Zakres.** W modelu jest 60 analizowanych lokali, 4 660 par lokal–obiekt porównawczy i 2 646 miesięcznych zapisów księgowych. W portfolio prezentuję wybrane fragmenty SQL, DAX i JavaScript. Kompletne pliki edytowalne, model, dane i skrypty przechowuję osobno.

[Słownik](docs/glossary.pl.md) · [Powiązany projekt · Ekspansja i kadra terenowa](../field-expansion-analytics/README.pl.md) · [Damian Kasperski na LinkedIn](https://www.linkedin.com/in/damian-kasperski-2b4ba0177/)
