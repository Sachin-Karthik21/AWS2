// =============================================
// UTILITY FUNCTIONS
// =============================================

function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add("show"), 10);
  setTimeout(() => { toast.classList.remove("show"); setTimeout(() => toast.remove(), 300); }, 2800);
}

function showLoader(show = true) {
  let loader = document.getElementById("global-loader");
  if (!loader) {
    loader = document.createElement("div");
    loader.id = "global-loader";
    loader.innerHTML = `<div class="loader-spinner"></div>`;
    document.body.appendChild(loader);
  }
  loader.style.display = show ? "flex" : "none";
}

function formatDate(timestamp) {
  if (!timestamp) return "—";
  const d = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function formatCurrency(amount) {
  return "₹" + Number(amount).toLocaleString("en-IN");
}

function debounce(fn, delay = 300) {
  let timer;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); };
}

function requireLogin() {
  if (!Auth.isLoggedIn()) {
    window.location.href = "/index.html";
    return false;
  }
  return true;
}

function requireAdmin() {
  if (!Auth.isLoggedIn() || !Auth.isAdmin()) {
    showToast("Admin access required", "error");
    window.location.href = "/index.html";
    return false;
  }
  return true;
}

// Print / Download bill
function printBill(bill) {
  const win = window.open("", "_blank");
  win.document.write(`
    <html><head><title>Invoice ${bill.billId}</title>
    <style>
      body { font-family: monospace; max-width: 400px; margin: 20px auto; }
      h2 { text-align: center; letter-spacing: 2px; }
      .divider { border-top: 1px dashed #000; margin: 10px 0; }
      .row { display: flex; justify-content: space-between; margin: 4px 0; }
      .total { font-size: 1.1em; font-weight: bold; }
      .status { text-align: center; background: #000; color: #fff; padding: 6px; margin-top: 12px; }
    </style></head><body>
    <h2>ALLOY WHEELS CO.</h2>
    <p style="text-align:center">INVOICE</p>
    <div class="divider"></div>
    <div class="row"><span>Bill ID:</span><span>${bill.billId}</span></div>
    <div class="row"><span>Date:</span><span>${bill.date} ${bill.time}</span></div>
    <div class="row"><span>Transaction:</span><span>${bill.transactionId}</span></div>
    <div class="divider"></div>
    ${bill.items.map(i => `
      <div class="row"><span>${i.name} × ${i.quantity}</span><span>₹${(i.price * i.quantity).toLocaleString()}</span></div>
    `).join("")}
    <div class="divider"></div>
    <div class="row"><span>Subtotal:</span><span>₹${bill.subtotal.toLocaleString()}</span></div>
    <div class="row"><span>GST (18%):</span><span>₹${bill.tax.toLocaleString()}</span></div>
    <div class="row total"><span>TOTAL:</span><span>₹${bill.total.toLocaleString()}</span></div>
    <div class="divider"></div>
    <div class="row"><span>Payment:</span><span>${bill.paymentMethod.toUpperCase()} ····${bill.last4}</span></div>
    <div class="status">✓ PAYMENT SUCCESSFUL</div>
    <p style="text-align:center;margin-top:16px;font-size:0.8em">Thank you for shopping with us!</p>
    </body></html>
  `);
  win.document.close();
  win.print();
}
