import React, { useState } from 'react';
import { GalaxyBackground } from './GalaxyBackground';
import { Logo } from './Logo';
import { BranchIcon, CubeIcon, ChatAlt2Icon } from './icons';

interface OnboardingProps {
    onComplete: () => void;
}

// Visual Components for each step
const WelcomeVisual = () => (
    <div className="w-full h-full flex items-center justify-center bg-slate-900 rounded-lg">
        <Logo className="w-auto h-24 text-white animate-pulse-subtle" />
    </div>
);

const GenerateVisual = () => (
    <div className="w-full h-full flex items-center justify-center bg-slate-900 rounded-lg p-8">
        <svg viewBox="0 0 400 200" className="w-full h-full">
            <rect x="50" y="80" width="300" height="40" rx="8" fill="#1e293b" className="animate-node-appear" style={{ animationDelay: '0.2s' }} />
            <text x="70" y="105" fill="#94a3b8" fontSize="14" fontFamily="monospace">Analyze NVDA...</text>
            
            <circle cx="100" cy="20" r="15" fill="#3b82f6" className="animate-node-appear" style={{ animationDelay: '0.5s' }} />
            <circle cx="200" cy="20" r="20" fill="#3b82f6" className="animate-node-appear" style={{ animationDelay: '0.7s' }} />
            <circle cx="300" cy="20" r="12" fill="#3b82f6" className="animate-node-appear" style={{ animationDelay: '0.9s' }} />
            
            <path d="M 200 100 V 40" stroke="#475569" strokeWidth="2" className="animate-draw-line" style={{ animationDelay: '0.6s' }}/>
            <path d="M 120 90 L 100 40" stroke="#475569" strokeWidth="2" className="animate-draw-line" style={{ animationDelay: '0.8s' }}/>
            <path d="M 280 90 L 300 40" stroke="#475569" strokeWidth="2" className="animate-draw-line" style={{ animationDelay: '1s' }}/>
        </svg>
    </div>
);

const ExploreVisual = () => (
     <div className="w-full h-full flex items-center justify-center bg-slate-900 rounded-lg p-8">
        <svg viewBox="0 0 400 200" className="w-full h-full">
            <path d="M 100 100 L 200 50" stroke="#475569" strokeWidth="2" className="animate-draw-line" />
            <path d="M 100 100 L 200 150" stroke="#475569" strokeWidth="2" className="animate-draw-line" style={{ animationDelay: '0.2s' }}/>
            <path d="M 200 50 L 300 100" stroke="#475569" strokeWidth="2" className="animate-draw-line" style={{ animationDelay: '0.4s' }}/>
            
            <circle cx="100" cy="100" r="25" fill="#3b82f6" className="animate-node-appear" style={{ animationDelay: '0.1s' }} />
            <circle cx="200" cy="50" r="20" fill="#1e293b" className="animate-node-appear" style={{ animationDelay: '0.3s' }}/>
            <circle cx="200" cy="150" r="18" fill="#1e293b" className="animate-node-appear" style={{ animationDelay: '0.5s' }}/>
            <circle cx="300" cy="100" r="22" fill="#1e293b" className="animate-node-appear" style={{ animationDelay: '0.7s' }}/>
             <circle cx="100" cy="100" r="25" fill="#3b82f6" className="animate-pulse-subtle" style={{ animationDelay: '1s' }}>
                <animateTransform attributeName="transform" type="scale" from="1" to="1.1" begin="1s" dur="1.5s" repeatCount="indefinite" additive="sum" />
            </circle>
        </svg>
    </div>
);

const AskVisual = () => (
    <div className="w-full h-full flex items-center justify-center bg-slate-900 rounded-lg p-8">
        <svg viewBox="0 0 400 200" className="w-full h-full">
            <rect x="50" y="40" width="220" height="40" rx="10" fill="#475569" className="animate-slide-in-right" style={{ animationDelay: '0.2s', opacity: 0 }} />
            <text x="65" y="65" fill="white" fontSize="14">What is market capitalization?</text>
            
            <rect x="130" y="110" width="220" height="50" rx="10" fill="#3b82f6" className="animate-slide-in-right" style={{ animationDelay: '0.8s', opacity: 0 }} />
            <text x="145" y="130" fill="white" fontSize="14">It's the total value of a</text>
            <text x="145" y="148" fill="white" fontSize="14">company's shares...</text>
        </svg>
    </div>
);


const onboardingSteps = [
    {
        icon: <Logo className="w-auto h-10" />,
        visual: <WelcomeVisual />,
        title: "Welcome to Node.",
        description: "Your interactive 3D workspace for financial intelligence. Let's walk through the core features to get you started.",
    },
    {
        icon: <BranchIcon className="w-10 h-10 text-blue-400" />,
        visual: <GenerateVisual />,
        title: "Generate Knowledge Graphs",
        description: "Start by typing any financial topic into the query bar. Our AI will analyze vast amounts of data and build an interactive graph for you.",
    },
    {
        icon: <CubeIcon className="w-10 h-10 text-blue-400" />,
        visual: <ExploreVisual />,
        title: "Explore in 3D",
        description: "Navigate your graph in a 3D space. Drag nodes to organize them, right-click for analysis options, and select them to inspect details.",
    },
    {
        icon: <ChatAlt2Icon className="w-10 h-10 text-blue-400" />,
        visual: <AskVisual />,
        title: "Ask Anything",
        description: "Use the Node Assistant chatbot anytime you have a question. Get quick summaries, definitions, and insights without leaving your workspace.",
    }
];

export const Onboarding = ({ onComplete }: OnboardingProps) => {
    const [step, setStep] = useState(0);

    const handleNext = () => {
        if (step < onboardingSteps.length - 1) {
            setStep(step + 1);
        } else {
            onComplete();
        }
    };

    const handlePrev = () => {
        if (step > 0) {
            setStep(step - 1);
        }
    };

    const currentStep = onboardingSteps[step];

    return (
        <div className="fixed inset-0 bg-black flex items-center justify-center font-poppins z-50 animate-fade-in p-4">
            <GalaxyBackground />
            <div className="relative z-10 w-full max-w-4xl bg-black/50 backdrop-blur-lg border border-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[500px]">
                <div className="w-full md:w-1/2 p-4 md:p-6">
                    {currentStep.visual}
                </div>
                <div key={step} className="w-full md:w-1/2 p-8 md:p-10 flex flex-col justify-center animate-fade-in">
                    <div className="mb-6 h-10">
                        {currentStep.icon}
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-4">{currentStep.title}</h2>
                    <p className="text-gray-400 text-lg leading-relaxed">{currentStep.description}</p>

                    <div className="mt-8 flex justify-start space-x-3">
                        {onboardingSteps.map((_, index) => (
                            <div
                                key={index}
                                className={`w-3 h-3 rounded-full transition-colors ${index === step ? 'bg-blue-500' : 'bg-slate-700'}`}
                            />
                        ))}
                    </div>

                    <div className="mt-10 flex justify-between items-center">
                        <button
                            onClick={handlePrev}
                            className={`px-6 py-2 rounded-md text-sm font-semibold transition-opacity ${step > 0 ? 'opacity-100 text-gray-400 hover:text-white' : 'opacity-0 pointer-events-none'}`}
                        >
                            Back
                        </button>
                        <button
                            onClick={handleNext}
                            className="px-8 py-3 bg-blue-600 rounded-lg font-bold text-white hover:bg-blue-500 transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-500/20"
                        >
                            {step === onboardingSteps.length - 1 ? "Let's Get Started" : 'Next'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};