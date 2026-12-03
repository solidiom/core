---
id: recipe-contract-audit
title: "Recipe Contract Audit"
doc_type: evidence
audience: Solidiom contributors, recipe authors
tags: [evidence, recipes, contract, audit]
lifecycle: current
maturity: ga
date: 2026-08-03
verified_at: 2026-08-03
tested_with:
  - manual review
---

# Recipe Contract Audit

Generated: 2026-08-03T01:52:38.112Z

## Summary

✓ All recipe CSS uses semantic attribute selectors only.

All recipe stylesheets target `[data-scope][data-part]` selectors,
state pseudo-classes, and `[data-state]` variants only.
