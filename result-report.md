# Compliance result report

Scored against the UI Mockup Evaluation Guide. The level is the lowest Backstage UI step that can produce the screen as drawn. Nine custom classes are L5: five structural classes and four label colors. A color shared by several labels counts once. A handwritten component is L6.

Prototype: `PORTAL_BASE_URL` in `.env`. Captured 14 Dec 2026. Screenshots are in `snapshots/`. This is the published prototype, not a local Developer Hub run.

**How to read a row.** Stock means a Backstage UI primitive with no extra stylesheet. Theme token means a stock status or alert variant (success, warning, danger, info, neutral). Custom CSS is L5: a color, rail, or outline the primitive does not ship. Custom component is L6.

## Level rollup

|     | Level                                                                                                                                               | Screens |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| L0  | Compliance item in the sidebar (`01`)                                                                                                               |         |
| L1  | None. The launch forms use the scaffolder shell, and the dropdowns are plugin fields |         |
| L2  | None                                                                                                                                                |         |
| L3  | Settings → Inventories (`14`), as a column or filter on the inventory surface that already exists. The three launch forms are also a stock scaffolder page with plugin fields contributed into it (`05`, `09`, `11`, `25`, `30`, `34`) |         |
| L4  | Connect a profile only. A stock card, description list, and buttons, with none of the status labels |         |
| L5  | Policies, baselines, scan history, remediation plans, and profiles, because Needs attention, Meets requirements, Completed, High, Medium, Baseline drift, and Update available keep their own colors. Policy detail and the three run views are L5 as well, for those labels and for the rails, the purple banner, and the purple New pill |         |
| L6  | Overview, because of the trend chart (`02`–`04`). The launch dropdowns are handwritten Material UI fields, so those widgets are L6 as well |         |

## Components that flag each level

One table per level. The last column is only the components that put the page at that level. A page can appear twice when one component is higher than the rest. Overview is L6 because of the chart, and its rails are listed under L5. The launch forms are L3 as a stock scaffolder with plugin fields, and those dropdowns are listed again under L6.

### L0 · Config

| Page | Shots | Components that flag L0 |
| --- | --- | --- |
| Sidebar | `01` | The Compliance nav item. The page it opens is scored on its own components. |

### L1 · Stock page, used as-is

| Page | Shots | Components that flag L1 |
| --- | --- | --- |
| None |  | No Compliance screen is a stock page left unchanged. The launch forms keep the scaffolder shell and replace the dropdowns. |

### L2 · Swap one nested stock component

| Page | Shots | Components that flag L2 |
| --- | --- | --- |
| None |  | No stock row is swapped for a findings table, a comparison, or a plan. |

### L3 · Contribute into a stock surface

| Page | Shots | Components that flag L3 |
| --- | --- | --- |
| Settings → Inventories | `14` | Environment filter, host count, profiles in scope, and organization, added onto the inventory list that already exists. |
| Launch assessment | `05`, `30` | Compliance profile and AAP inventory, contributed into the stock scaffolder. Next, Review, and Cancel stay stock. The selects themselves are L6. |
| Launch verification | `09`, `25` | The same two fields, Compliance profile and AAP inventory, on the verification template. |
| Launch remediation | `11`, `34` | Saved remediation, contributed into the stock scaffolder. Hosts stays a stock text field. |

### L4 · New page from stock primitives, no custom color

| Page | Shots | Components that flag L4 |
| --- | --- | --- |
| Connect a profile | `35` | Profile card. Description list: Platform, Source, Remediation, Default credential. Remediation reads Available as plain text. Buttons: Select standard, Create compliance profile, Use another execution environment, Cancel. |

### L5 · Custom color or custom class

