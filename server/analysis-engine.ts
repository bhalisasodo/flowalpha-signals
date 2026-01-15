import { SMA, RSI, MACD, BollingerBands } from 'technicalindicators';
import { HistoryPoint } from './crypto-service';

export interface IndicatorResults {
    sma?: number[];
    rsi?: number[];
    macd?: any[];
    bb?: any[];
}

export interface ModelSignal {
    action: 'BUY' | 'SELL' | 'HOLD';
    confidence: number;
    timestamp: number;
    reason: string;
}

export class AnalysisEngine {
    static calculateIndicators(data: HistoryPoint[]): IndicatorResults {
        const closes = data.map(d => parseFloat(d.priceUsd));

        // Simple Moving Average (14 period)
        const sma = SMA.calculate({ period: 14, values: closes });

        // RSI (14 period)
        const rsi = RSI.calculate({ period: 14, values: closes });

        // MACD
        const macd = MACD.calculate({
            values: closes,
            fastPeriod: 12,
            slowPeriod: 26,
            signalPeriod: 9,
            SimpleMAOscillator: false,
            SimpleMASignal: false
        });

        // Bollinger Bands
        const bb = BollingerBands.calculate({
            period: 20,
            values: closes,
            stdDev: 2
        });

        return { sma, rsi, macd, bb };
    }

    static runStrategy(data: HistoryPoint[], strategyName: string): ModelSignal {
        const closes = data.map(d => parseFloat(d.priceUsd));
        const currentPrice = closes[closes.length - 1];

        // Mock Strategy Logic for now
        // In real world, this would load specific models based on Cap-Size

        let signal: ModelSignal = {
            action: 'HOLD',
            confidence: 0,
            timestamp: Date.now(),
            reason: 'Insufficient data'
        };

        if (closes.length < 50) return signal;

        const rsi = RSI.calculate({ period: 14, values: closes });
        const lastRSI = rsi[rsi.length - 1];

        if (lastRSI < 30) {
            signal = {
                action: 'BUY',
                confidence: 0.8,
                timestamp: Date.now(),
                reason: `Oversold conditions detected (RSI: ${lastRSI.toFixed(2)})`
            };
        } else if (lastRSI > 70) {
            signal = {
                action: 'SELL',
                confidence: 0.8,
                timestamp: Date.now(),
                reason: `Overbought conditions detected (RSI: ${lastRSI.toFixed(2)})`
            };
        }

        return signal;
    }
}
