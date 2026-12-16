# Compliance result report

Scored against the UI Mockup Evaluation Guide. The level is the lowest Backstage UI step that can produce the screen. Custom color on top of a primitive is L5, even when the page around it is L4.

Prototype: `PORTAL_BASE_URL` in `.env`. Captured 14 Dec 2026. Screenshots are in `snapshots/`. This is the published prototype, not a local Developer Hub run.

**How to read a row.** Stock means a Backstage UI primitive with no extra stylesheet. Theme token means a stock status or alert variant (success, warning, danger, info, neutral). Custom CSS is L5: a color, rail, or outline the primitive does not ship. Custom component is L6.

## Level rollup

|     | Level                                                                                                                                               | Screens |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| L0  | Compliance item in the sidebar (`01`)                                                                                                               |         |
| L1  | Launch assessment, launch a scan, run verification, launch remediation (`05`, `09`, `11`, `25`, `30`, `34`)                                         |         |
| L2  | None                                                                                                                                                |         |
| L3  | Settings → Inventories (`14`), as a column or filter on the inventory surface that already exists                                                   |         |
| L4  | Overview cards and tables, Policies, policy detail, every run view, baselines, scan history, remediation plans, profile settings, Connect a profile |         |
| L5  | Not a whole screen. The components in the next table, if the mock's colors are kept                                                                 |         |
| L6  | The overview trend chart only (`02`–`04`)                                                                                                           |         |

## Components that need more CSS

These are the pieces that do not match unless we style them. Everywhere else, a stock primitive is enough.

| Component | Where it shows | What the mock draws | Cost if we copy it | What to ship instead |
| --- | --- | --- | --- | --- |
| Stat accent rail | Overview KPIs (`02`). Comparison pass rate (`20`). Remediation "Rules applied" and "Hosts remediated" (`24`) | A green or red bar on the left of a big number | L5 | The number and a status word. Drop the bar. |
| Delta in success green | "+4 percentage points" on Overview. "+9 percentage points" on a verification | Sized success-colored text with a small arrow | Theme token | Stock success text. Do not set a font size in CSS. |
| Trend chart and its legend pills | Overview (`02`–`04`) | Multi-series line chart. One colored pill per profile under the plot | L6 for the chart. L5 for the pills | Own one chart component, or delete the chart and keep the posture table. |
| Purple next-step banner | "Historical assessment" (`17`, `37`). "Build mode" (`37`). "Verification scan required" (`24`). "Historical findings" behind the dialog (`23`) | Purple outline, info icon, a link or a primary button on the right | L5 | Stock info alert. |
| Gold warning box | Replace baseline dialog (`23`), "The current baseline will be replaced" | Gold outline around a warning sentence | Theme token | Stock warning alert. |
| Green success box | Same dialog, "No findings remain" | Green outline | Theme token | Stock success alert. |
| Result and status chips | Every run header, Policies, scan history, plan activity | Completed green, Meets requirements green, Needs attention orange, Applied successfully green, Applied green | L5 if each label gets its own hex | Map onto success, warning, and danger. |
| Severity pill | Findings (`17`, `36`, `37`) | High in red, Medium in orange, separate from the result chip | L5 | One neutral pill. The word carries the severity. |
| Impact tags under the rule | Same findings rows | Baseline drift in orange. High disruption, Breaks AAP connectivity, Configurable, Manual only in gray | L5 | Neutral text. Baseline drift can be the warning status. The rest is text. |
| Finding-state pill | Active, New, Resurfaced, Fixed | Four different colors in one column | L5 | neutral, info, warning, success. No new colors. |
| Change pill | Verification "Changed findings" (`20`) | Fixed, Unchanged, New, Resurfaced as their own chips | L5 | Same four statuses as finding state. |

Matching every pill color in the mock is an L5 decision. The page can stay L4 if those map onto the five stock statuses.

## Assessment run

