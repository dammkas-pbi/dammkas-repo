// Exports clean 1:1 UX, full-range Freedman-Diaconis histogram & bin-locked drillthrough,
// left-click histogram cross-filtering, stage-aware scatter, workspace filter tracking,
// and clean Total-row ranking measures for _Measures.tmdl
export function buildExtraUxMeasuresTmdl() {
  const groups = [
    {
      key: 'Open Stores',
      folder: '02 Open Stores',
      fact: 'FactOpenStores',
      idCol: 'PeerStoreCode',
      labelCol: 'CityStoreLabel',
      orderCol: 'DistanceMeters',
      orderFmt: '#,##0',
      binTable: 'DimOpenHistBin',
      statusMeasure: 'Active Metric Status Operating',
      mapTable: 'DimOpenStoresMap',
      areaCol: 'TotalAreaSqm',
      totalRentExpr: `IF(COALESCE(SELECTEDVALUE(DimRentSource[RentSource]), "Indexed Contract Rent") = "Indexed Contract Rent", AVERAGE(FactOpenStores[ContractRentTotal]), AVERAGE(FactOpenStores[L6MAvgRentTotal]))`,
      maxTotalRentExpr: `IF(COALESCE(SELECTEDVALUE(DimRentSource[RentSource]), "Indexed Contract Rent") = "Indexed Contract Rent", MAX(FactOpenStores[ContractRentTotal]), MAX(FactOpenStores[L6MAvgRentTotal]))`,
      prefix: 'Open Stores',
      panelLabel: 'Open Stores',
      colorHex: '#14245A'
    },
    {
      key: 'Similar Stores',
      folder: '03 Similar Stores',
      fact: 'FactSimilarStores',
      idCol: 'SimilarStoreCode',
      labelCol: 'CityStoreLabel',
      orderCol: 'SimilarityRank',
      orderFmt: '0',
      binTable: 'DimSimilarHistBin',
      statusMeasure: 'Active Metric Status Operating',
      mapTable: 'DimSimilarStoresMap',
      areaCol: 'TotalAreaSqm',
      totalRentExpr: `IF(COALESCE(SELECTEDVALUE(DimRentSource[RentSource]), "Indexed Contract Rent") = "Indexed Contract Rent", AVERAGE(FactSimilarStores[ContractRentTotal]), AVERAGE(FactSimilarStores[L6MAvgRentTotal]))`,
      maxTotalRentExpr: `IF(COALESCE(SELECTEDVALUE(DimRentSource[RentSource]), "Indexed Contract Rent") = "Indexed Contract Rent", MAX(FactSimilarStores[ContractRentTotal]), MAX(FactSimilarStores[L6MAvgRentTotal]))`,
      prefix: 'Similar Stores',
      panelLabel: 'Similar Stores',
      colorHex: '#49B685'
    },
    {
      key: 'Approved Projects',
      folder: '04 Approved Projects',
      fact: 'FactApprovedProjects',
      idCol: 'ProjectCode',
      labelCol: 'CityProjectLabel',
      orderCol: 'DistanceMeters',
      orderFmt: '#,##0',
      binTable: 'DimProjectsHistBin',
      statusMeasure: 'Active Metric Status Projects',
      mapTable: 'DimProjectsMap',
      areaCol: 'TotalAreaSqm',
      totalRentExpr: `AVERAGE(FactApprovedProjects[ContractRentTotal])`,
      maxTotalRentExpr: `MAX(FactApprovedProjects[ContractRentTotal])`,
      prefix: 'Projects',
      panelLabel: 'Approved Projects',
      colorHex: '#BA5706'
    },
    {
      key: 'Market Listings',
      folder: '05 Market Listings',
      fact: 'FactMarketListings',
      idCol: 'ListingID',
      labelCol: 'CityListingLabel',
      orderCol: 'DistanceMeters',
      orderFmt: '#,##0',
      binTable: 'DimListingsHistBin',
      statusMeasure: 'Active Metric Status Listings',
      mapTable: 'DimListingsMap',
      areaCol: 'TotalAreaSqm',
      totalRentExpr: `AVERAGE(FactMarketListings[AskingRentTotal])`,
      maxTotalRentExpr: `MAX(FactMarketListings[AskingRentTotal])`,
      prefix: 'Listings',
      panelLabel: 'Market Listings',
      colorHex: '#62C4DF'
    }
  ];

  let out = `
\t/// Dynamic Drillthrough button label on Location Selector (disabled until 1 location row is clicked)
\tmeasure 'One Pager Button Label' = \`\`\`
\t\t\tIF(
\t\t\t    HASONEVALUE(DimLocation[LocationID]),
\t\t\t    "Open Executive One-Pager (" & SELECTEDVALUE(DimLocation[LocationIDText]) & ")" & UNICHAR(160) & UNICHAR(160),
\t\t\t    "Select a location row above to open Executive One-Pager" & UNICHAR(160) & UNICHAR(160)
\t\t\t)
\t\t\t\`\`\`
\t\tformatString: @
\t\tdisplayFolder: 01 Benchmark Location

\t/// Filter gate returning 1 only when exactly one candidate location is selected
\tmeasure 'Has Single Location Selected' = IF(HASONEVALUE(DimLocation[LocationID]), 1, 0)
\t\tformatString: 0
\t\tdisplayFolder: 01 Benchmark Location

\t/// Static MIN label for dumbbell range number-line charts
\tmeasure 'Min End Label' = "MIN"
\t\tformatString: @
\t\tdisplayFolder: 07 Dynamic Labels

\t/// Static MAX label for dumbbell range number-line charts
\tmeasure 'Max End Label' = "MAX"
\t\tformatString: @
\t\tdisplayFolder: 07 Dynamic Labels

\t/// Static hover badge label wired to Tooltip - Rent Metrics Info
\tmeasure 'Metrics Guide Badge' = "ⓘ Guide"
\t\tformatString: @
\t\tdisplayFolder: 07 Dynamic Labels

\t/// Unified active Rent Metric across Page 2 Workspace (DimRentVariant) and Histogram-Bin Drillthrough Pages (DimRentVariantDetail)
\tmeasure 'Active Rent Variant' = \`\`\`
\t\t\tCOALESCE(
\t\t\t    SELECTEDVALUE(DimRentVariantDetail[RentVariant]),
\t\t\t    SELECTEDVALUE(DimRentVariant[RentVariant]),
\t\t\t    "Rent per m²"
\t\t\t)
\t\t\t\`\`\`
\t\tformatString: @
\t\tdisplayFolder: 07 Dynamic Labels

\t/// Dynamic X-axis title for One-Pager dumbbell number-line plots
\tmeasure 'Active Rent Axis Label' = \`\`\`
\t\t\tVAR _Variant = [Active Rent Variant]
\t\t\tRETURN IF(_Variant = "Rent per m²", "Rent (PLN / m²)", "Total Monthly Rent (PLN)")
\t\t\t\`\`\`
\t\tformatString: @
\t\tdisplayFolder: 07 Dynamic Labels

\t/// Visible active metric & source subtitle for One-Pager and Operating Store views (explicitly scopes L6M to Open & Similar only)
\tmeasure 'Active Metric Status Operating' = \`\`\`
\t\t\tVAR _Unit = IF([Active Rent Variant] = "Rent per m²", "Rent per m² (PLN/m²)", "Total Monthly Rent (PLN/month)")
\t\t\tVAR _Source = COALESCE(SELECTEDVALUE(DimRentSource[RentSource]), "Indexed Contract Rent")
\t\t\tRETURN "Active: " & _Unit & "  ·  Open & Similar only: " & _Source
\t\t\t\`\`\`
\t\tformatString: @
\t\tdisplayFolder: 07 Dynamic Labels

\t/// Visible active metric & basis subtitle for Approved Projects views
\tmeasure 'Active Metric Status Projects' = \`\`\`
\t\t\tVAR _Unit = IF([Active Rent Variant] = "Rent per m²", "Rent per m² (PLN/m²)", "Total Monthly Rent (PLN/month)")
\t\t\tRETURN "Active: " & _Unit & "  ·  Project Basis: IC application or signed contract"
\t\t\t\`\`\`
\t\tformatString: @
\t\tdisplayFolder: 07 Dynamic Labels

\t/// Visible active metric & basis subtitle for Market Listings views
\tmeasure 'Active Metric Status Listings' = \`\`\`
\t\t\tVAR _Unit = IF([Active Rent Variant] = "Rent per m²", "Rent per m² (PLN/m²)", "Total Monthly Rent (PLN/month)")
\t\t\tRETURN "Active: " & _Unit & "  ·  Market Listings Basis: Landlord asking rent"
\t\t\t\`\`\`
\t\tformatString: @
\t\tdisplayFolder: 07 Dynamic Labels

\t/// Count of active slicers in Location Filters drawer (unaffected by table row clicks via NoFilter interaction)
\tmeasure 'Location Filter Count' = \`\`\`
\t\t\tINT(ISFILTERED(DimLocation[City])) +
\t\t\tINT(ISFILTERED(DimLocation[Voivodeship])) +
\t\t\tINT(ISFILTERED(DimLocation[LocationType])) +
\t\t\tINT(ISFILTERED(DimLocation[PremisesType])) +
\t\t\tINT(ISFILTERED(DimLocation[ExpansionManager])) +
\t\t\tINT(ISFILTERED(DimLocation[StoreStatus])) +
\t\t\tINT(ISFILTERED(DimLocation[LocationIDText]))
\t\t\t\`\`\`
\t\tformatString: 0
\t\tisHidden
\t\tdisplayFolder: 07 Dynamic Labels

\t/// Dynamic label for Location Filters drawer button
\tmeasure 'Location Filters Button Label' = "Location Filters (" & [Location Filter Count] & ")"
\t\tformatString: @
\t\tdisplayFolder: 07 Dynamic Labels

\t/// Active peer filter count affecting Open Stores
\tmeasure 'Open Stores Peer Filter Count' = \`\`\`
\t\t\tINT(ISFILTERED(DimBuffer[BufferMeters])) +
\t\t\tINT(ISFILTERED(DimStoreAge[StoreAgeMonths])) +
\t\t\tINT(ISFILTERED(DimSalesArea[SalesAreaSqm])) +
\t\t\tINT(ISFILTERED(DimLocationType[LocationType])) +
\t\t\tINT(ISFILTERED(DimPremisesType[PremisesType])) +
\t\t\tINT(ISFILTERED(DimLocationFunction[Description])) +
\t\t\tINT(ISFILTERED(FactOpenStores[City])) +
\t\t\tINT(ISFILTERED(FactOpenStores[ContractRentPerSqm]))
\t\t\t\`\`\`
\t\tformatString: 0
\t\tisHidden
\t\tdisplayFolder: 07 Dynamic Labels

\t/// Active peer filter count affecting Similar Stores
\tmeasure 'Similar Stores Peer Filter Count' = \`\`\`
\t\t\tINT(ISFILTERED(DimStoreAge[StoreAgeMonths])) +
\t\t\tINT(ISFILTERED(DimSalesArea[SalesAreaSqm])) +
\t\t\tINT(ISFILTERED(DimLocationType[LocationType])) +
\t\t\tINT(ISFILTERED(DimPremisesType[PremisesType])) +
\t\t\tINT(ISFILTERED(DimLocationFunction[Description])) +
\t\t\tINT(ISFILTERED(DimSimilarityBand[SimilarityBand])) +
\t\t\tINT(ISFILTERED(DimRegion[Voivodeship])) +
\t\t\tINT(ISFILTERED(FactSimilarStores[City])) +
\t\t\tINT(ISFILTERED(FactSimilarStores[ContractRentPerSqm]))
\t\t\t\`\`\`
\t\tformatString: 0
\t\tisHidden
\t\tdisplayFolder: 07 Dynamic Labels

\t/// Active peer filter count affecting Approved Projects
\tmeasure 'Projects Peer Filter Count' = \`\`\`
\t\t\tINT(ISFILTERED(DimBuffer[BufferMeters])) +
\t\t\tINT(ISFILTERED(DimSalesArea[SalesAreaSqm])) +
\t\t\tINT(ISFILTERED(DimLocationType[LocationType])) +
\t\t\tINT(ISFILTERED(DimPremisesType[PremisesType])) +
\t\t\tINT(ISFILTERED(DimLocationFunction[Description])) +
\t\t\tINT(ISFILTERED(FactApprovedProjects[City])) +
\t\t\tINT(ISFILTERED(FactApprovedProjects[ProjectStatus])) +
\t\t\tINT(ISFILTERED(FactApprovedProjects[TotalAreaSqm])) +
\t\t\tINT(ISFILTERED(FactApprovedProjects[ContractRentPerSqm]))
\t\t\t\`\`\`
\t\tformatString: 0
\t\tisHidden
\t\tdisplayFolder: 07 Dynamic Labels

\t/// Active peer filter count affecting Market Listings
\tmeasure 'Listings Peer Filter Count' = \`\`\`
\t\t\tINT(ISFILTERED(DimBuffer[BufferMeters])) +
\t\t\tINT(ISFILTERED(FactMarketListings[City])) +
\t\t\tINT(ISFILTERED(FactMarketListings[ListingID])) +
\t\t\tINT(ISFILTERED(FactMarketListings[TotalAreaSqm])) +
\t\t\tINT(ISFILTERED(FactMarketListings[AskingRentPerSqm])) +
\t\t\tINT(ISFILTERED(FactMarketListings[AskingRentTotal]))
\t\t\t\`\`\`
\t\tformatString: 0
\t\tisHidden
\t\tdisplayFolder: 07 Dynamic Labels

\t/// Complete workspace peer filter count across all 9 views on Page 2 (surfaces hidden cohort filters on One-Pager!)
\tmeasure 'Active Workspace Peer Filter Count' = \`\`\`
\t\t\tINT(ISFILTERED(DimBuffer[BufferMeters])) +
\t\t\tINT(ISFILTERED(DimStoreAge[StoreAgeMonths])) +
\t\t\tINT(ISFILTERED(DimSalesArea[SalesAreaSqm])) +
\t\t\tINT(ISFILTERED(DimLocationType[LocationType])) +
\t\t\tINT(ISFILTERED(DimPremisesType[PremisesType])) +
\t\t\tINT(ISFILTERED(DimLocationFunction[Description])) +
\t\t\tINT(ISFILTERED(DimSimilarityBand[SimilarityBand])) +
\t\t\tINT(ISFILTERED(DimRegion[Voivodeship])) +
\t\t\tINT(ISFILTERED(FactOpenStores[City])) +
\t\t\tINT(ISFILTERED(FactOpenStores[ContractRentPerSqm])) +
\t\t\tINT(ISFILTERED(FactSimilarStores[City])) +
\t\t\tINT(ISFILTERED(FactSimilarStores[ContractRentPerSqm])) +
\t\t\tINT(ISFILTERED(FactApprovedProjects[City])) +
\t\t\tINT(ISFILTERED(FactApprovedProjects[ProjectStatus])) +
\t\t\tINT(ISFILTERED(FactApprovedProjects[TotalAreaSqm])) +
\t\t\tINT(ISFILTERED(FactApprovedProjects[ContractRentPerSqm])) +
\t\t\tINT(ISFILTERED(FactMarketListings[City])) +
\t\t\tINT(ISFILTERED(FactMarketListings[ListingID])) +
\t\t\tINT(ISFILTERED(FactMarketListings[TotalAreaSqm])) +
\t\t\tINT(ISFILTERED(FactMarketListings[AskingRentPerSqm])) +
\t\t\tINT(ISFILTERED(FactMarketListings[AskingRentTotal]))
\t\t\t\`\`\`
\t\tformatString: 0
\t\tisHidden
\t\tdisplayFolder: 07 Dynamic Labels

\t/// Human-readable summary of all active peer slicers across the workspace (rendered in Page 2 filter drawers)
\tmeasure 'Active Peer Filters Summary' = \`\`\`
\t\t\tVAR _Fields =
\t\t\t    UNION(
\t\t\t        ROW("Sort", 1, "Caption", IF(ISFILTERED(DimBuffer[BufferMeters]), "Radius (m): " & FORMAT(MIN(DimBuffer[BufferMeters]), "#,##0") & " - " & FORMAT(MAX(DimBuffer[BufferMeters]), "#,##0"))),
\t\t\t        ROW("Sort", 2, "Caption", IF(ISFILTERED(DimStoreAge[StoreAgeMonths]), "Operating store age (m): " & FORMAT(MIN(DimStoreAge[StoreAgeMonths]), "#,##0") & " - " & FORMAT(MAX(DimStoreAge[StoreAgeMonths]), "#,##0"))),
\t\t\t        ROW("Sort", 3, "Caption", IF(ISFILTERED(DimSalesArea[SalesAreaSqm]), "Sales area (m²): " & FORMAT(MIN(DimSalesArea[SalesAreaSqm]), "#,##0.0") & " - " & FORMAT(MAX(DimSalesArea[SalesAreaSqm]), "#,##0.0"))),
\t\t\t        ROW("Sort", 4, "Caption", IF(ISFILTERED(DimLocationType[LocationType]), "Peer location type: " & CONCATENATEX(TOPN(2, FILTERS(DimLocationType[LocationType]), DimLocationType[LocationType], ASC), DimLocationType[LocationType], ", "))),
\t\t\t        ROW("Sort", 5, "Caption", IF(ISFILTERED(DimPremisesType[PremisesType]), "Peer premises: " & CONCATENATEX(TOPN(2, FILTERS(DimPremisesType[PremisesType]), DimPremisesType[PremisesType], ASC), DimPremisesType[PremisesType], ", "))),
\t\t\t        ROW("Sort", 6, "Caption", IF(ISFILTERED(DimLocationFunction[Description]), "Peer zone: " & CONCATENATEX(TOPN(2, FILTERS(DimLocationFunction[Description]), DimLocationFunction[Description], ASC), DimLocationFunction[Description], ", "))),
\t\t\t        ROW("Sort", 7, "Caption", IF(ISFILTERED(DimSimilarityBand[SimilarityBand]), "Similarity band: " & CONCATENATEX(FILTERS(DimSimilarityBand[SimilarityBand]), DimSimilarityBand[SimilarityBand], ", "))),
\t\t\t        ROW("Sort", 8, "Caption", IF(ISFILTERED(DimRegion[Voivodeship]), "Similar region: " & CONCATENATEX(TOPN(2, FILTERS(DimRegion[Voivodeship]), DimRegion[Voivodeship], ASC), DimRegion[Voivodeship], ", "))),
\t\t\t        ROW("Sort", 9, "Caption", IF(ISFILTERED(FactOpenStores[City]), "Open city: " & CONCATENATEX(TOPN(2, FILTERS(FactOpenStores[City]), FactOpenStores[City], ASC), FactOpenStores[City], ", "))),
\t\t\t        ROW("Sort", 10, "Caption", IF(ISFILTERED(FactOpenStores[ContractRentPerSqm]), "Open rent/m²: " & FORMAT(MIN(FactOpenStores[ContractRentPerSqm]), "#,##0.00") & " - " & FORMAT(MAX(FactOpenStores[ContractRentPerSqm]), "#,##0.00"))),
\t\t\t        ROW("Sort", 11, "Caption", IF(ISFILTERED(FactSimilarStores[City]), "Similar city: " & CONCATENATEX(TOPN(2, FILTERS(FactSimilarStores[City]), FactSimilarStores[City], ASC), FactSimilarStores[City], ", "))),
\t\t\t        ROW("Sort", 12, "Caption", IF(ISFILTERED(FactSimilarStores[ContractRentPerSqm]), "Similar rent/m²: " & FORMAT(MIN(FactSimilarStores[ContractRentPerSqm]), "#,##0.00") & " - " & FORMAT(MAX(FactSimilarStores[ContractRentPerSqm]), "#,##0.00"))),
\t\t\t        ROW("Sort", 13, "Caption", IF(ISFILTERED(FactApprovedProjects[City]), "Project city: " & CONCATENATEX(TOPN(2, FILTERS(FactApprovedProjects[City]), FactApprovedProjects[City], ASC), FactApprovedProjects[City], ", "))),
\t\t\t        ROW("Sort", 14, "Caption", IF(ISFILTERED(FactApprovedProjects[ProjectStatus]), "Project status: " & CONCATENATEX(FILTERS(FactApprovedProjects[ProjectStatus]), FactApprovedProjects[ProjectStatus], ", "))),
\t\t\t        ROW("Sort", 15, "Caption", IF(ISFILTERED(FactApprovedProjects[TotalAreaSqm]), "Project area: " & FORMAT(MIN(FactApprovedProjects[TotalAreaSqm]), "#,##0.0") & " - " & FORMAT(MAX(FactApprovedProjects[TotalAreaSqm]), "#,##0.0"))),
\t\t\t        ROW("Sort", 16, "Caption", IF(ISFILTERED(FactApprovedProjects[ContractRentPerSqm]), "Project rent/m²: " & FORMAT(MIN(FactApprovedProjects[ContractRentPerSqm]), "#,##0.00") & " - " & FORMAT(MAX(FactApprovedProjects[ContractRentPerSqm]), "#,##0.00"))),
\t\t\t        ROW("Sort", 17, "Caption", IF(ISFILTERED(FactMarketListings[City]), "Listing city: " & CONCATENATEX(TOPN(2, FILTERS(FactMarketListings[City]), FactMarketListings[City], ASC), FactMarketListings[City], ", "))),
\t\t\t        ROW("Sort", 18, "Caption", IF(ISFILTERED(FactMarketListings[ListingID]), "Listing ID: " & CONCATENATEX(TOPN(3, FILTERS(FactMarketListings[ListingID]), FactMarketListings[ListingID], ASC), FactMarketListings[ListingID], ", "))),
\t\t\t        ROW("Sort", 19, "Caption", IF(ISFILTERED(FactMarketListings[TotalAreaSqm]), "Listing area: " & FORMAT(MIN(FactMarketListings[TotalAreaSqm]), "#,##0.0") & " - " & FORMAT(MAX(FactMarketListings[TotalAreaSqm]), "#,##0.0"))),
\t\t\t        ROW("Sort", 20, "Caption", IF(ISFILTERED(FactMarketListings[AskingRentPerSqm]), "Asking rent/m²: " & FORMAT(MIN(FactMarketListings[AskingRentPerSqm]), "#,##0.00") & " - " & FORMAT(MAX(FactMarketListings[AskingRentPerSqm]), "#,##0.00"))),
\t\t\t        ROW("Sort", 21, "Caption", IF(ISFILTERED(FactMarketListings[AskingRentTotal]), "Asking total: " & FORMAT(MIN(FactMarketListings[AskingRentTotal]), "#,##0") & " - " & FORMAT(MAX(FactMarketListings[AskingRentTotal]), "#,##0")))
\t\t\t    )
\t\t\tVAR _Shown = FILTER(_Fields, NOT ISBLANK([Caption]))
\t\t\tRETURN IF(ISEMPTY(_Shown), "All peers in scope (no active peer filters)", CONCATENATEX(_Shown, [Caption], "  |  ", [Sort], ASC))
\t\t\t\`\`\`
\t\tformatString: @
\t\tdisplayFolder: 07 Dynamic Labels

\tmeasure 'Peer Filters Button Label' = "Peer Filters (" & [Active Workspace Peer Filter Count] & ")"
\t\tformatString: @
\t\tdisplayFolder: 07 Dynamic Labels

\tmeasure 'One Pager Filters Button Label' = "Filters (" & [Active Workspace Peer Filter Count] & ")"
\t\tformatString: @
\t\tdisplayFolder: 07 Dynamic Labels

\tmeasure 'Open Bench Filters Button Label' = "Filters (" & [Open Stores Peer Filter Count] & ")"
\t\tformatString: @
\t\tdisplayFolder: 07 Dynamic Labels

\tmeasure 'Similar Bench Filters Button Label' = "Filters (" & [Similar Stores Peer Filter Count] & ")"
\t\tformatString: @
\t\tdisplayFolder: 07 Dynamic Labels

\tmeasure 'Listings Bench Filters Button Label' = "Filters (" & [Listings Peer Filter Count] & ")"
\t\tformatString: @
\t\tdisplayFolder: 07 Dynamic Labels

\tmeasure 'Projects Bench Filters Button Label' = "Filters (" & [Projects Peer Filter Count] & ")"
\t\tformatString: @
\t\tdisplayFolder: 07 Dynamic Labels

\tmeasure 'Open Table Filters Button Label' = "Filters (" & [Open Stores Peer Filter Count] & ")"
\t\tformatString: @
\t\tdisplayFolder: 07 Dynamic Labels

\tmeasure 'Similar Table Filters Button Label' = "Filters (" & [Similar Stores Peer Filter Count] & ")"
\t\tformatString: @
\t\tdisplayFolder: 07 Dynamic Labels

\tmeasure 'Listings Table Filters Button Label' = "Filters (" & [Listings Peer Filter Count] & ")"
\t\tformatString: @
\t\tdisplayFolder: 07 Dynamic Labels

\tmeasure 'Projects Table Filters Button Label' = "Filters (" & [Projects Peer Filter Count] & ")"
\t\tformatString: @
\t\tdisplayFolder: 07 Dynamic Labels
`;

  for (const g of groups) {
    const p = g.prefix;
    const ids = `VALUES(${g.fact}[${g.idCol}])`;
    const item = `${g.binTable}[BinIndex]`;
    const selected = `[${p} Selected Rent]`;
    const sourceRent = `CALCULATE(${selected}, REMOVEFILTERS(DimRentVariantDetail))`;
    const minSource = `CALCULATE([${p} Min Rent], REMOVEFILTERS(${g.binTable}), REMOVEFILTERS(DimRentVariantDetail))`;
    const maxSource = `CALCULATE([${p} Max Rent], REMOVEFILTERS(${g.binTable}), REMOVEFILTERS(DimRentVariantDetail))`;
    const classesRef = `[${p} Histogram Class Count]`;

    const colorUrl = g.colorHex.replace('#', '%23');

    out += `
\t/// Dynamic panel header for ${g.panelLabel} showing live peer count
\tmeasure '${p} Panel Title' = "${g.panelLabel} (" & COALESCE(FORMAT([${p} Count], "#,##0"), "0") & ")"
\t\tformatString: @
\t\tdisplayFolder: ${g.folder}

\t/// Absolute rent difference (Peer minus Selected Site; >0 means selected site is cheaper/favorable)
\tmeasure '${p} Diff vs Benchmark' = \`\`\`
\t\t\tVAR _Peer = [${p} Selected Rent]
\t\t\tVAR _Bench = [Benchmark Location Rent]
\t\t\tRETURN IF(ISBLANK(_Peer) || ISBLANK(_Bench), BLANK(), _Peer - _Bench)
\t\t\t\`\`\`
\t\tformatString: +#,##0.00;-#,##0.00;0.00
\t\tdisplayFolder: ${g.folder}

\t/// Unified cross-filtering Scatter X-axis (Total Area m2) combining peers and Selected Location
\tmeasure '${p} Scatter X Area' = \`\`\`
\t\t\tVAR _Pt = SELECTEDVALUE(${g.mapTable}[PointLabel])
\t\t\tRETURN
\t\t\t    IF(
\t\t\t        _Pt = "Selected Location",
\t\t\t        AVERAGE(DimLocation[TotalAreaSqm]),
\t\t\t        AVERAGE(${g.fact}[${g.areaCol}])
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: #,##0.0
\t\tdisplayFolder: ${g.folder}

\t/// Unified cross-filtering Scatter Y-axis (Monthly Rent PLN) combining peers and stage-specific Selected Location rent
\tmeasure '${p} Scatter Y Rent' = \`\`\`
\t\t\tVAR _Pt = SELECTEDVALUE(${g.mapTable}[PointLabel])
\t\t\tRETURN
\t\t\t    IF(
\t\t\t        _Pt = "Selected Location",
\t\t\t        AVERAGE(DimLocation[BenchmarkRentTotal]),
\t\t\t        ${g.totalRentExpr}
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: #,##0
\t\tdisplayFolder: ${g.folder}

\t/// Synchronized X-axis upper bound (Total Area m2)
\tmeasure '${p} Scatter Max X' = \`\`\`
\t\t\tVAR _PeerMax = CALCULATE(MAX(${g.fact}[${g.areaCol}]), ALLSELECTED(${g.fact}))
\t\t\tVAR _SiteMax = MAX(DimLocation[TotalAreaSqm])
\t\t\tRETURN MAX(_PeerMax, _SiteMax) + 15
\t\t\t\`\`\`
\t\tformatString: 0
\t\tdisplayFolder: ${g.folder}

\t/// Synchronized Y-axis upper bound (Total Monthly Rent PLN)
\tmeasure '${p} Scatter Max Y' = \`\`\`
\t\t\tVAR _PeerMax = CALCULATE(${g.maxTotalRentExpr}, ALLSELECTED(${g.fact}))
\t\t\tVAR _SiteMax = MAX(DimLocation[BenchmarkRentTotal])
\t\t\tRETURN MAX(_PeerMax, _SiteMax) + 3500
\t\t\t\`\`\`
\t\tformatString: 0
\t\tdisplayFolder: ${g.folder}

\t/// Freedman-Diaconis class count (4..8 equal-width intervals over full [Min, Max]; 1 for constant sample)
\tmeasure '${p} Histogram Class Count' = \`\`\`
\t\t\tVAR _Peers =
\t\t\t    CALCULATETABLE(
\t\t\t        FILTER(ADDCOLUMNS(${ids}, "@Rent", ${selected}), NOT ISBLANK([@Rent])),
\t\t\t        REMOVEFILTERS(${g.binTable}),
\t\t\t        REMOVEFILTERS(DimRentVariantDetail)
\t\t\t    )
\t\t\tVAR _N = COUNTROWS(_Peers)
\t\t\tVAR _Span = MAXX(_Peers, [@Rent]) - MINX(_Peers, [@Rent])
\t\t\tRETURN
\t\t\t    SWITCH(
\t\t\t        TRUE(),
\t\t\t        _N = 0, BLANK(),
\t\t\t        _Span = 0, 1,
\t\t\t        VAR _IQR = PERCENTILEX.INC(_Peers, [@Rent], 0.75) - PERCENTILEX.INC(_Peers, [@Rent], 0.25)
\t\t\t        VAR _Width = IF(_IQR > 0, DIVIDE(2 * _IQR, POWER(_N, 1 / 3)), DIVIDE(_Span, 6))
\t\t\t        RETURN MIN(8, MAX(4, ROUND(DIVIDE(_Span, _Width), 0)))
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: 0
\t\tisHidden
\t\tdisplayFolder: ${g.folder}

\t/// Full-range equal-width histogram bin lower bound (X start)
\tmeasure '${p} Hist Bin Low' = \`\`\`
\t\t\tVAR _Classes = ${classesRef}
\t\t\tVAR _Idx = SELECTEDVALUE(${item})
\t\t\tVAR _Min = ${minSource}
\t\t\tVAR _Max = ${maxSource}
\t\t\tRETURN
\t\t\t    IF(
\t\t\t        NOT ISBLANK(_Idx) && NOT ISBLANK(_Classes) && _Idx >= 1 && _Idx <= _Classes,
\t\t\t        _Min + (_Max - _Min) * DIVIDE(_Idx - 1, _Classes)
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: ${g.folder}

\t/// Full-range equal-width histogram bin upper bound (X end; rightmost bar reaches true Max!)
\tmeasure '${p} Hist Bin High' = \`\`\`
\t\t\tVAR _Classes = ${classesRef}
\t\t\tVAR _Idx = SELECTEDVALUE(${item})
\t\t\tVAR _Min = ${minSource}
\t\t\tVAR _Max = ${maxSource}
\t\t\tRETURN
\t\t\t    IF(
\t\t\t        NOT ISBLANK(_Idx) && NOT ISBLANK(_Classes) && _Idx >= 1 && _Idx <= _Classes,
\t\t\t        IF(_Idx = _Classes, _Max, _Min + (_Max - _Min) * DIVIDE(_Idx, _Classes))
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: ${g.folder}

\t/// Full-range equal-width histogram bin label (locked to source histogram metric unit)
\tmeasure '${p} Hist Bin Label' = \`\`\`
\t\t\tVAR _Lo = [${p} Hist Bin Low]
\t\t\tVAR _Hi = [${p} Hist Bin High]
\t\t\tVAR _IsTotal = COALESCE(SELECTEDVALUE(DimRentVariant[RentVariant]), "Rent per m²") = "Total Monthly Rent"
\t\t\tVAR _Fmt = IF(_IsTotal, "#,##0", "#,##0.0")
\t\t\tRETURN
\t\t\t    IF(
\t\t\t        NOT ISBLANK(_Lo),
\t\t\t        IF(_Lo = _Hi, FORMAT(_Lo, _Fmt), FORMAT(_Lo, _Fmt) & " - " & FORMAT(_Hi, _Fmt))
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: @
\t\tdisplayFolder: ${g.folder}

\t/// Peer count in half-open interval [Low, High) (last interval closed [Low, Max]; preserves Deneb __identity__)
\tmeasure '${p} Hist Bin Count' = \`\`\`
\t\t\tVAR _Lo = [${p} Hist Bin Low]
\t\t\tVAR _Hi = [${p} Hist Bin High]
\t\t\tVAR _IsLast = SELECTEDVALUE(${item}) = ${classesRef}
\t\t\tRETURN
\t\t\t    IF(
\t\t\t        NOT ISBLANK(_Lo),
\t\t\t        COALESCE(
\t\t\t            COUNTROWS(
\t\t\t                FILTER(
\t\t\t                    CALCULATETABLE(${ids}, REMOVEFILTERS(${g.binTable})),
\t\t\t                    VAR _Val = ${sourceRent}
\t\t\t                    RETURN NOT ISBLANK(_Val) && _Val >= _Lo && IF(_IsLast, _Val <= _Hi, _Val < _Hi)
\t\t\t                )
\t\t\t            ),
\t\t\t            0
\t\t\t        )
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: #,##0
\t\tdisplayFolder: ${g.folder}

\t/// Average peer rent inside histogram bin for Deneb tooltips (single-pass without DimRentVariantDetail fallback)
\tmeasure '${p} Hist Bin Mean' = \`\`\`
\t\t\tVAR _Lo = [${p} Hist Bin Low]
\t\t\tVAR _Hi = [${p} Hist Bin High]
\t\t\tVAR _IsLast = SELECTEDVALUE(${item}) = ${classesRef}
\t\t\tRETURN
\t\t\t    IF(
\t\t\t        NOT ISBLANK(_Lo),
\t\t\t        VAR _Peers =
\t\t\t            ADDCOLUMNS(
\t\t\t                CALCULATETABLE(${ids}, REMOVEFILTERS(${g.binTable})),
\t\t\t                "@Val", ${sourceRent}
\t\t\t            )
\t\t\t        RETURN
\t\t\t            AVERAGEX(
\t\t\t                FILTER(_Peers, NOT ISBLANK([@Val]) && [@Val] >= _Lo && IF(_IsLast, [@Val] <= _Hi, [@Val] < _Hi)),
\t\t\t                [@Val]
\t\t\t            )
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: ${g.folder}

\t/// Native SVG Dumbbell Range Plot rendered inside cardVisual for instant zero-iframe loading
\tmeasure '${p} Dumbbell SVG' = \`\`\`
\t\t\tVAR _Min = [${p} Min Rent]
\t\t\tVAR _Max = [${p} Max Rent]
\t\t\tVAR _Mean = [${p} Avg Rent]
\t\t\tVAR _Med = [${p} Median Rent]
\t\t\tVAR _Bench = [Benchmark Location Rent]
\t\t\tVAR _IsTotal = [Active Rent Variant] = "Total Monthly Rent"
\t\t\tVAR _AxisTitle = [Active Rent Axis Label]
\t\t\tRETURN
\t\t\t    IF(
\t\t\t        ISBLANK(_Min) || ISBLANK(_Max),
\t\t\t        "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 432 162' width='432' height='162'><text x='216' y='81' text-anchor='middle' dominant-baseline='middle' font-family='Segoe UI, sans-serif' font-size='11' fill='%23727778'>No peers match these filters</text></svg>",
\t\t\t        VAR _Hi = MAX(_Max, COALESCE(_Bench, _Max))
\t\t\t        VAR _RawMax = MAX(1, _Hi * 1.24)
\t\t\t        VAR _RoughStep = DIVIDE(_RawMax, 6)
\t\t\t        VAR _Mag = POWER(10, INT(LOG10(MAX(0.001, _RoughStep))))
\t\t\t        VAR _Norm = DIVIDE(_RoughStep, _Mag)
\t\t\t        VAR _NiceStep = SWITCH(TRUE(), _Norm <= 1, 1, _Norm <= 2, 2, _Norm <= 2.5, 2.5, _Norm <= 5, 5, 10) * _Mag
\t\t\t        VAR _DomMax = MAX(_NiceStep, CEILING(_RawMax, _NiceStep))
\t\t\t        VAR _TickCount = MIN(10, MAX(1, INT(ROUND(DIVIDE(_DomMax, _NiceStep), 0))))
\t\t\t        VAR _X0 = 18
\t\t\t        VAR _W = 394
\t\t\t        VAR _YMid = 58
\t\t\t        VAR _XMin = _X0 + DIVIDE(_Min, _DomMax) * _W
\t\t\t        VAR _XMax = _X0 + DIVIDE(_Max, _DomMax) * _W
\t\t\t        VAR _XMean = _X0 + DIVIDE(_Mean, _DomMax) * _W
\t\t\t        VAR _XMed = _X0 + DIVIDE(_Med, _DomMax) * _W
\t\t\t        VAR _XBench = IF(ISBLANK(_Bench), BLANK(), _X0 + DIVIDE(_Bench, _DomMax) * _W)
\t\t\t        VAR _XMinS = SUBSTITUTE(FORMAT(_XMin, "0.0"), ",", ".")
\t\t\t        VAR _XMaxS = SUBSTITUTE(FORMAT(_XMax, "0.0"), ",", ".")
\t\t\t        VAR _XMeanS = SUBSTITUTE(FORMAT(_XMean, "0.0"), ",", ".")
\t\t\t        VAR _XMedS = SUBSTITUTE(FORMAT(_XMed, "0.0"), ",", ".")
\t\t\t        VAR _XMedL = SUBSTITUTE(FORMAT(_XMed - 7, "0.0"), ",", ".")
\t\t\t        VAR _XMedR = SUBSTITUTE(FORMAT(_XMed + 7, "0.0"), ",", ".")
\t\t\t        VAR _XBenchS = IF(ISBLANK(_XBench), "", SUBSTITUTE(FORMAT(_XBench, "0.0"), ",", "."))
\t\t\t        VAR _XMinLblS = SUBSTITUTE(FORMAT(MAX(26, _XMin - 26), "0.0"), ",", ".")
\t\t\t        VAR _XMaxLblS = SUBSTITUTE(FORMAT(MIN(404, _XMax + 26), "0.0"), ",", ".")
\t\t\t        VAR _MinText = FORMAT(_Min, IF(_IsTotal, "#,##0", "#,##0.00"))
\t\t\t        VAR _MaxText = FORMAT(_Max, IF(_IsTotal, "#,##0", "#,##0.00"))
\t\t\t        VAR _TicksSvg =
\t\t\t            CONCATENATEX(
\t\t\t                GENERATESERIES(0, _TickCount, 1),
\t\t\t                VAR _TVal = [Value] * _NiceStep
\t\t\t                VAR _TX = _X0 + DIVIDE(_TVal, _DomMax) * _W
\t\t\t                VAR _TXS = SUBSTITUTE(FORMAT(_TX, "0.0"), ",", ".")
\t\t\t                RETURN
\t\t\t                    "<line x1='" & _TXS & "' y1='6' x2='" & _TXS & "' y2='112' stroke='%23D7DEDC' stroke-width='1' stroke-dasharray='2,3'/>" &
\t\t\t                    "<text x='" & _TXS & "' y='125' text-anchor='middle' font-family='Segoe UI, sans-serif' font-size='9.5' fill='%23626E6C'>" & FORMAT(_TVal, "#,##0") & "</text>",
\t\t\t                "",
\t\t\t                [Value],
\t\t\t                ASC
\t\t\t            )
\t\t\t        VAR _BenchSvg =
\t\t\t            IF(
\t\t\t                ISBLANK(_XBench),
\t\t\t                "",
\t\t\t                "<circle cx='" & _XBenchS & "' cy='58' r='6.5' fill='%23D9822B' stroke='%230F172A' stroke-width='1.2'/>"
\t\t\t            )
\t\t\t        RETURN
\t\t\t            "data:image/svg+xml;utf8," &
\t\t\t            "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 432 162' width='432' height='162'>" &
\t\t\t            _TicksSvg &
\t\t\t            "<line x1='" & _XMeanS & "' y1='8' x2='" & _XMeanS & "' y2='108' stroke='%23334155' stroke-width='1.4' stroke-dasharray='4,3'/>" &
\t\t\t            "<line x1='" & _XMinS & "' y1='58' x2='" & _XMaxS & "' y2='58' stroke='${colorUrl}' stroke-width='2.5'/>" &
\t\t\t            "<line x1='" & _XMinS & "' y1='51' x2='" & _XMinS & "' y2='65' stroke='${colorUrl}' stroke-width='2.5'/>" &
\t\t\t            "<line x1='" & _XMaxS & "' y1='51' x2='" & _XMaxS & "' y2='65' stroke='${colorUrl}' stroke-width='2.5'/>" &
\t\t\t            "<polygon points='" & _XMedS & ",51 " & _XMedR & ",58 " & _XMedS & ",65 " & _XMedL & ",58' fill='${colorUrl}' stroke='%230F172A' stroke-width='1.2'/>" &
\t\t\t            _BenchSvg &
\t\t\t            "<text x='" & _XMinLblS & "' y='54' text-anchor='middle' font-family='Segoe UI Semibold, Segoe UI, sans-serif' font-size='10.5' font-weight='600' fill='%23262E2F'>" & _MinText & "</text>" &
\t\t\t            "<text x='" & _XMinLblS & "' y='69' text-anchor='middle' font-family='Segoe UI, sans-serif' font-size='9.5' fill='%23727778'>MIN</text>" &
\t\t\t            "<text x='" & _XMaxLblS & "' y='54' text-anchor='middle' font-family='Segoe UI Semibold, Segoe UI, sans-serif' font-size='10.5' font-weight='600' fill='%23262E2F'>" & _MaxText & "</text>" &
\t\t\t            "<text x='" & _XMaxLblS & "' y='69' text-anchor='middle' font-family='Segoe UI, sans-serif' font-size='9.5' fill='%23727778'>MAX</text>" &
\t\t\t            "<text x='215' y='147' text-anchor='middle' font-family='Segoe UI Semibold, Segoe UI, sans-serif' font-size='10' font-weight='600' fill='%23262E2F'>" & _AxisTitle & "</text>" &
\t\t\t            "</svg>"
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: @
\t\tisHidden
\t\tdataCategory: ImageUrl
\t\tdisplayFolder: ${g.folder}

\t/// Row membership filter (1 = row belongs to selected/drilled histogram bin; works for both Benchmark left-click and Detail Table drillthrough!)
\tmeasure '${p} In Selected Hist Bin' = \`\`\`
\t\t\tIF(
\t\t\t    NOT ISFILTERED(${item}),
\t\t\t    1,
\t\t\t    VAR _Value = ${sourceRent}
\t\t\t    VAR _SelectedBins = VALUES(${item})
\t\t\t    VAR _Classes = CALCULATE(${classesRef}, ALLSELECTED(), REMOVEFILTERS(${g.binTable}), REMOVEFILTERS(DimRentVariantDetail))
\t\t\t    VAR _Min = CALCULATE(${minSource}, ALLSELECTED(), REMOVEFILTERS(${g.binTable}), REMOVEFILTERS(DimRentVariantDetail))
\t\t\t    VAR _Max = CALCULATE(${maxSource}, ALLSELECTED(), REMOVEFILTERS(${g.binTable}), REMOVEFILTERS(DimRentVariantDetail))
\t\t\t    RETURN
\t\t\t        IF(
\t\t\t            NOT ISBLANK(_Value) && _Classes >= 1 &&
\t\t\t            COUNTROWS(
\t\t\t                FILTER(
\t\t\t                    _SelectedBins,
\t\t\t                    VAR _Idx = ${item}
\t\t\t                    VAR _Lo = _Min + (_Max - _Min) * DIVIDE(_Idx - 1, _Classes)
\t\t\t                    VAR _Hi = IF(_Idx = _Classes, _Max, _Min + (_Max - _Min) * DIVIDE(_Idx, _Classes))
\t\t\t                    RETURN _Idx <= _Classes && _Value >= _Lo && IF(_Idx = _Classes, _Value <= _Hi, _Value < _Hi)
\t\t\t                )
\t\t\t            ) > 0,
\t\t\t            1,
\t\t\t            0
\t\t\t        )
\t\t\t)
\t\t\t\`\`\`
\t\tformatString: 0
\t\tdisplayFolder: ${g.folder}

\t/// Dynamic Detail Table header subtitle showing source histogram bin & unit + active display unit
\tmeasure '${p} Detail Status Subtitle' = \`\`\`
\t\t\tVAR _SrcUnit = IF(COALESCE(SELECTEDVALUE(DimRentVariant[RentVariant]), "Rent per m²") = "Rent per m²", "PLN/m²", "PLN/month")
\t\t\tVAR _Base = [${g.statusMeasure}]
\t\t\tVAR _Bin = [${p} Hist Bin Label]
\t\t\tRETURN
\t\t\t    IF(
\t\t\t        ISFILTERED(${item}),
\t\t\t        "Source Bin: " & COALESCE(_Bin, "selected") & " " & _SrcUnit & " (" & FORMAT([${p} Detail Count], "#,##0") & " peers)  ·  " & _Base,
\t\t\t        _Base
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: @
\t\tdisplayFolder: ${g.folder}

\t/// Bin-aware peer count for Detail Table & left-clicked Benchmark state
\tmeasure '${p} Detail Count' = \`\`\`
\t\t\tIF(
\t\t\t    ISFILTERED(${item}),
\t\t\t    COALESCE(SUMX(VALUES(${item}), [${p} Hist Bin Count]), 0),
\t\t\t    [${p} Count]
\t\t\t)
\t\t\t\`\`\`
\t\tformatString: #,##0
\t\tdisplayFolder: ${g.folder}

\t/// Bin-aware mean rent (preserves exact source bin peers while displaying in active Rent Metric!)
\tmeasure '${p} Detail Avg Rent' = \`\`\`
\t\t\tIF(
\t\t\t    NOT ISFILTERED(${item}),
\t\t\t    [${p} Avg Rent],
\t\t\t    VAR _SelectedBins = VALUES(${item})
\t\t\t    VAR _Classes = ${classesRef}
\t\t\t    VAR _Min = ${minSource}
\t\t\t    VAR _Max = ${maxSource}
\t\t\t    VAR _Peers =
\t\t\t        CALCULATETABLE(
\t\t\t            ADDCOLUMNS(${ids}, "@Src", ${sourceRent}, "@Disp", ${selected}),
\t\t\t            REMOVEFILTERS(${g.binTable})
\t\t\t        )
\t\t\t    RETURN
\t\t\t        AVERAGEX(
\t\t\t            FILTER(
\t\t\t                _Peers,
\t\t\t                VAR _Val = [@Src]
\t\t\t                RETURN
\t\t\t                    NOT ISBLANK(_Val) && _Classes >= 1 &&
\t\t\t                    COUNTROWS(
\t\t\t                        FILTER(
\t\t\t                            _SelectedBins,
\t\t\t                            VAR _Idx = ${item}
\t\t\t                            VAR _Lo = _Min + (_Max - _Min) * DIVIDE(_Idx - 1, _Classes)
\t\t\t                            VAR _Hi = IF(_Idx = _Classes, _Max, _Min + (_Max - _Min) * DIVIDE(_Idx, _Classes))
\t\t\t                            RETURN _Idx <= _Classes && _Val >= _Lo && IF(_Idx = _Classes, _Val <= _Hi, _Val < _Hi)
\t\t\t                        )
\t\t\t                    ) > 0
\t\t\t            ),
\t\t\t            [@Disp]
\t\t\t        )
\t\t\t)
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: ${g.folder}

\t/// Bin-aware median rent (preserves exact source bin peers while displaying in active Rent Metric!)
\tmeasure '${p} Detail Median Rent' = \`\`\`
\t\t\tIF(
\t\t\t    NOT ISFILTERED(${item}),
\t\t\t    [${p} Median Rent],
\t\t\t    VAR _SelectedBins = VALUES(${item})
\t\t\t    VAR _Classes = ${classesRef}
\t\t\t    VAR _Min = ${minSource}
\t\t\t    VAR _Max = ${maxSource}
\t\t\t    VAR _Peers =
\t\t\t        CALCULATETABLE(
\t\t\t            ADDCOLUMNS(${ids}, "@Src", ${sourceRent}, "@Disp", ${selected}),
\t\t\t            REMOVEFILTERS(${g.binTable})
\t\t\t        )
\t\t\t    RETURN
\t\t\t        MEDIANX(
\t\t\t            FILTER(
\t\t\t                _Peers,
\t\t\t                VAR _Val = [@Src]
\t\t\t                RETURN
\t\t\t                    NOT ISBLANK(_Val) && _Classes >= 1 &&
\t\t\t                    COUNTROWS(
\t\t\t                        FILTER(
\t\t\t                            _SelectedBins,
\t\t\t                            VAR _Idx = ${item}
\t\t\t                            VAR _Lo = _Min + (_Max - _Min) * DIVIDE(_Idx - 1, _Classes)
\t\t\t                            VAR _Hi = IF(_Idx = _Classes, _Max, _Min + (_Max - _Min) * DIVIDE(_Idx, _Classes))
\t\t\t                            RETURN _Idx <= _Classes && _Val >= _Lo && IF(_Idx = _Classes, _Val <= _Hi, _Val < _Hi)
\t\t\t                        )
\t\t\t                    ) > 0
\t\t\t            ),
\t\t\t            [@Disp]
\t\t\t        )
\t\t\t)
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: ${g.folder}

\tmeasure '${p} Detail Avg Diff' = \`\`\`
\t\t\tVAR _Peer = [${p} Detail Avg Rent]
\t\t\tVAR _Bench = [Benchmark Location Rent]
\t\t\tRETURN IF(ISBLANK(_Peer) || ISBLANK(_Bench), BLANK(), _Peer - _Bench)
\t\t\t\`\`\`
\t\tformatString: +#,##0.00;-#,##0.00;0.00
\t\tdisplayFolder: ${g.folder}

\tmeasure '${p} Detail Avg Ref Label' = \`\`\`
\t\t\tVAR _Diff = [${p} Detail Avg Diff]
\t\t\tVAR _Bench = [Benchmark Location Rent]
\t\t\tVAR _Pct = DIVIDE(_Diff, _Bench)
\t\t\tRETURN
\t\t\t    IF(
\t\t\t        ISBLANK(_Diff) || ISBLANK(_Pct),
\t\t\t        BLANK(),
\t\t\t        FORMAT(_Diff, "+#,##0.00;-#,##0.00;0.00") & " | " & FORMAT(_Pct, "+0.0%;-0.0%;0.0%") & IF(_Diff > 0, " ▲", IF(_Diff < 0, " ▼", "")) & " vs. selected site"
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: @
\t\tdisplayFolder: ${g.folder}

\tmeasure '${p} Detail Median Diff' = \`\`\`
\t\t\tVAR _Peer = [${p} Detail Median Rent]
\t\t\tVAR _Bench = [Benchmark Location Rent]
\t\t\tRETURN IF(ISBLANK(_Peer) || ISBLANK(_Bench), BLANK(), _Peer - _Bench)
\t\t\t\`\`\`
\t\tformatString: +#,##0.00;-#,##0.00;0.00
\t\tdisplayFolder: ${g.folder}

\tmeasure '${p} Detail Median Ref Label' = \`\`\`
\t\t\tVAR _Diff = [${p} Detail Median Diff]
\t\t\tVAR _Bench = [Benchmark Location Rent]
\t\t\tVAR _Pct = DIVIDE(_Diff, _Bench)
\t\t\tRETURN
\t\t\t    IF(
\t\t\t        ISBLANK(_Diff) || ISBLANK(_Pct),
\t\t\t        BLANK(),
\t\t\t        FORMAT(_Diff, "+#,##0.00;-#,##0.00;0.00") & " | " & FORMAT(_Pct, "+0.0%;-0.0%;0.0%") & IF(_Diff > 0, " ▲", IF(_Diff < 0, " ▼", "")) & " vs. selected site"
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: @
\t\tdisplayFolder: ${g.folder}

\t/// Peer Comparison Ranking table rent (row rent on detail rows; bin-aware cohort mean in Total footer!)
\tmeasure '${p} Ranking Peer Rent' = \`\`\`
\t\t\tIF(HASONEVALUE(${g.fact}[${g.labelCol}]), [${p} Selected Rent], [${p} Detail Avg Rent])
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: ${g.folder}

\t/// Peer Comparison Ranking table signed diff (bin-aware in Total footer!)
\tmeasure '${p} Ranking Diff' = \`\`\`
\t\t\tIF(HASONEVALUE(${g.fact}[${g.labelCol}]), [${p} Diff vs Benchmark], [${p} Detail Avg Diff])
\t\t\t\`\`\`
\t\tformatString: +#,##0.00;-#,##0.00;0.00
\t\tdisplayFolder: ${g.folder}

\t/// Peer Comparison Ranking table percentage variance (bin-aware in Total footer!)
\tmeasure '${p} Ranking Var Pct' = \`\`\`
\t\t\tVAR _Diff = [${p} Ranking Diff]
\t\t\tVAR _Bench = [Benchmark Location Rent]
\t\t\tRETURN IF(ISBLANK(_Diff) || ISBLANK(_Bench), BLANK(), DIVIDE(_Diff, _Bench))
\t\t\t\`\`\`
\t\tformatString: +0.0%;-0.0%;0.0%
\t\tdisplayFolder: ${g.folder}

\t/// Peer Comparison Ranking distance / similarity rank (sorts ascending on rows; clean BLANK in Total footer!)
\tmeasure '${p} Ranking Order Value' = \`\`\`
\t\t\tIF(HASONEVALUE(${g.fact}[${g.labelCol}]), MIN(${g.fact}[${g.orderCol}]), BLANK())
\t\t\t\`\`\`
\t\tformatString: ${g.orderFmt}
\t\tdisplayFolder: ${g.folder}
`;

    for (const stat of ['Avg', 'Median', 'Min', 'Max']) {
      const colorUrl = g.colorHex.replace('#', '%23');

    out += `
\t/// Signed rent difference (${stat} minus Selected Site) for conditional formatting pills
\tmeasure '${p} ${stat} Diff' = \`\`\`
\t\t\tVAR _Peer = [${p} ${stat} Rent]
\t\t\tVAR _Bench = [Benchmark Location Rent]
\t\t\tRETURN IF(ISBLANK(_Peer) || ISBLANK(_Bench), BLANK(), _Peer - _Bench)
\t\t\t\`\`\`
\t\tformatString: +#,##0.00;-#,##0.00;0.00
\t\tdisplayFolder: ${g.folder}

\t/// Formatted variance pill string matching original 1:1 One-Pager / Benchmark KPI cards
\tmeasure '${p} ${stat} Ref Label' = \`\`\`
\t\t\tVAR _Diff = [${p} ${stat} Diff]
\t\t\tVAR _Bench = [Benchmark Location Rent]
\t\t\tVAR _Pct = DIVIDE(_Diff, _Bench)
\t\t\tRETURN
\t\t\t    IF(
\t\t\t        ISBLANK(_Diff) || ISBLANK(_Pct),
\t\t\t        BLANK(),
\t\t\t        FORMAT(_Diff, "+#,##0.00;-#,##0.00;0.00") & " | " & FORMAT(_Pct, "+0.0%;-0.0%;0.0%") & IF(_Diff > 0, " ▲", IF(_Diff < 0, " ▼", "")) & " vs. selected site"
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: @
\t\tdisplayFolder: ${g.folder}
`;
    }
  }

  return out;
}
