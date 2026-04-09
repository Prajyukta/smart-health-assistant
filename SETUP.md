# Installation and Setup Guide

## Prerequisites

- **Node.js 18+** - [Download](https://nodejs.org/)
- **npm or yarn** - Comes with Node.js
- **Firebase Account** - [Sign Up](https://firebase.google.com/)
- **OpenAI API Key** - [Get API Key](https://platform.openai.com/)
- **Git** - [Download](https://git-scm.com/)

## Step 1: Firebase Setup

### 1.1 Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create Project"
3. Enter project name (e.g., "smart-health-assistant")
4. Disable Google Analytics (for now)
5. Click "Create Project" and wait for completion

### 1.2 Enable Firestore
1. In Firebase Console, go to Build → Firestore Database
2. Click "Create Database"
3. Select region (use closest to you)
4. Choose "Start in test mode" (change to production rules later)
5. Click "Create"

### 1.3 Enable Authentication
1. Go to Build → Authentication
2. Click "Get Started"
3. Enable "Email/Password" provider
4. Click "Save"

### 1.4 Get Firebase Credentials
1. Go to Project Settings (⚙️ icon)
2. Under "General" tab, look for "Your apps" section
3. Click "</>" to add web app
4. Register app with nickname "Smart Health Assistant"
5. Copy the Firebase config
6. Also go to "Service Accounts" tab
7. Click "Generate new private key"
8. Save the JSON file securely

## Step 2: Frontend Setup

### 2.1 Install Dependencies
```bash
cd frontend
npm install
```

### 2.2 Configure Environment Variables
```bash
cp .env.example .env
```

Edit `.env` with your Firebase credentials:
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

VITE_API_BASE_URL=http://localhost:5000/api
```

### 2.3 Verify Installation
```bash
npm run dev
```
Visit http://localhost:5173 in your browser

## Step 3: Backend Setup

### 3.1 Install Dependencies
```bash
cd backend
npm install
```

### 3.2 Create Uploads Directory
```bash
mkdir uploads
```

### 3.3 Configure Environment Variables
```bash
cp .env.example .env
```

Edit `.env`:
```env
# Firebase
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_API_KEY=your_api_key
FIREBASE_SERVICE_ACCOUNT_KEY=path/to/serviceAccountKey.json

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRY=7d

# Groq
GROQ_API_KEY=groq-your_api_key
GROQ_MODEL=llama-3.1-70b-versatile

# Server
NODE_ENV=development
PORT=5000

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

### 3.4 Place Service Account Key
1. Move the downloaded `serviceAccountKey.json` from Firebase to `backend/` directory
2. Update the path in `.env` if different

### 3.5 Verify Installation
```bash
npm run dev
```
You should see: "Server running on port 5000"

## Step 4: Test the Application

### 4.1 Create Test Account
1. Go to http://localhost:5173
2. Click "Sign up"
3. Create account with:
   - Name: Test User
   - Email: test@example.com
   - Password: Test@123456

### 4.2 Test Features
- ✅ Add a medicine (e.g., "Aspirin")
- ✅ Add medicine stock
- ✅ View dashboard
- ✅ Navigate between sections

## Step 5: Production Setup

### Firestore Security Rules
Replace default rules with:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
    match /medicines/{document=**} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
    }
    match /stock/{document=**} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
    }
    match /reminders/{document=**} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
    }
    match /reports/{document=**} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
    }
    match /alerts/{document=**} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
    }
    match /notifications/{document=**} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
    }
  }
}
```

### Environment Variables for Production
Update `.env` in both frontend and backend for production URLs

### Frontend Build
```bash
cd frontend
npm run build
# Deploy dist/ folder to Vercel/Netlify
```

### Backend Deployment
```bash
cd backend
npm run build
# Deploy to Heroku/Firebase Functions/AWS
```

## Troubleshooting

### Issue: "Cannot find module" errors
**Solution:** Make sure you ran `npm install` in the correct directory

### Issue: Firebase authentication fails
**Solution:** 
- Verify Firebase configuration in `.env`
- Check that email/password provider is enabled in Firebase Console
- Ensure CORS origins are correct in backend

### Issue: "Connection refused" on port 5000
**Solution:**
- Make sure backend is running: `npm run dev` in backend folder
- Check if another process is using port 5000
- Change PORT in `.env` if needed

### Issue: File upload fails
**Solution:**
- Ensure `uploads/` directory exists in backend
- Check file size limit (default 10MB)
- Verify MIME types are allowed

## API Testing with cURL

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test@123",
    "name": "Test User"
  }'
```

### Add Medicine
```bash
curl -X POST http://localhost:5000/api/medicines \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Aspirin",
    "dosage": "500mg",
    "frequency": "daily",
    "times": ["09:00", "18:00"]
  }'
```

## Next Steps

1. ✅ Customize branding and colors
2. ✅ Set up CI/CD pipeline
3. ✅ Configure advanced Firebase rules
4. ✅ Implement push notifications
5. ✅ Set up monitoring and analytics
6. ✅ Add email notifications
7. ✅ Integrate payment system (if needed)

---

**Need Help?**
- Check Firebase documentation: https://firebase.google.com/docs
- Check Express documentation: https://expressjs.com/
- Check React documentation: https://react.dev/
