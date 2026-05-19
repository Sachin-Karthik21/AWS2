// =============================================
// PAYMENT MODULE (Blackbox implementation)
// =============================================

const Payment = {
  // Simulates payment gateway processing
  async processPayment(orderDetails) {
    return new Promise((resolve, reject) => {
      showPaymentModal(orderDetails, async (paymentData) => {
        try {
          // Simulate payment processing delay
          const result = await this._simulateGateway(paymentData, orderDetails.total);
          resolve(result);
        } catch (err) {
          reject(err);
        }
      });
    });
  },

  async _simulateGateway(paymentData, amount) {
    // Blackbox: simulates a payment gateway response
    await new Promise(r => setTimeout(r, 1800));
    const transactionId = "TXN" + Date.now() + Math.random().toString(36).substr(2, 6).toUpperCase();
    return {
      success: true,
      transactionId,
      amount,
      method: paymentData.method,
      last4: paymentData.cardNumber ? paymentData.cardNumber.slice(-4) : "****",
      timestamp: new Date().toISOString()
    };
  },

  generateBill(order, paymentResult) {
    return {
      billId: "BILL-" + Date.now(),
      orderId: order.id,
      transactionId: paymentResult.transactionId,
      date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      time: new Date().toLocaleTimeString("en-IN"),
      items: order.items,
      subtotal: order.items.reduce((s, i) => s + i.price * i.quantity, 0),
      tax: Math.round(order.items.reduce((s, i) => s + i.price * i.quantity, 0) * 0.18),
      total: order.total,
      paymentMethod: paymentResult.method,
      last4: paymentResult.last4,
      status: "PAID"
    };
  }
};

// =============================================
// PAYMENT MODAL UI
// =============================================
function showPaymentModal(orderDetails, onSuccess) {
  const existing = document.getElementById("payment-modal");
  if (existing) existing.remove();

  const modal = document.createElement("div");
  modal.id = "payment-modal";
  modal.className = "modal-overlay";
  modal.innerHTML = `
    <div class="modal payment-modal">
      <div class="modal-header">
        <h2>Secure Checkout</h2>
        <button class="modal-close" onclick="document.getElementById('payment-modal').remove()">✕</button>
      </div>
      <div class="order-summary-mini">
        <div class="order-amount">Total: <strong>₹${orderDetails.total.toLocaleString()}</strong></div>
      </div>
      <div class="payment-methods">
        <label class="method-option">
          <input type="radio" name="method" value="card" checked>
          <span>Credit / Debit Card</span>
        </label>
        <label class="method-option">
          <input type="radio" name="method" value="upi">
          <span>UPI</span>
        </label>
        <label class="method-option">
          <input type="radio" name="method" value="netbanking">
          <span>Net Banking</span>
        </label>
      </div>

      <div id="card-fields" class="payment-fields">
        <input type="text" id="card-number" placeholder="Card Number (16 digits)" maxlength="19" 
          oninput="this.value=this.value.replace(/\D/g,'').replace(/(.{4})/g,'$1 ').trim()">
        <div class="card-row">
          <input type="text" id="card-expiry" placeholder="MM/YY" maxlength="5">
          <input type="text" id="card-cvv" placeholder="CVV" maxlength="3" type="password">
        </div>
        <input type="text" id="card-name" placeholder="Name on Card">
      </div>

      <div id="upi-fields" class="payment-fields" style="display:none">
        <input type="text" id="upi-id" placeholder="yourname@upi">
      </div>

      <div id="netbanking-fields" class="payment-fields" style="display:none">
        <select id="bank-select">
          <option value="">Select Bank</option>
          <option>State Bank of India</option>
          <option>HDFC Bank</option>
          <option>ICICI Bank</option>
          <option>Axis Bank</option>
          <option>Kotak Mahindra Bank</option>
        </select>
      </div>

      <div id="payment-processing" style="display:none;text-align:center;padding:20px">
        <div class="spinner"></div>
        <p>Processing payment...</p>
      </div>

      <button id="pay-btn" class="btn-primary pay-btn" onclick="submitPayment(${orderDetails.total})">
        Pay ₹${orderDetails.total.toLocaleString()}
      </button>
      <p class="secure-note">🔒 256-bit SSL encrypted · Secured by FirePay Gateway</p>
    </div>
  `;
  document.body.appendChild(modal);

  // Method switching
  modal.querySelectorAll('input[name="method"]').forEach(radio => {
    radio.addEventListener("change", () => {
      document.getElementById("card-fields").style.display = radio.value === "card" ? "block" : "none";
      document.getElementById("upi-fields").style.display = radio.value === "upi" ? "block" : "none";
      document.getElementById("netbanking-fields").style.display = radio.value === "netbanking" ? "block" : "none";
    });
  });

  window._paymentCallback = onSuccess;
}

async function submitPayment(total) {
  const method = document.querySelector('input[name="method"]:checked')?.value || "card";
  const payBtn = document.getElementById("pay-btn");
  const processing = document.getElementById("payment-processing");

  payBtn.disabled = true;
  payBtn.style.display = "none";
  processing.style.display = "block";

  const paymentData = {
    method,
    cardNumber: document.getElementById("card-number")?.value || "",
    upiId: document.getElementById("upi-id")?.value || "",
    bank: document.getElementById("bank-select")?.value || ""
  };

  setTimeout(() => {
    document.getElementById("payment-modal")?.remove();
    if (window._paymentCallback) window._paymentCallback(paymentData);
  }, 1800);
}
