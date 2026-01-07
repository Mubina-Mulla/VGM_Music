
async function checkArtists() {
    try {
        const response = await fetch("https://vgmmusicproject2-default-rtdb.firebaseio.com/artist.json");
        const data = await response.json();

        if (!data) {
            console.log("No data found.");
            return;
        }

        const completedArtists = [];
        const incompleteArtists = [];

        Object.keys(data).forEach(key => {
            const artist = data[key];
            const isComplete = artist.profileCompleted === true;

            const info = {
                key: key,
                name: artist.name || artist.displayName || "N/A",
                email: artist.email || "N/A",
                profileCompleted: isComplete
            };

            if (isComplete) {
                completedArtists.push(info);
            } else {
                incompleteArtists.push(info);
            }
        });

        console.log("=== COMPLETED PROFILES ===");
        completedArtists.forEach(a => console.log(`✅ ${a.name} (${a.email})`));

        console.log("\n=== INCOMPLETE PROFILES ===");
        incompleteArtists.forEach(a => console.log(`❌ ${a.name} (${a.email})`));

    } catch (error) {
        console.error("Error:", error);
    }
}

checkArtists();
