'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { CONFIG } from '../lib/constants';
import { Asset } from '../types';
import { Trash2, Edit2, Save, X } from 'lucide-react';

export default function PortfolioView() {
    const [portfolio, setPortfolio] = useState<Asset[]>([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        symbol: 'sp500',
        shares: 0,
        purchasePrice: 0
    });

    const [prices, setPrices] = useState<Record<string, number>>({});

    useEffect(() => {
        fetchPortfolio();

        // Subscribe to changes
        const channel = supabase
            .channel('portfolio_changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'portfolio' }, () => {
                fetchPortfolio();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    useEffect(() => {
        if (portfolio.length > 0) {
            updateLivePrices();
        }
    }, [portfolio]);

    async function updateLivePrices() {
        const uniqueSymbols = Array.from(new Set(portfolio.map(item => item.symbol)));
        const newPrices: Record<string, number> = {};

        for (const symbol of uniqueSymbols) {
            if (symbol === 'cash') {
                newPrices[symbol] = 1.0;
                continue;
            }
            // Import fetchRawData inside if needed or use from lib
            const { fetchRawData } = await import('../lib/api');
            const data = await fetchRawData(symbol, '1D');
            if (data && data.length > 0) {
                newPrices[symbol] = data[data.length - 1].value;
            }
        }
        setPrices(newPrices);
    }

    async function fetchPortfolio() {
        setLoading(true);
        const { data, error } = await supabase
            .from('portfolio')
            .select('*')
            .order('created_at', { ascending: true });

        if (error) {
            console.error('Error fetching portfolio:', error);
            const local = JSON.parse(localStorage.getItem('portfolio') || '[]');
            setPortfolio(local);
        } else {
            setPortfolio(data || []);
        }
        setLoading(false);
    }

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        const newAsset = {
            ...formData,
            id: Date.now()
        };

        const { error } = await supabase
            .from('portfolio')
            .insert([formData]);

        if (error) {
            console.warn('Supabase insert failed, using localStorage:', error);
            const updated = [...portfolio, newAsset];
            setPortfolio(updated);
            localStorage.setItem('portfolio', JSON.stringify(updated));
        } else {
            fetchPortfolio();
        }

        setFormData({ ...formData, shares: 0, purchasePrice: 0 });
    };

    const handleDelete = async (id: number) => {
        const { error } = await supabase
            .from('portfolio')
            .delete()
            .eq('id', id);

        if (error) {
            const updated = portfolio.filter(item => item.id !== id);
            setPortfolio(updated);
            localStorage.setItem('portfolio', JSON.stringify(updated));
        } else {
            fetchPortfolio();
        }
    };

    return (
        <div id="portfolio-view" className="view-section active">
            <div className="portfolio-header">
                <h2>Mi Dashboard de Inversiones</h2>
            </div>

            <div className="card form-card">
                <form id="add-asset-form" className="form-grid" onSubmit={handleAdd}>
                    <div className="input-group">
                        <label htmlFor="asset-select">Activo</label>
                        <select
                            id="asset-select"
                            value={formData.symbol}
                            onChange={(e) => setFormData({ ...formData, symbol: e.target.value })}
                            required
                        >
                            {Object.keys(CONFIG.SYMBOLS).map(key => (
                                <option key={key} value={key}>
                                    {CONFIG.SYMBOLS[key].name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="input-group">
                        <label htmlFor="asset-shares">Nº Acciones</label>
                        <input
                            type="number"
                            id="asset-shares"
                            step="0.0001"
                            placeholder="Ej: 10.5"
                            required
                            value={formData.shares}
                            onChange={(e) => setFormData({ ...formData, shares: parseFloat(e.target.value) })}
                        />
                    </div>
                    <div className="input-group">
                        <label htmlFor="asset-price">Precio Compra</label>
                        <input
                            type="number"
                            id="asset-price"
                            step="0.01"
                            placeholder="Ej: 105.20"
                            required
                            value={formData.purchasePrice}
                            onChange={(e) => setFormData({ ...formData, purchasePrice: parseFloat(e.target.value) })}
                        />
                    </div>
                    <button type="submit" className="btn-primary">Añadir Activo</button>
                </form>
            </div>

            {/* stats-grid and tables go here - simplified version first */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-label">Valor Total Cartera</div>
                    <div className="stat-value">
                        {portfolio.reduce((acc, item) => acc + (item.shares * (prices[item.symbol] || item.purchasePrice)), 0).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Ganancia/Pérdida Total</div>
                    <div className="stat-value" style={{ color: portfolio.reduce((acc, item) => acc + (item.shares * ((prices[item.symbol] || item.purchasePrice) - item.purchasePrice)), 0) >= 0 ? '#3fb950' : '#f85149' }}>
                        {portfolio.reduce((acc, item) => acc + (item.shares * ((prices[item.symbol] || item.purchasePrice) - item.purchasePrice)), 0).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}
                    </div>
                </div>
            </div>

            <div className="portfolio-table-container">
                <h3>Posiciones Actuales</h3>
                <table id="portfolio-table">
                    <thead>
                        <tr>
                            <th>Activo</th>
                            <th>Cantidad</th>
                            <th>Coste Medio</th>
                            <th>Precio Actual</th>
                            <th>Valor Mercado</th>
                            <th>P&L</th>
                            <th>Yield Div (%)</th>
                            <th>Acción</th>
                        </tr>
                    </thead>
                    <tbody id="portfolio-body">
                        {portfolio.map(item => {
                            const currentPrice = prices[item.symbol] || item.purchasePrice;
                            const marketValue = item.shares * currentPrice;
                            const costBasis = item.shares * item.purchasePrice;
                            const pnl = marketValue - costBasis;
                            const pnlPercent = (pnl / costBasis) * 100;
                            const symbolConfig = CONFIG.SYMBOLS[item.symbol];
                            const yield2025 = symbolConfig?.div2025 ? (symbolConfig.div2025 / currentPrice) * 100 : 0;

                            return (
                                <tr key={item.id}>
                                    <td><strong>{symbolConfig?.name || item.symbol}</strong></td>
                                    <td>{item.shares.toLocaleString('es-ES')}</td>
                                    <td>{item.purchasePrice.toFixed(2)} €</td>
                                    <td>{prices[item.symbol] ? prices[item.symbol].toFixed(2) + ' €' : '--'}</td>
                                    <td>{marketValue.toFixed(2)} €</td>
                                    <td style={{ color: pnl >= 0 ? '#3fb950' : '#f85149' }}>
                                        {pnl >= 0 ? '+' : ''}{pnl.toFixed(2)} € ({pnl >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}%)
                                    </td>
                                    <td style={{ color: '#bc8cff', fontWeight: '500' }}>
                                        {yield2025 > 0 ? `${yield2025.toFixed(2)}%` : '--'}
                                    </td>
                                    <td>
                                        <button className="btn-delete" onClick={() => handleDelete(item.id)}>
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="portfolio-table-container" style={{ marginTop: '2rem' }}>
                <h3>Previsión de Dividendos (Estimados)</h3>
                <table id="dividend-table">
                    <thead>
                        <tr>
                            <th>Activo</th>
                            <th>Acciones</th>
                            <th>Div. 2025/Acc</th>
                            <th>Total 2025</th>
                            <th>Total 2026 (Est.)</th>
                            <th>Crec. (%)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {portfolio.filter(item => CONFIG.SYMBOLS[item.symbol]?.div2025).map(item => {
                            const symbolConfig = CONFIG.SYMBOLS[item.symbol];
                            const div25 = item.shares * (symbolConfig.div2025 || 0);
                            const div26 = item.shares * (symbolConfig.div2026est || 0);
                            const growth = div25 > 0 ? ((div26 - div25) / div25) * 100 : 0;

                            return (
                                <tr key={`div-${item.id}`}>
                                    <td><strong>{symbolConfig.name}</strong></td>
                                    <td>{item.shares.toLocaleString('es-ES')}</td>
                                    <td>{symbolConfig.div2025} €</td>
                                    <td style={{ color: '#3fb950' }}>{div25.toFixed(2)} €</td>
                                    <td style={{ color: '#3fb950' }}>{div26.toFixed(2)} €</td>
                                    <td style={{ color: growth >= 0 ? '#3fb950' : '#f85149' }}>
                                        {div25 > 0 ? `${growth >= 0 ? '+' : ''}${growth.toFixed(2)}%` : '--'}
                                    </td>
                                </tr>
                            );
                        })}
                        <tr className="total-row" style={{ fontWeight: 'bold', borderTop: '2px solid #30363d' }}>
                            <td colSpan={3}>TOTAL ESTIMADO</td>
                            <td style={{ color: '#3fb950' }}>
                                {portfolio.reduce((acc, item) => acc + (item.shares * (CONFIG.SYMBOLS[item.symbol]?.div2025 || 0)), 0).toFixed(2)} €
                            </td>
                            <td style={{ color: '#3fb950' }}>
                                {portfolio.reduce((acc, item) => acc + (item.shares * (CONFIG.SYMBOLS[item.symbol]?.div2026est || 0)), 0).toFixed(2)} €
                            </td>
                            <td style={{ color: '#3fb950' }}>
                                {(() => {
                                    const total25 = portfolio.reduce((acc, item) => acc + (item.shares * (CONFIG.SYMBOLS[item.symbol]?.div2025 || 0)), 0);
                                    const total26 = portfolio.reduce((acc, item) => acc + (item.shares * (CONFIG.SYMBOLS[item.symbol]?.div2026est || 0)), 0);
                                    const totalGrowth = total25 > 0 ? ((total26 - total25) / total25) * 100 : 0;
                                    return total25 > 0 ? `${totalGrowth >= 0 ? '+' : ''}${totalGrowth.toFixed(2)}%` : '--';
                                })()}
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
}
