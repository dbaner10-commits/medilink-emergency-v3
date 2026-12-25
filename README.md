# MediLink Emergency v3.0 (Frontend-Only React + TypeScript)

Production-grade frontend-only architecture for emergency medicine discovery, AI chemical salt matching, 15-minute pharmacy stock holds, POS-synced inventory, and OTP-verified cold-chain delivery.

## Stack
- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4** with `data-theme="light"` & `data-theme="night"` (2 AM ER Mode)
- **React Router v7** (`PublicLayout`, `PortalLayout`, RBAC `ProtectedRoute`)
- **Zustand + `persist`** (`localStorage` persistence + Reset Demo Data control)
- **react-leaflet + OpenStreetMap**
- **react-hook-form + zod**
- **lucide-react + recharts + sonner**

## Run Locally
```bash
npm install
npm run dev
```

## Build & Typecheck
```bash
npm run typecheck
npm run build
```

## Demo Credentials
| Role | Email | Password | Workspace |
| --- | --- | --- | --- |
| Patient (`USER`) | `patient@medilink.in` | `User@123` | `/search`, `/orders` |
| Hospital (`HOSPITAL`) | `er@cityhospital.in` | `Hospital@123` | `/hospital` |
| Pharmacy (`PHARMACY`) | `apollo@medilink.in` | `Pharmacy@123` | `/pharmacy` |
| Admin (`ADMIN`) | `admin@medilink.in` | `Admin@123` | `/admin` |
