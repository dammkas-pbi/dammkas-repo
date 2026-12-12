# Five-minute walkthrough

**English** · [Polski](guide.pl.md) · [Project](../README.md)

[Open Power BI](https://app.powerbi.com/view?r=eyJrIjoiMjUxMWU1YTQtZTQ5My00NDZhLTliMzAtMWY2N2UwMDc5MjBhIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [Definitions](metric-contract.md) · [Glossary](glossary.md)

The report uses English labels. A large screen makes the map, ranking and tooltips easier to read. Open a screenshot for a larger static view.

## 1. Select the property

In **Location Selector**, choose **LOC-10001**, Warsaw. Check the stage, area of 92.19 m² and offer of PLN 174.53 per m². Use Location Filters for the candidate list and Peer Filters for the comparison sample.

![Location Selector](screenshots/01_location_selector.png)

## 2. Compare four groups

Open **Executive One-Pager**. Set **Rent per m²**, **Indexed Contract Rent** and 10,000 m. Expect 30 operating stores, 25 similar stores, 30 listings and 21 approved projects. Check the cohort sizes before interpreting the gaps.

![Executive One-Pager](screenshots/02_executive_one_pager.png)

## 3. Test the radius

Open the **Open Stores** benchmark. Use Filters to change the distance from 10,000 to 5,000 and then 1,000 m. Follow the counts from 30 to 16 to 3. Inspect the remaining leases in the ranking. Restore 10,000 m. Switch to **Last 6M Actual Rent** to compare 150.31 with the contract mean of 148.16. Restore the contract basis.

![Nearby operating stores](screenshots/03_benchmark_open_stores.png)

## 4. Check the match

Open **Similar Stores**. Reduce the radius and verify that the 25 national peers remain. Choose **Top 5** to focus on the nearest matches by characteristics. Clear this filter before comparing the groups again.

![Similar stores nationwide](screenshots/04_benchmark_similar_stores.png)

## 5. Trace a chart to its records

Return to **Open Stores**. Select a histogram bar and inspect the filtered ranking. Use the bar’s drillthrough menu where available, or choose **Full Data Table** for the table view. In a drilled selection change from rate to monthly total. Compare the peer codes before and after the switch. The unit changes while the original selection stays fixed.

![Detail table](screenshots/05_detail_table_open_stores.png)

If a comparison is empty, clear selections, widen the radius and check peer filters. A blank mean can be correct. The [validation notes](validation.md) distinguish tests of detail selection from the public viewing experience.
