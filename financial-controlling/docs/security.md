# Proposed row-level security | Business unit access

**English** · [Polski](security.pl.md) · [Project](../README.md) · [Case study](https://dammkas-pbi.github.io/dammkas-repo/case-studies/financial-controlling/) · [Modern](https://app.powerbi.com/view?r=eyJrIjoiNjBjZTU0ZTEtNWY1Ni00ZDk2LWE1ODItZGY1Y2U5NzgyNWI0IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [IBCS](https://app.powerbi.com/view?r=eyJrIjoiNjdjNTlhMGItYmUwOS00MTg2LWI5ODQtZmFlODVhZmY0MDZiIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

**Design and query simulation only.** Both public reports use the same demonstration model without RLS. Every row must be suitable for public access. Hidden pages and drillthrough filters provide navigation. They offer no access control.

## Design for an authenticated deployment

In a restricted environment, I would map each viewer’s sign-in name to explicit business unit keys in a disconnected **BU Access** table, one row per grant. A single role would filter both the mapping and the business unit dimension. A user with no grant should see no fact rows. Restrict workspace consumers to Viewer privileges. [Microsoft’s role guidance](https://learn.microsoft.com/en-us/fabric/security/service-admin-row-level-security) explains why edit roles bypass RLS.

```mermaid
flowchart LR
    U["Viewer UPN"] --> G["BU Access"]
    G -->|DAX membership| B["Business Unit"]
    B --> F["Financial"]
    B --> I["Invoice Line"]
    B --> O["Operational"]
```

```dax
// Proposed role filter on 'BU Access'
'BU Access'[UPN] = USERPRINCIPALNAME()

// Proposed role filter on '[Dim] Business Unit'
VAR _login = USERPRINCIPALNAME()
VAR _unit = '[Dim] Business Unit'[BusinessUnitKey]
RETURN
    NOT ISBLANK(_login) && NOT ISBLANK(_unit) &&
    COUNTROWS(
        FILTER(
            'BU Access',
            'BU Access'[UPN] = _login &&
            'BU Access'[BusinessUnitKey] = _unit
        )
    ) > 0
```

Other dimensions can still expose labels. If customer, product or account names are confidential, they need separate protection and testing. Real identities and grants must stay outside the demo.

## What I checked

I ran a read-only DAX query with fictional subjects, virtual grants and the existing dimension relationships. Counts below cover Actual from January to October 2026. Invoice counts include all account rows. The query did not impersonate users or create roles.

| Subject | Allowed units | Financial | Invoice Line | Operational |
|---|---|---:|---:|---:|
| one | Enterprise | 61,932 | 12,621 | 4,018 |
| two | Consumer and Enterprise | 116,757 | 23,325 | 7,461 |
| none | No grant | 0 | 0 | 0 |

<details><summary>Inspect the simulation query</summary>

```dax
EVALUATE
VAR _grants =
    DATATABLE("Login", STRING, "BU", INTEGER,
        { {"one@example.invalid", 3},
         {"two@example.invalid", 2}, {"two@example.invalid", 3} })
VAR _cases =
    DATATABLE("Subject", STRING,
        { {"one@example.invalid"}, {"two@example.invalid"}, {"none@example.invalid"} })
RETURN
    GENERATE(
        _cases,
        VAR _login = [Subject]
        VAR _allowed =
            FILTER(
                ALL('[Dim] Business Unit'),
                VAR _unit = '[Dim] Business Unit'[BusinessUnitKey]
                RETURN NOT ISBLANK(_unit) &&
                    COUNTROWS(FILTER(_grants, [Login] = _login && [BU] = _unit)) > 0
            )
        RETURN
            CALCULATETABLE(
                ROW("Units", COALESCE(COUNTROWS(_allowed), 0),
                    "Finance", COALESCE(COUNTROWS('[Fact] Financial'), 0),
                    "Invoices", COALESCE(COUNTROWS('[Fact] Invoice Line'), 0),
                    "Operations", COALESCE(COUNTROWS('[Fact] Operational'), 0)),
                _allowed, '[Dim] Date'[Year] = 2026,
                '[Dim] Date'[Date] <= DATE(2026, 10, 31),
                '[Dim] Scenario'[Scenario Name] = "Actual"
            )
    )
```

</details>

## Release criteria for a private deployment

Check real test identities with **View as** and separate signed-in Viewer sessions. Verify direct URLs, filters, totals, both drillthrough paths and permitted exports. Test an unknown identity, revoked access, overlapping role membership and attempts to select an excluded unit. Record role screenshots only after these tests in a restricted environment. [Microsoft’s RLS design guidance](https://learn.microsoft.com/en-us/power-bi/guidance/rls-guidance) covers unexpected identities and role testing.