Shots `15`–`17`, `36`, `37`. Example: RHEL 9 DISA STIG on Staging Linux, run A-004. Level of the view: **L4**. The CSS in the table below is optional decoration on that view.

The header is the profile and inventory, then Type, Scan type, Status, and Result. A later verification, when one exists, is a banner with a link to it. Overview and Findings are tabs. Findings is a filterable table. A row expands to the rule, the evidence, and the hosts. Build mode is the same table with checkboxes. It is not a new page.

| Component | Shot | Primitive | CSS |
| --- | --- | --- | --- |
| Page title, Compliance tabs | `15` | Header, tabs | Stock |
| Run title | `15` | Heading | Stock |
| Export report, Back to runs | `15` | Button | Stock |
| Type, Scan type | `15` | Neutral label | Stock |
| Status Completed, Result Needs attention | `15` | Status | Theme token. Orange for every "needs attention" is L5 |
| Historical assessment banner | `17` | Alert | Custom CSS. Purple outline. Use the stock info alert |
| Overview / Findings tabs | `17` | Tabs | Stock |
| Search, State filter, severity filter | `17` | Text field, select | Stock |
| Expand all / Collapse all | `17` | Button | Stock |
| Severity High / Medium | `17` | Status | Custom CSS if High and Medium have different hues |
| Rule name | `17` | Table cell, link | Stock |
| Baseline drift, High disruption, Breaks AAP connectivity | `17` | Status | Custom CSS. Orange plus stacked gray pills. Use warning for drift and plain text for the rest |
| Host results "3 failed · 5 passed", pass rate | `17` | Text | Stock |
| Finding state Active, New, Resurfaced | `17` | Status | Custom CSS if New is purple and Resurfaced is red. Map to info and warning |
| Expanded rule: category, rule id, check, fix, impact, observed, evidence | `36` | Description list | Stock |
| Host table: host, result, actual, expected | `36` | Table | Stock |
| Fail on a host | `36` | Status | Theme token, danger |
| Build mode banner | `37` | Alert | Custom CSS. Same purple outline. Use the stock info alert |
| Exit build mode | `37` | Button | Stock |
| Select-all checkbox, row checkbox | `37` | Checkbox | Stock |
| "3 selected · 3 eligible" | `37` | Text | Stock |
| Build remediation plan | `37` | Button, then a mode on this table | Stock. The click does not open a new route |

L0 fails because a filter does not produce findings. L1 fails because the catalog has no finding row. L2 fails because no stock row expands into evidence and hosts. L3 fails because there is no stock page to hang a Findings tab on. Carrying cost: this view, the findings query, and tests. No new route for build mode.

## Verification run

Shots `20`–`23`. The Staging Linux CIS verification in the prototype URL is this same layout. Level: **L4**, plus the CSS rows below.

Overview is a comparison, not a second dashboard. Previous result and latest result sit side by side. The change counts (pass rate, fixed, new, resurfaced, unchanged) sit above them. Findings uses the assessment findings table. Replace baseline is a dialog on this view.

