# Zolak Academy (زولك أكاديمي)

**Open-Source Arabic-First (RTL) Applied EdTech & Practical Lab Platform for Emerging Markets**

## Overview

**Zolak Academy (زولك أكاديمي)** is an open-source, Arabic-first (RTL) applied EdTech platform and practical SaaS lab architecture built for emerging markets. Designed with performance, accessibility, and real-world engineering workflows at its core, Zolak Academy enables learners, educators, and technical communities to run interactive coding cohorts, hands-on software labs, and structured learning tracks in Arabic and English.

---

## Ecosystem Problem & Impact

Developers, students, and young professionals across **Sudan and the MENA region** face a persistent gap in localized digital tooling and practical, hands-on technical training:

- **Lack of Arabic-First (RTL) Engineering Platforms:** Most modern EdTech and developer lab tools treat Right-to-Left (RTL) support as an afterthought, leading to broken layouts and poor learning experiences.
- **Theory-to-Practice Gap:** Learners often lack access to structured, practical software lab workflows that mirror real-world production environments.
- **Connectivity & Bandwidth Constraints:** Heavy client bundles and unoptimized media make many platforms unusable on constrained or intermittent networks.

Zolak Academy addresses these challenges by providing:
- An **open, localized RTL web architecture** with seamless Arabic/English switching.
- **Practical software lab workflows** and cohort-based learning management.
- **Low-bandwidth optimization** through lightweight Vite bundling, asset optimization, and Firebase edge caching.

---

## Core Architecture & Tech Stack

- **Frontend Web Stack:** React, TypeScript, Vite, and modular CSS with RTL-first layout primitives.
- **Backend & Hosting:** Firebase Hosting, Cloud Firestore, and tested Firestore Security Rules (`firestore.rules`, `firestore.rules.test.ts`).
- **CI/CD & Automation:** GitHub Actions workflows (`.github/workflows`) for automated builds, linting, and deployments.
- **RTL Arabic/English UI Architecture:** Direction-aware (`dir="rtl"` / `dir="ltr"`) components, logical CSS properties, and bilingual content structures.
- **Modular Course & Cohort Lab Management:** Extensible data blueprints (`firebase-blueprint.json`) for managing courses, cohorts, practical labs, and learner progress.

---

## Getting Started & Local Development

### Prerequisites

- **Node.js** (v18+) or **Bun**
- **Firebase CLI** (`npm install -g firebase-tools`)

### 1. Clone the Repository

```bash
gh repo clone iYazir/Zolak-Academy
cd Zolak-Academy
```

### 2. Install Dependencies

Using Bun (recommended, as configured with `bun.lock`):

```bash
bun install
```

Or using npm:

```bash
npm install
```

### 3. Environment Setup

Copy the example environment file and configure your Firebase project credentials:

```bash
cp .env.example .env
```

Update `.env` with your Firebase configuration keys and project settings.

### 4. Run Locally

```bash
bun run dev
# or
npm run dev
```

### 5. Build & Firebase Deployment

Build the production bundle and deploy to Firebase Hosting:

```bash
bun run build
firebase login
firebase deploy
```

---

## Open-Source Roadmap & Contributing

We welcome contributions from developers, designers, educators, and Arabic/RTL localization specialists! Key areas on our roadmap include:

- **RTL UI Components:** Expanding our library of accessible, bidirectional (RTL/LTR) React components.
- **Offline Caching & Low-Bandwidth Support:** Service worker caching, progressive web app (PWA) enhancements, and offline-first lab state syncing for low-connectivity regions.
- **AI Workflow Labs:** Interactive, practical AI engineering and prompt-workflow labs tailored for emerging-market builders.

Please read [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines on reporting issues, submitting pull requests, and contributing RTL/Arabic UI improvements.

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.
