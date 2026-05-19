/**
 * auth.js — Google + Email/Password Authentication Module
 * Alloy Wheels Co.
 */

const Auth = (() => {
  let _currentUser = null;
  let _userData   = null;

  /* ── Public callbacks (set by pages) ── */
  let onLogin  = () => {};
  let onLogout = () => {};

  /* ── Internal helpers ── */
  async function _upsertUserDoc(user) {
    const ref  = db.collection("users").doc(user.uid);
    const snap = await ref.get();

    const isAdmin = ADMIN_EMAILS.includes(user.email?.toLowerCase());

    if (!snap.exists) {
      await ref.set({
        uid:         user.uid,
        email:       user.email,
        displayName: user.displayName || user.email?.split("@")[0] || "User",
        photoURL:    user.photoURL    || "",
        role:        isAdmin ? "admin" : "user",
        createdAt:   firebase.firestore.FieldValue.serverTimestamp(),
      });
    } else if (isAdmin && snap.data().role !== "admin") {
      await ref.update({ role: "admin" });
    }

    return (await ref.get()).data();
  }

  /* ── Firebase auth state listener ── */
  function init() {
    firebase.auth().onAuthStateChanged(async (user) => {
      if (user) {
        _currentUser = user;
        _userData    = await _upsertUserDoc(user);
        onLogin(user, _userData);
      } else {
        _currentUser = null;
        _userData    = null;
        onLogout();
      }
    });
  }

  /* ── Google Sign-In ── */
  async function loginWithGoogle() {
    const provider = new firebase.auth.GoogleAuthProvider();
    await firebase.auth().signInWithPopup(provider);
  }

  /* ── Email / Password — Sign Up ── */
  async function registerWithEmail(email, password, displayName) {
    const cred = await firebase.auth().createUserWithEmailAndPassword(email, password);
    // Set display name on the Firebase Auth profile
    await cred.user.updateProfile({ displayName: displayName || email.split("@")[0] });
    // Force upsert so displayName is saved to Firestore right away
    _userData = await _upsertUserDoc({ ...cred.user, displayName: displayName || email.split("@")[0] });
    return cred;
  }

  /* ── Email / Password — Sign In ── */
  async function loginWithEmail(email, password) {
    await firebase.auth().signInWithEmailAndPassword(email, password);
  }

  /* ── Password Reset ── */
  async function sendPasswordReset(email) {
    await firebase.auth().sendPasswordResetEmail(email);
  }

  /* ── Sign Out ── */
  async function logout() {
    await firebase.auth().signOut();
  }

  /* ── Helpers ── */
  function isLoggedIn() { return !!_currentUser; }
  function isAdmin()    { return _userData?.role === "admin"; }

  return {
    init,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    sendPasswordReset,
    logout,
    isLoggedIn,
    isAdmin,
    get currentUser() { return _currentUser; },
    get userData()    { return _userData;    },
    set onLogin(fn)   { onLogin  = fn; },
    set onLogout(fn)  { onLogout = fn; },
  };
})();