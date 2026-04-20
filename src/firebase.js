import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBZogt02pq6fL4_0x-t14hAiUlLtHz3oqI",
  authDomain: "facebookclone-2da86.firebaseapp.com",
  projectId: "facebookclone-2da86",
  storageBucket: "facebookclone-2da86.firebasestorage.app",
  messagingSenderId: "555792968160",
  appId: "1:555792968160:web:3b4d00d485ce745f336385",
  measurementId: "G-VLC10YHL1W"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

export default app;
