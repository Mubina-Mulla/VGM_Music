
async function inspectArtists() {
    try {
        const response = await fetch("https://vgmmusicproject2-default-rtdb.firebaseio.com/artist.json");
        const data = await response.json();

        if (!data) return;

        const targets = ["shreyash01@gmail.com", "siban01@gmail.com"];

        console.log("=== FULL INSPECTION ===");
        Object.keys(data).forEach(key => {
            const artist = data[key];
            if (targets.includes(artist.email)) {
                console.log(`Key: ${key}`);
                console.log(JSON.stringify(artist, null, 2));
                console.log("-----------------------------------");
            }
        });

    } catch (error) {
        console.error("Error:", error);
    }
}

inspectArtists();
