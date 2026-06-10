# Enterprise Help Desk & Ticketing System

Modern full-stack support dashboard built with Next.js, TypeScript, Tailwind CSS, and Prisma.

## Features

- Ticket creation with category, priority, and requester details
- Dashboard overview of ticket statuses
- Ticket list with timestamps and status labels
- Fully functional API route for ticket management

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Generate the Prisma client and apply the initial SQLite schema:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open `http://localhost:3000`

## Project Structure

- `app/` — Next.js App Router pages and API routes
- `components/` — Client component for ticket dashboard and form
- `lib/prisma.ts` — Shared Prisma client instance
- `prisma/schema.prisma` — SQLite schema for tickets

## Notes

This app ships with a polished dark UI and is ready to extend with authentication, ticket assignments, and workflow automation.