| Page | Shots | Components that flag L5 |
| --- | --- | --- |
| Policies | `06`, `18`, `19` | Green status pill: Meets requirements, Active baseline. Orange status pill: Needs attention. Amber status pill: Needs review. No result and Not configured are gray and add no class. |
| Baselines | `07` | The same green and amber status pills as the Policies baseline column. |
| Scan history | `08` | Green status pill: Completed, Meets requirements. Orange status pill: Needs attention. |
| Remediation plans | `10`, `31`–`33` | Green status pill and orange status pill on plan status and on Activity results. |
| Settings → Profiles | `12`, `13` | Green status pill: Ready. Amber status pill: Update available. Assessment only is gray and adds no class. |
| Policy detail | `26`–`29` | Green stat rail on pass rate. Green and orange status pills on Runs. Green and amber status pills on the Baseline tab. |
| Assessment run | `15`–`17`, `36`, `37` | Orange status pill: Needs attention, Baseline drift, Resurfaced. Amber status pill: Medium. Red severity pill: High. Purple New pill. Purple banner on historical assessment and on build mode. Active and the gray impact tags add no class. |
| Verification run | `20`–`23` | Green status pill: Meets requirements, Fixed. Green stat rail on pass rate. Red stat rails on New and Resurfaced. Orange status pill: Resurfaced. Purple New pill on the change column. Unchanged is gray and adds no class. |
| Remediation run | `24` | Green status pill: Completed, Applied successfully. Green stat rails on Rules applied and Hosts remediated. Purple banner: verification scan required. |
| Overview | `02`–`04` | Gold stat rail on compliance pass rate. Red stat rails on profiles needing attention and failed checks. The chart is L6, so the page is L6. |

### L6 · Handwritten component

| Page | Shots | Components that flag L6 |
| --- | --- | --- |
| Overview | `02`–`04` | The posture trend chart. Backstage UI has no line chart. |
| Launch assessment, verification, and remediation | `05`, `09`, `11`, `25`, `30`, `34` | Material UI selects: `ComplianceProfilePicker` for the compliance profile, `AAPResourcePicker` for inventory and the machine credential, `ComplianceRemediationPicker` for saved remediation. |

## Custom CSS classes

Copying the mock adds **9** custom classes. The first five are structural. The last four are label colors, and every label flagged at L5 uses one of those four. A color reused on another label counts once. Gray labels add no class.

