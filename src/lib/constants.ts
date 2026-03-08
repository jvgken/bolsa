export const CONFIG = {
    SYMBOLS: {
        ibex: {
            ticker: '%5EIBEX',
            name: 'IBEX 35',
            color: '#f85149'
        },
        sp500: {
            ticker: '%5EGSPC',
            name: 'S&P 500 Index',
            color: '#58a6ff'
        },
        usdeur: {
            ticker: 'USDEUR=X',
            name: 'USD / EUR',
            color: '#bc8cff'
        },
        vwrl: {
            ticker: 'VWRL.AS',
            name: 'Vanguard All-World (Eur)',
            color: '#3fb950',
            div2025: 2.01,
            div2026est: 2.05
        },
        sppw: {
            ticker: 'SPPW.DE',
            name: 'SPDR MSCI World',
            color: '#d29922',
            acc: true
        },
        fgeq: {
            ticker: 'FGEQ.DE',
            name: 'Fidelity Global Quality',
            color: '#db61a2',
            div2025: 0.169,
            div2026est: 0.175
        },
        ayew: {
            ticker: 'AYEW.DE',
            name: 'MSCI World IT Sector Adv',
            color: '#00d4ff',
            div2025: 0.05,
            div2026est: 0.055
        },
        iwda: {
            ticker: 'IWDA.AS',
            name: 'iShares Core MSCI World',
            color: '#ff9500',
            acc: true
        },
        eunl: {
            ticker: 'EUNL.DE',
            name: 'iShares MSCI World (XET)',
            color: '#4cc9f0',
            acc: true
        },
        meud: {
            ticker: 'MEUD.PA',
            name: 'Lyxor Stoxx Europe 600',
            color: '#7209b7',
            acc: true
        },
        exsa: {
            ticker: 'EXSA.DE',
            name: 'iShares STOXX Europe 600',
            color: '#f72585',
            div2025: 1.49,
            div2026est: 1.55
        },
        wteq: {
            ticker: 'WTEQ.DE',
            name: 'WisdomTree Global Quality',
            color: '#9d4edd',
            div2025: 0.422,
            div2026est: 0.44
        },
        tdiv: {
            ticker: 'TDIV.AS',
            name: 'VanEck Dividend Leaders',
            color: '#f39c12',
            div2025: 1.72,
            div2026est: 1.78
        },
        cash: {
            ticker: 'CASH',
            name: 'Efectivo / Cash',
            color: '#8b949e',
        }
    } as Record<string, any>,
    RANGES: {
        '1D': { interval: '2m', range: '1d' },
        '1W': { interval: '15m', range: '5d' },
        '1M': { interval: '1d', range: '1mo' },
        '1Y': { interval: '1d', range: '1y' },
        '5Y': { interval: '1wk', range: '5y' }
    } as Record<string, any>
};
