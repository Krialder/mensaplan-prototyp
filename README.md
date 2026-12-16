This is the Mensaplan prototype, built with Next.js and TypeScript.

## Database

PostgreSQL is provided by Docker Compose:

```bash
docker compose up -d
npm run db:setup
```

`npm run db:migrate` applies migrations to an empty or existing database.
`npm run db:seed` adds the six example dishes, all 14 allergens, and a released
plan for the current week. Both database commands are idempotent.
The week is calculated in `BUSINESS_TIME_ZONE` (default: `Europe/Berlin`).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## What is it about

This Projekt is existing for learning reasons all the content for this Projekt is most likely AI generated.
This Projekt is about making a application for ordering lunch from the mensa at the Rki Bbw Kladow.
A special function from this project is the checking of allergenes in the menus and order them.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
