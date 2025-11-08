import React from 'react';

export const Logo = ({ className }: { className?: string }) => {
    return (
        <svg
            viewBox="0 0 400 120"
            className={className || "w-auto h-12"}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <ellipse
                cx="200"
                cy="60"
                rx="190"
                ry="50"
                stroke="white"
                strokeWidth="1.5"
            />
            <text
                x="50%"
                y="50%"
                dominantBaseline="middle"
                textAnchor="middle"
                fontFamily="'Playfair Display', serif"
                fontSize="64"
                fontWeight="600"
                fill="white"
                fontStyle="italic"
            >
                Node.
            </text>
            <text
                x="50%"
                y="80%"
                dominantBaseline="middle"
                textAnchor="middle"
                fontFamily="'Poppins', sans-serif"
                fontSize="12"
                fontWeight="400"
                fill="white"
                letterSpacing="0.2em"
            >
                CONNECT, CURATE, CREATE
            </text>
        </svg>
    );
};