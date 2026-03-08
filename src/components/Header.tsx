'use client';

import React from 'react';

interface HeaderProps {
    currentView: string;
    setView: (view: string) => void;
    lastUpdate: string;
}

export default function Header({ currentView, setView, lastUpdate }: HeaderProps) {
    return (
        <header>
            <div className="logo">
                <h1>FinancialInsight</h1>
            </div>
            <nav>
                <a
                    className={`nav-link ${currentView === 'charts-view' ? 'active' : ''}`}
                    onClick={() => setView('charts-view')}
                >
                    Gráficas
                </a>
                <a
                    className={`nav-link ${currentView === 'portfolio-view' ? 'active' : ''}`}
                    onClick={() => setView('portfolio-view')}
                >
                    Dashboard / Mi Cartera
                </a>
            </nav>
            <div className="market-status">
                <span id="last-update">Última actualización: {lastUpdate}</span>
            </div>
        </header>
    );
}
