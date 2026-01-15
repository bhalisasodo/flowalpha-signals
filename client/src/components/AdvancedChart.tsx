
import { useEffect, useRef, useState } from 'react';
import { createChart, ColorType, IChartApi, ISeriesApi, Time } from 'lightweight-charts';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface ChartDataPoint {
    time: number; // Unix timestamp in milliseconds
    open: number;
    high: number;
    low: number;
    close: number;
}

interface AdvancedChartProps {
    data: ChartDataPoint[];
    indicators?: {
        sma?: number[];
        rsi?: number[];
        bb?: any[];
    };
    symbol: string;
    onTimeframeChange: (tf: string) => void;
}

export default function AdvancedChart({ data, indicators, symbol, onTimeframeChange }: AdvancedChartProps) {
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const [chart, setChart] = useState<IChartApi | null>(null);
    const [timeframe, setTimeframe] = useState('d1');

    useEffect(() => {
        if (!chartContainerRef.current) return;

        const chartInstance = createChart(chartContainerRef.current, {
            layout: {
                background: { type: ColorType.Solid, color: 'transparent' },
                textColor: '#D9D9D9',
            },
            grid: {
                vertLines: { color: 'rgba(42, 46, 57, 0.5)' },
                horzLines: { color: 'rgba(42, 46, 57, 0.5)' },
            },
            width: chartContainerRef.current.clientWidth,
            height: 400,
            timeScale: {
                timeVisible: true,
                secondsVisible: false,
            },
        });

        const candlestickSeries = chartInstance.addCandlestickSeries({
            upColor: '#26a69a',
            downColor: '#ef5350',
            borderVisible: false,
            wickUpColor: '#26a69a',
            wickDownColor: '#ef5350',
        });

        // Format data for lightweight-charts
        // It expects time as seconds (Unix timestamp / 1000)
        const formattedData = data.map(d => ({
            time: (d.time / 1000) as Time,
            open: d.open,
            high: d.high,
            low: d.low,
            close: d.close,
        })).sort((a, b) => (Number(a.time) - Number(b.time)));

        candlestickSeries.setData(formattedData);

        // Indicators
        if (indicators?.sma) {
            const smaSeries = chartInstance.addLineSeries({
                color: '#2962FF',
                lineWidth: 2,
            });
            // Align SMA data with timestamps
            // Note: This is a simplification. Real implementation needs robust multi-alignment.
            // Assuming indicators array matches data array length/indices.
            const smaData = data.map((d, i) => ({
                time: (d.time / 1000) as Time,
                value: indicators.sma![i]
            })).filter(d => !isNaN(d.value));

            smaSeries.setData(smaData);
        }

        // Fit content
        chartInstance.timeScale().fitContent();

        setChart(chartInstance);

        const handleResize = () => {
            if (chartContainerRef.current) {
                chartInstance.applyOptions({ width: chartContainerRef.current.clientWidth });
            }
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            chartInstance.remove();
        };
    }, [data, indicators]);

    const handleTimeframeSelect = (val: string) => {
        setTimeframe(val);
        onTimeframeChange(val);
    }

    return (
        <Card className="p-4" data-testid="advanced-chart">
            <div className="flex justify-between items-center mb-4">
                <div>
                    <h3 className="text-lg font-semibold text-foreground">{symbol} Chart</h3>
                    <p className="text-sm text-muted-foreground">Technical Analysis</p>
                </div>
                <div className="flex gap-2">
                    <Select value={timeframe} onValueChange={handleTimeframeSelect}>
                        <SelectTrigger className="w-[100px]">
                            <SelectValue placeholder="Timeframe" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="h1">1 Hour</SelectItem>
                            <SelectItem value="h4">4 Hours</SelectItem>
                            <SelectItem value="d1">1 Day</SelectItem>
                            <SelectItem value="w1">1 Week</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <div ref={chartContainerRef} className="w-full h-[400px]" />
        </Card>
    );
}
