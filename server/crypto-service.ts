import { z } from "zod";

// Schema for CoinCap Asset
export const CoinCapAssetSchema = z.object({
    id: z.string(),
    rank: z.string(),
    symbol: z.string(),
    name: z.string(),
    supply: z.string(),
    maxSupply: z.string().nullable(),
    marketCapUsd: z.string(),
    volumeUsd24Hr: z.string(),
    priceUsd: z.string(),
    changePercent24Hr: z.string(),
    vwap24Hr: z.string().nullable(),
});

export type CoinCapAsset = z.infer<typeof CoinCapAssetSchema>;

export interface CryptoGrouped {
    large: CoinCapAsset[];
    mid: CoinCapAsset[];
    small: CoinCapAsset[];
}

export async function getCryptoData(): Promise<CryptoGrouped> {
    try {
        // Fetch top 200 assets to get a good spread
        const response = await fetch("https://api.coincap.io/v2/assets?limit=200");

        if (!response.ok) {
            throw new Error(`Failed to fetch crypto data: ${response.statusText}`);
        }

        const json = await response.json();
        const assets = z.array(CoinCapAssetSchema).parse(json.data);

        const grouped: CryptoGrouped = {
            large: [],
            mid: [],
            small: [],
        };

        for (const asset of assets) {
            const mcap = parseFloat(asset.marketCapUsd);

            if (isNaN(mcap)) continue;

            // Grouping Logic
            // Large Cap: >= $10 Billion
            if (mcap >= 10_000_000_000) {
                grouped.large.push(asset);
            }
            // Mid Cap: $1 Billion <= x < $10 Billion
            else if (mcap >= 1_000_000_000) {
                grouped.mid.push(asset);
            }
            // Small Cap: < $1 Billion
            else {
                grouped.small.push(asset);
            }
        }

        return grouped;

    } catch (error) {
        console.error("Error fetching crypto data:", error);
        // Return empty groups on error to prevent crash
        return { large: [], mid: [], small: [] };
    }
}

// Historical Data Interface
export interface HistoryPoint {
    time: number;
    priceUsd: string;
    date: string;
}

export async function getHistoricalData(id: string, interval: string = 'd1'): Promise<HistoryPoint[]> {
    try {
        const response = await fetch(`https://api.coincap.io/v2/assets/${id}/history?interval=${interval}`);

        if (!response.ok) {
            throw new Error(`Failed to fetch historical data: ${response.statusText}`);
        }

        const json = await response.json();
        // Coincap returns { data: [{ priceUsd, time, date }] }
        return json.data;
    } catch (error) {
        console.error(`Error fetching history for ${id}:`, error);
        return [];
    }
}
