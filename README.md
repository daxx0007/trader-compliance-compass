# Trader Compliance Compass

Build a functional, mobile-first web app called **Trader Paperwork Portal**.
Create a clean, premium light blue-and-white interface with simple navigation and responsive design.
Core features:**
1. **Business Profile:** Collect business type, activity, sector, worker count, annual turnover, business stage, location and export destinations. Use West Bengal and apparel as the initial default configuration, but keep the architecture expandable to other states and industries.
2. **Questionnaire:** Create a simple step-by-step form to understand the business.
3. **Built-in Data:** Store registrations, licences, fees, required documents, eligibility rules, official links, renewal dates and trade benefits in local JSON/TypeScript files. Use the supplied specification for initial data. Mark uncertain figures as Verify.
4. **Smart Checklist:** Use JavaScript rules to show only applicable registrations, grouped into Must Do, Do Later and Benefits. Include expandable cards, completion checkboxes and progress tracking.
5. **Trade Benefits:** Show country-wise export agreements, their current status, benefits and required documents.
6. **Due Dates:** Calculate upcoming compliance deadlines.
7. **Utilities:** Add localStorage saving, WhatsApp sharing and printable/PDF checklists.
* No Supabase, Firebase, backend, authentication or external APIs. Use embedded data and browser storage.
Build a working prototype, not just static screens.build the first version Keep the code modular so additional states can be added later. Prioritise essential functionality

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/91d5ac40-90be-4b8e-a572-838dcc2485f1).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
