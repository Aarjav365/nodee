

import React, { useState, useEffect, useMemo } from 'react';
import { Logo } from './Logo';
import { BranchIcon, ChartBarIcon, CubeIcon, UserCircleIcon, BuildingLibraryIcon, LightningBoltIcon } from './icons';
import { GalaxyBackground } from './GalaxyBackground';

interface LandingPageProps {
    onEnter: () => void;
}

const FeatureCard = ({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) => (
    <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-6 text-center backdrop-blur-sm transform transition-transform duration-300 hover:-translate-y-2">
        <div className="flex justify-center items-center mb-4 w-12 h-12 bg-slate-800 rounded-full mx-auto">
            {icon}
        </div>
        <h3 className="text-xl font-bold mb-2 text-white">{title}</h3>
        <p className="text-gray-400">{children}</p>
    </div>
);

const Header = () => {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <header className={`fixed top-0 left-0 right-0 z-20 transition-all duration-300 ${scrolled ? 'bg-black/50 backdrop-blur-lg border-b border-slate-800' : 'bg-transparent'}`}>
            <div className="container mx-auto flex justify-between items-center p-4">
                 <Logo className="w-auto h-10" />
            </div>
        </header>
    );
};


// Example Visuals
const AppleGraphVisual = () => (
    <svg viewBox="0 0 400 200" className="w-full h-full p-4">
        <defs><style>{`.text { font-family: Poppins, sans-serif; font-size: 10px; fill: white; text-anchor: middle; dominant-baseline: middle; }`}</style></defs>
        <path d="M 200 100 L 80 50" stroke="#475569" strokeWidth="1.5" className="animate-draw-line" style={{animationDelay: '0.2s'}} />
        <path d="M 200 100 L 320 50" stroke="#475569" strokeWidth="1.5" className="animate-draw-line" style={{animationDelay: '0.4s'}} />
        <path d="M 200 100 L 80 150" stroke="#475569" strokeWidth="1.5" className="animate-draw-line" style={{animationDelay: '0.6s'}} />
        <path d="M 200 100 L 320 150" stroke="#475569" strokeWidth="1.5" className="animate-draw-line" style={{animationDelay: '0.8s'}} />
        <circle cx="200" cy="100" r="25" fill="#3b82f6" className="animate-node-appear" style={{animationDelay: '0.1s'}} /><text x="200" y="100" className="text font-bold">Apple</text>
        <circle cx="80" cy="50" r="20" fill="#1e293b" className="animate-node-appear" style={{animationDelay: '0.3s'}} /><text x="80" y="50" className="text">Foxconn</text>
        <circle cx="320" cy="50" r="20" fill="#1e293b" className="animate-node-appear" style={{animationDelay: '0.5s'}} /><text x="320" y="50" className="text">TSMC</text>
        <circle cx="80" cy="150" r="20" fill="#1e293b" className="animate-node-appear" style={{animationDelay: '0.7s'}} /><text x="80" y="150" className="text">Samsung</text>
        <circle cx="320" cy="150" r="20" fill="#1e293b" className="animate-node-appear" style={{animationDelay: '0.9s'}} /><text x="320" y="150" className="text">Qualcomm</text>
    </svg>
);
const RenewableEnergyGraphVisual = () => (
    <svg viewBox="0 0 400 200" className="w-full h-full p-4">
        <defs><style>{`.text { font-family: Poppins, sans-serif; font-size: 10px; fill: white; text-anchor: middle; dominant-baseline: middle; }`}</style></defs>
        <path d="M 200 100 L 120 50" stroke="#475569" strokeWidth="1.5" className="animate-draw-line" style={{animationDelay: '0.2s'}} />
        <path d="M 200 100 L 280 50" stroke="#475569" strokeWidth="1.5" className="animate-draw-line" style={{animationDelay: '0.4s'}} />
        <path d="M 200 100 L 200 160" stroke="#475569" strokeWidth="1.5" className="animate-draw-line" style={{animationDelay: '0.6s'}} />
        <circle cx="200" cy="100" r="30" fill="#3b82f6" className="animate-node-appear" style={{animationDelay: '0.1s'}} /><text x="200" y="100" className="text font-bold text-xs">Renewables</text>
        <circle cx="120" cy="50" r="22" fill="#1e293b" className="animate-node-appear" style={{animationDelay: '0.3s'}} /><text x="120" y="50" className="text">Solar</text>
        <circle cx="280" cy="50" r="22" fill="#1e293b" className="animate-node-appear" style={{animationDelay: '0.5s'}} /><text x="280" y="50" className="text">Wind</text>
        <circle cx="200" cy="160" r="22" fill="#1e293b" className="animate-node-appear" style={{animationDelay: '0.7s'}} /><text x="200" y="160" className="text">Geothermal</text>
    </svg>
);
const EVGraphVisual = () => (
    <svg viewBox="0 0 400 200" className="w-full h-full p-4">
        <defs><style>{`.text { font-family: Poppins, sans-serif; font-size: 10px; fill: white; text-anchor: middle; dominant-baseline: middle; }`}</style></defs>
        <path d="M 100 100 L 200 60" stroke="#475569" strokeWidth="1.5" className="animate-draw-line" style={{animationDelay: '0.2s'}} />
        <path d="M 300 100 L 200 60" stroke="#475569" strokeWidth="1.5" className="animate-draw-line" style={{animationDelay: '0.3s'}} />
        <path d="M 100 100 L 200 140" stroke="#475569" strokeWidth="1.5" className="animate-draw-line" style={{animationDelay: '0.5s'}} />
        <path d="M 300 100 L 200 140" stroke="#475569" strokeWidth="1.5" className="animate-draw-line" style={{animationDelay: '0.6s'}} />
        <circle cx="100" cy="100" r="25" fill="#3b82f6" className="animate-node-appear" style={{animationDelay: '0.1s'}} /><text x="100" y="100" className="text font-bold">Tesla</text>
        <circle cx="300" cy="100" r="25" fill="#3b82f6" className="animate-node-appear" style={{animationDelay: '0.2s'}} /><text x="300" y="100" className="text font-bold">Rivian</text>
        <circle cx="200" cy="60" r="22" fill="#1e293b" className="animate-node-appear" style={{animationDelay: '0.4s'}} /><text x="200" y="60" className="text">Market Cap</text>
        <circle cx="200" cy="140" r="22" fill="#1e293b" className="animate-node-appear" style={{animationDelay: '0.7s'}} /><text x="200" y="140" className="text">Technology</text>
    </svg>
);

