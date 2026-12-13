# Architektura techniczna | Od danych o najmie do czterech porównań

[English](engineering.md) · **Polski** · [Projekt](../README.pl.md)

[Kontrakt miar](metric-contract.pl.md) · [Weryfikacja](validation.pl.md) · [Instrukcja](guide.pl.md)

## 1. Przepływ danych i zakres

Model w Power BI Service czyta osadzony zestaw syntetyczny z 1 listopada 2026 r. Lokalnie kompresuję osiem wygenerowanych plików CSV algorytmem GZip i koduję je w Base64. Publiczna wersja działa bez lokalnej ścieżki i poświadczeń hurtowni.

Diagram pokazuje główną ścieżkę filtrowania. Projekt TMDL zawiera 78 tabel i 647 jawnych miar, w tym elementy pomocnicze dla języka i prezentacji. Układ i interakcje zapisuję w PBIR.

```mermaid
flowchart TD
    C[DimLocation] --> O[FactOpenStores]
    C --> S[FactSimilarStores]
    C --> L[FactMarketListings]
    C --> P[FactApprovedProjects]
    O --> M[DAX]
    S --> M
    L --> M
    P --> M
    M --> V[Power BI · Deneb · SVG]
```

| Warstwa | Jeden wiersz | Liczba | Znaczenie |
|---|---|---:|---|
| Analizowane lokale i regiony | Lokal lub kod regionu w odpowiedniej tabeli | 60 + 16 | Najpierw wybierz jeden lokal. |
| Działające sklepy | Lokal × sklep w pobliżu | 1 177 | Ten sam sklep może wystąpić przy kilku lokalach. |
| Podobne sklepy | Lokal × sklep z rankingu | 1 500 | Każdy lokal ma przed filtracją 25 odpowiedników w kraju. |
| Ogłoszenia | Lokal × ogłoszenie | 1 103 | Ceny ofertowe opisują dostępne alternatywy. |
| Zatwierdzone projekty | Lokal × projekt | 880 | Zachowuję źródło stawki właściwe dla etapu. |
| Historia czynszów | Sklep × miesiąc księgowy w dwóch plikach | 1 338 + 1 308 | Najpierw wyliczam wynik sklepu, następnie średnią grupy. |

Cztery tabele porównawcze zawierają łącznie **4 660 par**. Jeden sklep może trafić zarówno do grupy lokalnej, jak i ogólnopolskiej. Połączenie grup w jedną średnią zwiększyłoby wagę części sklepów i wymieszało stawki z umów z ofertami.

## 2. Dobór geograficzny

W demie stosuję wzór Haversine’a i zaokrąglam odległość w górę do pełnego metra. Sklep oddalony o 1 000,1 m wypada z grupy przy limicie 1 000 m. Suwak wpływa tylko na trzy grupy lokalne.

Wariant dla hurtowni ilustruje uproszczony fragment SQL dla Snowflake. Zakłada dwa przygotowane zbiory punktów GEOGRAPHY. Demo działa bez połączenia ze Snowflake.

```sql
SELECT c.location_id, p.store_code,
       CEIL(ST_DISTANCE(c.geo, p.geo)) AS distance_meters
FROM candidates AS c
JOIN stores AS p
  ON ST_DWITHIN(c.geo, p.geo, 10000)
```

W projekcie referencyjnym przed doborem przestrzennym porządkuję wersje ogłoszeń według identyfikatora. Aktualizacja ceny nie tworzy wtedy drugiego obiektu. Identyfikatory sklepów, ogłoszeń i projektów opisują odmienne obiekty.

## 3. Podobieństwo niezależne od ceny

Sklepy szereguję według ważonej odległości cech. W poniższym fragmencie dwie różnice powierzchni dzielę przez 100 m² i dodaję trzy składniki opisujące różnice w kategoriach. Czynsz jest przedmiotem porównania. Uwzględnienie go w rankingu faworyzowałoby sklepy o podobnej stawce.

```javascript
const totalAreaGap = (store.TotalAreaSqm - loc.TotalAreaSqm) / 100;
const salesAreaGap = (store.SalesAreaSqm - loc.SalesAreaSqm) / 100;
const dist = Math.sqrt(
  0.30 * totalAreaGap ** 2 +
  0.20 * salesAreaGap ** 2 +
  0.25 * Number(store.LocationType !== loc.LocationType) +
  0.15 * Number(store.PremisesType !== loc.PremisesType) +
  0.10 * Number(store.LocationFunctionCode !== loc.LocationFunctionCode)
);
```

