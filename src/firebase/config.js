import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, collection, writeBatch, enableIndexedDbPersistence } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyBMjKssyRSZJ16EhSdVOFd2XjIkj8_BT-E",
  authDomain: "twitterclone-47ebf.firebaseapp.com",
  databaseURL: "https://twitterclone-47ebf-default-rtdb.firebaseio.com",
  projectId: "twitterclone-47ebf",
  storageBucket: "twitterclone-47ebf.appspot.com",
  messagingSenderId: "700556014223",
  appId: "1:700556014223:web:a0646158ade0b1e55ab6fa"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const googleProvider = new GoogleAuthProvider();

// Enable offline persistence
enableIndexedDbPersistence(db)
  .catch((err) => {
    console.error('Firebase persistence error:', err);
  });

// Create composite indexes programmatically
const createRequiredIndexes = async () => {
  try {
    // Create indexes through Firebase Console instead of programmatically
    // You'll need to visit these URLs to create the indexes:
    console.log('Required indexes:');
    console.log('1. applications_userId_submittedAt: https://console.firebase.google.com/project/YOUR_PROJECT_ID/firestore/indexes');
    console.log('Collection: applications');
    console.log('Fields:');
    console.log('- userId (Ascending)');
    console.log('- submittedAt (Descending)');
    
    console.log('\n2. applications_bursaryId_status_submittedAt');
    console.log('Collection: applications');
    console.log('Fields:');
    console.log('- bursaryId (Ascending)');
    console.log('- status (Ascending)');
    console.log('- submittedAt (Descending)');
  } catch (error) {
    console.error('Error with indexes:', error);
  }
};

createRequiredIndexes();

export { auth, db, storage, googleProvider };
export default app; 