const examples = [
    {
        id: 'apple',
        title: "Analyze Apple's Supply Chain",
        description: "Generate a graph of Apple's key suppliers, manufacturing hubs, and logistical partners.",
        visual: <AppleGraphVisual />,
    },
    {
        id: 'renewables',
        title: "Explore Renewable Energy Sector",
        description: "Map out major players, technologies, and investment trends in the renewable energy market.",
        visual: <RenewableEnergyGraphVisual />,
    },
    {
        id: 'evs',
        title: "Compare EV Automakers",
        description: "Visualize the financial performance, market position, and key differentiators of Tesla and Rivian.",
        visual: <EVGraphVisual />,
    }
];

export const LandingPage = ({ onEnter }: LandingPageProps) => {
    const typewriterTexts = useMemo(() => ["market trends.", "company structures.", "investment opportunities."], []);
    const [typedText, setTypedText] = useState('');
    const [showCursor, setShowCursor] = useState(true);
    const textIndex = React.useRef(0);
    const charIndex = React.useRef(0);
    const isDeleting = React.useRef(false);
    const [activeExample, setActiveExample] = useState(0);

    // Typewriter effect logic for subheading
    useEffect(() => {
        const typingSpeed = 100;
        const deletingSpeed = 50;
        const pauseDuration = 2000;

        const type = () => {
            const currentText = typewriterTexts[textIndex.current];
            let newText;

            if (isDeleting.current) {
                newText = currentText.substring(0, charIndex.current - 1);
                charIndex.current--;
            } else {
                newText = currentText.substring(0, charIndex.current + 1);
                charIndex.current++;
            }
            setTypedText(newText);
            
            if (!isDeleting.current && newText === currentText) {
                isDeleting.current = true;
                setTimeout(type, pauseDuration);
            } else if (isDeleting.current && newText === '') {
                isDeleting.current = false;
                textIndex.current = (textIndex.current + 1) % typewriterTexts.length;
                setTimeout(type, 500);
            } else {
                setTimeout(type, isDeleting.current ? deletingSpeed : typingSpeed);
            }
        };
        
        const timeoutId = setTimeout(type, 1500);
        return () => clearTimeout(timeoutId);
    }, [typewriterTexts]);
    
    // Blinking cursor effect
    useEffect(() => {
        const cursorInterval = setInterval(() => setShowCursor(prev => !prev), 500);
        return () => clearInterval(cursorInterval);
    }, []);

    return (
        <div className="bg-black text-gray-200 min-h-screen flex flex-col font-poppins">
            <GalaxyBackground />
            <Header />
            
            <main className="relative z-10 flex-grow flex flex-col items-center text-center px-4">
                 <div className="h-screen flex flex-col items-center justify-center animate-fade-in">
                    <h1 className="text-5xl md:text-7xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-white to-gray-400 leading-tight">
                        Visualize Financial Intelligence.
                    </h1>
                     <h2 className="mt-6 max-w-3xl text-2xl md:text-3xl text-gray-400 h-10">
                        Understand complex <span className="text-blue-400 font-semibold">{typedText}</span>
                        <span className={`transition-opacity duration-100 ${showCursor ? 'opacity-100' : 'opacity-0'}`}>|</span>
                    </h2>
                    <button onClick={onEnter} className="mt-10 px-8 py-4 bg-blue-600 rounded-lg text-lg font-bold text-white hover:bg-blue-500 transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-500/20">
                        Enter Workspace
                    </button>
                </div>
                
                <div id="features" className="container mx-auto px-4 w-full">
                     <section className="py-20 md:py-32">
                        <div className="text-center max-w-3xl mx-auto">
                            <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
                                A Powerful, Unified <span className="bg-clip-text text-transparent bg-gradient-to-br from-blue-400 to-cyan-400">Toolkit</span>.
                            </h2>
                             <p className="text-lg text-gray-400 mb-12">
                                Node combines cutting-edge AI with an intuitive 3D interface to transform how you research, analyze, and comprehend financial data.
                            </p>
                        </div>
                        {/* FIX: Added descriptive text as children to FeatureCard components to satisfy the component's prop requirements. */}
                        <div className="grid md:grid-cols-3 gap-8">
                            <FeatureCard icon={<BranchIcon className="w-6 h-6 text-blue-400"/>} title="AI Graph Generation">
                                Instantly create knowledge graphs on any financial topic using Gemini and Google Search.
                            </FeatureCard>
                            <FeatureCard icon={<CubeIcon className="w-6 h-6 text-blue-400"/>} title="3D Interactive Workspace">
                                Explore, connect, and organize your data in an intuitive, draggable 3D environment.
                            </FeatureCard>
                            <FeatureCard icon={<ChartBarIcon className="w-6 h-6 text-blue-400"/>} title="Deep Analysis & Insights">
                                Go beyond the surface with AI-driven analysis, data visualization, and a built-in chatbot.
                            </FeatureCard>
                        </div>
                     </section>
                     
                     <section className="py-20 md:py-32 grid md:grid-cols-2 gap-12 md:gap-16 items-center">
                        <div className="text-left">
                            <h2 className="text-4xl md:text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-white to-gray-400 leading-tight mb-6">
                                See it in Action
                            </h2>
                            <p className="text-lg text-gray-400 max-w-lg mb-8">From automated data aggregation to AI-powered insights, Node is engineered to streamline your entire research workflow. Discover connections you never knew existed.</p>
                             <div className="flex flex-col space-y-3">
                                {examples.map((example, index) => (
                                    <button
                                        key={example.id}
                                        onClick={() => setActiveExample(index)}
                                        className={`text-left p-4 rounded-lg border transition-all duration-200 transform hover:scale-[1.02] ${
                                            activeExample === index 
                                            ? 'bg-blue-600/20 border-blue-500 shadow-lg cursor-default' 
                                            : 'bg-slate-900/50 border-slate-800 hover:bg-slate-800/70 hover:border-slate-700'
                                        }`}
                                    >
                                        <h4 className={`font-bold transition-colors ${activeExample === index ? 'text-white' : 'text-gray-300'}`}>{example.title}</h4>
                                        <p className="text-sm text-gray-400 mt-1">{example.description}</p>
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-2 shadow-2xl">
                             <div className="aspect-video bg-gradient-to-br from-slate-900 to-black rounded-lg flex items-center justify-center overflow-hidden">
                                <div className="w-full h-full animate-fade-in" key={activeExample}>
                                    {examples[activeExample].visual}
                                </div>
                             </div>
                        </div>
                    </section>
                    
                    <section className="py-20 md:py-32">
                        <div className="text-center max-w-3xl mx-auto">
                             <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-12">
                                Built for <span className="bg-clip-text text-transparent bg-gradient-to-br from-blue-400 to-cyan-400">Innovators</span>.
                            </h2>
                        </div>
                        {/* FIX: Added descriptive text as children to FeatureCard components to satisfy the component's prop requirements. */}
                        <div className="grid md:grid-cols-3 gap-8">
                            <FeatureCard
                                icon={<UserCircleIcon className="w-6 h-6 text-blue-400" />}
                                title="Financial Analysts"
                            >
                                Accelerate due diligence, track market shifts, and generate comprehensive reports in a fraction of the time.
                            </FeatureCard>
                            <FeatureCard
                                icon={<BuildingLibraryIcon className="w-6 h-6 text-blue-400" />}
                                title="Investors"
                            >
                                Uncover hidden relationships between companies, assets, and market events to make more informed investment decisions.
                            </FeatureCard>
                            <FeatureCard
                                icon={<LightningBoltIcon className="w-6 h-6 text-blue-400" />}
                                title="Researchers & Students"
                            >
                                Visually explore complex economic theories and financial systems for deeper understanding and compelling presentations.
                            </FeatureCard>
                        </div>
                    </section>
                    
                     <section className="py-20 md:py-32 text-center">
                         <h2 className="text-4xl md:text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-white to-gray-400 leading-tight mb-6">
                            Ready to See the Bigger Picture?
                        </h2>
                        <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-10">
                            Step into a new dimension of financial analysis. Your workspace is waiting.
                        </p>
                        <button onClick={onEnter} className="px-10 py-5 bg-blue-600 rounded-lg text-xl font-bold text-white hover:bg-blue-500 transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-500/20">
                            Start Analyzing Now
                        </button>
                    </section>

                </div>
            </main>

            <footer className="relative z-10 text-center p-6 text-sm text-gray-500 border-t border-slate-900">
                © {new Date().getFullYear()} Node. All rights reserved.
            </footer>
        </div>
    );
};