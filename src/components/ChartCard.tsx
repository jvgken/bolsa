'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as LightweightCharts from 'lightweight-charts';
import { IChartApi, ISeriesApi, ColorType } from 'lightweight-charts';
import { CONFIG } from '../lib/constants';
import { fetchRawData } from '../lib/api';
import { ChartDataPoint, RangeKey } from '../types';
import { ExternalLink, Search } from 'lucide-react';

interface ChartCardProps {
    id: string;
    name: string;
    ticker: string;
    color: string;
}

export default function ChartCard({ id, name, ticker, color }: ChartCardProps) {
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<IChartApi | null>(null);
    const seriesRef = useRef<ISeriesApi<"Area"> | null>(null);
    const [range, setRange] = useState<RangeKey>('1D');
    const [price, setPrice] = useState<string>('--.--');
    const [change, setChange] = useState<string>('--% (+--.--)');
    const [isUp, setIsUp] = useState<boolean>(true);
    const [loading, setLoading] = useState<boolean>(false);

    useEffect(() => {
        if (!chartContainerRef.current) return;

        const chart = LightweightCharts.createChart(chartContainerRef.current, {
            layout: {
                background: { type: ColorType.Solid, color: '#000000' },
                textColor: '#8b949e',
            },
            grid: {
                vertLines: { color: '#161b22' },
                horzLines: { color: '#161b22' },
            },
            timeScale: {
                borderColor: '#30363d',
                timeVisible: true,
            },
            rightPriceScale: {
                borderColor: '#30363d',
            },
            width: chartContainerRef.current.clientWidth,
            height: 400,
        });

        const series = chart.addSeries(LightweightCharts.AreaSeries, {
            lineColor: color,
            topColor: `${color}66`,
            bottomColor: 'rgba(0, 0, 0, 0)',
            lineWidth: 2,
        });

        chartRef.current = chart;
        seriesRef.current = series;

        const handleResize = () => {
            if (chartContainerRef.current) {
                chart.applyOptions({ width: chartContainerRef.current.clientWidth });
            }
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            chart.remove();
        };
    }, [color]);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            const data = await fetchRawData(id, range);
            if (data && data.length > 0 && seriesRef.current && chartRef.current) {
                seriesRef.current.setData(data as any);
                chartRef.current.timeScale().fitContent();

                const last = data[data.length - 1].value;
                const first = data[0].value;
                const diff = last - first;
                const percent = (diff / first) * 100;
                const isSp500 = id === 'sp500';
                const prefix = isSp500 ? '$' : '€';
                const precision = isSp500 ? 2 : 4;

                setPrice(`${prefix} ${last.toFixed(precision)}`);
                const sign = diff >= 0 ? '+' : '';
                setChange(`${sign}${percent.toFixed(2)}% (${sign}${diff.toFixed(precision)})`);
                setIsUp(diff >= 0);
            }
            setLoading(false);
        };

        loadData();
    }, [id, range]);

    const decodedTicker = ticker.replace('%5E', '^');
    const yahooUrl = `https://finance.yahoo.com/quote/${ticker}`;
    const isETF = ticker.includes('.') && !ticker.includes('=');

    return (
        <section className="card" id={`${id}-card`}>
            <div className="card-header">
                <div className="symbol-info">
                    <h2>{name}</h2>
                    <p>{decodedTicker} · {id === 'usdeur' ? 'Forex' : id.includes('sp500') ? 'Índice Bursátil' : 'Índice/ETF'}</p>
                    <div className="external-links">
                        <a href={yahooUrl} target="_blank" rel="noopener noreferrer" className="link-icon">
                            <ExternalLink size={12} /> Yahoo
                        </a>
                        {isETF && (
                            <a href={`https://www.justetf.com/en/search.html?search=ETFS&query=${decodedTicker.split('.')[0]}`} target="_blank" rel="noopener noreferrer" className="link-icon">
                                <Search size={12} /> JustETF
                            </a>
                        )}
                    </div>
                </div>
                <div className="price-info">
                    <div className="current-price">{price}</div>
                    <div className={`price-change ${isUp ? 'up' : 'down'}`}>{change}</div>
                </div>
            </div>
            <div className="chart-container" ref={chartContainerRef}>
                <div className={`loading-overlay ${loading ? 'active' : ''}`}>
                    <div className="spinner"></div>
                </div>
            </div>
            <div className="controls">
                {(['1D', '1W', '1M', '1Y', '5Y'] as RangeKey[]).map((r) => (
                    <button
                        key={r}
                        className={`btn-range ${range === r ? 'active' : ''}`}
                        onClick={() => setRange(r)}
                    >
                        {r.replace('S', 'S').replace('A', 'A')} {/* Adjust labels if needed */}
                        {r === '1W' ? '1S' : r === '1Y' ? '1A' : r === '5Y' ? '5A' : r}
                    </button>
                ))}
            </div>
        </section>
    );
}
