# Zakres weryfikacji

[English](validation.md) · **Polski** · [Projekt](../README.pl.md)

[Zapisane wyniki DAX](dax-results.csv) · [Architektura](engineering.pl.md) · [Instrukcja](guide.pl.md)

## Kontrole lokalne powtórzone 12 grudnia 2026 r.

| Warstwa | Wynik | Jaki błąd wykrywa kontrola |
|---|---|---|
| Dane | Osiem ponownie wygenerowanych CSV porównanych z danymi osadzonymi | Niezgodność wersji źródeł i modelu |
| Geografia | 900 sprawdzeń dla 60 lokali, trzech grup lokalnych i pięciu promieni (0, 500, 1 000, 5 000 i 10 000 m) | Niewłaściwe włączenie obiektu na granicy promienia |
| Rozkład | 6 480 kontekstów, w tym 1 054 puste, 916 z jedną obserwacją i 2 876 z wartościami powyżej P95 | Utrata wartości skrajnych lub niespójne sumy przedziałów |
| Definicje raportu | Siedem stron, 426 kontenerów wraz z kontrolkami, 31 zakładek, 50 akcji z określonym celem i 1 138 odwołań do pól | Zerwane powiązanie po zmianie pola lub widoku |
| Przejścia do szczegółów | Osiem źródeł histogramów i cztery strony szczegółów przedziału | Brak ścieżki od wykresu grupy do rekordów |

## Zapisane wyniki Power BI

CSV zawiera 68 wcześniejszych porównań z Desktop. Wszystkie mają Pass = True. Sprawdziłem zapisane wyniki i ponownie uruchomiłem lokalny walidator. W ramach tej publikacji nie wykonywałem ponownie zapytań DAX na żywym modelu ani SQL w hurtowni.

* Kontrole 01–08 obejmują ofertę, wniosek do komitetu i podpisaną umowę.
* Kontrole 09–52 dotyczą liczebności, średnich i median, sum przedziałów oraz rankingu czterech grup.
* Kontrole 53–64 obejmują czynsze zaksięgowane, próbki po filtracji i rozdzielenie grup.
* Kontrole 65–68 śledzą osiem sklepów z pierwszego przedziału histogramu. Średnia stawka wynosi 111,5225 zł za m², a średni czynsz miesięczny 12 990,985 zł. Różnica symetryczna zbiorów identyfikatorów wynosi zero. Porównanie identyfikatorów wykrywa podmianę obiektów nawet przy niezmienionej liczebności.

## Dostęp publiczny

Otworzyłem link publiczny bez logowania i sprawdziłem wiersz LOC-10001. W selektorze widniała Warszawa, 174,53 zł za m² oraz 16 089,92 zł miesięcznie. To kontrola dostępu i przykładu początkowego. Pozostałe interakcje opisuje [instrukcja](guide.pl.md).
