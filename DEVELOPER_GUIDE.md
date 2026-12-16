# Developer Guide

## Overview

This project is a Next.js App Router application. The browser renders the salary form and runs all calculations locally; there is no API route, database, authentication, or persistence layer.

## Repository structure

```text
src/
  app/
    globals.css       Responsive page styling
    layout.tsx        Root HTML layout and metadata
    page.tsx          Calculator form, results, and workplace policy summary
  lib/
    payroll.ts        Typed, UI-independent payroll rules and calculations
package.json          Development and build commands
next.config.ts        Next.js configuration
tsconfig.json         Strict TypeScript configuration and @/* alias
```

## Local development

```bash
npm install
npm run dev
```

The app runs at [http://localhost:3000](http://localhost:3000). Before submitting a change, run:

```bash
npm run build
```

## Calculation flow

`src/app/page.tsx` supports two cash-earnings entry modes: a single gross-pay amount for quick estimates, or a list of named salary and allowance items. The itemized mode sums the amounts into gross pay and shows each title in the results. Optional post-tax deductions can also be added by name. Both modes pass the aggregate gross amount and deductions to `calculatePayroll` in `src/lib/payroll.ts`. The calculation module validates that inputs are finite and non-negative, and returns a typed breakdown without depending on React or browser APIs.

1. Gross cash pay is either entered directly or calculated as the sum of named salary/allowance items.
2. NSSF Tier I and II, SHIF, Housing Levy, employee pension, and post-retirement medical deductions are computed from gross cash pay. Percentage deductions and the PAYE taxable-pay base are rounded to the nearest shilling to match the supplied payslips.
3. Taxable pay adds taxable non-cash benefits, then subtracts the allowable NSSF, SHIF, Housing Levy, pension, post-retirement medical, and mortgage-interest deductions.
4. PAYE applies the progressive monthly bands and KSh 2,400 personal relief. Qualifying insurance premiums reduce tax by 15%, up to KSh 5,000 per month.
5. Net pay subtracts PAYE and the actual employee deductions from gross cash pay. Staff Benevolent Fund and named optional deductions are post-tax. The Rukisha salary advance is deliberately not modelled.

Employer contributions are not deducted from employee net pay. The KSh 30,000 pension, KSh 15,000 post-retirement medical, and KSh 30,000 mortgage-interest limits apply to their tax deductions; they do not reduce the actual workplace contribution amounts.

## Payroll assumptions

Workplace-specific defaults come from the supplied September-November 2026 payslips:

- Employee pension contribution is 9% of gross cash pay.
- Post-retirement medical fund contribution is 2.25% of gross cash pay.
- Staff Benevolent Fund is KSh 500 per month.
- Rukisha salary advance is excluded from all calculations.

Statutory defaults use the 2026 NSSF Tier I and upper earnings limits and Kenya PAYE, SHIF, and Affordable Housing Levy rates documented in the README. The code keeps these assumptions in `workplaceRates` and the nearby PAYE/deduction limit constants in `src/lib/payroll.ts`.

When rates or legislation change:

1. Confirm the new rule against current official sources and/or an approved payroll policy.
2. Update the constants or calculation logic in `src/lib/payroll.ts`.
3. Update the assumptions in `README.md` and this guide.
4. Run the production build and verify the calculation with representative input values.

## Privacy and payslips

Salary values are held in React state in the browser and are neither stored nor sent to a server. The root `.gitignore` excludes the three local payslip PDFs used during analysis; do not add employee identifiers or individual payslip amounts to source code or documentation.
