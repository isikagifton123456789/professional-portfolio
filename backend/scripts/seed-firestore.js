import "dotenv/config";
import { INITIAL_CONTENT } from "../src/initialContent.js";

const records = [
  ...INITIAL_CONTENT.siteContent.map(record => ({ collection: "siteContent", ...record })),
  ...INITIAL_CONTENT.projects.map(record => ({ collection: "projects", ...record })),
];

async function seedFirestore() {
  if (process.argv.includes("--dry-run")) {
    console.log(`Dry run: ${records.length} Firestore documents are ready to seed.`);
    for (const record of records) {
      console.log(`- ${record.collection}/${record.id}`);
    }
    return;
  }

  const { getFirestoreDb } = await import("../src/firebase.js");
  const database = await getFirestoreDb();
  let created = 0;
  let skipped = 0;

  for (const record of records) {
    const reference = database.collection(record.collection).doc(record.id);
    const wasCreated = await database.runTransaction(async transaction => {
      const existing = await transaction.get(reference);

      if (existing.exists) return false;

      transaction.create(reference, {
        ...record.data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      return true;
    });

    if (wasCreated) {
      created += 1;
      console.log(`Created ${record.collection}/${record.id}`);
    } else {
      skipped += 1;
      console.log(`Skipped existing ${record.collection}/${record.id}`);
    }
  }

  console.log(`Migration complete. Created ${created}; left ${skipped} existing documents unchanged.`);
}

seedFirestore().catch(error => {
  console.error(`Migration failed: ${error.message}`);
  process.exitCode = 1;
});