# MetroFresh | Validation 7A.7

All checks use synthetic scenario SIM-314. The default 12 months run from December 2027 through November 2028.

| Control | Result |
| --- | --- |
| [Rebuild the Gold facts](gold_audit.json) | 30 checks passed. They cover monthly totals, sales comparisons, risk and investments. |
| [Compare with DAX](monthly77-dax.json) | Eight selections matched. The 4,808 full, settled store-months with at least one trading day averaged PLN 306,118.08 net sales and PLN 29,784.65 contribution. |
| [Check the business rule](case77.json) | Four of 366 stores with mature months had closed. Risk could be assessed for 362 mature and 58 younger stores. Of 30 cases, 28 were mature. |
| [Reconcile Excel](export.json) | The signed-in Service export for Transit matched 1,473 records across 134 stores, including 16,016,039 receipts. The public link is intended for viewing. |
| [Check the publication](deploy-check.json) | All 440 report definition parts matched the deployment. Three schema warnings per variant remain because remote PBIR schemas were unavailable. |

In Service I tested the five shortcuts, changes of period and team assignment, monthly LfL and store-month drillthrough. I checked the two KPI help panels in both languages and verified anonymous access. Some technical labels remain in English. Initial rendering once required a reload. Checks cover selected interaction paths and do not establish multi-user throughput or an end-to-end speed improvement.

## Jak odtworzyć wynik

[Instrukcja po polsku](../README.pl.md) opisuje uruchomienie lokalnego projektu. W paczce plik QA.md zawiera szczegóły kontroli, a skrypt audit_monthly77.py porównuje dane Gold z zapisaną odpowiedzią DAX. Eksport do Excela sprawdziłem po zalogowaniu. Nie wszystkie kombinacje filtrów przetestowano ręcznie. Walidator zgłosił po trzy niedostępne schematy PBIR na wariant. Nie mierzyłem wydajności pod obciążeniem wielu użytkowników.

SHA-256 · MetroFresh-Report-7A.7.zip

`74ddfec0f0d296f2c1156922a285eb801c53454698a83d52a094ccc3a47877d5`
