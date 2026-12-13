# Zakres weryfikacji

[English](validation.md) · **Polski** · [Projekt](../README.pl.md)

[Zapisane wyniki DAX](dax-results.csv) · [Architektura](engineering.pl.md) · [Instrukcja](guide.pl.md)

## Testy wydania z 13 grudnia 2026 r.

| Obszar | Dowód | Wykrywane ryzyko |
|---|---|---|
| Źródła | 8 osadzonych zbiorów, 60 lokali w 12 miastach, 4 660 par | Niespójna wersja danych i duplikaty powiązań |
| Geografia | 900 kontroli trzech grup lokalnych i pięciu granic, w tym test dla zera | Niepoprawna kwalifikacja do promienia |
| Podobieństwo | Ponowne wyliczenie 1 500 pozycji rankingu z 223 sklepów | Błędy dopasowania i wpływ ceny na wybór |
| Rozkład | 6 480 symulowanych kontekstów, w tym 1 054 puste i 916 jednoelementowych | Pusta grupa odczytana jako zerowy czynsz |
| Histogramy DAX | 45 przedziałów × 5 statystyk, cztery grupy, dwie jednostki. Wszystkie 225 w tolerancji | Pominięte skrajne wartości i błędne przypisania |
| Definicje raportu | 17 stron, 535 kontenerów, 42 zakładki, 88 powiązań akcji, 1 699 odwołań do pól | Uszkodzone kontrolki i odwołania |

### Niezależne uzgodnienie

Porównałem DAX z obliczeniami z syntetycznych rekordów źródłowych dla 60 lokali × 4 promieni × 2 źródeł czynszu × 2 jednostek × 2 języków. Sprawdziłem stawkę lokalu, liczebność, średnią i medianę lokalną, różnicę przy stałym metrażu i cztery średnie grup. Wszystkie **17 280** porównań były zgodne. Tolerancja bezwzględna wyniosła 0,01 zł dla różnicy i 0,000101 dla pozostałych liczb. Braki musiały być zgodne. Potwierdziłem identyczne wyniki w 960 parach językowych.

[102 zapisane testy DAX](dax-results.csv) stanowią osobny zestaw regresji. Testy 01-68 obejmują etapy, filtry, grupy i przejście do rekordów. Testy 69-102 sprawdzają miary decyzyjne i przypadki brzegowe. W teście pierwszego słupka dla LOC-10001 jest osiem sklepów. Przykład w instrukcji dotyczy LOC-10002 i dziewięciu sklepów.

### Uzgodnienie PSS

Prawidłową PSS ma 60 lokali, 1 177 dopasowań lokalnych, 1 500 krajowych i 880 porównań z projektami. W 1 103 dopasowaniach ogłoszeń dostępna jest tylko PC. Dla tej grupy PSS pozostaje niedostępna.

Przeliczyłem niezależnie 19 wyników dla 60 lokali × 4 promieni × 2 źródeł czynszu × 4 zakresów PSS. Wszystkie **36 480** porównań były zgodne przy tolerancji bezwzględnej 0,00011. Braki musiały być zgodne. Osobne zapytanie do Power BI Service zwróciło 169,4519 zł, -10,26% i osiem sklepów lokalnych w granicach ±10% dla LOC-10002.

### Publiczne demo

Zweryfikowałem odświeżenie w Power BI Service i porównałem wyniki z modelem lokalnym. Dla LOC-10002 w promieniu 10 km potwierdziłem 32 sklepy, -5,5% dla stawki i +18,4% dla czynszu miesięcznego. Zmiana języka zachowała wybór. Z pierwszego słupka stawek przeszedłem do dziewięciu sklepów ze średnią 111,57 zł/m². Testy dotyczą danych demonstracyjnych. Nie mierzą wydajności produkcyjnej ani przyszłej sprzedaży.
