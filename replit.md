# ThypeStore - Women's Fashion E-Commerce

## Overview

ThypeStore is a women's fashion e-commerce MVP built with a modern full-stack architecture. The application provides an elegant shopping experience featuring product browsing, filtering, cart management, wishlist functionality, and a responsive design optimized for both desktop and mobile devices. The design follows premium fashion e-commerce patterns inspired by brands like Reformation and Everlane.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: React Context API for cart, wishlist, and theme state
- **Data Fetching**: TanStack Query (React Query) for server state management
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **Component Library**: shadcn/ui (Radix UI primitives with custom styling)
- **Build Tool**: Vite with React plugin

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ESM modules
- **API Pattern**: RESTful JSON API under `/api` prefix
- **Development**: Vite dev server integration with HMR support

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema**: Defined in `shared/schema.ts` using Drizzle's table definitions
- **Validation**: Zod schemas generated via drizzle-zod
- **Current Storage**: In-memory mock data in `server/storage.ts` (database-ready schema exists)

### Key Design Patterns
- **Monorepo Structure**: Client code in `/client`, server in `/server`, shared types in `/shared`
- **Path Aliases**: `@/` maps to client source, `@shared/` maps to shared directory
- **Theme System**: Light/dark mode with CSS custom properties and localStorage persistence
- **Cart/Wishlist**: Client-side state with localStorage persistence

### Project Structure
```
├── client/src/           # React frontend
│   ├── components/       # UI components (Header, Footer, ProductCard, etc.)
│   ├── components/ui/    # shadcn/ui base components
│   ├── pages/            # Route pages (Home, Products, ProductDetail, Wishlist)
│   ├── lib/              # Utilities, context providers, query client
│   └── hooks/            # Custom React hooks
├── server/               # Express backend
│   ├── index.ts          # Server entry point
│   ├── routes.ts         # API route definitions
│   └── storage.ts        # Data access layer (mock data)
├── shared/               # Shared code between client/server
│   └── schema.ts         # Drizzle schema and TypeScript types
└── migrations/           # Drizzle database migrations
```

## External Dependencies

### Database
- **PostgreSQL**: Configured via `DATABASE_URL` environment variable
- **Drizzle Kit**: For schema migrations (`npm run db:push`)

### UI Component Libraries
- **Radix UI**: Complete primitive component set (Dialog, Dropdown, Tabs, etc.)
- **Embla Carousel**: Product image carousels
- **Lucide React**: Icon library

### Development Tools
- **Vite**: Development server with HMR
- **ESBuild**: Production server bundling
- **TypeScript**: Type checking across the stack

### Fonts (External CDN)
- Google Fonts: Inter (body), Playfair Display (headings), DM Sans, Geist Mono