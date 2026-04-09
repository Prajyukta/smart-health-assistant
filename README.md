# Smart Health Assistant - Complete Documentation

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [System Architecture](#system-architecture)
3. [Tech Stack](#tech-stack)
4. [Quick Start](#quick-start)
5. [Project Structure](#project-structure)
6. [Database Schema](#database-schema)
7. [API Documentation](#api-documentation)
8. [Installation & Setup](#installation--setup)
9. [Deployment](#deployment)
10. [Best Practices & Security](#best-practices--security)

## 🎯 Project Overview

**Smart Health Assistant** is a full-stack healthcare management application that helps users:
- Manage medicine reminders and adherence tracking
- Track medicine stock and expiry dates
- Analyze medical reports using AI-powered OCR
- Receive intelligent health insights and recommendations

### Core Features
1. **Medicine Reminder System** - Daily medication reminders with adherence tracking
2. **Stock & Expiry Tracker** - Automatic alerts for low stock and expiring medicines
3. **AI Medical Report Analyzer** - Upload and analyze medical reports with OCR and AI

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                   Frontend (React + Vite)                   │
│  - Redux State Management                                   │
│  - Material-like UI with Tailwind CSS                      │
│  - Responsive Design                                        │
└────────────────────┬────────────────────────────────────────┘
                     │
          ┌──────────┴──────────┐
          │   REST API (Axios)   │
          │   Base URL: /api      │
          └──────────┬──────────┘
                     │
┌────────────────────┴────────────────────────────────────────┐
│           Backend (Node.js + Express + TypeScript)          │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Middleware: Auth, Error Handling, CORS              │  │
│  │ Controllers: Auth, Medicine, Stock, Report, etc.    │  │
│  │ Services: Business Logic Layer                      │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Features:                                            │  │
│  │ • JWT Authentication                                │  │
│  │ • File Upload (Multer)                              │  │
│  │ • OCR Processing (Tesseract.js)                     │  │
│  │ • AI Integration (OpenAI GPT)                       │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────┬────────────────────────────────────────┘
                     │
     ┌───────────────┴────────────────┐
     │                                 │
┌────▼─────────────┐          ┌──────▼──────────┐
│   Firebase       │          │   External      │
│   Firestore      │          │   APIs          │
│   Authentication │          │  • OpenAI       │
│   Storage        │          │  • Tesseract    │
└──────────────────┘          └─────────────────┘
```

## 🛠️ Tech Stack

### Frontend
- **Framework:** React 18 + React Router
- **Language:** TypeScript
- **Build Tool:** Vite
- **State Management:** Redux Toolkit
- **Styling:** Tailwind CSS
- **HTTP Client:** Axios
- **UI Icons:** Lucide React
- **Notifications:** React Hot Toast

### Backend
- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** Firebase Firestore
- **Authentication:** Firebase Auth + JWT
- **File Handling:** Multer
- **OCR:** Tesseract.js
- **AI:** OpenAI GPT-3.5-turbo
- **Logging:** Pino
- **Security:** Helmet, CORS
- **Utilities:** UUID, Bcryptjs

### Infrastructure
- **Backend Hosting:** Firebase Cloud Functions / Heroku / AWS
- **Frontend Hosting:** Vercel / Netlify
- **Database:** Firebase Firestore
- **File Storage:** Firebase Storage / AWS S3
- **CDN:** Firebase Hosting / Cloudflare

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Firebase project with Firestore enabled
- OpenAI API key (for report analysis)
- Git

### Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
# Configure environment variables
npm run dev  # Development server on http://localhost:5173
npm run build  # Production build
```

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Configure environment variables
npm run dev  # Development server on http://localhost:5000
npm run build  # TypeScript compilation
```

### Environment Variables

**Frontend (.env)**
```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_API_BASE_URL=http://localhost:5000/api
```

**Backend (.env)**
```
FIREBASE_PROJECT_ID=...
FIREBASE_API_KEY=...
FIREBASE_SERVICE_ACCOUNT_KEY=path/to/serviceAccountKey.json
JWT_SECRET=your-secret-key
GROQ_API_KEY=groq-...
GROQ_MODEL=llama-3.1-70b-versatile
PORT=5000
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

## 📁 Project Structure

```
medi-alarm/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/        # Shared components
│   │   │   │   ├── Layout.tsx
│   │   │   │   ├── UI.tsx
│   │   │   │   └── ProtectedRoute.tsx
│   │   │   └── medicineComponents/ (etc.)
│   │   ├── screens/            # Page components
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── medicines/
│   │   │   ├── stock/
│   │   │   ├── reports/
│   │   │   └── profile/
│   │   ├── services/           # API services
│   │   │   ├── api.ts
│   │   │   └── index.ts
│   │   ├── store/              # Redux store
│   │   │   ├── index.ts
│   │   │   └── slices/
│   │   ├── hooks/              # Custom hooks
│   │   ├── types/              # TypeScript types
│   │   ├── utils/              # Utilities
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── tailwind.config.js
│
└── backend/
    ├── src/
    │   ├── controllers/        # Request handlers
    │   ├── services/           # Business logic
    │   ├── routes/             # API endpoints
    │   ├── middleware/         # Custom middleware
    │   ├── config/             # Configuration
    │   ├── utils/              # Helper functions
    │   ├── types/              # TypeScript types
    │   └── index.ts            # Express app
    ├── dist/                   # Compiled JavaScript
    ├── package.json
    ├── tsconfig.json
    └── .env.example
```

## 🗄️ Database Schema (Firestore)

### Collections

#### users
```typescript
{
  id: string
  email: string
  name: string
  phone?: string
  gender?: 'male' | 'female' | 'other'
  dateOfBirth?: string
  passwordHash: string
  createdAt: ISO8601
  updatedAt: ISO8601
}
```

#### medicines
```typescript
{
  id: string
  userId: string
  name: string
  dosage: string
  frequency: 'daily' | 'weekly' | 'custom'
  times: string[] // ["09:00", "18:00"]
  purpose?: string
  sideEffects?: string
  notes?: string
  isActive: boolean
  createdAt: ISO8601
  updatedAt: ISO8601
}
```

#### reminders
```typescript
{
  id: string
  userId: string
  medicineId: string
  scheduledTime: ISO8601
  status: 'pending' | 'taken' | 'missed' | 'snoozed'
  takenAt?: ISO8601
  snoozedUntil?: ISO8601
  createdAt: ISO8601
  updatedAt: ISO8601
}
```

#### stock
```typescript
{
  id: string
  userId: string
  medicineId: string
  quantity: number
  unit: string
  expiryDate: YYYY-MM-DD
  purchaseDate: YYYY-MM-DD
  cost?: number
  batchNumber?: string
  createdAt: ISO8601
  updatedAt: ISO8601
}
```

#### alerts
```typescript
{
  id: string
  userId: string
  medicineId: string
  type: 'low_stock' | 'expiry_approaching' | 'expired'
  message: string
  daysRemaining?: number
  isRead: boolean
  createdAt: ISO8601
}
```

#### reports
```typescript
{
  id: string
  userId: string
  fileName: string
  fileUrl: string
  reportType: 'blood_test' | 'urine_test' | 'xray' | 'general'
  uploadDate: ISO8601
  reportDate?: YYYY-MM-DD
  extractedText?: string
  analyzed: boolean
  analysisId?: string
  createdAt: ISO8601
  updatedAt: ISO8601
}
```

#### analyses
```typescript
{
  id: string
  reportId: string
  parameters: {
    name: string
    value: number
    unit: string
    normalRange: { min: number, max: number }
    status: 'normal' | 'low' | 'high'
    explanation: string
    suggestions?: string[]
  }[]
  summary: string
  recommendations: string[]
  concerns: string[]
  disclaimer: string
  analyzedAt: ISO8601
}
```

## 📡 API Documentation

### Authentication Endpoints

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "John Doe"
}

Response: 201 Created
{
  "success": true,
  "data": {
    "user": { "id", "email", "name" },
    "token": "jwt-token"
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "user": {...},
    "token": "jwt-token"
  }
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "data": { "id", "email", "name", ... }
}
```

### Medicine Endpoints

#### Add Medicine
```http
POST /api/medicines
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Aspirin",
  "dosage": "500mg",
  "frequency": "daily",
  "times": ["09:00", "18:00"],
  "purpose": "Pain relief",
  "sideEffects": "None known"
}

Response: 201 Created
{
  "success": true,
  "data": {...}
}
```

#### Get Medicines
```http
GET /api/medicines
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "data": [...]
}
```

#### Update Medicine
```http
PUT /api/medicines/{id}
Authorization: Bearer {token}

{
  "name": "Updated Aspirin",
  ...
}

Response: 200 OK
```

#### Delete Medicine
```http
DELETE /api/medicines/{id}
Authorization: Bearer {token}

Response: 200 OK
```

### Stock Endpoints

#### Add Stock
```http
POST /api/stock
Authorization: Bearer {token}

{
  "medicineId": "med-123",
  "quantity": 30,
  "unit": "tablets",
  "expiryDate": "2025-12-31",
  "purchaseDate": "2024-01-01"
}

Response: 201 Created
```

#### Get Stock Alerts
```http
GET /api/stock/alerts
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "data": [...]
}
```

### Report Endpoints

#### Upload Report
```http
POST /api/reports/upload
Authorization: Bearer {token}
Content-Type: multipart/form-data

Form Data:
- file: <binary>
- reportType: "blood_test"
- reportDate: "2024-01-15" (optional)

Response: 201 Created
```

#### Analyze Report
```http
POST /api/reports/{id}/analyze
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "data": {
    "parameters": [...],
    "summary": "...",
    "recommendations": [...]
  }
}
```

## 🔐 Security Best Practices

### Frontend
- ✅ Input validation on all forms
- ✅ XSS protection with React's automatic escaping
- ✅ CSRF tokens in state management
- ✅ Secure token storage (localStorage with caution)
- ✅ HTTPS only in production

### Backend
- ✅ JWT authentication with expiration
- ✅ Password hashing with bcrypt (10 rounds)
- ✅ Rate limiting on auth endpoints
- ✅ CORS restricted to allowed origins
- ✅ Helmet.js for security headers
- ✅ SQL injection prevention (using Firestore)
- ✅ Environment variables for secrets
- ✅ Request validation and sanitization

### Data Protection
- ✅ End-to-end encryption for health data
- ✅ GDPR compliance considerations
- ✅ Automatic data deletion on account removal
- ✅ Secure file upload validation
- ✅ Medical data classification

## 📝 Performance Optimization

- ✅ Redux selectors for memoization
- ✅ Lazy loading of routes
- ✅ Image optimization
- ✅ API request debouncing
- ✅ Caching strategies
- ✅ Database indexing on Firestore

## 🚀 Deployment

### Frontend Deployment (Vercel)
```bash
npm install -g vercel
vercel
# Follow prompts
```

### Backend Deployment (Heroku)
```bash
heroku login
heroku create app-name
git push heroku main
```

## 📞 Support & Contributing

For issues, questions, or contributions, please refer to the project repository.

---

**Version:** 1.0.0  
**Last Updated:** 2024  
**License:** MIT