| Component | Shot | Primitive | CSS |
| --- | --- | --- | --- |
| Type Verification, Scan type Conformant | `20` | Neutral label | Stock |
| Status Completed, Result Meets requirements | `20` | Status | Theme token. A dedicated green for "meets requirements" is L5 |
| Export report, Replace baseline, Back to runs | `20` | Button | Stock. Replace baseline is the outline button, Export is too |
| Overview / Findings | `20` | Tabs | Stock |
| Comparison card | `20` | Card | Stock |
| Pass rate "+9 percentage points" with the green rail | `20` | Text inside the card | Custom CSS for the rail and the green type size |
| Fixed, with a check | `20` | Text, status icon | Theme token |
| New and Resurfaced counts with a red rail and an info icon | `20` | Text | Custom CSS for the rail. The icon is stock |
| Unchanged count | `20` | Text | Stock |
| Meets requirements chip on the card | `20` | Status | Theme token |
| Previous result / Latest result definition lists | `20` | Description list | Stock. Result id, date, pass rate, checks |
| Changed findings table | `20` | Table | Stock |
| Previous result Needs attention, current Meets requirements | `20` | Status | Theme token |
| Change Fixed / Unchanged | `20` | Status | Custom CSS if Fixed is its own green. Use success and neutral |
| Findings tab | `22` | Same table as the assessment run | Same CSS notes as that table |
| Replace baseline dialog | `23` | Dialog, two buttons | Stock |
| "The current baseline will be replaced" | `23` | Alert | Theme token if it is the warning alert. Gold border beyond that is L5 |
| "No findings remain" | `23` | Alert | Theme token, success |
| Verified plan block: result id, pass rate, source plan, control count, customized parameters | `23` | Description list inside the dialog | Stock |

L0–L3 fail for the same reason as the assessment run. The comparison is two description lists and five numbers, not a new chart. Carrying cost: one mode of the run view, and the dialog.

## Remediation run

Shot `24`. Launching the follow-up scan is shot `25`, and that part is L1. The run view itself is **L4**.

| Component | Shot | Primitive | CSS |
| --- | --- | --- | --- |
| Type Remediation | `24` | Neutral label | Stock |
| Status Completed, Outcome Applied successfully | `24` | Status | Theme token |
| Baseline Not set | `24` | Text | Stock |
| Back to runs, Review affected findings | `24` | Button | Stock |
| Rules applied "5", green rail and check | `24` | Text | Custom CSS for the rail |
| Hosts remediated "7 of 7", green rail | `24` | Text | Custom CSS for the rail |
| Failed hosts "0" | `24` | Text | Stock. No rail in the mock, keep it that way |
| Run details: source assessment, job, execution environment, started, triggered by, duration | `24` | Description list | Stock. The assessment name is a link |
| Verification scan required banner, with Run verification scan | `24` | Alert, button | Custom CSS for the purple outline. Use the stock info alert. The button navigates to the L1 template |
| Host progress "7 selected · 7 changed · 0 failed · 0 pending" | `24` | Text | Stock |
| Activity table: rule, outcome, hosts changed, hosts failed | `24` | Table | Stock |
| Outcome Applied | `24` | Status | Theme token |
| Row expander | `24` | Button, then the same evidence block as findings | Stock |
| Run verification scan destination | `25` | Software template `compliance-verification` | Stock scaffolder. L1. The portal carries the template, not this form |

L0–L3 fail because a stock page does not show rules applied against hosts. Carrying cost: one mode of the run view. The verification launch stays on the template.

## The other Compliance screens

Same component reading, shorter because these are lists and settings rather than a run.

### Sidebar — L0

Shot `01`. The Compliance item is a nav entry. The page it opens is the L4 work below. Self-service, Collections, and the rest of the shell are the portal, not this plugin.

### Overview — L4, chart is L6

Shots `02`–`04`. By profile and By inventory are tabs on one posture table.

| Component | CSS |
| --- | --- |
| Launch assessment | Stock button. Destination is the L1 template (`05`) |
| Pass rate, profiles needing attention, failed checks | Custom CSS. Colored left rail and a large number |
| Delta against the prior assessment | Theme token |
| Group by, View, Range, Filter by inventory | Stock selects |
| Trend chart and the profile pills under it | Custom component, and custom CSS for the pills |
| Posture table, Needs attention | Stock table. Status is a theme token |
| Latest result link, baseline coverage link | Stock link |
| Recent runs | Stock table. Same result chips as scan history |

### Launch templates — L1

Shots `05`, `09`, `25`, `30`, `11`, `34`. Assessment, verification, and remediation each open a software template: profile, inventory, Next, Review. The `GitHubRepoUiField` warning is a field this preview build does not have. It is not a reason to draw a new field. No custom CSS.

