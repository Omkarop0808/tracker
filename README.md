# Trackr - Mini Job Application Tracker

Trackr is a streamlined, intelligent CRM built specifically for job seekers to track their application pipeline. Built as a take-home assessment, this project emphasizes a clean, responsive UI, robust validation, and creative API integrations.

## 🚀 Features

- **Application Logging:** A unified dashboard to record companies, roles, application dates, and current statuses.
- **Strict Data Validation:** Utilizing Zod for both client-side and server-side validation. Enforces specific rules, such as blocking personal emails (e.g., Gmail, Yahoo) and requiring work/college domains.
- **Real-Time Dynamic Dashboard:** A beautiful UI built with Next.js App Router and Tailwind CSS. The interface updates optimistically without full page reloads and features color-coded status badges for instant pipeline visibility.
- **Smart "Auto-Fill" (Firecrawl):** A POST endpoint that takes a job posting URL and automatically extracts the Company and Role. 
  - *Engineering Note:* Since some sites (like LinkedIn) strictly block automated AI scraping (resulting in 403 errors), I implemented a **graceful heuristic fallback**. If Firecrawl is blocked, the backend automatically intercepts the error and performs a server-side HTML fetch, intelligently parsing the raw `<title>` tag to extract the metadata dynamically without crashing.
- **Role Suggestions (FastAPI Microservice):** A dedicated Python microservice running in the background. As the user types their role, it debounces and fetches realistic job suggestions to speed up data entry.

## 🛠️ Technology Stack

**Frontend & API (Fullstack)**
- **Next.js 14 (App Router):** Leveraged for seamless server/client component rendering and fast API routes.
- **TypeScript & Zod:** Ensuring end-to-end type safety and robust data validation.
- **Tailwind CSS & Lucide React:** For a highly polished, responsive, and modern aesthetic.
- **better-sqlite3:** Used synchronously for lightweight, blazing-fast local data persistence without the overhead of async wrappers.

**Backend Microservice**
- **Python & FastAPI:** A high-performance, lightweight asynchronous framework used to serve the auto-suggest search endpoint.
- **Uvicorn:** ASGI server for Python.

## 💡 The Approach & Architecture Decisions

1. **Synchronous SQLite:** For a mini-application, async database connections can add unnecessary complexity. Using `better-sqlite3` provided instant, sync-blocking reads and writes, making the API layer extremely clean and robust.
2. **Resilient Integrations:** Integrating 3rd party AI tools like Firecrawl is powerful but prone to network and bot-protection issues. By combining the official SDK with a bespoke fallback HTML parser, the app ensures the user experience is never compromised by an upstream failure or an aggressive WAF.
3. **Optimistic UX:** The application avoids disruptive page reloads by using React state efficiently. Form submissions and deletions trigger a lightweight background fetch that instantly updates the UI, accompanied by a temporary success toast notification.

## 🚦 Running Locally

1. **Environment Variables:** Create a `.env.local` file with your `FIRECRAWL_API_KEY` and `NEXT_PUBLIC_JOBSPY_URL=http://localhost:8000`.
2. **Start the Frontend:**
   ```bash
   npm install
   npm run dev
   ```
3. **Start the Python Microservice:**
   ```bash
   cd scraper
   pip install -r requirements.txt
   uvicorn main:app --reload --port 8000
   ```

## 📝 Honest Note on the Assignment

This project was built to address the core requirements beautifully while implementing several stretch goals to demonstrate capability:
- Full Form Validation (Email constraints met).
- Responsive real-time list with Color-coded Status Badges.
- Dynamic filtering by Status.
- Deletion of existing applications.
- A Stats Bar summarizing the total pipeline.
