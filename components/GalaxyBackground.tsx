import React, { useRef, useEffect } from 'react';

export const GalaxyBackground = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = window.innerWidth;
        let height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;

        const stars: { x: number; y: number; z: number; size: number }[] = [];
        const numStars = 500;

        for (let i = 0; i < numStars; i++) {
            stars.push({
                x: Math.random() * width,
                y: Math.random() * height,
                z: Math.random() * width,
                size: Math.random() * 2 + 1,
            });
        }

        let animationFrameId: number;

        const draw = () => {
            if (!ctx) return;
            ctx.fillStyle = 'black';
            ctx.fillRect(0, 0, width, height);

            ctx.fillStyle = 'white';
            ctx.save();
            ctx.translate(width / 2, height / 2);

            for (let i = 0; i < numStars; i++) {
                const star = stars[i];
                star.z -= 2;
                if (star.z <= 0) {
                    star.z = width;
                }

                const k = 128.0 / star.z;
                const px = star.x * k + width / 2;
                const py = star.y * k + height / 2;

                if (px >= 0 && px <= width && py >= 0 && py <= height) {
                    const size = (1 - star.z / width) * 5;
                    // Fix: The arc radius must be non-negative. This prevents an error if z > width after a resize.
                    if (size > 0) {
                        ctx.beginPath();
                        ctx.arc((px - width / 2) * 1.5, (py - height / 2) * 1.5, size, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
            }

            ctx.restore();
            animationFrameId = requestAnimationFrame(draw);
        };

        draw();

        const handleResize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            if (canvas) {
                canvas.width = width;
                canvas.height = height;
            }
        };
        window.addEventListener('resize', handleResize);

        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    return <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full z-[-1]"></canvas>;
};
