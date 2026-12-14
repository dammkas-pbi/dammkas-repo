# MetroFresh | Store Network Performance

[Polski](#polski) · [English](#english) · [Architecture](architecture.md) · [Power BI · Live report](https://app.powerbi.com/view?r=eyJrIjoiZDAzY2UwNGUtZmU3Yi00NTk3LWFmMmEtODIyZWRkZDA0YWQ5IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

## Polski

### Których operatorów pominiemy, jeśli sprawdzimy tylko sklepy o niskim obrocie?

**Próg 180 tys. zł wskazałby tylko 3 z 28 dojrzałych sklepów z ryzykiem.** W aż 21 przypadkach obrót przekraczał 200 tys. zł. Dlatego do przeglądu umów wybrałbym wszystkie sklepy z powtarzającą się stratą operatora, nawet jeśli ich sprzedaż rośnie.

W syntetycznej sieci MetroFresh od grudnia 2027 do listopada 2028 sprzedaż porównywalna (LfL) wzrosła o **9,26%** przy planie **4,84%**. Średni miesięczny obrót netto na sklep to **306 118 zł**, a średnia miesięczna kontrybucja sklepu dla sieci wynosi **29 785 zł**. Obie średnie obejmują 4 808 pełnych, zamkniętych miesięcy działalności sklepów z co najmniej jednym dniem handlu. LfL opiera się na 3 847 parach tego samego sklepu i miesiąca rok do roku.

### Jak odróżnić częstotliwość ryzyka od liczby spraw?

W każdym sklepie policzyłem średni obrót z pełnych, rozliczonych miesięcy od pierwszej rocznicy otwarcia. Każdy sklep trafił do jednej grupy na podstawie niezaokrąglonego wyniku. Potem sprawdziłem, czy **ten sam operator we wrześniu, październiku i listopadzie 2028 ponosił stratę przy dodatniej kontrybucji sieci w każdym z tych miesięcy**.

| Średni obrót miesięczny | Sklepy | LfL | Śr. kontrybucja na sklep i miesiąc | Ryzyko / ocenione | Udział |
|---|---:|---:|---:|---:|---:|
| Poniżej 180 tys. zł | 14 | +5,43% | 6 641 zł | 3 / 14 | 21,43% |
| Od 180 do 200 tys. zł włącznie | 12 | +10,37% | 14 199 zł | 4 / 11 | 36,36% |
| Powyżej 200 tys. zł | 340 | +9,31% | 31 413 zł | 21 / 337 | 6,23% |

Z 366 sklepów z obserwacją po pierwszej rocznicy cztery zamknięto przed listopadem. W pozostałych 362 wystąpiło 28 przypadków ryzyka. Wśród 58 ocenionych młodszych sklepów były jeszcze dwa. Razem daje to **30 z 420** na karcie ryzyka.

Najwyższy odsetek wystąpił w grupie środkowej, liczącej tylko 11 ocenionych sklepów. Jeden przypadek zmienia tam wynik o 9,09 p.p. W największej grupie częstość była najniższa, a jednocześnie przypadało na nią **75% wszystkich przypadków w dojrzałych sklepach**. Odsetek pomaga wytypować grupy do analizy, liczba przypadków pozwala zaplanować pracę zespołu.

### Sklep SIM-231 | Transit

Wybierz domyślne 12 miesięcy i w filtrach ustaw ID sklepu na SIM-231. Wzrost LfL **11,92%** przekracza plan **4,84%**. Na miesiąc przypada **225 614 zł obrotu** i **21 599 zł kontrybucji dla sieci**. Na stronie ryzyka widać drugi wynik tej samej umowy.

| Okres | Kontrybucja sieci | Wynik operatora |
|---|---:|---:|
| Wrzesień 2028 | 23 274,92 zł | -1 919,68 zł |
| Październik 2028 | 23 582,74 zł | -1 802,76 zł |
| Listopad 2028 | 23 734,69 zł | -1 839,95 zł |
| **Razem** | **70 592,35 zł** | **-5 562,39 zł** |

Koszty operatora wyniosły 53 076,27 zł przy wynagrodzeniu 47 513,88 zł. Zacząłbym od uzgodnienia obu kwot z rozliczeniami, sprawdzenia jednorazowych kosztów i porównania warunków z podobnymi sklepami Transit. Dopiero wtedy oceniałbym zasadność zmiany umowy.

### Czy wniosek utrzymuje się po rozdzieleniu okresów?

Powyższe grupy uwzględniają obrót z miesięcy, w których badamy straty. Dodatkowo ustaliłem grupy wyłącznie na podstawie danych do sierpnia 2028. W trzech kolejnych miesiącach warunek ryzyka spełniło odpowiednio **2 z 11**, **5 z 12** oraz **19 z 320** ocenionych sklepów. Wcześniejsza data ogranicza próbę do sklepów dojrzałych już w sierpniu. W obu porównaniach sam niski obrót pomija większość przypadków. To analiza scenariusza z umownymi progami i niewielkimi grupami. Nie wyznacza uniwersalnego progu rentowności.

## English

### Which operators would a low-sales screen miss?

**A PLN 180,000 monthly sales floor would identify only 3 of 28 mature stores at risk.** Another 21 averaged more than PLN 200,000. I would review every contract showing recurring operator losses, including stores with strong sales growth.

In the synthetic MetroFresh network, like-for-like sales (LfL) grew **9.26%** against a **4.84%** target from December 2027 through November 2028. Monthly net sales averaged **PLN 306,118 per store**. Monthly contribution to the franchisor averaged **PLN 29,785 per store**. Each average covers 4,808 full, settled store-months with at least one trading day. LfL uses 3,847 pairs matching the same store and calendar month one year apart.

### Where is risk frequent, and where are most cases?

I assigned each store to one band using its unrounded mean sales for full, settled months from its first anniversary onward. I then checked whether **the same operator lost money in September, October and November 2028 while the franchisor earned a positive contribution in each month**.

| Monthly sales per store | Stores | LfL | Mean monthly franchisor contribution per store | Flagged / eligible | Rate |
|---|---:|---:|---:|---:|---:|
| Below PLN 180k | 14 | +5.43% | PLN 6,641 | 3 / 14 | 21.43% |
| PLN 180k to 200k inclusive | 12 | +10.37% | PLN 14,199 | 4 / 11 | 36.36% |
| Above PLN 200k | 340 | +9.31% | PLN 31,413 | 21 / 337 | 6.23% |

Of 366 stores with at least one mature observation, four closed before November. The remaining 362 had 28 flags. Two more came from 58 eligible younger stores, reconciling to **30 out of 420** on the risk card.

The middle band had the highest rate, but just 11 eligible stores. One case moves that rate by 9.09 percentage points. The largest band had the lowest rate and accounted for **75% of all flags among mature stores**. Rates help identify groups to investigate. Counts help size the review workload.

### Store SIM-231 | Transit

Keep the default 12 months and set the Store ID filter to SIM-231. LfL growth of **11.92%** exceeded the **4.84%** target. Average monthly sales were **PLN 225,614**, and monthly contribution to the franchisor averaged **PLN 21,599**. The Operator Risk page shows what the operator earned on the same contract.

| Period | Franchisor contribution | Operator result |
|---|---:|---:|
| September 2028 | PLN 23,274.92 | PLN -1,919.68 |
| October 2028 | PLN 23,582.74 | PLN -1,802.76 |
| November 2028 | PLN 23,734.69 | PLN -1,839.95 |
| **Total** | **PLN 70,592.35** | **PLN -5,562.39** |

The operator incurred PLN 53,076.27 in costs against PLN 47,513.88 in fees. I would reconcile both amounts to monthly settlements, identify any one-off costs and compare terms with similar Transit stores before considering a contract change.

### Does the finding hold with separate time windows?

The first comparison includes sales from the same months used to assess losses. I repeated it using sales through August 2028 only. In the following three months, **2 of 11**, **5 of 12** and **19 of 320** eligible stores met the risk rule across the respective bands. The earlier cutoff limits this test to stores already mature in August. In both comparisons, a low-sales screen alone missed most cases. The illustrative thresholds and small samples do not establish a general break-even point.

### Reprodukcja / Reproduction

[Python](../src/case77.py) · [Wyniki kontroli / Reconciliation](case77.json)

```sh
python case77.py
```
