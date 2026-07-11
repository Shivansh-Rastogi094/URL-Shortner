# ZipLink - URL Shortener Project Context

## Overview
ZipLink is a high-performance URL shortener with real-time click tracking and analytics. The project consists of a Java Spring Boot backend (with Redis caching and MySQL) and a minimalistic React frontend.

## Frontend Scope
The frontend is a **single-page application (SPA)**. The scope is strictly limited to a **Landing Page**. There are no pricing pages, sign-up pages, or multi-page user dashboards.

### Core Features & UI Components
1. **Hero Section**
   - A stark, bold headline (e.g., "Make Your Links Shorter.")
   - Minimalist aesthetic following the "Shuttle" style guide.

2. **Shortener Form**
   - A clean input field to paste long URLs.
   - A clear Call-To-Action (CTA) button to "Shorten URL" or similar.
   - Loading state feedback (e.g., spinner or text change) during the API request.
   - Error handling display for invalid URLs or server issues.

3. **Success State (Result Card)**
   - Appears immediately after a successful shortening.
   - Displays the original long URL (truncated if necessary).
   - Displays the new short URL as a clickable link.
   - Includes a "Copy" button with visual feedback upon clicking ("Copied!").

4. **Recent Links (History)**
   - A lightweight list of recently shortened links during the current session (stored in `localStorage`).
   - Allows users to quickly copy or view analytics for links they just created.

5. **Analytics Dashboard (Modal / Expanded Card)**
   - Displayed when a user clicks the "Analytics" icon on a shortened link.
   - Shows key metrics retrieved from the backend:
     - **Total Clicks**
     - **Active Days** (Timeline)
     - **Referrers Breakdown** (e.g., Direct, Google, Twitter)
     - **OS & Browser Breakdown** (Optional, based on backend data)
   - Uses minimal text-based grids or subtle progress bars instead of heavy charts.

## Design Aesthetic
- **Theme:** Ultra-minimalistic, laboratory-clean light mode.
- **Typography:** Inter Variable font, tightly tracked (`-0.025em`) for an engineered feel.
- **Colors:** Dominant monochrome (Ink, Graphite, Paper) with a single vibrant accent color (Signal Blue `#0077ff`) reserved exclusively for primary actions.
- **Shapes:** Floating pill navigation, hairline (`1px`) borders, subtle shadows, and flat components (no heavy elevation or gradients).

## Backend API Integration
The frontend interacts with the backend via the following REST endpoints (base URL configured via `.env`):
- `POST /api/shorten`: Accepts a long URL and returns the generated shortcode.
- `GET /api/analytics/{shortcode}`: Retrieves click statistics and metadata for a specific shortcode.
