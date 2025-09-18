import { Store } from './store.js';
import { createOrder } from './api.js';
import { moneyINR } from './ui.js';

async function initCheckout() {
  const totalPaise = Store.totalPaise();
  const totalINR = totalPaise / 100;

  const amountEl = document.getElementById('amount');
  amountEl.textContent = moneyINR(totalINR);

  if (totalPaise < 100) {
    document.getElementById('payBtn').disabled = true;
    return;
  }

  const orderData = await createOrder(totalPaise);
  if (!orderData.orderId || !orderData.key) {
    alert('Failed to initialize payment. Check server/.env keys.');
    return;
  }

  const options = {
    key: orderData.key,
    amount: orderData.amount,
    currency: "INR",
    name: "AdArt",
    description: "Artwork Purchase",
    order_id: orderData.orderId,
    prefill: {
      name: "",
      email: "",
      contact: ""
    },
    notes: { platform: "AdArt" },
    theme: { color: "#7c3aed" },
    handler: function (response){
      // You can verify the order on server with signature for production.
      Store.clearCart();
      window.location.href = '/?paid=1';
    }
  };

  const rzp = new Razorpay(options);
  const btn = document.getElementById('payBtn');
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    rzp.open();
  });
}

window.addEventListener('DOMContentLoaded', initCheckout);
