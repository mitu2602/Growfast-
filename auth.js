import { auth, db } from './firebase.js';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js';
import { setDoc, doc } from 'https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js';

export function initAuth(){
  const regEmail = document.getElementById('regEmail'), regPassword = document.getElementById('regPassword');
  const registerBtn = document.getElementById('registerBtn');
  const loginEmail = document.getElementById('loginEmail'), loginPassword = document.getElementById('loginPassword');
  const loginBtn = document.getElementById('loginBtn');

  registerBtn.addEventListener('click', async ()=>{
    if(!regEmail.value||!regPassword.value) return alert('Enter email & password');
    try{
      const cred = await createUserWithEmailAndPassword(auth, regEmail.value, regPassword.value);
      await setDoc(doc(db,'users',cred.user.email), { email: cred.user.email, role: 'user', balance: 0, created_at: new Date().toISOString() });
      alert('Registered — redirecting');
      window.location = 'dashboard.html';
    }catch(e){ alert(e.message); }
  });

  loginBtn.addEventListener('click', async ()=>{
    if(!loginEmail.value||!loginPassword.value) return alert('Enter email & password');
    try{ await signInWithEmailAndPassword(auth, loginEmail.value, loginPassword.value); window.location='dashboard.html'; }catch(e){ alert(e.message); }
  });
}

export function waitForAuth(){
  return new Promise((resolve,reject)=>{
    const unsub = onAuthStateChanged(auth, user=>{ unsub(); resolve(user); }, reject);
  });
}
