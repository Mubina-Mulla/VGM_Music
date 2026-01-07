
async function fixPradeep() {
    try {
        // Pradeep's UID from debug output: kbdG2bFdadd0BOXIhIO1JgSzvj22
        const uid = "kbdG2bFdadd0BOXIhIO1JgSzvj22";
        const emailKey = "pradeepmadabhavi2002@gmail_com";

        console.log("Fixing Pradeep's profileCompleted flag...");

        // Update both locations (UID-based and email-based if it exists)
        const paths = [`artist/${uid}`, `artist/${emailKey}`];

        for (const path of paths) {
            const url = `https://vgmmusicproject2-default-rtdb.firebaseio.com/${path}.json`;
            const response = await fetch(url, {
                method: 'PATCH',
                body: JSON.stringify({ profileCompleted: true })
            });
            const result = await response.json();
            console.log(`Updated ${path}:`, result);
        }

    } catch (error) {
        console.error("Error:", error);
    }
}

fixPradeep();
