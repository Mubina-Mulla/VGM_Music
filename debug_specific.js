
async function debugSpecificArtists() {
    try {
        const response = await fetch("https://vgmmusicproject2-default-rtdb.firebaseio.com/artist.json");
        const data = await response.json();

        if (!data) return;

        const targets = ["shreyash01@gmail.com", "siban01@gmail.com"];

        console.log("=== DEBUGGING SPECIFIC ARTISTS ===");
        Object.keys(data).forEach(key => {
            const artist = data[key];
            if (targets.includes(artist.email)) {
                console.log(`Key: ${key}`);
                console.log(`Name: ${artist.name}`);
                console.log(`Email: ${artist.email}`);
                console.log(`profileCompleted: ${JSON.stringify(artist.profileCompleted)}`);
                console.log("-----------------------------------");
            }
        });

    } catch (error) {
        console.error("Error:", error);
    }
}

debugSpecificArtists();
