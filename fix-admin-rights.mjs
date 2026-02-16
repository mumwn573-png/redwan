import { initializeApp } from "firebase/app";
import {
    getFirestore,
    doc,
    setDoc,
    collection,
    query,
    where,
    getDocs,
    serverTimestamp
} from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyAVFt1N32AloaJFEBcgwebMc1UPCqRxAaU",
    authDomain: "redwan-7adf5.firebaseapp.com",
    projectId: "redwan-7adf5",
    storageBucket: "redwan-7adf5.firebasestorage.app",
    messagingSenderId: "139017371610",
    appId: "1:139017371610:web:496a1f296029945652cae3"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const email = "admin@redwan.com";

async function fix() {
    console.log(`\n--- Fixing account for ${email} ---\n`);
    try {
        console.log("Checking Firestore for existing profile...");
        const q = query(collection(db, "profiles"), where("email", "==", email));
        const snap = await getDocs(q);

        let uid = "";
        if (!snap.empty) {
            uid = snap.docs[0].id;
            console.log(`Found existing document with UID: ${uid}`);
        } else {
            uid = email.replace(/[@.]/g, '_');
            console.log(`No profile found. Will create one with temporary ID: ${uid}`);
        }

        console.log(`Setting role to 'admin' for UID: ${uid}...`);
        await setDoc(doc(db, "profiles", uid), {
            id: uid,
            email: email,
            full_name: "المدير العام",
            role: "admin",
            updated_at: serverTimestamp()
        }, { merge: true });

        console.log("\n✅ SUCCESS: Permissions granted to " + email);
        console.log("Redirecting... (Please Refresh the Dashboard)");
        process.exit(0);
    } catch (e) {
        console.error("\n❌ ERROR:", e.message);
        process.exit(1);
    }
}

fix();
