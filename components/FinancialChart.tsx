import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { HistoricalDataPoint } from '../types';

interface FinancialChartProps {
    data: HistoricalDataPoint[];
    nodeLabel: string;
}

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-700 p-3 rounded-md shadow-lg">
                <p className="label text-sm text-gray-300">{`${label}`}</p>
                <p className="intro text-sm text-blue-400">{`Value : ${payload[0].value.toFixed(2)}`}</p>
            </div>
        );
    }
    return null;
};

export const FinancialChart: React.FC<FinancialChartProps> = ({ data, nodeLabel }) => {
    
    // Format Y-axis ticks to be more readable (e.g., 1000 -> 1k)
    const formatYAxis = (tickItem: number) => {
        if (tickItem > 1000000) {
            return `${(tickItem / 1000000).toFixed(1)}M`;
        }
        if (tickItem > 1000) {
            return `${(tickItem / 1000).toFixed(1)}K`;
        }
        return tickItem.toString();
    };

    return (
        <div className="w-full h-64 mt-2">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart
                    data={data}
                    margin={{
                        top: 5,
                        right: 20,
                        left: 0,
                        bottom: 5,
                    }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis 
                        dataKey="date" 
                        stroke="#94a3b8" 
                        tick={{ fontSize: 10 }} 
                        tickFormatter={(str) => {
                            // Format date from YYYY-MM-DD to Mon DD
                            const date = new Date(str + 'T00:00:00'); // Fix for timezone issues
                            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                        }}
                    />
                    <YAxis 
                        stroke="#94a3b8" 
                        tick={{ fontSize: 10 }}
                        tickFormatter={formatYAxis}
                        domain={['dataMin - 5', 'dataMax + 5']}
                        allowDataOverflow={true}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: '12px' }}/>
                    <Line 
                        type="monotone" 
                        dataKey="value" 
                        name={nodeLabel}
                        stroke="#38bdf8" 
                        strokeWidth={2} 
                        dot={{ r: 2, fill: '#38bdf8' }}
                        activeDot={{ r: 6, fill: '#38bdf8' }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};