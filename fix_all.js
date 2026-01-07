
async function fixAllCorrupted() {
    try {
        const response = await fetch("https://vgmmusicproject2-default-rtdb.firebaseio.com/artist.json");
        const data = await response.json();

        if (!data) return;

        console.log("Fixing all corrupted profileCompleted flags...");

        for (const key of Object.keys(data)) {
            const artist = data[key];
            const hasPersonalInfo = artist.name && artist.email && artist.phone;
            const hasKYCInfo = artist.pan && artist.aadhar;
            const hasBankInfo = artist.bankAccount && artist.ifsc && artist.bankName && artist.accountHolderName;

            const isActuallyComplete = !!(hasPersonalInfo && hasKYCInfo && hasBankInfo);
            const flag = artist.profileCompleted;

            if (isActuallyComplete && flag !== true) {
                console.log(`Fixing ${artist.name || key}...`);
                const url = `https://vgmmusicproject2-default-rtdb.firebaseio.com/artist/${key}.json`;
                await fetch(url, {
                    method: 'PATCH',
                    body: JSON.stringify({ profileCompleted: true })
                });
            }
        }
        console.log("Done!");

    } catch (error) {
        console.error("Error:", error);
    }
}

fixAllCorrupted();
