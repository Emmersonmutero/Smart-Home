import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { firebaseConfig } from "./env";

const app = () => (getApps().length ? getApp() : initializeApp(firebaseConfig!));
export const fbAuth = () => getAuth(app());
export const fbStorage = () => getStorage(app());
export const fbApp = app;
