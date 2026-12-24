# Ahmed Seyam Portfolio

Personal portfolio with a small admin dashboard. Built with Next.js (App Router), React, Tailwind CSS and Framer Motion.

## Run it locally

```bash
npm install
cp .env.example .env.local   # then fill in the three login values
npm run dev
```

The site opens on http://localhost:3000 and the dashboard on http://localhost:3000/dashboard.

| Script          | What it does              |
| --------------- | ------------------------- |
| `npm run dev`   | Development server        |
| `npm run build` | Production build          |
| `npm run lint`  | ESLint                    |
| `npm test`      | Login and validation tests |

## Deploy on Vercel

1. Add `ADMIN_USERNAME`, `ADMIN_PASSWORD` and `SESSION_SECRET` in **Settings > Environment Variables**. Without them nobody can log in.
2. Connect **Upstash Redis** from the **Storage** tab. It adds the `KV_REST_API_*` variables. Without it, dashboard edits are refused.
3. Optional: add `RESEND_API_KEY` to get each contact message by email. Until you verify a domain in Resend, it only delivers to the address of your Resend account; set `CONTACT_TO` if that is not the address in `src/data/config.js`.
4. Redeploy.

The contact form needs step 2 or step 3. With both, a message is saved and emailed.

The site needs a Node.js server, so uploading a static `out` folder will not work.

## Where things are

| Path                     | Content                                             |
| ------------------------ | --------------------------------------------------- |
| `src/data/config.js`     | Name, links, contact details, SEO text              |
| `src/data/education.js`  | University and certifications                       |
| `src/data/projects.json` | Projects and case studies                           |
| `src/data/skills.json`   | Skills                                              |
| `public/`                | Photo, CV (`ahmed-seyam-cv.pdf`), project screenshots |
| `src/lib/`               | Login, storage, email and validation                |

Once Redis is connected, the first dashboard edit of projects or skills moves that list to Redis, and later changes to its JSON file are ignored. Locally, dashboard edits are written to the JSON files, and messages go to `.data/`, which is not committed.
