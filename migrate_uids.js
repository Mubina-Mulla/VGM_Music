
async function migrateToUids() {
    try {
        const response = await fetch("https://vgmmusicproject2-default-rtdb.firebaseio.com/artist.json");
        const data = await response.json();

        if (!data) return;

        console.log("Starting migration to UID-based keys...");

        const emailEntries = {};
        const uidEntries = {};

        Object.keys(data).forEach(key => {
            const artist = data[key];
            if (key.includes("_at_") || key.includes("_com") || key.includes("@")) {
                emailEntries[key] = artist;
            } else {
                uidEntries[key] = artist;
            }
        });

        for (const emailKey of Object.keys(emailEntries)) {
            const emailArtist = emailEntries[emailKey];
            const email = emailArtist.email;

            if (!email) continue;

            // Find if there's a UID entry for this email
            let targetUid = emailArtist.uid;

            if (!targetUid) {
                // Try to find by searching uidEntries
                const foundUid = Object.keys(uidEntries).find(uid => uidEntries[uid].email === email);
                if (foundUid) {
                    targetUid = foundUid;
                }
            }

            if (targetUid) {
                console.log(`Merging ${emailKey} into ${targetUid}...`);

                const url = `https://vgmmusicproject2-default-rtdb.firebaseio.com/artist/${targetUid}.json`;

                // Merge data, prioritizing the email-based entry as it's usually the "saved" one
                const mergedData = {
                    ...uidEntries[targetUid],
                    ...emailArtist,
                    uid: targetUid // ensure UID is correct
                };

                await fetch(url, {
                    method: 'PUT',
                    body: JSON.stringify(mergedData)
                });

                // Delete the old email-based entry
                const deleteUrl = `https://vgmmusicproject2-default-rtdb.firebaseio.com/artist/${emailKey}.json`;
                await fetch(deleteUrl, { method: 'DELETE' });

                console.log(`Successfully migrated ${email}`);
            } else {
                console.log(`No UID found for ${email}, skipping deletion but keeping data.`);
            }
        }

        console.log("Migration complete!");

    } catch (error) {
        console.error("Error:", error);
    }
}

migrateToUids();
