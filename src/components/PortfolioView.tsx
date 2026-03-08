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

    async function fetchPortfolio() {
        setLoading(true);
        const { data, error } = await supabase
            .from('portfolio')
            .select('*')
            .order('created_at', { ascending: true });

        if (error) {
            console.error('Error fetching portfolio:', error);
            // Fallback to localStorage if Supabase not configured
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
                    <div className="stat-value" id="total-portfolio-value">-- €</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Ganancia/Pérdida Total</div>
                    <div className="stat-value" id="total-portfolio-profit">-- €</div>
                </div>
            </div>

            <div className="portfolio-table-container">
                <table id="portfolio-table">
                    <thead>
                        <tr>
                            <th>Activo</th>
                            <th>Cantidad</th>
                            <th>Precio Compra</th>
                            <th>Acción</th>
                        </tr>
                    </thead>
                    <tbody id="portfolio-body">
                        {portfolio.map(item => (
                            <tr key={item.id}>
                                <td><strong>{CONFIG.SYMBOLS[item.symbol]?.name || item.symbol}</strong></td>
                                <td>{item.shares}</td>
                                <td>{item.purchasePrice.toFixed(2)} €</td>
                                <td>
                                    <button className="btn-delete" onClick={() => handleDelete(item.id)}>
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
