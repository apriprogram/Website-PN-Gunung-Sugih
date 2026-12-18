import { useEffect, useRef } from 'react';

type Particle = { x: number; y: number; dx: number; dy: number; r: number };

/**
 * Latar animasi jaringan titik & garis merah (diadaptasi dari aplikasi ABADI) untuk hero.
 * Dimasker gradasi: transparan di atas, makin terlihat ke bawah. Berhenti saat hero tidak terlihat,
 * dan digambar statis bila pengguna memilih kurangi animasi / fitur "Hentikan animasi".
 */
export function HeroNetwork() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        // HP: resolusi canvas dibatasi agar tiap frame jauh lebih ringan (garis tipis tetap tajam).
        const dpr = Math.min(window.devicePixelRatio || 1, window.matchMedia('(pointer: coarse)').matches ? 1.25 : 1.5);
        let w = 0;
        let h = 0;
        let particles: Particle[] = [];
        let frame = 0;
        let visible = true;
        const mouse = { x: -9999, y: -9999, radius: 110 };
        const reduced = () =>
            window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-stopAnimation');

        const init = () => {
            const rect = canvas.getBoundingClientRect();
            w = rect.width;
            h = rect.height;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const count = Math.min(w < 768 ? 28 : 60, Math.round((w * h) / 16000));
            particles = Array.from({ length: count }, () => ({
                x: Math.random() * w,
                y: Math.random() * h,
                dx: Math.random() * 1.2 - 0.6,
                dy: Math.random() * 1.2 - 0.6,
                r: Math.random() * 1.6 + 0.8,
            }));
        };

        const draw = (move: boolean) => {
            ctx.clearRect(0, 0, w, h);
            const maxDist = Math.min(150, (w / 9) * 1.2);
            const maxSq = maxDist * maxDist;
            for (const p of particles) {
                if (move) {
                    if (p.x > w || p.x < 0) p.dx = -p.dx;
                    if (p.y > h || p.y < 0) p.dy = -p.dy;
                    const mx = mouse.x - p.x;
                    const my = mouse.y - p.y;
                    if (mx * mx + my * my < mouse.radius * mouse.radius) {
                        p.x -= Math.sign(mx) * 2;
                        p.y -= Math.sign(my) * 2;
                    }
                    p.x += p.dx;
                    p.y += p.dy;
                }
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = 'rgb(255 70 55 / .9)';
                ctx.fill();
            }
            ctx.lineWidth = 0.8;
            for (let a = 0; a < particles.length; a++) {
                for (let b = a + 1; b < particles.length; b++) {
                    const x = particles[a].x - particles[b].x;
                    const y = particles[a].y - particles[b].y;
                    const d = x * x + y * y;
                    if (d < maxSq) {
                        ctx.strokeStyle = `rgb(255 70 55 / ${(1 - d / maxSq) * 0.7})`;
                        ctx.beginPath();
                        ctx.moveTo(particles[a].x, particles[a].y);
                        ctx.lineTo(particles[b].x, particles[b].y);
                        ctx.stroke();
                    }
                }
            }
        };

        let lastTime = 0;
        const loop = (now = performance.now()) => {
            cancelAnimationFrame(frame);
            if (!visible || document.hidden) return;
            if (reduced()) {
                draw(false);
                return;
            }
            // Dibatasi ±30 fps agar ringan.
            if (now - lastTime >= 32) {
                lastTime = now;
                draw(true);
            }
            frame = requestAnimationFrame(loop);
        };

        init();
        loop();

        const onResize = () => {
            init();
            loop();
        };
        const onMove = (e: PointerEvent) => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        };
        const onLeave = () => {
            mouse.x = mouse.y = -9999;
        };
        const io = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            loop();
        });
        io.observe(canvas);
        const ro = new ResizeObserver(onResize);
        ro.observe(canvas);
        const section = canvas.parentElement;
        section?.addEventListener('pointermove', onMove, { passive: true });
        section?.addEventListener('pointerleave', onLeave);
        const onVisibility = () => loop();
        document.addEventListener('visibilitychange', onVisibility);

        return () => {
            cancelAnimationFrame(frame);
            io.disconnect();
            ro.disconnect();
            section?.removeEventListener('pointermove', onMove);
            section?.removeEventListener('pointerleave', onLeave);
            document.removeEventListener('visibilitychange', onVisibility);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 size-full [mask-image:linear-gradient(to_bottom,rgb(0_0_0/.55)_0%,#000_100%)] sm:[mask-image:linear-gradient(to_bottom,transparent_0%,transparent_35%,rgb(0_0_0/.55)_65%,#000_100%)]"
        />
    );
}
