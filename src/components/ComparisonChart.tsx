'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as LightweightCharts from 'lightweight-charts';
import { IChartApi, ISeriesApi, ColorType } from 'lightweight-charts';
import { CONFIG } from '../lib/constants';
import { fetchRawData } from '../lib/api';
import { RangeKey } from '../types';

export default function ComparisonChart() {
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<IChartApi | null>(null);
    const [range, setRange] = useState<RangeKey>('1D');
    const [activeSymbols, setActiveSymbols] = useState<string[]>(['sp500', 'ibex']);
    const [loading, setLoading] = useState(false);
    const seriesMapRef = useRef<Record<string, ISeriesApi<"Line">>>({});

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
            localization: {
                priceFormatter: (price: number) => `${price.toFixed(2)}%`,
            },
            width: chartContainerRef.current.clientWidth,
            height: 500,
        });

        chartRef.current = chart;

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
    }, []);

    useEffect(() => {
        const update = async () => {
            if (!chartRef.current) return;
            setLoading(true);

            // Remove old series
            Object.keys(seriesMapRef.current).forEach(key => {
                chartRef.current?.removeSeries(seriesMapRef.current[key]);
            });
            seriesMapRef.current = {};

            for (const symbol of activeSymbols) {
                const data = await fetchRawData(symbol, range);
                if (data && data.length > 0) {
                    const basePrice = data[0].value;
                    const normalized = data.map(d => ({
                        time: d.time,
                        value: ((d.value - basePrice) / basePrice) * 100
                    }));

                    const series = chartRef.current.addSeries(LightweightCharts.LineSeries, {
                        color: CONFIG.SYMBOLS[symbol].color,
                        lineWidth: 2,
                        title: CONFIG.SYMBOLS[symbol].name
                    });
                    series.setData(normalized as any);
                    seriesMapRef.current[symbol] = series;
                }
            }

            chartRef.current.timeScale().fitContent();
            setLoading(false);
        };

        update();
    }, [activeSymbols, range]);

    const toggleSymbol = (key: string) => {
        if (activeSymbols.includes(key)) {
            if (activeSymbols.length > 1) {
                setActiveSymbols(activeSymbols.filter(s => s !== key));
            }
        } else {
            setActiveSymbols([...activeSymbols, key]);
        }
    };

    return (
        <section className="card comparison-card" id="comparison-card" style={{ marginBottom: '2rem' }}>
            <div className="card-header">
                <div className="symbol-info">
                    <h2>Comparativa de Activos</h2>
                    <p>Rendimiento porcentual desde el inicio del periodo</p>
                </div>
                <div className="comparison-selector">
                    {Object.keys(CONFIG.SYMBOLS).filter(k => k !== 'cash').map(key => (
                        <div
                            key={key}
                            className={`chip ${activeSymbols.includes(key) ? 'active' : ''}`}
                            onClick={() => toggleSymbol(key)}
                        >
                            <span className="chip-color" style={{ background: CONFIG.SYMBOLS[key].color }}></span>
                            {CONFIG.SYMBOLS[key].name}
                        </div>
                    ))}
                </div>
            </div>
            <div className="chart-container" style={{ height: '500px' }} ref={chartContainerRef}>
                <div className={`loading-overlay ${loading ? 'active' : ''}`}>
                    <div className="spinner"></div>
                </div>
            </div>
            <div className="controls">
                {(['1D', '1W', '1M', '1Y', '5Y'] as RangeKey[]).map(r => (
                    <button
                        key={r}
                        className={`btn-range ${range === r ? 'active' : ''}`}
                        onClick={() => setRange(r)}
                    >
                        {r === '1W' ? '1S' : r === '1Y' ? '1A' : r === '5Y' ? '5A' : r}
                    </button>
                ))}
            </div>
        </section>
    );
}
