import { CONFIG } from './constants';
import { ChartDataPoint, RangeKey } from '../types';

export async function fetchRawData(target: string, rangeKey: RangeKey): Promise<ChartDataPoint[] | null> {
    const symbolData = CONFIG.SYMBOLS[target];
    if (target === 'cash') return null;

    const rangeData = CONFIG.RANGES[rangeKey];
    const yahooUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${symbolData.ticker}?interval=${rangeData.interval}&range=${rangeData.range}`;

    const proxies = [
        (url: string) => `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`,
        (url: string) => `https://corsproxy.io/?url=${encodeURIComponent(url)}`
    ];

    for (const proxyFn of proxies) {
        try {
            const response = await fetch(proxyFn(yahooUrl));
            if (!response.ok) continue;
            const rawData = await response.json();
            let contents = rawData.contents ? JSON.parse(rawData.contents) : rawData;

            if (contents.chart && contents.chart.result) {
                const result = contents.chart.result[0];
                const timestamps = result.timestamp;
                const prices = result.indicators.quote[0].close;

                if (!timestamps || !prices) continue;

                return timestamps.map((ts: number, i: number) => ({
                    time: ts,
                    value: prices[i]
                })).filter((d: any) => d.value !== null);
            }
        } catch (e) { }
    }
    return null;
}
