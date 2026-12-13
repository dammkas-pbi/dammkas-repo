# Architektura techniczna · jeden model, dwie grupy odbiorców

[English](engineering.md) · **Polski** · [Projekt](../README.pl.md)

[Kontrakt miar](metric-contract.md) · [Weryfikacja](layout-review.md) · [Instrukcja](guide.pl.md)

## 1. Dlaczego dwa raporty?

Managerowie ekspansji potrzebują listy lokalizacji wymagających interwencji. Controlling rozlicza koszty wynagrodzeń w odniesieniu do otwarć. Obie definicje raportu Power BI (PBIR) korzystają z jednego modelu Import (TMDL). Zmiana definicji otwarcia obejmuje więc oba raporty. Na profilu w Expansion widać czas realizacji, a w Workforce wynagrodzenie konkretnej osoby.

**Dostęp do danych.** Podział ekranów służy różnym odbiorcom. Oba publiczne dema zawierają dane syntetyczne, w tym płace. W produkcji zastosowałbym wydzielony model płacowy lub równoważne ograniczenia, testy na kontach odbiorców i dystrybucję z uwierzytelnianiem.

## 2. Poziom szczegółowości i ładowanie danych

Python generuje pięć powiązanych zbiorów ze stałymi identyfikatorami. Proces budowania projektu kompresuje każdy CSV algorytmem GZip, koduje w Base64 i sprawdza bajty po odkodowaniu. Przy pustej ścieżce folderu Power Query odczytuje osadzony zbiór. Alternatywnie ładuje lokalny CSV o tym samym schemacie. Dzięki temu można przenieść statyczne demo razem z danymi.

| Źródło → tabela | Jeden wiersz | Klucz | Wiersze z historią |
|---|---|---|---:|
| employees → Osoby | Pracownik | EmployeeID | 113 |
| territories → Terytoria | Rejon operacyjny | TerritoryID | 95 |
| sites → Lokalizacje | Lokal z datami etapów | SiteID | 8 555 |
| employee_month → Kadry | Zatrudniona osoba w miesiącu | EmployeeID × MonthStart | 3 717 |
| bonuses → Premie | Beneficjent premii za otwarcie | SiteID × EmployeeID | 9 273 |

**Dlaczego to ważne?** L00083 wszedł w przygotowanie w grudniu 2024 r., otworzył się w styczniu 2025 r. i wygenerował trzy wypłaty w lutym. Proste połączenie wierszy premii z lokalami powieliłoby otwarcie i koszt adaptacji trzykrotnie. Wyniki lokalizacji liczę z tabeli lokali, a wypłaty z tabeli premii.

[Uruchom samodzielny przykład SQL](opening-grain.sql). Trzy płatności i jedno otwarcie. Kwoty są ilustracyjne. Po agregacji koszt adaptacji to 300 000 zł, a suma premii to 6 000 zł. Wynik powinien zawierać PASS.

## 3. Relacje i tabele pochodne

Strzałki pokazują osiem głównych ścieżek filtrowania od strony „jeden” do strony „wiele”. Dla czytelności pominąłem selektory dat, tabelę miar, odłączone tabele pomocnicze i warstwę językową.

```mermaid
flowchart LR
    E[Osoby] -->|EmployeeID| S[Zakresy]
    E -->|OwnerID| L[Lokalizacje]
    T[Terytoria] -->|TerritoryID| L
    E -->|EmployeeID| K[Kadry]
    E -->|EmployeeID| P[Premie]
    L -->|SiteID| Q[Kolejka]
    A[Etapy] --> Q
    W[Przedziały wieku] --> Q
```

Wśród 16 tabel podstawowych są tabele pomocnicze i tabela miar. Dodatkowe 25 tabel parametrów pól łączy się z Language, aby tłumaczyć etykiety. Finalny model ma 41 tabel, 33 relacje i 244 jawne miary, w tym miary interfejsu. Obie wersje językowe korzystają z tych samych polskich nazw obiektów modelu.

