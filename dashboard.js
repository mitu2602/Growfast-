import { auth, db } from './firebase.js';
import { onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js';
import { doc, onSnapshot, collection, addDoc, getDoc, query, where, updateDoc } from 'https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js';

export function initDashboard(){
  const userEmailEl = document.getElementById('userEmail'), balanceEl = document.getElementById('balance');
  const logoutBtn = document.getElementById('logout'), sendFundBtn = document.getElementById('sendFund');
  const fundAmount = document.getElementById('fundAmount'), fundUtr = document.getElementById('fundUtr'), fundMethod = document.getElementById('fundMethod');
  const serviceSelect = document.getElementById('serviceSelect'), placeOrderBtn = document.getElementById('placeOrder');
  const orderLink = document.getElementById('orderLink'), orderQty = document.getElementById('orderQty'), ordersList = document.getElementById('ordersList');
  const qrImg = document.getElementById('qrImg'), upiText = document.getElementById('upiText'), payDesc = document.getElementById('payDesc');
  const totalChargeEl = document.getElementById('totalCharge'), adminLink = document.getElementById('adminLink');
  let currentEmail = null;

  onAuthStateChanged(auth, async user => {
    if(!user){ window.location='index.html'; return; }
    currentEmail = user.email;
    userEmailEl.textContent = currentEmail;

    const userRef = doc(db,'users', currentEmail);
    onSnapshot(userRef, snap => {
      const data = snap.data() || {};
      balanceEl.innerText = '₹' + (data.balance || 0);
      if(data.role === 'admin') adminLink.classList.remove('hidden'); else adminLink.classList.add('hidden');
    });

    onSnapshot(collection(db,'services'), snap=>{
      serviceSelect.innerHTML = '<option value="">Select service</option>';
      snap.forEach(d=>{
        const s = d.data();
        if(s.status === 'active'){
          const op = document.createElement('option');
          op.value = d.id;
          op.dataset.price = s.price_per_unit || 0;
          op.textContent = s.name + ' — ₹' + s.price_per_unit + '/unit';
          serviceSelect.appendChild(op);
        }
      });
    });

    const q = query(collection(db,'orders'), where('user_email','==', currentEmail));
    onSnapshot(q, snap => {
      ordersList.innerHTML = '';
      snap.forEach(d => {
        const od = d.data();
        const li = document.createElement('li');
        li.className = 'order-item';
        li.innerHTML = `<strong>${od.service_name}</strong> — qty: ${od.quantity} — ₹${od.totalCharge} — <em>${od.status}</em>`;
        ordersList.appendChild(li);
      });
    });
  });

  function recalcTotal(){
    const sel = serviceSelect.selectedOptions[0];
    const price = sel ? Number(sel.dataset.price || 0) : 0;
    const qty = Number(orderQty.value || 0);
    const total = Math.ceil(price * qty);
    totalChargeEl.innerText = '₹' + total;
    return total;
  }
  serviceSelect.addEventListener('change', recalcTotal);
  orderQty.addEventListener('input', recalcTotal);

  logoutBtn.addEventListener('click', async ()=>{
    try{ await signOut(auth); }catch(e){ console.warn(e); }
    window.location = 'index.html';
  });

  sendFundBtn && sendFundBtn.addEventListener('click', async ()=>{
    const amt = Number(fundAmount.value || 0); const utr = fundUtr.value.trim();
    if(!amt || !utr) return alert('Amount and UTR required'); if(amt < 50) return alert('Minimum ₹50');
    await addDoc(collection(db,'fundRequests'), { user_email: currentEmail, amount: amt, utr, method: fundMethod.value, status:'pending', created_at: new Date().toISOString() });
    alert('Fund request sent — admin will approve soon.');
    fundAmount.value=''; fundUtr.value='';
  });

  placeOrderBtn.addEventListener('click', async ()=>{
    const svcId = serviceSelect.value;
    const svcName = serviceSelect.selectedOptions[0] ? serviceSelect.selectedOptions[0].textContent : '';
    const qty = Number(orderQty.value || 0);
    if(!svcId || !qty || !orderLink.value.trim()) return alert('Enter service, link and quantity');
    const sel = serviceSelect.selectedOptions[0];
    const price = Number(sel.dataset.price || 0);
    const total = Math.ceil(price * qty);

    const userRef = doc(db,'users', currentEmail);
    const uSnap = await getDoc(userRef);
    const bal = (uSnap.data() && uSnap.data().balance) || 0;
    if(bal < total) return alert('Insufficient balance');

    await addDoc(collection(db,'orders'), { user_email: currentEmail, service_id: svcId, service_name: svcName, link: orderLink.value.trim(), quantity: qty, price_per_unit: price, totalCharge: total, status: 'pending', created_at: new Date().toISOString() });
    await updateDoc(userRef, { balance: bal - total });
    alert('Order placed — total ₹' + total);
    orderQty.value=''; orderLink.value='';
  });
}
