import { auth, db } from './firebase.js';
import { collection, onSnapshot, addDoc, updateDoc, doc, getDoc, setDoc } from 'https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js';

export function initAdmin(){
  const adminUpi = document.getElementById('adminUpi'), adminQrUrl = document.getElementById('adminQrUrl'), adminDesc = document.getElementById('adminDesc');
  const savePayment = document.getElementById('savePayment'), regenQr = document.getElementById('regenQr');
  const serviceTable = document.getElementById('serviceTable');
  const adminOrdersList = document.getElementById('adminOrdersList');
  const siteContentEditor = document.getElementById('siteContentEditor');
  const saveContentBtn = document.getElementById('saveContentBtn');
  const fundTable = document.getElementById('fundTable');

  const settingsRef = doc(db,'settings','payment');
  onSnapshot(settingsRef, snap => {
    const s = snap.data() || {};
    adminUpi.value = s.upi_id || '142726836990@ibl';
    adminQrUrl.value = s.qr_url || '';
    adminDesc.value = s.desc || '💬 Minimum add amount: ₹50. Please ensure correct UTR before submitting your payment request.';
  });

  savePayment.addEventListener('click', async ()=>{ await setDoc(settingsRef, { upi_id: adminUpi.value, qr_url: adminQrUrl.value, desc: adminDesc.value }); alert('Saved'); });
  regenQr.addEventListener('click', ()=>{ const upi = adminUpi.value || '142726836990@ibl'; adminQrUrl.value = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=${encodeURIComponent(upi)}`; alert('QR generated (save to apply)'); });

  onSnapshot(collection(db,'services'), snap => {
    serviceTable.innerHTML = '<tr><th>Name</th><th>Price</th><th>Min</th><th>Max</th><th>Status</th><th>Action</th></tr>';
    snap.forEach(d=>{ const s=d.data(); const row=document.createElement('tr'); row.innerHTML=`<td>${s.name}</td><td>${s.price_per_unit}</td><td>${s.min}</td><td>${s.max}</td><td>${s.status}</td><td><button onclick="editService('${d.id}')">Edit</button></td>`; serviceTable.appendChild(row); });
  });

  document.getElementById('addService').addEventListener('click', async ()=>{
    const name=document.getElementById('serviceName').value; const price=Number(document.getElementById('servicePrice').value);
    const min=Number(document.getElementById('serviceMin').value||1); const max=Number(document.getElementById('serviceMax').value||10000);
    const status=document.getElementById('serviceStatus').value; if(!name) return alert('Enter name');
    await addDoc(collection(db,'services'), { name, price_per_unit: price, min, max, status });
    alert('Service added');
  });

  onSnapshot(collection(db,'orders'), snap => {
    adminOrdersList.innerHTML='';
    snap.forEach(d=>{ const o=d.data(); const li=document.createElement('li'); li.innerHTML=`${o.user_email} — ${o.service_name} — qty:${o.quantity} — ₹${o.totalCharge} — <em>${o.status}</em>`; adminOrdersList.appendChild(li); });
  });

  const siteRef = doc(db,'site_content','main');
  onSnapshot(siteRef, snap => { const s = snap.data()||{}; siteContentEditor.value = s.html || ''; });
  saveContentBtn.addEventListener('click', async ()=>{ await setDoc(siteRef, { html: siteContentEditor.value }); alert('Saved'); });

  onSnapshot(collection(db,'fundRequests'), snap => {
    fundTable.innerHTML = '<tr><th>User</th><th>Amount</th><th>UTR</th><th>Method</th><th>Action</th></tr>';
    snap.forEach(d=>{ const r=d.data(); if(r.status==='pending'){ const row=document.createElement('tr'); row.innerHTML=`<td>${r.user_email}</td><td>${r.amount}</td><td>${r.utr}</td><td>${r.method}</td><td><button onclick="approve('${d.id}','${r.user_email}',${r.amount})">Approve</button></td>`; fundTable.appendChild(row); } });
  });

  window.approve = async (id,userEmail,amount)=>{ const userRef = doc(db,'users',userEmail); const uSnap = await getDoc(userRef); const bal=(uSnap.data()&&uSnap.data().balance)||0; await updateDoc(userRef,{balance:bal+amount}); await updateDoc(doc(db,'fundRequests',id),{status:'approved'}); alert('Approved'); };
}
