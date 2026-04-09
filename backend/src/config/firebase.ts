import * as admin from 'firebase-admin'
import * as fs from 'fs'
import * as path from 'path'

declare global {
  namespace NodeJS {
    interface Global {
      firebaseInitialized?: boolean
    }
  }
}

const serviceAccountValue = process.env.FIREBASE_SERVICE_ACCOUNT_KEY

let serviceAccountKey: any = null
let useEmulator = false

// Try to load service account key from a file path or inline JSON string
if (serviceAccountValue) {
  let resolvedPath = serviceAccountValue;
  if (!path.isAbsolute(serviceAccountValue) && !serviceAccountValue.trim().startsWith('{')) {
    resolvedPath = path.resolve(process.cwd(), serviceAccountValue);
  }

  if (fs.existsSync(resolvedPath)) {
    try {
      serviceAccountKey = JSON.parse(fs.readFileSync(resolvedPath, 'utf8'))
    } catch (error) {
      console.warn('Failed to read service account key file')
    }
  } else {
    try {
      serviceAccountKey = JSON.parse(serviceAccountValue)
    } catch (error) {
      console.warn('FIREBASE_SERVICE_ACCOUNT_KEY is not a valid path or JSON string')
    }
  }
}

// If no valid key, use development mode (emulators)
if (!serviceAccountKey || !serviceAccountKey.private_key) {
  console.warn(
    'Firebase credentials not configured. Using emulator/development mode. Some features will be limited.'
  )
  useEmulator = process.env.NODE_ENV === 'development' || process.env.NODE_ENV !== 'production'
}

if (!admin.apps.length) {
  try {
    if (serviceAccountKey && serviceAccountKey.private_key) {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccountKey),
        projectId: process.env.FIREBASE_PROJECT_ID || 'demo-health-assistant',
      })
    } else {
      // Initialize without credentials for development
      process.env.FIREBASE_AUTH_EMULATOR_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST || 'localhost:9099'
      process.env.FIRESTORE_EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST || 'localhost:8080'
      process.env.FIREBASE_DATABASE_EMULATOR_HOST = process.env.FIREBASE_DATABASE_EMULATOR_HOST || 'localhost:9000'
      
      admin.initializeApp({
        projectId: process.env.FIREBASE_PROJECT_ID || 'demo-health-assistant',
        databaseURL: `http://localhost:9000/?ns=${process.env.FIREBASE_PROJECT_ID || 'demo-health-assistant'}`,
      })
    }
  } catch (error: any) {
    console.warn('Firebase initialization warning:', error.message)
  }
}

export const db = admin.firestore()
db.settings({ ignoreUndefinedProperties: true })
export const auth = admin.auth()
export const useEmulatorMode = useEmulator
export const storage = admin.storage()

export default admin
