# MetroFresh | Store Network Performance 7A.7

[Polski](#polski) · [English](#english)

```mermaid
flowchart TB
  S["Python · SIM-314<br/>20 streams · 140 files · 7 batches"]
  subgraph F["Microsoft Fabric · OneLake Lakehouse"]
    direction TB
    B["Bronze · Delta<br/>Source revisions · SHA-256"]
    V["Silver · 22 Delta tables<br/>Typed history · store registry · monthly controls"]
    G["Gold · 17 Delta tables<br/>Shared dimensions · facts by grain"]
    O["Release controls<br/>Logs · version checks · quarantine"]
    B --> V --> G
    B -.-> O
    V -.-> O
    G -.-> O
  end
  S -->|"CSV · JSONL · Parquet"| B
  G -->|"Validated snapshot"| P["Power BI Import · DAX"]
  P --> D["Desktop · Key Influencers"]
  P --> W["Web · Group medians and sample sizes"]
```

## Polski

**Czy sklepy rosną i czy inwestycje opłacają się obu stronom?** W scenariuszu MetroFresh sprzedaż porównywalna wzrosła o 9,26% przy planie 4,84%. Jednocześnie w 30 z 420 ocenionych sklepów operator ponosił stratę przez trzy kolejne miesiące, w których sieć osiągała dodatnią kontrybucję. Wspólny model pozwala przejść od tego sygnału do konkretnego formatu, zespołu i sklepu.

Dane są syntetyczne. Wyniki dotyczą okresu od grudnia 2027 do listopada 2028. W następnym miesiącu 65 sklepów czeka jeszcze na zamknięcie rozliczeń.

### Jak powstaje wynik

1. **Źródła i Bronze.** Python generuje m.in. zdarzenia CRM, sprzedaż z kas, umowy najmu, koszty, rozliczenia operatorów i księgowania inwestycji. Pipeline w Fabric uruchamia notebook Spark. Kontrola SHA-256 i liczby wierszy obejmuje każdą dostawę. Bronze zachowuje 1 163 341 wersji rekordów. Próba ponownego wczytania tej samej partii zachowała wersję Delta.
2. **Silver.** Warstwa rozdziela datę obowiązywania od chwili otrzymania korekty. Zachowuje 2 939 wcześniejszych wersji. Łączy 480 otwarć z projektami, przydziałami zespołów i umowami operatorów. Rejestr projektów obejmuje też 80 lokalizacji bez otwarcia.
3. **Gold.** Notebook pobiera zatwierdzone wersje tabel Silver. Po osobnych zapisach Delta sprawdza klucze, liczby wierszy i skróty. Rejestr wydania wskazuje wspólny komplet wersji. Wymiary filtrują fakty jednokierunkowo. Dzięki temu sprzedaż z jednego dnia nie mnoży się przez liczbę pozycji faktur.
4. **Power BI.** Jeden model Import obsługuje oba warianty. DAX rozróżnia zespół przypisany przy decyzji inwestycyjnej i zespół odpowiedzialny w miesiącu sprzedaży. Dla przykładowego menedżera wybór zmienia portfel z 24 do 30 sklepów, a LfL z 12,13% do 9,23%. Tę zmianę trzeba uwzględnić przy porównywaniu zespołów.

### Co oznacza jeden wiersz

| Fakt | Poziom szczegółowości i reguła |
|---|---|
| Trading | Sklep i dzień. Sprzedaż netto sumujemy z dni handlu. |
| Performance | Sklep i miesiąc. Dla obu średnich każdy pełny, rozliczony miesiąc z co najmniej jednym dniem handlu waży tyle samo. |
| Growth | Sklep i miesiąc porównania. LfL dzieli sprzedaż tych samych sklepów przez ich sprzedaż rok wcześniej i odejmuje 1. Oba miesiące muszą być pełne i zamknięte. |
| Returns | Projekt i miesiąc obserwacji. Stan spłaty liczymy na koniec wyboru. Mediana dotyczy spłaconych inwestycji. |
| Risk | Sklep i miesiąc kończący okno trzech rozliczeń tego samego operatora. Brak pełnego okna wyklucza sklep z oceny. |

### Jak sprawdzić liczby

W okresie domyślnym 4 808 pełnych miesięcy działalności sklepów daje średni miesięczny obrót **306 118,08 PLN** i kontrybucję sieci **29 784,65 PLN** na sklep. Kontrybucja to obrót netto po odjęciu kosztu towarów, czynszu, kosztów własnych sieci i wynagrodzenia operatora. Dla progu sprzedaży każdego sklepu uwzględniamy tylko jego miesiące od pierwszej rocznicy. Wiek ustalamy osobno dla każdego miesiąca. Kontrola w Pythonie odtwarza sprzedaż z dni handlowych, kontrybucję ze składników i porównania rok do roku.

**Granice projektu.** Procesy Fabric uruchamiano ręcznie. Demo korzysta z zatwierdzonej migawki Gold. Desktop czyta lokalne pliki, a pakiet dla Service zawiera skompresowaną kopię danych. Nowe wydanie wymaga odbioru i ponownej budowy modelu. Analiza cech pokazuje zależności w symulacji. Decyzja o inwestycji wymagałaby niezależnej weryfikacji na rzeczywistych danych.

## English

**Are comparable stores growing, and who benefits from the investment?** Like-for-like sales rose 9.26% against a 4.84% target. Yet in 30 of 420 eligible stores, the operator lost money in each of three consecutive months while the franchisor earned a positive contribution. A shared model lets an analyst trace this signal to a format, a team and a store.

All data is synthetic. The default period runs from December 2027 through November 2028. In the following month, 65 stores still have pending settlements.

### From source to decision

1. **Sources and Bronze.** Python generates CRM events, point-of-sale records, leases, operating costs, franchise settlements and investment entries. A Fabric pipeline runs a Spark notebook. File checks cover SHA-256 hashes and row counts. Bronze retains 1,163,341 record versions. Replaying a previously loaded batch left the Delta version unchanged.
2. **Silver.** Separate timestamps capture when a change took effect and when the team learned about it. Silver retains 2,939 earlier versions. A store registry links 480 openings to projects, team assignments and franchise contracts. The project dimension also covers 80 sites that never opened during the simulation.
3. **Gold.** A notebook reads approved Silver versions. Each Delta table is written separately. Keys, row counts and hashes are checked before the release register records a consistent set of versions. Shared dimensions filter each fact table in one direction, preventing daily sales from multiplying across invoice lines.
4. **Power BI.** One Import model supports both report variants. DAX can attribute performance to the team at investment approval or to the team responsible in the sales month. For one manager, that choice changes the portfolio from 24 to 30 stores and LfL growth from 12.13% to 9.23%. Portfolio composition matters when comparing teams.

### What each row represents

| Fact | Grain and calculation |
|---|---|
| Trading | One store and day. Net sales include trading days only. |
| Performance | One store and month. Both averages give equal weight to each full, settled store-month with at least one trading day. |
| Growth | One store and comparison month. LfL divides total sales of matched stores by prior-year sales of those same stores, then subtracts 1. Both months must be full and settled. |
| Returns | One project and observation month. Recovery is measured at period end. Median payback covers recovered investments only. |
| Risk | One store and ending month of a three-month window under the same operator. Incomplete windows are excluded. |

### Reconciliation and limits

Across 4,808 eligible store-months, average monthly net sales were **PLN 306,118.08** per store. Average monthly franchisor contribution was **PLN 29,784.65** per store after deducting cost of goods, rent, network expenses and the operator fee. The sales benchmark evaluates each store using only its months from the first anniversary onward. Maturity is assigned separately in each sales month. Python checks reconstruct monthly sales from daily records, contribution from its components and prior-year comparisons.

Fabric pipelines ran on demand. The demo uses an approved Gold snapshot. Desktop reads local files and the Service package embeds compressed data. A new release requires validation and a model rebuild. Store characteristics reveal associations within the simulation. Investment decisions would require separate evidence from real operations.
