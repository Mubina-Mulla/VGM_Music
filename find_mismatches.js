
async function findIncompleteButFull() {
    try {
        const response = await fetch("https://vgmmusicproject2-default-rtdb.firebaseio.com/artist.json");
        const data = await response.json();

        if (!data) return;

        console.log("=== ARTISTS WITH FULL DATA BUT profileCompleted IS NOT TRUE ===");
        Object.keys(data).forEach(key => {
            const artist = data[key];
            const hasPersonalInfo = artist.name && artist.email && artist.phone;
            const hasKYCInfo = artist.pan && artist.aadhar;
            const hasBankInfo = artist.bankAccount && artist.ifsc && artist.bankName && artist.accountHolderName;

            const isActuallyComplete = hasPersonalInfo && hasKYCInfo && hasBankInfo;
            const flag = artist.profileCompleted;

            if (isActuallyComplete && flag !== true) {
                console.log(`Artist: ${artist.name || key}`);
                console.log(`Email: ${artist.email}`);
                console.log(`Flag Value: ${JSON.stringify(flag)}`);
                console.log("-----------------------------------");
            }
        });

    } catch (error) {
        console.error("Error:", error);
    }
}

findIncompleteButFull();
