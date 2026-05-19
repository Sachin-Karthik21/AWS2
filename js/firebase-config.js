// =============================================
// FIREBASE CONFIGURATION
// Replace with your actual Firebase project config
// =============================================
const firebaseConfig = {
 
  apiKey: "AIzaSyD-pigwfz8DzVvLXIHO8i8Z_sHsoc0SbhI",
 
  authDomain: "alloy-wheels-store.firebaseapp.com",
 
  projectId: "alloy-wheels-store",
 
  storageBucket: "alloy-wheels-store.firebasestorage.app",
 
  messagingSenderId: "469077244638",
 
  appId: "1:469077244638:web:59ea37787560a5663fe04f"
 
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();
const googleProvider = new firebase.auth.GoogleAuthProvider();

// =============================================
// ADMIN EMAILS - add admin emails here
// =============================================
const ADMIN_EMAILS = ["admin@alloywheels.com", "admin@example.com"];

function isAdmin(email) {
  return ADMIN_EMAILS.includes(email);
}

// Axios instance with base headers
const axiosInstance = axios.create({
  timeout: 10000,
  headers: { "Content-Type": "application/json" }
});

// =============================================
// AUTH HELPERS
// =============================================
async function getCurrentUser() {
  return new Promise((resolve) => {
    auth.onAuthStateChanged(resolve);
  });
}

async function getAuthToken() {
  const user = auth.currentUser;
  if (!user) return null;
  return await user.getIdToken();
}

// =============================================
// FIRESTORE HELPERS (axios-style wrappers)
// These simulate axios calls but use Firestore SDK
// =============================================

const FirestoreAPI = {
  // Products
  async getProducts(filters = {}) {
    let query = db.collection("products");
    if (filters.category) query = query.where("category", "==", filters.category);
    if (filters.inStock) query = query.where("stock", ">", 0);
    const snap = await query.get();
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  },

  async getProduct(id) {
    const doc = await db.collection("products").doc(id).get();
    if (!doc.exists) throw new Error("Product not found");
    return { id: doc.id, ...doc.data() };
  },

  async createProduct(data) {
    const ref = await db.collection("products").add({
      ...data,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      deleted: false
    });
    return { id: ref.id, ...data };
  },

  async updateProduct(id, data) {
    await db.collection("products").doc(id).update({
      ...data,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    return { id, ...data };
  },

  async softDeleteProduct(id) {
    // Soft delete: marks as deleted so admin view hides it, user view still shows it
    await db.collection("products").doc(id).update({
      deleted: true,
      deletedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  },

  // Cart
  async getCart(userId) {
    const snap = await db.collection("carts").doc(userId).get();
    if (!snap.exists) return { items: [] };
    return snap.data();
  },

  async updateCart(userId, items) {
    await db.collection("carts").doc(userId).set({ items, updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
  },

  // Orders
  async createOrder(userId, orderData) {
    const ref = await db.collection("orders").add({
      userId,
      ...orderData,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      status: "completed"
    });
    return { id: ref.id, ...orderData };
  },

  async getUserOrders(userId) {
    const snap = await db.collection("orders")
      .where("userId", "==", userId)
      .orderBy("createdAt", "desc")
      .get();
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  },

  async getAllOrders() {
    const snap = await db.collection("orders").orderBy("createdAt", "desc").get();
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  },

  // Users
  async getOrCreateUser(user) {
    const ref = db.collection("users").doc(user.uid);
    const doc = await ref.get();
    if (!doc.exists) {
      await ref.set({
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        role: isAdmin(user.email) ? "admin" : "user",
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    }
    return (await ref.get()).data();
  },

  async getAllUsers() {
    const snap = await db.collection("users").get();
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }
};
