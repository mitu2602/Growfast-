import { initializeApp } from 'https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyAAFIAXbgvXn_T01bl_yoeDQ5-Pe07pJRE",
  authDomain: "mitu-cdf27.firebaseapp.com",
  projectId: "mitu-cdf27",
  storageBucket: "mitu-cdf27.appspot.com",
  messagingSenderId: "817048569991",
  appId: "1:817048569991:web:f0f418c5f0093d367d9022"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
