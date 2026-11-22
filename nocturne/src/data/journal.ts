export function openJournal(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("apsychos.journal", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("entries", { keyPath: "id" }).createIndex("hobby", "hobby");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function eraseJournal(hobby: string) {
  const db = await openJournal();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction("entries", "readwrite");
    const cursor = tx.objectStore("entries").index("hobby").openCursor(hobby);
    cursor.onsuccess = () => {
      const row = cursor.result;
      if (row) { row.delete(); row.continue(); }
    };
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
    db.close();
  });
}
