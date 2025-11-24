import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { Platform } from "react-native";
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

// FIX: Combine all imports into one line to satisfy ESLint
// @ts-ignore -- initializeAuth/getReactNativePersistence are missing in standard web types
import { initializeAuth, getReactNativePersistence, getAuth, type Auth } from 'firebase/auth';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCNNyU_s_2-g4Wl1L7N49ldfoTx2H3rXEM",
  authDomain: "attendanceapp-4fa14.firebaseapp.com",
  projectId: "attendanceapp-4fa14",
  storageBucket: "attendanceapp-4fa14.firebasestorage.app",
  messagingSenderId: "909031613252",
  appId: "1:909031613252:web:25fc1f49496e77edc0ed11",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth Conditionally with Explicit Type
let auth: Auth;

if (Platform.OS === 'web') {
 
  auth = getAuth(app);
} else {
  // On Mobile, use AsyncStorage for persistence
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage)
  });
}

// Initialize Firestore
const db = getFirestore(app);

export { auth, db };