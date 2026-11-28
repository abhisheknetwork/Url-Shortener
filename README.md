# Trimrr – URL Shortener

<p align="center">
  A simple and modern URL shortener built with React, Tailwind CSS, and Supabase.
</p>

Trimrr makes long URLs shorter, easier to share, and easier to manage. It allows users to create shortened links, access them through a dashboard, generate QR codes, and track visitor activity through link analytics.

## ✨ Features

- **URL Shortening:** Convert long URLs into short, shareable links.
- **User Authentication:** Create an account and sign in securely using Supabase Auth.
- **Dashboard:** Manage and search your shortened links in one place.
- **QR Code Generation:** Automatically generate a QR code for each shortened URL.
- **Click Analytics:** Track the total number of visits to your shortened links.
- **Device Insights:** See which device types visitors use to open your links.
- **Location Insights:** View visitor city and country information when available.
- **Link Redirection:** Automatically redirect visitors to the original destination.
- **Responsive UI:** A clean interface designed with Tailwind CSS.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React | Building the user interface |
| JavaScript (JSX) | Application logic |
| Vite | Development server and build tool |
| Tailwind CSS v4 | Styling and responsive design |
| Supabase | Authentication and database |
| React Router | Client-side routing |
| Lucide React | Icons |
| QRCode | QR code generation |
| UAParser.js | Detecting visitor device types |
| Oxlint | Code linting |

## 📁 Project Structure

```text
Url-Shortener/
├── public/
│   ├── favicon.svg
│   ├── icons.svg
│   └── logo.jpg
├── src/
│   ├── assets/
│   ├── components/
│   │   └── ui/
│   ├── db/
│   │   ├── apiAuth.js
│   │   ├── apiClicks.js
│   │   ├── apiUrls.js
│   │   └── supabase.js
│   ├── hooks/
│   ├── layouts/
│   ├── lib/
│   ├── pages/
│   │   ├── auth.jsx
│   │   ├── dashboard.jsx
│   │   ├── landingpage.jsx
│   │   ├── link.jsx
│   │   └── redirectlink.jsx
│   ├── App.jsx
│   ├── App.css
│   ├── context.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## 🚀 Getting Started

Follow these steps to run the project locally.

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
```

### 2. Navigate to the project directory

```bash
cd Url-Shortener-main
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure Supabase

Create a Supabase project and configure the required authentication and database resources.

Create a `.env` file in the root directory and add your Supabase credentials:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Make sure the Supabase database has the `urls` and `clicks` tables and the appropriate access policies required by the application.

### 5. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal to view the application.

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Creates a production build |
| `npm run preview` | Previews the production build |
| `npm run lint` | Runs Oxlint |

## 📊 Analytics

Trimrr provides useful insights for
