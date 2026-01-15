import { getCryptoData } from "./crypto-service";

async function verify() {
    console.log("Fetching crypto data...");
    const data = await getCryptoData();

    console.log("--- Results ---");
    console.log(`Large Cap count: ${data.large.length}`);
    if (data.large.length > 0) {
        console.log(`Example Large Cap: ${data.large[0].name} ($${parseFloat(data.large[0].marketCapUsd).toLocaleString()})`);
    }

    console.log(`Mid Cap count: ${data.mid.length}`);
    if (data.mid.length > 0) {
        console.log(`Example Mid Cap: ${data.mid[0].name} ($${parseFloat(data.mid[0].marketCapUsd).toLocaleString()})`);
    }

    console.log(`Small Cap count: ${data.small.length}`);
    if (data.small.length > 0) {
        console.log(`Example Small Cap: ${data.small[0].name} ($${parseFloat(data.small[0].marketCapUsd).toLocaleString()})`);
    }
}

verify();
