# MetroFresh | Store Network Performance

[English](README.md) · [Analiza](https://dammkas-pbi.github.io/dammkas-repo/case-studies/store-network-performance/pl.html) · [Power BI](https://app.powerbi.com/view?r=eyJrIjoiZDAzY2UwNGUtZmU3Yi00NTk3LWFmMmEtODIyZWRkZDA0YWQ5IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [Film z napisami · 56 s](https://dammkas-pbi.github.io/dammkas-repo/case-studies/store-network-performance/pl.html#film) · [Pobierz PBIP · ZIP 25 MB](https://dammkas-pbi.github.io/dammkas-repo/store-network-performance/MetroFresh-Report-7A.7.zip)

## Sprzedaż rośnie. Którzy franczyzobiorcy potrzebują wsparcia?

Sprzedaż porównywalna wzrosła o **9,26%** przy planie **4,84%**. W 30 z 420 sklepów operator ponosił stratę we wrześniu, październiku i listopadzie 2028, a sieć co miesiąc miała dodatnią kontrybucję. Sprawdziłbym wszystkie 30 rozliczeń. Próg obrotu poniżej 180 tys. zł pozwoliłby wykryć tylko 3 z 28 przypadków w sklepach dojrzałych.

[![Wyniki sieci](docs/screenshots/cockpit.png)](https://app.powerbi.com/view?r=eyJrIjoiZDAzY2UwNGUtZmU3Yi00NTk3LWFmMmEtODIyZWRkZDA0YWQ5IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

Na stronie **Ryzyko operatora** wybierz listopad 2028 i ID sklepu **SIM-325**. Trzymiesięczna kontrybucja dla sieci wynosi 34 283,04 zł, a strata operatora 14 434,76 zł. [Analiza](docs/business-case.md#polski) pokazuje drugi przykład, SIM-231, i odróżnia udział w liczbie przypadków od częstości ryzyka.

## Jak powstał raport

W Pythonie wygenerowałem dane syntetyczne. W Microsoft Fabric zbudowałem potok danych i transformacje Spark. Zaprojektowałem model semantyczny, miary i raport w Power BI. [Diagram architektury i szczegółowość tabel](docs/architecture.md#polski).

[Skąd 30 z 420 sklepów? SQL, DAX i Python (EN)](docs/operator-risk.md)

| Warstwa | Przykłady z projektu |
| --- | --- |
| [Bronze](src/bronze.py) | Kontrola sum plików, terminów dostaw i liczby wierszy. |
| [Silver](src/silver.sql) | Przypisanie właściwej umowy i zespołu do okresu. |
| [Gold](src/gold.sql) | 17 tabel Delta, w tym pary LfL, spłata inwestycji i ryzyko operatora. |
| [DAX](src/monthly.dax) | Kontrola miesięcznych KPI dla ośmiu ustawień filtrów. |
| [Python](src/case77.py) | Odtworzenie wyników z migawki Gold. |

Pierwsze trzy pliki to fragmenty notebooków, które wymagają kontekstu środowiska Fabric. Potoki uruchamiałem na żądanie. Demo działa na migawce w trybie Import. Wszystkie sklepy, progi, daty i rozliczenia pochodzą z symulacji.

## Odtwórz analizę

Rozpakuj ZIP do krótkiej ścieżki. W katalogu z plikami PBIP wykonaj poniższe polecenia w Pythonie 3.11 lub nowszym. Otwórz jeden projekt w Power BI Desktop i odśwież dane. Wersja Desktop zawiera Key Influencers. Wersja Web porównuje mediany i liczebności grup.

```sh
python relocate.py
python case77.py
python audit_monthly77.py evidence/dax-monthly77.json
```

[Wyniki kontroli i ograniczenia](docs/validation.md) · [SIM-314 JSON](docs/case77.json)