Mniejsza odległość oznacza bliższe dopasowanie. Indeks podobieństwa wynosi `1 / (1 + odległość)`. Pierwszych 25 pozycji dzielę na miejsca 1-5, 6-10, 11-20 i 21-25. Wagi są założeniem projektowym. Przed rzeczywistym wdrożeniem zweryfikowałbym je z negocjatorami.

## 4. DAX i okresy rozliczeniowe

Miara dla działających sklepów przechodzi przez unikalne kody z użyciem `AVERAGEX`. Po wyborze źródła i jednostki czynszu każdy sklep wnosi jedną wartość. Widok księgowy obejmuje zamknięte miesiące od maja do października 2026 r. Dzień odcięcia przypada na początek listopada, dlatego listopad pomijam.

Na stronie decyzyjnej punktem odniesienia jest średnia lokalna stawka. Dwie poniższe miary zachowują kontekst stawki nawet po przełączeniu tabeli na kwoty miesięczne.

```dax
Site vs local mean % =
    VAR _s = [Site rate]
    VAR _m = [Local mean rate]
    RETURN IF(NOT ISBLANK(_s) && _m>0,DIVIDE(_s-_m,_m))

Monthly gap at site area =
    VAR _s = [Site rate]
    VAR _m = [Local mean rate]
    RETURN IF(NOT ISBLANK(_s) && _m>0 && [Site area]>0,(_s-_m)*[Site area])
```

W szczegółach grupy punktem odniesienia jest analizowany lokal. W Warszawie średnia jest o 5,8% wyższa od stawki lokalu, a stawka o 5,5% niższa od średniej. [Przykład obliczeń](metric-contract.pl.md)

## 5. Interakcje

* **Kontekst.** Sześć stron raportu korzysta z jedenastu stron podpowiedzi. Zakładki zmieniają widok porównania i cztery zakresy PSS. Zmiana języka przełącza opisy, komunikaty i formatowanie przy zachowaniu wybranego lokalu. Separatory liczb w natywnych tabelach mogą zależeć od ustawień regionalnych przeglądarki.
* **Prezentacja.** Obok karty ze stałym metrażem znajduje się tabela z przełącznikiem jednostki. Z czterech widoków grup można przejść przez histogram do czterech stron szczegółów. Małe grupy mają ostrzeżenie, a pojedynczy sklep można otworzyć bezpośrednio.
* **Rozkład.** Szerokość według reguły Freedmana-Diaconisa to `2 × IQR / N^(1/3)`. Przy dodatnim rozstępie i zerowym IQR stosuję rozstęp podzielony przez sześć. Typowa liczba przedziałów po zaokrągleniu mieści się w granicach 4-8. Zakres obejmuje maksimum. Puste grupy i pojedyncze wartości wymagają odrębnej obsługi.
* **Identyfikacja zaznaczenia.** DAX dostarcza przedziały do Deneb. Vega wiąże słupki bezpośrednio z wierszami bez ich ponownej agregacji. Zaznaczenie filtruje ranking i zachowuje skład grupy w szczegółach.

### Sala sprzedaży

Model oblicza koszt za m² PSS dla lokalu. Dla grupy liczy koszt na poziomie pojedynczego obiektu i uśrednia ilorazy w wybranej próbie. Deneb przedstawia wykres rozrzutu i podział powierzchni. Różnice budżetowe są neutralne, bo większy lokal może oferować większą salę sprzedaży.

~~~DAX
Rent per selling sqm =
IF (
    [Selling space] > 0 && [Site area] >= [Selling space],
    DIVIDE ( [Site monthly], [Selling space] )
)
~~~

## 6. Granice wdrożenia

W demie syntetycznym są dostępne wszystkie lokale. Przy prawdziwych umowach ograniczyłbym dostęp według użytkownika i regionu oraz sprawdził wyniki na kontach z przypisaniami i bez nich. Wariant Snowflake i reguły uprawnień opisują możliwe wdrożenie. Publiczne demo nie stosuje tych ról.
