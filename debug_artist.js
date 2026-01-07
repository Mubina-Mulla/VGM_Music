
async function debugArtist() {
    try {
        const response = await fetch("https://vgmmusicproject2-default-rtdb.firebaseio.com/artist.json");
        const data = await response.json();

        if (!data) {
            console.log("No data found.");
            return;
        }

        console.log("=== DEBUGGING: Pradeep Maruti Madabhavi ===");
        Object.keys(data).forEach(key => {
            const artist = data[key];
            const name = artist.name || artist.displayName || "";
            if (name.includes("Pradeep") || (artist.email && artist.email.includes("pradeep"))) {
                console.log(`Key: ${key}`);
                console.log(`Data: ${JSON.stringify(artist, null, 2)}`);
                console.log("-----------------------------------");
            }
        });

    } catch (error) {
        console.error("Error:", error);
    }
}

debugArtist();
