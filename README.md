# Gladiators Gym Management System

A client-side web application for managing gym members, staff, trainers, equipment inventory, class schedules, attendance check-ins, and local database records (`localStorage` via `GymDB`).

## Project Structure

```text
.
├── index.html                      # Main homepage & role-based dashboard
├── README.md
├── .gitignore
├── pages/                          # Application subpages
│   ├── attendance.html
│   ├── database-manager.html
│   ├── equipment.html
│   ├── forgot-password.html
│   ├── login.html
│   ├── manage-members.html
│   ├── profile.html
│   ├── role-permissions.html
│   ├── schedules.html
│   ├── staff.html
│   └── trainers.html
├── assets/
│   ├── css/                        # Extracted shared & page-specific stylesheets
│   │   ├── common.css
│   │   ├── home.css
│   │   └── <page>.css
│   ├── js/                         # Extracted client-side scripts & database layer
│   │   ├── database.js             # GymDB localStorage persistence & seed data
│   │   ├── firebase-auth.js        # Firebase Google Sign-In module
│   │   ├── home.js
│   │   └── <page>.js
│   └── images/
└── legacy/                         # Archived early prototypes & unused PHP scripts
    ├── php/
    │   ├── equipment.php
    │   ├── manage-members.php
    │   ├── staff.php
    │   ├── trainer.php
    │   └── training-schedule.php
    ├── prototypes/
    │   ├── homepage-style.css
    │   ├── login-page.css
    │   ├── login-page.js
    │   ├── manage-members.css
    │   ├── staff.css
    │   ├── test.html
    │   └── training-schedule.html
    └── images/
        └── diva-gym-logo.webp
```

## Running Locally

Serve the repository root with any static HTTP server (required for ES module scripts such as `assets/js/firebase-auth.js`), for example:

```bash
python -m http.server 5500
```

Then open `http://localhost:5500/` in a browser.

## Demo Login Credentials

Seeded automatically on first load by `assets/js/database.js`:

- **Administrator:** `admin` / `admin123`
- **Staff:** `staff` / `staff123`
