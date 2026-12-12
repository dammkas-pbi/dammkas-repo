# Architektura techniczna | Od danych o najmie do czterech porównań

[English](engineering.md) · **Polski** · [Projekt](../README.pl.md)

[Kontrakt miar](metric-contract.pl.md) · [Weryfikacja](validation.pl.md) · [Instrukcja](guide.pl.md)

## 1. Przepływ danych i zakres

Publiczny raport importuje syntetyczne dane według stanu na 1 listopada 2026 r. Node.js generuje osiem plików CSV. Podczas budowania projektu dane są kompresowane w GZip i kodowane w Base64. Jeśli parametr folderu jest pusty, Power Query odczytuje osadzony zbiór. Podczas prac nad modelem można użyć lokalnych CSV o takim samym schemacie.

Diagram pokazuje główny kierunek filtrowania i warstwę obliczeń. Pełny model obejmuje 26 tabel i 213 jawnych miar, w tym miary pomocnicze wizualizacji. Definicje modelu zapisano w TMDL, a układ raportu w PBIR.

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

Mniejsza odległość oznacza bliższe dopasowanie. Indeks podobieństwa wynosi `1 / (1 + odległość)`. Pierwszych 25 pozycji dzielę na miejsca 1–5, 6–10, 11–20 i 21–25. Wagi są założeniem projektowym. Przed rzeczywistym wdrożeniem zweryfikowałbym je z negocjatorami.

## 4. DAX i okresy rozliczeniowe

Miara dla działających sklepów przechodzi przez unikalne kody z użyciem `AVERAGEX`. Po wyborze źródła i jednostki czynszu każdy sklep wnosi jedną wartość. Widok księgowy obejmuje zamknięte miesiące od maja do października 2026 r. Dzień odcięcia przypada na początek listopada, dlatego listopad pomijam.

```dax
Open Stores Avg Diff =
    VAR _Peer = [Open Stores Avg Rent]
    VAR _Bench = [Benchmark Location Rent]
    RETURN IF(ISBLANK(_Peer) || ISBLANK(_Bench), BLANK(), _Peer - _Bench)
```

Miara odchylenia zachowuje brak wyniku. Jeśli po filtracji nie zostanie żaden sklep, nie można przyjąć czynszu równego zero. W odchyleniu procentowym funkcja `DIVIDE` używa stawki analizowanego lokalu jako mianownika.

## 5. Interakcje i renderowanie

* **Kontekst.** Wśród siedmiu stron raportu jest wspólna przestrzeń z dziewięcioma widokami. 31 zakładek steruje widocznością i zachowuje lokal oraz filtry. Osobny wybór jednostki w szczegółach umożliwia przełączenie miary po przejściu z histogramu.
* **Rozkład.** Szerokość według reguły Freedmana–Diaconisa to `2 × IQR / N^(1/3)`. Przy dodatnim rozstępie i zerowym IQR stosuję rozstęp podzielony przez sześć. Typowa liczba przedziałów po zaokrągleniu mieści się w granicach 4–8. Zakres obejmuje maksimum. Puste grupy i pojedyncze wartości wymagają odrębnej obsługi.
* **Identyfikacja zaznaczenia.** DAX dostarcza przedziały do Deneb. Vega wiąże słupki bezpośrednio z wierszami bez ich ponownej agregacji. Zaznaczenie filtruje ranking i zachowuje skład grupy w szczegółach.
* **Renderowanie.** Cztery wykresy zakresowe na Executive One-Pager zastąpiłem grafikami SVG tworzonymi w DAX. Pozostały tam cztery histogramy Deneb. Liczba osadzonych wizualizacji na tym widoku spadła z ośmiu do czterech. Nie mierzyłem wpływu tej zmiany na czas ładowania.

## 6. Granice wdrożenia

W demie syntetycznym są dostępne wszystkie lokale. Przy prawdziwych umowach ograniczyłbym dostęp według użytkownika i regionu oraz sprawdził wyniki na kontach z przypisaniami i bez nich. Wariant Snowflake i reguły uprawnień opisują możliwe wdrożenie. Publiczne demo nie stosuje tych ról.
