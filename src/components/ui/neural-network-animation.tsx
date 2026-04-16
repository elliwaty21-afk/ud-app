'use client'

import React, { useRef, useEffect } from 'react';

// A simple class to represent a particle
class Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;

  constructor(x: number, y: number, size: number, speedX: number, speedY: number) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.speedX = speedX;
    this.speedY = speedY;
  }

  // Method to update particle's position
  update(canvasWidth: number, canvasHeight: number) {
    this.x += this.speedX;
    this.y += this.speedY;

    // Bounce off the edges
    if (this.x < 0 || this.x > canvasWidth) this.speedX *= -1;
    if (this.y < 0 || this.y > canvasHeight) this.speedY *= -1;
  }

  // Method to draw a particle
  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

const NeuralNetworkAnimation = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const parent = canvas.parentElement;
    if (!parent) return;

    const resizeCanvas = () => {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
        particlesRef.current = []; // Reset particles on resize
        const numberOfParticles = (canvas.width * canvas.height) / 9000;

        for (let i = 0; i < numberOfParticles; i++) {
            const size = Math.random() * 1.5 + 1;
            const x = Math.random() * (canvas.width - size * 2) + size;
            const y = Math.random() * (canvas.height - size * 2) + size;
            const speedX = (Math.random() * 0.5 - 0.25); // Slower speed
            const speedY = (Math.random() * 0.5 - 0.25); // Slower speed
            particlesRef.current.push(new Particle(x, y, size, speedX, speedY));
        }
    };

    const connect = () => {
        let opacityValue = 1;
        for (let a = 0; a < particlesRef.current.length; a++) {
            for (let b = a; b < particlesRef.current.length; b++) {
                const dx = particlesRef.current[a].x - particlesRef.current[b].x;
                const dy = particlesRef.current[a].y - particlesRef.current[b].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 100) { // Connection distance
                    opacityValue = 1 - (distance / 100);
                    ctx.strokeStyle = `rgba(255, 255, 255, ${opacityValue})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particlesRef.current[a].x, particlesRef.current[a].y);
                    ctx.lineTo(particlesRef.current[b].x, particlesRef.current[b].y);
                    ctx.stroke();
                }
            }
        }
    };

    const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particlesRef.current.forEach(p => {
            p.update(canvas.width, canvas.height);
            p.draw(ctx);
        });
        connect();
        animationFrameId = requestAnimationFrame(animate);
    };

    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(parent);
    
    resizeCanvas();
    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.unobserve(parent);
    };
  }, []);

  return <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />;
};

export default NeuralNetworkAnimation;
