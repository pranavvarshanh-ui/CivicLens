# CivicLens – Community-Powered Civic Issue Reporting

**CivicLens** is a community-focused civic issue reporting platform designed to help residents report, locate and track neighbourhood infrastructure problems through an interactive map and centralized dashboard.

The project aims to make civic issue reporting more accessible, transparent and organized, starting with a pilot around Anna Nagar, Chennai.

**Live Demo:** https://civic-lens-three-omega.vercel.app

**GitHub Repository:** https://github.com/pranavvarshanh-ui/CivicLens

---

## Screenshots

### Homepage

![CivicLens Homepage](public/screenshots/homepage.webp)

### Report Submission

![CivicLens Report Submission](public/screenshots/report.png)

### Interactive Map

![CivicLens Interactive Map](public/screenshots/map.png)

### Analytics Dashboard

![CivicLens Dashboard](public/screenshots/dashboard.png)

---

## Features

- **Civic Issue Reporting:** Submit reports with descriptions, categories, locations and photographs.
- **Interactive Map:** View reported issues geographically using Leaflet and OpenStreetMap.
- **Manual Location Selection:** Select report locations directly on an interactive map.
- **GPS Location Support:** Capture the user's current coordinates.
- **Report Tracking:** Track reports through Submitted, In Progress and Resolved statuses.
- **Community Confirmations:** Allow visitors to confirm existing reports.
- **Admin Dashboard:** Secure administrator login and report status management.
- **Analytics Dashboard:** View report statistics, category breakdowns and resolution trends.
- **Image Storage:** Store and display report photographs using Supabase Storage.
- **Bot Protection:** Cloudflare Turnstile integration helps protect the report submission process.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js | Application framework |
| React | User interface |
| Tailwind CSS | Styling |
| Supabase | Database, authentication and storage |
| PostgreSQL | Relational database |
| Leaflet | Interactive maps |
| OpenStreetMap | Map tiles |
| Recharts | Dashboard analytics |
| Cloudflare Turnstile | Bot protection |
| Vercel | Deployment |
| Git & GitHub | Version control |

---

## How It Works

1. A visitor submits a civic issue with relevant information and an optional photograph.
2. The application validates the submission and stores the report in Supabase.
3. Reports containing valid coordinates appear on the interactive map.
4. Visitors can view existing reports and submit community confirmations.
5. An authorized administrator can update report statuses.
6. The dashboard displays statistics and visual insights about the reports.

---

## Project Architecture

```text
User
 |
 v
Next.js Frontend
 |
 +---- Report Submission
 |       |
 |       v
 |   API Validation
 |       |
 |       v
 |   Cloudflare Turnstile
 |       |
 |       v
 |   Supabase Database
 |   Supabase Storage
 |
 +---- Interactive Map
 |       |
 |       v
 |   Leaflet + OpenStreetMap
 |
 +---- Dashboard
         |
         v
     Supabase Reports
         |
         v
     Recharts Analytics
```

---

## Running Locally

### Prerequisites

- Node.js
- npm
- A Supabase project
- A Cloudflare Turnstile widget

### Installation

Clone the repository:

```bash
git clone https://github.com/pranavvarshanh-ui/CivicLens.git
```

Navigate into the project:

```bash
cd CivicLens
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env.local` file in the project root.

Add the following variables using your own credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_TURNSTILE_SITE_KEY=your_turnstile_site_key
TURNSTILE_SECRET_KEY=your_turnstile_secret_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

**Important:** Never expose your Supabase service role key or Turnstile secret key in frontend code or commit them to GitHub.

### Start the Development Server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

---

## Demo Data

The application currently includes a small synthetic demonstration dataset to showcase the reporting and dashboard functionality.

These entries are explicitly marked as demo reports and should not be interpreted as verified citizen submissions or official government records.

---

## Current Scope

CivicLens is an independent community-focused project and is not officially affiliated with or integrated into any government civic grievance system.

The initial demonstration focuses on Anna Nagar, Chennai, with the potential to expand to other neighbourhoods.

---

## Future Possibilities

- Expansion to additional neighbourhoods.
- Improved civic issue analytics.
- Enhanced report verification mechanisms.
- Additional accessibility improvements.

---

## Author

**Developed as a personal full-stack development and social-impact project.**

Built using Next.js, Supabase, React, Leaflet and other modern web technologies.

---

*Making neighbourhood issues more visible, one report at a time.*