# Sources

The study or standard behind the rules that have one. Each entry says what kind of support it is, because the kinds are not worth the same: a W3C success criterion is a requirement, a study with a sample measured something, and guidance is the judgment of people who watch users for a living.

Read this when a finding needs its reason stated, or when you weigh its severity. A failed WCAG criterion at level A or AA is an accessibility failure, not a matter of taste. A rule that rests on guidance alone gives way sooner to a reason the product has.

Figures and quotations were read on the pages linked here in November 2026. A rule that does not appear below comes from the practice of the people who wrote the rulebook.

## Contents

- [First screen and scroll](#first-screen-and-scroll)
- [Navigation and search](#navigation-and-search)
- [Forms and inputs](#forms-and-inputs)
- [Buttons, touch and dialogs](#buttons-touch-and-dialogs)
- [Feedback and waiting](#feedback-and-waiting)
- [Accessibility criteria](#accessibility-criteria)
- [Performance](#performance)
- [Images](#images)
- [Text](#text)
- [Checked and not used](#checked-and-not-used)

## First screen and scroll

- **FOLD-01, HERO-01.** Eye-tracking study, 120 participants, 2018: 57 % of viewing time went to the first screenful and 74 % to the first two. In 2010 the first screenful took 80 %. The study also found that people scroll when the page gives them a reason. [NN/g, Scrolling and attention](https://www.nngroup.com/articles/scrolling-and-attention/)
- **FOLD-02, HERO-05.** Usability test, 8 users: six did not realize they could scroll past a first screen that looked complete. Small sample; the rest of the article is guidance. [NN/g, The illusion of completeness](https://www.nngroup.com/articles/illusion-of-completeness/)
- **FOLD-03.** Guidance that draws on three studies, one peer-reviewed, 2022: infinite scroll suits homogeneous items browsed without a goal and keeps users from the footer. Testing by Baymard on more than 50 shops reached the same split; its participant count is not published. [NN/g, Infinite scrolling](https://www.nngroup.com/articles/infinite-scrolling-tips/), [Baymard in Smashing Magazine](https://www.smashingmagazine.com/2016/03/pagination-infinite-scrolling-load-more-buttons/)
- **FOLD-04, MOTION-03.** Qualitative usability testing, 2023, sample not reported: "scrolljacking leads to more user pain than benefits". [NN/g, Scrolljacking 101](https://www.nngroup.com/articles/scrolljacking-101/)
- **FOLD-05.** Baymard testing and benchmark, sample not published: most users do not see every slide of a carousel, even one that rotates by itself. GOV.UK Design System: no accordion for content all users need. [Baymard, Homepage carousels](https://baymard.com/research-articles/homepage-carousel), [GOV.UK, Accordion](https://design-system.service.gov.uk/components/accordion/)
- **FOLD-06.** Eye-tracking examples, 2018, of an effect first documented in 1997: people skip what looks like an advertisement. The article gives no sample size for the study as a whole. [NN/g, Banner blindness](https://www.nngroup.com/articles/banner-blindness-old-and-new-findings/)
- **FOLD-07.** Guidance, no sample: five frames or fewer, no automatic movement on mobile, position and count shown. [NN/g, Designing effective carousels](https://www.nngroup.com/articles/designing-effective-carousels/)

## Navigation and search

- **NAV-14.** Remote usability test, 179 participants, six sites, 2016. On desktop, hidden navigation was used in 27 % of cases and visible navigation in 48 %, and tasks took at least 39 % longer with it hidden. On phones, hidden navigation was used in 57 % of cases and a mix of visible and hidden links in 86 %. Fully visible navigation was not tested on phones. [NN/g, Hamburger menus and hidden navigation](https://www.nngroup.com/articles/hamburger-menus/)
- **NAV-15, NAV-01.** Guidance from two sources, no study: breadcrumbs show hierarchy and not history, and the last item is not a link. [NN/g, Breadcrumbs](https://www.nngroup.com/articles/breadcrumbs/), [GOV.UK, Breadcrumbs](https://design-system.service.gov.uk/components/breadcrumbs/)
- **NAV-16.** WCAG 2.2, success criterion 3.2.6, level A. [W3C, Consistent help](https://www.w3.org/WAI/WCAG22/Understanding/consistent-help.html)
- **SEARCH-07.** Guidance: an open field and not a link, at least 27 characters wide. The US Web Design System gives the same figure, and an older NN/g guideline says 30. [NN/g, The magnifying-glass icon](https://www.nngroup.com/articles/magnifying-glass-icon/), [USWDS, Search](https://designsystem.digital.gov/components/search/)
- **ICON-03, NAV-06.** Guidance from observed sessions: few icons are understood without a label, among them home, print and the magnifying glass. [NN/g, Icon usability](https://www.nngroup.com/articles/icon-usability/)

## Forms and inputs

- **FORM-14.** Baymard usability testing, participants not stated: a subgroup misread forms laid out in several columns. One A/B test by HubSpot on a 13-field form went the other way, with two columns converting 22 % better, so the support is observation of use and not a measured gain. [Baymard, Avoid multi-column forms](https://baymard.com/blog/avoid-multi-column-forms)
- **FORM-15, INP-01.** Eye tracking, 2006, sample not stated: the eye took about 50 ms to move from a label above its field and about 500 ms from a left-aligned label beside it. A lab study with 65 participants in 2014 found the same direction. On placeholders used as labels, NN/g and GOV.UK agree with no figure. [UXmatters, Label placement in forms](https://www.uxmatters.com/mt/archives/2006/07/label-placement-in-forms.php), [NN/g, Placeholders in form fields](https://www.nngroup.com/articles/form-design-placeholders/)
- **FORM-16.** Baymard benchmark and testing, 2024: the average checkout has 11.3 fields and most need 8. With separate first-name and last-name fields, 42 % of participants typed their full name into the first. E-commerce checkouts only. [Baymard, Checkout form fields](https://baymard.com/blog/checkout-flow-average-form-fields)
- **FORM-17.** Eye tracking and usability test, 23 participants, six layouts, 2007. The layouts that worked had Submit and Cancel at the left under the fields. In the one that failed, six people pressed Cancel by mistake. Small sample; it is about forms on a page, not dialogs. [Luke Wroblewski, Primary and secondary actions](https://www.lukew.com/ff/entry.asp?571)
- **FORM-18.** WCAG 2.2, success criterion 3.3.4, level AA: reversible, checked or confirmed. It does not ask for a confirmation on every save. [W3C, Error prevention](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html)
- **FORM-12.** WCAG 2.2, success criterion 3.3.7, level A. [W3C, Redundant entry](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html)
- **INP-09.** Usability test with eye tracking, 22 users, 2009. Against validation on submit only, the best inline version had 22 % more successful completions, 22 % fewer errors and 42 % shorter completion times, and validation while typing did worse than validation after the field. Baymard's testing agrees. GOV.UK advises against validating when the user leaves a field, so the rule fixes only what all three accept: never before the user has finished typing. [A List Apart, Inline validation in web forms](https://alistapart.com/article/inline-validation-in-web-forms/), [GOV.UK, Validation](https://design-system.service.gov.uk/patterns/validation/)
- **INP-08, INP-19.** Baymard testing: 89 % of participants ignored a format example and typed phone numbers and dates their own way. Lab study, 65 participants, 2014: of twenty form guidelines, stating the format in advance had the largest effect. [Baymard, Input fields](https://baymard.com/blog/input-fields), [Google Research, Simple is better](https://research.google/blog/simple-is-better-making-your-web-forms-easy-to-use-pays-off/)
- **INP-10.** Guidance, and a Baymard benchmark in which 98 % of sites showed one generic message per field. [NN/g, Error messages in forms](https://www.nngroup.com/articles/errors-forms-design-guidelines/), [Baymard, Adaptive error messages](https://baymard.com/blog/adaptive-validation-error-messages)
- **INP-05, INP-20.** GOV.UK Design System, no study cited on the page. [GOV.UK, Text input](https://design-system.service.gov.uk/components/text-input/)
- **INP-06, INP-07.** WCAG 2.2, success criterion 3.3.8, level AA: blocking paste or a password manager fails it unless another method exists. [W3C, Accessible authentication](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html)
- **INP-21.** Expert argument and vendor guidance, nothing measured. [NN/g, Stop password masking](https://www.nngroup.com/articles/stop-password-masking/), [web.dev, Sign-in form best practices](https://web.dev/articles/sign-in-form-best-practices)
- **CHK-09.** Baymard testing: a drop-down is a poor choice under 5 options or over 10, figures it calls general guidance. NN/g notes that design systems set the threshold anywhere from 3 to 7. [Baymard, Drop-down usability](https://baymard.com/blog/drop-down-usability), [NN/g, Dropdown lists](https://www.nngroup.com/articles/dropdown-list/)
- **CHK-08, SET-05.** Guidance on which NN/g and Microsoft agree. [NN/g, Toggle switch guidelines](https://www.nngroup.com/articles/toggle-switch-guidelines/)

## Buttons, touch and dialogs

- **BTN-14, CHK-02, NAV-09, ICON-04.** WCAG 2.2 asks for 24×24 CSS px at level AA (2.5.8), with an exception for smaller targets that have clear space around them, and for 44×44 at level AAA (2.5.5). Apple asks for 44×44 pt and Google for 48×48 dp. Experiment, 20 participants using a thumb, 2006: errors stopped falling at about 9.6 mm. The 44 px of this rulebook is a comfort target; the accessibility floor is 24. [W3C, Target size minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [Parhi, Karlson and Bederson](https://www.cs.umd.edu/hcil/trs/2006-11/2006-11.htm)
- **BTN-24.** Google asks for 8 dp or more between targets, and Microsoft for more padding around targets with severe consequences. [Google, Touch target size](https://support.google.com/accessibility/android/answer/7101858), [Microsoft, Guidelines for touch targets](https://learn.microsoft.com/en-us/windows/apps/design/input/guidelines-for-targeting)
- **MODAL-17, MODAL-06, BTN-02.** Expert opinion, 2008: follow the platform, and name the button for what it does. The platforms mirror each other: Windows puts the confirming button first, Apple and Material put it last. [NN/g, OK-Cancel or Cancel-OK](https://www.nngroup.com/articles/ok-cancel-or-cancel-ok/)
- **MODAL-08, MODAL-09, TOAST-03.** Guidance from NN/g and Apple: undo for common actions, confirmation for rare ones that cannot be undone. No source gives a measured rate of people clicking through. On typing a name to confirm, NN/g keeps it for the most dangerous actions and Aza Raskin calls it little better than a plain warning. [NN/g, Confirmation dialogs](https://www.nngroup.com/articles/confirmation-dialog/), [A List Apart, Never use a warning when you mean undo](https://alistapart.com/article/neveruseawarning/)
- **MODAL-18, MODAL-16.** Guidance from observed sessions. [NN/g, Modal and nonmodal dialogs](https://www.nngroup.com/articles/modal-nonmodal-dialog/), [NN/g, Popups](https://www.nngroup.com/articles/popups/)

## Feedback and waiting

- **LOAD-02, LOAD-03.** The limits of 0.1 s, 1 s and 10 s are a 1993 synthesis of earlier research, stated as approximate. NN/g's guidance on indicators follows them: none under 1 s, a skeleton under 10 s, a progress bar beyond. [NN/g, Response time limits](https://www.nngroup.com/articles/response-times-3-important-limits/), [NN/g, Skeleton screens](https://www.nngroup.com/articles/skeleton-screens/)
- **TOAST-01.** One observed user waited five minutes for content after missing an error that faded in five seconds. [NN/g, Indicators, validations and notifications](https://www.nngroup.com/articles/indicators-validations-notifications/)
- **TOAST-10.** WCAG 2.2, success criterion 4.1.3, level AA. [W3C, Status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
- **TIP-09.** WCAG 2.2, success criterion 1.4.13, level AA. [W3C, Content on hover or focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html)
- **TIP-04.** Guidance. [NN/g, Tooltip guidelines](https://www.nngroup.com/articles/tooltip-guidelines/)
- **PAGE-10.** Guidance, nothing measured: about 100 ms for simple feedback, 200 to 300 ms for a large change, and 500 ms already feels slow. [NN/g, Animation duration](https://www.nngroup.com/articles/animation-duration/)

## Accessibility criteria

All from WCAG 2.2. [W3C, Web Content Accessibility Guidelines 2.2](https://www.w3.org/TR/WCAG22/)

- **TEXT-11, INP-18.** 1.4.3, level AA: 4.5:1 for text and 3:1 for large text.
- **PAGE-13, INP-15.** 1.4.11, level AA: 3:1 for the parts of a control and its states.
- **PAGE-12, CHK-05, ICON-07.** 1.4.1, level A: color is not the only means.
- **PAGE-14, PAGE-20.** 1.4.10, level AA: no loss of content at 320 CSS px wide. 1.4.4, level AA: text resizes to 200 %.
- **BAR-07.** 2.4.11, level AA: a focused component is not entirely hidden by content the author added.
- **PAGE-23.** 2.5.7, level AA: dragging has a single-pointer alternative.
- **PAGE-24.** 2.2.1, level A: a time limit can be turned off, adjusted or extended, with at least 20 seconds to extend it.
- **PAGE-25.** 2.3.1, level A: no more than three flashes in any one second.
- **MOTION-08.** 2.2.2, level A: what moves by itself for more than 5 seconds can be paused, stopped or hidden.
- **IMG-07.** 1.1.1, level A. The cases in the rule follow the W3C images tutorial. [W3C, An alt decision tree](https://www.w3.org/WAI/tutorials/images/decision-tree/)
- **IMG-08.** 1.2.2, level A: captions for prerecorded video with audio.
- **MEDIA-03.** 1.4.2, level A: audio that plays for more than 3 seconds can be paused or silenced.

An automated scan of a million home pages in 2026 found detectable failures on 95.9 % of them: low-contrast text on 83.9 %, missing alternative text on 53.1 % and missing form labels on 51 %. [WebAIM, The WebAIM Million](https://webaim.org/projects/million/)

## Performance

- **PERF-01, PAGE-15.** Google's thresholds for a good experience: LCP of 2.5 s or less, INP of 200 ms or less and CLS of 0.1 or less, at the 75th percentile of page views. They describe real visits; a run on a developer's machine that meets them proves little about slow devices. [web.dev, Core Web Vitals thresholds](https://web.dev/articles/defining-core-web-vitals-thresholds)
- **Speed and conversion.** Study commissioned by Google, 37 brand sites and 30 million sessions, 2019: 0.1 s less on mobile raised retail conversions by 8.4 %. [web.dev, Milliseconds make millions](https://web.dev/case-studies/milliseconds-make-millions)

## Images

- **MEDIA-02, MEDIA-09.** Eye-tracking examples, 2010, read in December 2026; the article gives no sample size, and each figure comes from one page. People look at photos of products and of real people and "ignore stock photos of generic people"; on one team page a user spent 10 % more time on the portraits than on biographies that took 316 % more space. [NN/g, Photos as web content](https://www.nngroup.com/articles/photos-as-web-content/)

## Text

- **TEXT-01, LTYPE-05.** The only figure in a standard is a cap of 80 characters, at level AAA (1.4.8). A review of the studies on screens found faster reading with longer lines and a preference for about 55 characters, and no single best length (Dyson, 2004, Behaviour & Information Technology 23(6)). [W3C, Visual presentation](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html)
- **WRITE-29.** Eye-tracking examples, 2017: with no strong cues, people read the first words of lines and headings and skip the rest. [NN/g, F-shaped pattern of reading](https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/)
- **WRITE-30.** Government style guidance, stated as "try to". [GOV.UK, Clear language](https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/writing-guidelines/clear-language/)
- **The writing rules in general.** Experiment, 51 users, 1997: text made concise, easy to scan and free of promotional language scored 124 % higher on measured usability. In the same research 79 % of users scanned each new page. [NN/g, Concise, scannable and objective](https://www.nngroup.com/articles/concise-scannable-and-objective-how-to-write-for-the-web/)

## Checked and not used

Claims that circulate and did not hold when their source was read, or that no rule should rest on.

- **A fixed "thumb zone" for placing actions.** The author of the 2013 drawings it comes from asks readers to ignore them. His later observations, of more than 1,300 people, found that people change their grip constantly and prefer the center of the screen. [UXmatters, Design for fingers, touch and people](https://www.uxmatters.com/mt/archives/2017/03/design-for-fingers-touch-and-people-part-1.php)
- **"84 % less attention below the fold."** A midpoint of two different measures, not a measurement.
- **"No more than seven items in a menu."** NN/g calls it a myth.
- **"Cutting a form from 11 fields to 4 raised submissions 160 %."** It could not be traced to a controlled test.
- **"53 % of mobile visits are abandoned after 3 seconds."** Real, but it counts visits that ended, from analytics on 3,700 sites in March 2016. It says nothing about conversion.
- **"50 to 75 characters is the best line length."** It comes from print typography. Screen studies do not support one optimum.
- **"Body text of at least 16 px."** No standard or study sets it; WCAG has no minimum font size.
- **"Dark mode is easier to read."** A review of lab studies found that light mode performs better for people with normal vision, more so with small text. Some people with low vision do better in dark mode. [NN/g, Dark mode](https://www.nngroup.com/articles/dark-mode/)
- **Limits on scroll length, on steps in a wizard or on clicks to reach a task.** No source reports a figure.
