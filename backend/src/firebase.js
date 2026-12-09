import { readFile } from "node:fs/promises";
import path from "node:path";
import { applicationDefault, cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

let firestore;

export async function getFirestoreDb() {
  if (firestore) return firestore;

  const credentialsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  let credential;

  if (credentialsPath) {
    const absolutePath = path.resolve(process.cwd(), credentialsPath);
    let serviceAccount;

    try {
      serviceAccount = JSON.parse(await readFile(absolutePath, "utf8"));
    } catch (error) {
      throw new Error(`Could not read Firebase credentials at ${absolutePath}: ${error.message}`);
    }

    credential = cert(serviceAccount);
  } else {
    credential = applicationDefault();
  }

  const app = getApps()[0] ?? initializeApp({ credential });
  firestore = getFirestore(app);
  return firestore;
}