**Historia portfela.** Tabela Kolejka zawiera aktywne lokale na koniec każdego miesiąca wraz z etapem, przedziałem wieku i liczbą dni na etapie. Pozwala odtworzyć grudniowy stan lokalu otwartego w styczniu. W 24 miesięcznych stanach mam 13 329 obserwacji. Agregacja wszystkich miesięcy powielałaby długo prowadzone sprawy, więc kolejka uwzględnia ostatni dzień okresu.

## Kontekst filtrów

Suwak wyznacza pełne miesiące. W trendzie zakres przecina się z miesiącem na osi. Nagłówek karty wykorzystuje `ALLSELECTED`, żeby zachować wybór punktu na zewnętrznym wykresie i pominąć wewnętrzny podział miniwykresu. Po zaznaczeniu grudnia 2025 r. widać 80 otwarć. Po cofnięciu wyboru wraca 1 284 za cały rok.

**Czyje płace wchodzą do kosztów?** Hierarchia i mapa wyznaczają dwa zbiory przedstawicieli. Fragment korzysta z wyznaczonego wcześniej zbioru `geoOwners`. Kolejny krok odrzuca przełożonych mających choć jednego podwładnego poza częścią wspólną.

```dax
VAR selectedOwners = INTERSECT(VALUES('Gałęzie'[OwnerID]), geoOwners)
VAR allOwners = CALCULATETABLE(VALUES('Gałęzie'[OwnerID]), REMOVEFILTERS('Gałęzie'))
VAR outsideOwners = EXCEPT(allOwners, selectedOwners)
```

Przy jednej bazie uwzględniam jej przedstawiciela. Przy pełnym zespole doliczam raz managera. Karta krajowa obejmuje także dyrektorów. Z tego względu suma kosztów zespołów nie odtwarza kosztu krajowego. Ta zasada chroni przed przypisaniem każdej bazie całej pensji managera.

**Wskaźniki.** Dwa wybrane wyrażenia z modelu mają taki sam zakres operacyjny licznika i mianownika. Zerowy mianownik daje pusty wynik. Miara płacowa uwzględnia premie naliczone w dniu otwarcia.

```dax
Realizacja planu =
    DIVIDE([Otwarcia], [Plan otwarć])

Koszt wynagrodzeń na otwarcie =
    DIVIDE([Podstawa brutto] + [Premie naliczone], [Otwarcia])
```

## Wykres odchyleń

Deneb otrzymuje otwarcia i plan dla kolejnych miesięcy. Vega dzieli każdy odcinek na jedną lub dwie części. Zmienne `gap0` i `gap1` oznaczają wykonanie minus plan na obu końcach. Przy zmianie znaku poniższa formuła wyznacza położenie przecięcia.

```json
{
  "type": "formula",
  "expr": "datum.gap0 * datum.gap1 < 0 ? datum.gap0/(datum.gap0-datum.gap1) : null",
  "as": "cross"
}
```

Przy zmianie z +3 na −7 kolor wypełnienia zmienia się po 30% długości odcinka. To interpolacja między miesiącami. Nie określa dnia otwarcia. Gdy wykonanie jest równe planowi, pasmo zanika, a zetknięcie z zerem nie wymaga dodatkowego podziału. Opcjonalna seria poprzedniego roku znajduje się w tle.

## Wdrożenie i weryfikacja

Expansion obejmuje 6 stron, 135 kontenerów wizualnych i 12 zakładek. Workforce ma 3 strony, 65 kontenerów i 8 zakładek. Liczby obejmują również przyciski i elementy graficzne. Z Deneb korzysta 13 kontenerów. Panele filtrów zachowują wybór w obrębie raportu. Profil wymaga pojedynczego identyfikatora osoby.

Porównanie z projektem odtworzonym od zera potwierdziło zgodność 314 plików bajt po bajcie. [Zapis czasów](queue-timings.csv) obejmuje trzy lokalne odczyty po 645 wierszy. Mediana wyniosła 152 ms. Pomiar pomija renderowanie strony i opóźnienie sieciowe. [Zakres testów](layout-review.md).
