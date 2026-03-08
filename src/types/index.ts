export interface Asset {
    id: number;
    symbol: string;
    shares: number;
    purchasePrice: number;
    userId?: string;
    created_at?: string;
}

export interface SymbolConfig {
    ticker: string;
    name: string;
    color: string;
    div2025?: number;
    div2026est?: number;
    acc?: boolean;
}

export type RangeKey = '1D' | '1W' | '1M' | '1Y' | '5Y';

export interface ChartDataPoint {
    time: number;
    value: number;
}
