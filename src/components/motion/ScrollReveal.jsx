import { useLayoutEffect, useRef } from 'react';
import { useReducedMotion } from './motion';

export default function ScrollReveal({ children, delay = 0 }) {
    const elementRef = useRef(null);
    const revealed = useRef(false);
    const reduced = useReducedMotion();
    useLayoutEffect(() => {
        const element = elementRef.current;
        if (reduced || revealed.current || document.documentElement.dataset.uiTransition || !('IntersectionObserver' in window)) {
            revealed.current = true;
            return;
        }
        // Arm before paint so visible content never resets to transparent later.
        element.dataset.reveal = 'pending';
        const observer = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) {
                revealed.current = true;
                element.dataset.reveal = 'visible';
                observer.disconnect();
            }
        }, { threshold: 0 });
        observer.observe(element);
        return () => { observer.disconnect(); delete element.dataset.reveal; };
    }, [reduced]);
    return <div ref={elementRef} className="scroll-reveal h-full" style={{ '--reveal-delay': `${Math.max(0, Math.min(delay, 180))}ms` }}>{children}</div>;
}
