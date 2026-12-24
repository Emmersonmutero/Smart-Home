import { applicationDefault, cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";
import { hasFirebase } from "./config";

const app = hasFirebase
  ? initializeApp({
      credential: process.env.FIREBASE_SERVICE_ACCOUNT ? cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) : applicationDefault(),
    })
  : null;

export const db = app ? getFirestore(app) : null;
db?.settings({ ignoreUndefinedProperties: true });
export const adminAuth = app ? getAuth(app) : null;
export const messaging = app ? getMessaging(app) : null;
