import React from 'react';
import type { RatingAttributes } from '../types';

interface RatingNodeContentProps {
    attributes: RatingAttributes;
}

const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
        x: centerX + (radius * Math.cos(angleInRadians)),
        y: centerY + (radius * Math.sin(angleInRadians))
    };
};

const describeArc = (x: number, y: number, radius: number, startAngle: number, endAngle: number) => {
    const start = polarToCartesian(x, y, radius, endAngle);
    const end = polarToCartesian(x, y, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    const d = [
        "M", start.x, start.y,
        "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y
    ].join(" ");
    return d;
};


export const RatingNodeContent: React.FC<RatingNodeContentProps> = ({ attributes }) => {
    const { ratingValue, ratingScale, qualitativeRating } = attributes;
    const percentage = (ratingValue / ratingScale) * 100;
    const angle = (percentage / 100) * 360;

    const size = 100;
    const strokeWidth = 10;
    const radius = (size - strokeWidth) / 2;
    const center = size / 2;

    const ratingColor = percentage > 75 ? 'text-green-400' : percentage > 50 ? 'text-yellow-400' : percentage > 25 ? 'text-orange-400' : 'text-red-400';

    return (
        <div className="w-full h-full flex flex-col items-center justify-center p-2 pt-5">
            <div className="relative w-24 h-24">
                 <svg className="w-full h-full" viewBox={`0 0 ${size} ${size}`}>
                    <circle
                        cx={center}
                        cy={center}
                        r={radius}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={strokeWidth}
                        className="text-slate-700"
                    />
                    <path
                        d={describeArc(center, center, radius, 0, angle)}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={strokeWidth}
                        strokeLinecap="round"
                        className={`${ratingColor} transition-all duration-500 ease-in-out`}
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                     <span className={`text-xl font-bold ${ratingColor}`}>
                        {ratingValue}
                    </span>
                    <span className="text-xs text-gray-400">/ {ratingScale}</span>
                </div>
            </div>
            <div className={`mt-2 text-sm font-bold uppercase ${ratingColor}`}>
                {qualitativeRating}
            </div>
        </div>
    );
};