| Class | Component | Where it is used |
| --- | --- | --- |
| Gold stat rail | Compliance pass rate | [Overview (02)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/overview) |
| Green stat rail | Pass rate | [Verification run (20)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/policies?policyProfileId=rhel9-stig&policyInventoryId=staging-linux&policyRunId=mock-verification-run-stig-tailored&policyRunType=Verification&policyRunTab=overview&policySourceScanId=scan-rhel9-stig-002&runStatus=Completed&runResult=Meets+requirements) |
| Green stat rail | Rules applied | [Remediation run (24)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/policies?policyProfileId=rhel9-cis-l1&policyInventoryId=production-linux&policyRunId=mock-remediation-run-rhel9&policyRunType=Remediation&policyRunTab=overview&policySourceScanId=scan-rhel9-cis-l1-001&runStatus=Completed&runResult=Applied+successfully) |
| Green stat rail | Hosts remediated | [Remediation run (24)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/policies?policyProfileId=rhel9-cis-l1&policyInventoryId=production-linux&policyRunId=mock-remediation-run-rhel9&policyRunType=Remediation&policyRunTab=overview&policySourceScanId=scan-rhel9-cis-l1-001&runStatus=Completed&runResult=Applied+successfully) |
| Green stat rail | Pass rate | [Policy detail (27)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/policies?policyProfileId=rhel9-cis-l1&policyInventoryId=production-linux&policyDetailTab=overview) |
| Red stat rail | Profiles needing attention | [Overview (02)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/overview) |
| Red stat rail | Failed checks | [Overview (02)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/overview) |
| Red stat rail | New | [Verification run (20)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/policies?policyProfileId=rhel9-stig&policyInventoryId=staging-linux&policyRunId=mock-verification-run-stig-tailored&policyRunType=Verification&policyRunTab=overview&policySourceScanId=scan-rhel9-stig-002&runStatus=Completed&runResult=Meets+requirements) |
| Red stat rail | Resurfaced | [Verification run (20)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/policies?policyProfileId=rhel9-stig&policyInventoryId=staging-linux&policyRunId=mock-verification-run-stig-tailored&policyRunType=Verification&policyRunTab=overview&policySourceScanId=scan-rhel9-stig-002&runStatus=Completed&runResult=Meets+requirements) |
| Purple banner | Historical assessment | [Assessment findings (17)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/policies?policyProfileId=rhel9-stig&policyInventoryId=staging-linux&policyRunId=scan-rhel9-stig-002&policyRunType=Assessment&policyRunTab=findings) |
| Purple banner | Build mode | [Assessment findings (37)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/policies?policyProfileId=rhel9-stig&policyInventoryId=staging-linux&policyRunId=scan-rhel9-stig-002&policyRunType=Assessment&policyRunTab=findings). Open Build remediation plan on that view |
| Purple banner | Verification scan required | [Remediation run (24)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/policies?policyProfileId=rhel9-cis-l1&policyInventoryId=production-linux&policyRunId=mock-remediation-run-rhel9&policyRunType=Remediation&policyRunTab=overview&policySourceScanId=scan-rhel9-cis-l1-001&runStatus=Completed&runResult=Applied+successfully) |
| Purple New pill | Finding state New | [Assessment findings (17)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/policies?policyProfileId=rhel9-stig&policyInventoryId=staging-linux&policyRunId=scan-rhel9-stig-002&policyRunType=Assessment&policyRunTab=findings). No stock status is purple |
| Green status pill | Meets requirements, Completed, Active baseline, Ready, Applied successfully, Fixed | [Policies (06)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/policies), [Scan history (08)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/scan-history), [Profiles (12)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/settings), [Remediation plans (10)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/remediations) |
| Orange status pill | Needs attention, Resurfaced, Baseline drift | [Policies (06)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/policies), [Assessment findings (17)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/policies?policyProfileId=rhel9-stig&policyInventoryId=staging-linux&policyRunId=scan-rhel9-stig-002&policyRunType=Assessment&policyRunTab=findings) |
| Amber status pill | Needs review, Update available, Medium | [Policies (06)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/policies), [Profiles (12)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/settings), [Assessment findings (17)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/policies?policyProfileId=rhel9-stig&policyInventoryId=staging-linux&policyRunId=scan-rhel9-stig-002&policyRunType=Assessment&policyRunTab=findings) |
| Red severity pill | High | [Assessment findings (17)](https://portal-clone-9fd7f3.pages.redhat.com/branch-prototype-compliance-dashboard-v2/compliance/policies?policyProfileId=rhel9-stig&policyInventoryId=staging-linux&policyRunId=scan-rhel9-stig-002&policyRunType=Assessment&policyRunTab=findings) |

The table below is where those classes show up. A theme-token row does not add a class.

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

Matching every pill color in the mock is an L5 decision. Policies, baselines, scan history, remediation plans, and profiles are L5 while those labels keep their own colors.

## Assessment run

Shots `15`–`17`, `36`, `37`. Example: RHEL 9 DISA STIG on Staging Linux, run A-004. Level of the view as drawn: **L5**. The classes are the purple banner, the purple New pill, the green status pill on Completed, the orange status pill on Needs attention, Baseline drift, and Resurfaced, the amber status pill on Medium, and the red severity pill on High.

The header is the profile and inventory, then Type, Scan type, Status, and Result. A later verification, when one exists, is a banner with a link to it. Overview and Findings are tabs. Findings is a filterable table. A row expands to the rule, the evidence, and the hosts. Build mode is the same table with checkboxes. It is not a new page.

| Component | Shot | Primitive | CSS |
| --- | --- | --- | --- |
| Page title, Compliance tabs | `15` | Header, tabs | Stock |
| Run title | `15` | Heading | Stock |
| Export report, Back to runs | `15` | Button | Stock |
| Type, Scan type | `15` | Neutral label | Stock |
| Status Completed, Result Needs attention | `15` | Status | L5. Green status pill for Completed. Orange status pill for Needs attention |
| Historical assessment banner | `17` | Alert | L5. Purple banner |
| Overview / Findings tabs | `17` | Tabs | Stock |
| Search, State filter, severity filter | `17` | Text field, select | Stock |
| Expand all / Collapse all | `17` | Button | Stock |
| Severity High / Medium | `17` | Status | L5. Red severity pill for High. Amber status pill for Medium |
| Rule name | `17` | Table cell, link | Stock |
| Baseline drift, High disruption, Breaks AAP connectivity | `17` | Status | L5. Orange status pill for Baseline drift. The gray tags add no class |
| Host results "3 failed · 5 passed", pass rate | `17` | Text | Stock |
| Finding state Active, New, Resurfaced | `17` | Status | L5. Purple New pill. Orange status pill for Resurfaced. Active is gray |
| Expanded rule: category, rule id, check, fix, impact, observed, evidence | `36` | Description list | Stock |
| Host table: host, result, actual, expected | `36` | Table | Stock |
| Fail on a host | `36` | Status | Stock danger status |
| Build mode banner | `37` | Alert | L5. Purple banner |
| Exit build mode | `37` | Button | Stock |
| Select-all checkbox, row checkbox | `37` | Checkbox | Stock |
| "3 selected · 3 eligible" | `37` | Text | Stock |
| Build remediation plan | `37` | Button, then a mode on this table | Stock. The click does not open a new route |

L0 fails because a filter does not produce findings. L1 fails because the catalog has no finding row. L2 fails because no stock row expands into evidence and hosts. L3 fails because there is no stock page to hang a Findings tab on. Carrying cost: this view, the findings query, and tests. No new route for build mode.

## Verification run

Shots `20`–`23`. The Staging Linux CIS verification in the prototype URL is this same layout. Level as drawn: **L5**. The classes are the green stat rail, the red stat rails, the green status pill, and the orange status pill.

Overview is a comparison, not a second dashboard. Previous result and latest result sit side by side. The change counts (pass rate, fixed, new, resurfaced, unchanged) sit above them. Findings uses the assessment findings table. Replace baseline is a dialog on this view.

| Component | Shot | Primitive | CSS |
| --- | --- | --- | --- |
| Type Verification, Scan type Conformant | `20` | Neutral label | Stock |
| Status Completed, Result Meets requirements | `20` | Status | L5. Green status pill |
| Export report, Replace baseline, Back to runs | `20` | Button | Stock. Replace baseline is the outline button, Export is too |
| Overview / Findings | `20` | Tabs | Stock |
| Comparison card | `20` | Card | Stock |
| Pass rate "+9 percentage points" with the green rail | `20` | Text inside the card | L5. Green stat rail. The enlarged "+9" uses that same green |
| Fixed, with a check | `20` | Text, status icon | L5. Green status pill |
| New and Resurfaced counts with a red rail and an info icon | `20` | Text | L5. Red stat rail. The icon is stock |
| Unchanged count | `20` | Text | Stock |
| Meets requirements chip on the card | `20` | Status | L5. Green status pill |
| Previous result / Latest result definition lists | `20` | Description list | Stock. Result id, date, pass rate, checks |
| Changed findings table | `20` | Table | Stock |
| Previous result Needs attention, current Meets requirements | `20` | Status | L5. Orange status pill and green status pill |
| Change Fixed / Unchanged | `20` | Status | L5. Green status pill for Fixed. Unchanged is gray |
| Findings tab | `22` | Same table as the assessment run | Same classes as that table |
| Replace baseline dialog | `23` | Dialog, two buttons | Stock |
| "The current baseline will be replaced" | `23` | Alert | Stock warning alert |
| "No findings remain" | `23` | Alert | Stock success alert |
| Verified plan block: result id, pass rate, source plan, control count, customized parameters | `23` | Description list inside the dialog | Stock |

L0–L3 fail for the same reason as the assessment run. The comparison is two description lists and five numbers, not a new chart. Carrying cost: one mode of the run view, and the dialog.

## Remediation run

Shot `24`. Launching the follow-up scan is shot `25`. That destination is the verification template, with the same L6 profile and inventory pickers. The run view as drawn is **L5**. The classes are the green stat rails, the purple banner, and the green status pill on Completed, Applied successfully, and Applied.

| Component | Shot | Primitive | CSS |
| --- | --- | --- | --- |
| Type Remediation | `24` | Neutral label | Stock |
| Status Completed, Outcome Applied successfully | `24` | Status | L5. Green status pill |
| Baseline Not set | `24` | Text | Stock |
| Back to runs, Review affected findings | `24` | Button | Stock |
| Rules applied "5", green rail and check | `24` | Text | L5. Green stat rail |
| Hosts remediated "7 of 7", green rail | `24` | Text | L5. Green stat rail |
| Failed hosts "0" | `24` | Text | Stock. No rail in the mock |
| Run details: source assessment, job, execution environment, started, triggered by, duration | `24` | Description list | Stock. The assessment name is a link |
| Verification scan required banner, with Run verification scan | `24` | Alert, button | L5. Purple banner. The button opens the verification template |
| Host progress "7 selected · 7 changed · 0 failed · 0 pending" | `24` | Text | Stock |
| Activity table: rule, outcome, hosts changed, hosts failed | `24` | Table | Stock |
| Outcome Applied | `24` | Status | L5. Green status pill |
| Row expander | `24` | Button, then the same evidence block as findings | Stock |
| Run verification scan destination | `25` | Software template `compliance-verification` | L3 scaffolder shell. Dropdowns are L6: `ComplianceProfilePicker` and `AAPResourcePicker` |

L0–L3 fail because a stock page does not show rules applied against hosts. Carrying cost: one mode of the run view. The verification launch stays on the template.

## The other Compliance screens

Same component reading, shorter because these are lists and settings rather than a run.

### Sidebar — L0

Shot `01`. The Compliance item is a nav entry. Overview, the page it opens, is L6. Self-service, Collections, and the rest of the shell are the portal, not this plugin.

### Overview — L6 as drawn, L5 without the chart

Shots `02`–`04`. By profile and By inventory are tabs on one posture table.

| Component | CSS |
| --- | --- |
| Launch assessment | Stock button. Destination is the scaffolder template (`05`), whose dropdowns are the plugin fields above |
| Pass rate, profiles needing attention, failed checks | L5. Gold stat rail and red stat rails |
| Delta against the prior assessment | Same green as the green status pill, at a larger size. Ship it as stock success text |
| Group by, View, Range, Filter by inventory | Stock selects |
| Trend chart | L6. The line colors belong to the chart |
| Posture table, Needs attention | L5. Orange status pill. The table is stock |
| Latest result link, baseline coverage link | Stock link |
| Recent runs | Stock table. Same green and orange status pills as scan history |

### Launch templates — stock shell, custom dropdowns

Shots `05`, `09`, `11`, `25`, `30`, `34`. Assessment, verification, and remediation leave Compliance and open a scaffolder template. The steps, Next, Review, and Cancel are the stock scaffolder. The dropdowns are not. Each one is a Material UI select the plugin owns, and each one calls a different endpoint. The preview also reports `GitHubRepoUiField` missing, which is another field the template names and this build does not have.

The mock uses three template names: `compliance-assessment`, `compliance-verification`, and `compliance-remediation`. Assessment and verification show the same two dropdowns, Compliance profile and AAP inventory. The templates in the repo are `compliance-assessment` and `compliance-remediation`. There is no `compliance-verification` template file. Verification in the mock is that third name with the same two fields.

| Dropdown | Field | Endpoint |
| --- | --- | --- |
| Compliance profile | `ComplianceProfilePicker` | `GET /api/compliance/controller/job-templates`, then `GET /api/compliance/job-templates/:id` |
| AAP inventory | `AAPResourcePicker` with `resource: inventories` | Scaffolder autocomplete, provider `aap-api`, resource `inventories` |
| Machine credential | `AAPResourcePicker` with `resource: credentials` and `credentialKind: machine` | Scaffolder autocomplete, provider `aap-api`, resource `credentials` |
| Saved remediation | `ComplianceRemediationPicker` with `source: saved` | `GET /api/compliance/remediation-profiles?status=saved` |

The page around the fields is the stock template. The fields themselves are L6: handwritten Material UI, not a Backstage UI select. Hosts is a stock text field.

### Policies — L5

Shots `06`, `18`, `19`. One row is a profile plus an inventory. The table, filters, and links are stock primitives. Meets requirements, Needs attention, and the baseline status labels keep their own colors, so the page is L5.

| Component | CSS |
| --- | --- |
| Intro text, baseline-status filter, profile filter, inventory filter | Stock |
| Policy scope link | Stock link into policy detail |
| Current posture percent, Meets requirements, Needs attention, No result | L5. Green status pill for Meets requirements. Orange status pill for Needs attention. No result is gray |
| Open findings count | Stock text |
| Organization baseline name, Needs review, Active baseline, Not configured | L5. Amber status pill for Needs review. Green status pill for Active baseline. Not configured is gray |
| Latest activity time and run type | Stock text, link into the run |

Shot `18` is this table filtered to Needs attention. Shot `19` is the open-findings filter. Neither is a new component.

### Policy detail — L5 as drawn

Shots `26`–`29`. RHEL 9 CIS Level 1 on Production Linux.

| Tab | Components | CSS |
| --- | --- | --- |
| Overview (`27`) | Pass rate, failed checks, latest result. Scope: profile, inventory, standard, hosts, job template, credential, execution environment. Baseline card. Run counts | L5. Green stat rail on pass rate. The rest is a description list |
| Runs (`28`) | Filters for run type and status. Table of id, type, date, status, result, source run | L5. Green status pill and orange status pill. Conformant beside Assessment is a gray label |
| Baseline (`29`) | Baseline name, status, control count, verified time, source plan | L5. Green status pill and amber status pill |

Launch assessment on this page opens the same scaffolder template (`30`).

### Baselines — L5

Shot `07`. Columns are baseline, standard, source verification, applied inventories, average score, status. This is the Policies table grouped by baseline. The status label color makes the page L5. A baseline-status filter on Policies does the job without a second route.

### Scan history — L5

Shot `08`. Filters for profile, inventory, run type, run status, and result. Columns are run id, type, profile, inventory, date, status, result. The result labels, including Needs attention and Meets requirements, keep their own colors, so the page is L5. Launch a scan opens the assessment template (`09`). Export filtered runs is a stock button.

### Remediation plans — L5

Shots `10`, `31`–`33`. The list, details, and activity views are tables and description lists. Plan status and run result labels keep their own colors, so the page is L5.

| View | Components | CSS |
| --- | --- | --- |
| List (`10`) | Status, profile, and inventory filters. Plan name, coverage, status, latest activity, Launch remediation | L5. Green status pill and orange status pill. Launch remediation opens the remediation template (`11`) |
| Details (`32`) | Coverage, dates, source assessment, baseline status, selected findings with rule id and host count | Stock description list and table. Baseline status uses the green and amber status pills. Row expand is the findings evidence block |
| Activity (`33`) | Remediation and verification runs for the plan | L5. Same green and orange status pills |

### Settings — Profiles L5, Inventories L3, Connect a profile L4

| View | Shot | Components | CSS |
| --- | --- | --- | --- |
| Profiles | `12`, `13` | Capability filter, setup-status filter, profile, inventories, standard, setup status, AAP mapping | L5. Green status pill for Ready. Amber status pill for Update available. Assessment only is gray |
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
- No custom CSS classes, if the "ship instead" column above is accepted. Copying the mock adds the nine classes listed above

## Sign-off

L2 is empty. L1 is empty. The three launch forms keep the scaffolder shell and replace the dropdowns with plugin fields: `ComplianceProfilePicker`, `AAPResourcePicker`, and `ComplianceRemediationPicker`. Those fields are Material UI, so the widgets are L6, and they call different endpoints. L3 is inventories, and it is also the right description of contributing those fields into the stock template. L4 is Connect a profile only. L5 is nine classes. Five are structural: the gold rail, the green rail, the red rail, the purple banner, and the purple New pill. Four are label colors, and the labels share them: green status (Meets requirements, Completed, Active baseline, Ready, Applied successfully, Fixed), orange status (Needs attention, Resurfaced, Baseline drift), amber status (Needs review, Update available, Medium), and red severity (High). Gray labels such as No result, Not configured, Active, and Unchanged add no class. L6 is Overview, because of the trend chart. Connect a profile has none of those classes: it is a stock card, a description list, and buttons.
