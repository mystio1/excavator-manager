# Excavator Management — Functional Audit

A read-only functional reconstruction of the TrackMarg excavator management product.

It answers:
- what every feature does, field by field;
- the exact calculations;
- the end-to-end business workflows;
- record lifecycles and cross-module data flow;
- real-world edge cases;
- the gaps.

Start with [00_MASTER_EXECUTIVE_SUMMARY.md](00_MASTER_EXECUTIVE_SUMMARY.md).

## Which build this describes

The audit was carried out on 2026-11-24 against this product (**`excavator-manager`**). The method was code reading only; no application was run.

Features added after that date (monthly hire, interval servicing, delete and restore of a business from the support console, tool-based billing prices, missing-rate alerts) are **not covered** by the audit, and some behaviour it describes may have changed since.

File paths cited in the audit are relative to the root of this repository.
