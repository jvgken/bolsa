'use client';

import React, { useState } from 'react';
import Header from './Header';
import ChartCard from './ChartCard';
import PortfolioView from './PortfolioView';
import ComparisonChart from './ComparisonChart';
import { CONFIG } from '../lib/constants';

export default function Dashboard() {
    const [view, setView] = useState('charts-view');
    const [lastUpdate, setLastUpdate] = useState('');

    React.useEffect(() => {
        setLastUpdate(new Date().toLocaleTimeString());
    }, []);

    return (
        <div className="container">
            <Header
                currentView={view}
                setView={setView}
                lastUpdate={lastUpdate}
            />

            <main>
                {view === 'charts-view' ? (
                    <div id="charts-view" className="view-section active">
                        <ComparisonChart />
                        <div className="dashboard-grid">
                            {['ibex', 'sp500', 'usdeur', 'vwrl', 'sppw', 'fgeq'].map(id => (
                                <ChartCard
                                    key={id}
                                    id={id}
                                    name={CONFIG.SYMBOLS[id].name}
                                    ticker={CONFIG.SYMBOLS[id].ticker}
                                    color={CONFIG.SYMBOLS[id].color}
                                />
                            ))}
                        </div>
                    </div>
                ) : (
                    <PortfolioView />
                )}
            </main>

            <footer>
                <p>&copy; 2026 FinancialInsight. Datos mediante proxies públicos. Persistencia mediante Supabase.</p>
            </footer>
        </div>
    );
}