### Policies — L4

Shots `06`, `18`, `19`. One row is a profile plus an inventory.

| Component | CSS |
| --- | --- |
| Intro text, baseline-status filter, profile filter, inventory filter | Stock |
| Policy scope link | Stock link into policy detail |
| Current posture percent, Meets requirements, Needs attention, No result | Theme token. A third green for "meets requirements" is L5 |
| Open findings count | Stock text |
| Organization baseline name, Needs review, Active baseline, Not configured | Theme token for the status. The name is text |
| Latest activity time and run type | Stock text, link into the run |

Shot `18` is this table filtered to Needs attention. Shot `19` is the open-findings filter. Neither is a new component.

### Policy detail — L4

Shots `26`–`29`. RHEL 9 CIS Level 1 on Production Linux.

| Tab | Components | CSS |
| --- | --- | --- |
| Overview (`27`) | Pass rate, failed checks, latest result. Scope: profile, inventory, standard, hosts, job template, credential, execution environment. Baseline card. Run counts | Pass rate uses the same stat treatment as Overview. The rail is custom CSS. The rest is a description list |
| Runs (`28`) | Filters for run type and status. Table of id, type, date, status, result, source run | Result chips are theme tokens. Conformant beside Assessment is a neutral label |
| Baseline (`29`) | Baseline name, status, control count, verified time, source plan | Theme token for status |

Launch assessment on this page is the L1 template again (`30`).

### Baselines — L4 as drawn

Shot `07`. Columns are baseline, standard, source verification, applied inventories, average score, status. This is the Policies table grouped by baseline. A baseline-status filter on Policies does the job without a second route. Status chips are theme tokens. No extra CSS beyond those chips.

### Scan history — L4

Shot `08`. Filters for profile, inventory, run type, run status, and result. Columns are run id, type, profile, inventory, date, status, result. Launch a scan is the L1 assessment template (`09`). Export filtered runs is a stock button. Result chips are theme tokens.

### Remediation plans — L4

Shots `10`, `31`–`33`.

| View | Components | CSS |
| --- | --- | --- |
| List (`10`) | Status, profile, and inventory filters. Plan name, coverage, status, latest activity, Launch remediation | Status is a theme token. Launch remediation is the L1 template (`11`) |
| Details (`32`) | Coverage, dates, source assessment, baseline status, selected findings with rule id and host count | Stock description list and table. Row expand is the findings evidence block |
| Activity (`33`) | Remediation and verification runs for the plan | Same run-status chips. Theme token |

### Settings — Profiles L4, Inventories L3

| View | Shot | Components | CSS |
| --- | --- | --- | --- |
| Profiles | `12`, `13` | Capability filter, setup-status filter, profile, inventories, standard, setup status, AAP mapping | Setup status and "Update available" are theme tokens |
| Connect a profile | `35` | One card per discovered profile: platform, source, remediation, default credential, Select standard. Create compliance profile, Use another execution environment, Cancel | Stock card, description list, buttons. No extra CSS |
| Inventories | `14` | Environment filter. Inventory, host count, profiles in scope, organization | Stock table. Put this on the inventory surface that already exists instead of a private list |

## What the portal carries

- The `/compliance` route and the six tabs
- One policy view, one run view with three modes (assessment, verification, remediation), one plan view
- The Connect a profile panel and the Replace baseline dialog
- The data behind posture, runs, findings, plans, and profile setup
- Tests for those views
- Three software templates
- One chart component, only if the overview trend stays
- No stylesheet for pills, banners, or stat rails, if the "ship instead" column above is accepted

## Sign-off

L2 is empty. L1 is the three templates. L3 is inventories. L6 is the trend chart. L5 is real, and it is concentrated: stat rails, purple banners, and a pill color per label. Those are decorations on L4 views. Signing the mock as drawn means owning that CSS. Signing the stock statuses means the run views stay L4.
