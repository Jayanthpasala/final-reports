import express from "express";
import { createServer as createViteServer } from "vite";
import admin from "firebase-admin";
import dotenv from "dotenv";

dotenv.config();

// Initialize Firebase Admin
if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
  try {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    console.log("Firebase Admin initialized");
  } catch (error) {
    console.error("Error initializing Firebase Admin:", error);
  }
} else {
  console.warn("FIREBASE_SERVICE_ACCOUNT_JSON not found. Admin features will be disabled.");
}

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // Middleware to check if user is an owner (simplified for demo, in prod check ID token)
  const checkOwner = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const idToken = authHeader.split("Bearer ")[1];
    try {
      const decodedToken = await admin.auth().verifyIdToken(idToken);
      if (decodedToken.role === "owner") {
        next();
      } else {
        res.status(403).json({ error: "Forbidden: Owners only" });
      }
    } catch (error) {
      res.status(401).json({ error: "Invalid token" });
    }
  };

  // API: Create User with Custom Claims
  app.post("/api/admin/create-user", checkOwner, async (req, res) => {
    const { email, password, role, country, outlet, displayName } = req.body;

    try {
      const userRecord = await admin.auth().createUser({
        email,
        password,
        displayName,
      });

      // Set custom claims
      await admin.auth().setCustomUserClaims(userRecord.uid, {
        role,
        country: country || null,
        outlet: outlet || null,
      });

      // Store additional info in Firestore
      const db = admin.firestore();
      await db.collection("users").doc(userRecord.uid).set({
        email,
        displayName,
        role,
        country: country || null,
        outlet: outlet || null,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      res.json({ message: "User created successfully", uid: userRecord.uid });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // API: Assign Owner Role (Initial Setup Helper)
  // In production, this should be a one-time script or highly protected
  app.post("/api/admin/setup-owner", async (req, res) => {
    const { email, secret } = req.body;
    // Simple secret check for initial setup
    if (secret !== "INITIAL_SETUP_SECRET") {
      return res.status(403).json({ error: "Invalid secret" });
    }

    try {
      const user = await admin.auth().getUserByEmail(email);
      await admin.auth().setCustomUserClaims(user.uid, { role: "owner" });
      
      const db = admin.firestore();
      await db.collection("users").doc(user.uid).set({
        role: "owner",
        email: user.email,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });

      res.json({ message: "Owner role assigned to " + email });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Default Owner Initialization
  const initializeDefaultOwner = async () => {
    const defaultEmail = "jayanthpasala10@gmial.com";
    const defaultPassword = "jayanth@12345";

    if (!process.env.FIREBASE_SERVICE_ACCOUNT_JSON) return;

    try {
      let userRecord;
      try {
        userRecord = await admin.auth().getUserByEmail(defaultEmail);
        console.log("Default owner already exists.");
      } catch (error: any) {
        if (error.code === 'auth/user-not-found') {
          userRecord = await admin.auth().createUser({
            email: defaultEmail,
            password: defaultPassword,
            displayName: "System Owner",
          });
          console.log("Default owner created.");
        } else {
          throw error;
        }
      }

      if (userRecord) {
        await admin.auth().setCustomUserClaims(userRecord.uid, { role: "owner" });
        const db = admin.firestore();
        await db.collection("users").doc(userRecord.uid).set({
          email: defaultEmail,
          displayName: "System Owner",
          role: "owner",
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        }, { merge: true });
        console.log("Default owner claims and record updated.");
      }
    } catch (error) {
      console.error("Error initializing default owner:", error);
    }
  };

  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    initializeDefaultOwner();
  }

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile("dist/index.html", { root: "." });
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
