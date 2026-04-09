# Smart Health Assistant - Quick Reference

## 🚀 Quick Start Commands

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev      # Dev server at http://localhost:5173
npm run build    # Production build
npm run lint     # Lint code
npm run type-check # Check types
```

### Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev      # Dev server at http://localhost:5000
npm run build    # Compile TypeScript
npm start        # Run compiled code
npm run type-check # Check types
```

## 📂 Project Structure at a Glance

```
frontend/
├── src/
│   ├── components/    → Reusable components
│   ├── screens/       → Page components
│   ├── services/      → API calls
│   ├── store/         → Redux (auth, medicine, stock, report, notification)
│   ├── hooks/         → Custom React hooks
│   ├── types/         → TypeScript interfaces
│   ├── utils/         → Helper functions
│   └── styles/        → Global CSS

backend/
├── src/
│   ├── controllers/   → Request handlers
│   ├── services/      → Business logic
│   ├── routes/        → API endpoints
│   ├── middleware/    → Auth, error handling
│   ├── config/        → Firebase, logger, AI
│   ├── utils/         → Auth token, helpers
│   └── types/         → TypeScript interfaces
```

## 🔑 Environment Variables

### Frontend (.env)
```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_API_BASE_URL=http://localhost:5000/api
```

### Backend (.env)
```
FIREBASE_PROJECT_ID
FIREBASE_API_KEY
FIREBASE_SERVICE_ACCOUNT_KEY
JWT_SECRET
OPENAI_API_KEY
PORT=5000
NODE_ENV=development
ALLOWED_ORIGINS
```

## 📡 API Base URL
- Development: `http://localhost:5000/api`
- Production: `https://yourdomain.com/api`

## 🗄️ Main Collections

| Collection | Purpose |
|-----------|---------|
| `users` | User accounts |
| `medicines` | Medicine records |
| `reminders` | Daily medicine reminders |
| `stock` | Medicine inventory |
| `alerts` | Stock/expiry alerts |
| `reports` | Medical reports |
| `analyses` | Report analysis results |
| `notifications` | User notifications |

## 🔐 Auth Flow

1. User registers/logs in
2. Backend validates and returns JWT token
3. Token stored in localStorage
4. Token sent in `Authorization: Bearer {token}` header for all requests
5. Middleware verifies token and sets `req.userId`

## 📱 Core Features

### 1. Medicine Management
- ✅ CRUD operations
- ✅ Multiple times per day
- ✅ Custom frequency support

### 2. Reminders & Adherence
- ✅ Track taken/missed
- ✅ Calculate adherence rate
- ✅ History view

### 3. Stock Tracking
- ✅ Quantity tracking
- ✅ Expiry date alerts
- ✅ Low stock alerts

### 4. Report Analysis
- ✅ File upload (PDF/Image)
- ✅ OCR text extraction
- ✅ AI-powered analysis
- ✅ Health parameter extraction
- ✅ Human-friendly explanations

## 🎨 UI Components

### Common Components
- `Layout` - Main layout with sidebar
- `ProtectedRoute` - Auth guard for routes
- `Modal` - Reusable modal dialog
- `LoadingSpinner` - Loading indicator
- `showToast()` - Toast notifications

### Custom Classes (Tailwind)
- `.btn-primary` - Primary button
- `.btn-secondary` - Secondary button
- `.btn-ghost` - Ghost button
- `.btn-danger` - Danger button
- `.card` - Card container
- `.input` - Input field
- `.label` - Form label
- `.badge` - Badge element

## 🔄 Redux Store Structure

```typescript
store {
  auth: {
    user: User | null
    isAuthenticated: boolean
    loading: boolean
    error: string | null
  }
  medicine: {
    medicines: Medicine[]
    reminders: Reminder[]
    adherence: Adherence[]
    loading: boolean
    error: string | null
  }
  stock: {
    stocks: MedicineStock[]
    alerts: StockAlert[]
    loading: boolean
    error: string | null
  }
  report: {
    reports: MedicalReport[]
    currentAnalysis: ReportAnalysis | null
    loading: boolean
    uploadProgress: number
  }
  notification: {
    notifications: Notification[]
    unreadCount: number
  }
}
```

## 🛣️ Main Routes

### Public Routes
- `/login` - Login page
- `/register` - Registration page

### Protected Routes
- `/` - Dashboard
- `/medicines` - Medicine list
- `/medicines/add` - Add new medicine
- `/medicines/:id/edit` - Edit medicine
- `/stock` - Stock tracker
- `/reports` - Reports list
- `/reports/analyze` - Upload & analyze report
- `/profile` - User profile

## 💾 Database Indexes

Create indexes in Firestore for better performance:
- `medicines(userId, isActive)`
- `reminders(userId, status, scheduledTime)`
- `stock(userId, expiryDate)`
- `alerts(userId, isRead)`
- `reports(userId, uploadDate)`
- `notifications(userId, createdAt)`

## 🔍 Common API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |
| POST | `/api/medicines` | Add medicine |
| GET | `/api/medicines` | Get medicines |
| PUT | `/api/medicines/:id` | Update medicine |
| DELETE | `/api/medicines/:id` | Delete medicine |
| POST | `/api/stock` | Add stock |
| GET | `/api/stock` | Get stock |
| GET | `/api/stock/alerts` | Get alerts |
| POST | `/api/reports/upload` | Upload report |
| POST | `/api/reports/:id/analyze` | Analyze report |
| GET | `/api/notifications` | Get notifications |

## 🐛 Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| CORS error | Add origin to ALLOWED_ORIGINS in .env |
| 401 Unauthorized | Token expired or invalid - login again |
| File upload fails | Check max file size, ensure uploads/ dir exists |
| Firebase error | Verify credentials in .env |
| Port already in use | Change PORT in .env or kill process |

## 📊 Performance Tips

- Use Redux selectors for memoization
- Lazy load routes with React.lazy()
- Implement API request caching
- Optimize images before upload
- Use Firestore indexes
- Implement database pagination

## 🔒 Security Checklist

- [x] Environment variables for secrets
- [x] JWT expiration tokens
- [x] Password hashing with bcrypt
- [x] CORS restrictions
- [x] Input validation
- [x] HTTPS in production
- [x] Firestore rules for data access
- [x] Rate limiting on auth endpoints

## 📚 Documentation Files

- `README.md` - Full project documentation
- `SETUP.md` - Installation guide
- `ROADMAP.md` - Development roadmap
- `QUICK_START.md` - This file

## 🎯 Next Steps

1. **Setup Firebase**
   - Create project
   - Configure Firestore
   - Get credentials

2. **Configure .env files**
   - Frontend Firebase config
   - Backend Firebase & OpenAI keys

3. **Install & Run**
   - `npm install` in both folders
   - `npm run dev` in both

4. **Test Features**
   - Register account
   - Add medicine
   - Add stock
   - Test full flow

5. **Deploy**
   - Frontend to Vercel
   - Backend to Heroku/Firebase

## 📞 Support

- Firebase Docs: https://firebase.google.com/docs
- Express Docs: https://expressjs.com/
- React Docs: https://react.dev/
- Tailwind Docs: https://tailwindcss.com/docs

---

**Version:** 1.0.0 | **Last Updated:** January 2024 | **Node:** 18+
