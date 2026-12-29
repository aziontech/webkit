---
title: Accessibility statement
description: The accessibility standard Azion UI works to, its known limits, how it is tested and how to report a barrier.
page: /foundations/accessibility-statement
source: Azion UI 6.0, contributing/rules/accessibility.md
---

# Accessibility statement

We want everyone to be able to use what is built with Azion UI, including people who use a keyboard, a screen reader, magnification, high contrast or voice control.

This statement covers the Azion UI components, blocks and demos, and the documentation site at design.azion.run. It does not cover the products and sites that use Azion UI: they add their own content and need their own check.

## The standard we work to

We work to the Web Content Accessibility Guidelines (WCAG) 2.2, level AA. Known parts do not meet it yet; they are listed under Known limitations. This statement is our own assessment. No outside auditor has reviewed Azion UI, and we do not claim conformance.

## Known limitations

- **Orange brand text in the light theme.** A few short labels and titles use the Azion orange as text. Their contrast on white is about 3:1, under the 4.5:1 that WCAG asks for. It is a brand decision. In the dark theme the same text is about 6:1.
- **The progress bar in the light theme.** Its orange fill measures 2.4:1 against the track, under the 3:1 target.
- **Not tested with NVDA.** We have not tested with the NVDA screen reader on Windows yet.

## How we test

- Automated checks run axe-core with its WCAG 2.2 A and AA rules on every component example and block, in the light and dark themes.
- Automated tests move the keyboard focus through every block on a desktop and a phone screen size, and fail when a fixed bar hides the focused control.
- Automated tests do the work of each drag handle with single clicks.
- Automated tests measure color contrast, the size of touch targets, high contrast mode, zoom to 400%, reduced motion and right-to-left layout.
- Reviewers check the keyboard and focus behavior of each change.

Automated checks find only part of the problems, so we also want to hear from you.

## Report a barrier

Write to [accessibility@azion.com](mailto:accessibility@azion.com?subject=Accessibility%20of%20Azion%20UI). Tell us the page, what you tried to do, and the browser and assistive technology you use.

We aim to answer within 10 business days.

## Dates

- Written: December 29, 2026
- Last reviewed: December 29, 2026
