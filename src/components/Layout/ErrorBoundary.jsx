import React from 'react';
import { AlertTriangle, RefreshCcw } from 'lucide-react';

export class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, errorMessage: '' };
    }

    static getDerivedStateFromError(error) {
        // Update state so the next render shows the fallback UI.
        return { hasError: true, errorMessage: error.message };
    }

    componentDidCatch(error, errorInfo) {
        // In a real production app, you would log this to a service like Application Insights
        console.error("Caught by Error Boundary:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            // This is the Safe UI that shows UP INSTEAD of a blank screen
            return (
                <div className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center animate-fade-in">
                    <div className="bg-red-50 p-5 rounded-full mb-5 shadow-sm border border-red-100">
                        <AlertTriangle className="w-12 h-12 text-red-500" />
                    </div>
                    <h2 className="text-2xl font-black text-[#0A1B3F] mb-3 tracking-tight">System Interruption</h2>
                    <p className="text-gray-500 max-w-md mb-8 leading-relaxed">
                        We encountered an issue loading this section. This might be a temporary database connection issue or a timeout. 
                        Your session is still secure.
                    </p>
                    <button
                        onClick={() => window.location.reload()}
                        className="flex items-center gap-2 bg-[#0A1B3F] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#1a2b4f] transition-all shadow-md hover:shadow-lg"
                    >
                        <RefreshCcw className="w-5 h-5" /> Reload Page
                    </button>
                </div>
            );
        }

        return this.props.children; 
    }
}