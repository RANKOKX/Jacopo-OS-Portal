// Configuration publique de l'application Firebase Jacopo OS Portal (aucun secret ici).
export const firebaseConfig = {
  apiKey: "AIzaSyCEa0bevjf57J-90qZCvI1HrackNSv3CAE",
  authDomain: "jacopo-os-portal.firebaseapp.com",
  projectId: "jacopo-os-portal",
  storageBucket: "jacopo-os-portal.firebasestorage.app",
  messagingSenderId: "1078853871685",
  appId: "1:1078853871685:web:686b5e4d4e6cf633a71b2c"
};

export const firebaseConfigured = Object.values(firebaseConfig).every(
  value => typeof value === "string" && value.trim() !== "" && !value.includes("À REMPLIR")
);
