import { useCallback, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';

export default function useViewTransition(reduced) {
    const running = useRef(null);
    useEffect(() => () => {
        running.current?.skipTransition();
        delete document.documentElement.dataset.nativeMotion;
        delete document.documentElement.dataset.uiTransition;
    }, []);

    return useCallback((update, type = 'page') => {
        running.current?.skipTransition();
        const reduceMotion = reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduceMotion || !document.startViewTransition || document.visibilityState === 'hidden') {
            update();
            return Promise.resolve();
        }

        document.documentElement.dataset.nativeMotion = 'true';
        document.documentElement.dataset.uiTransition = type;
        const transition = document.startViewTransition(() => flushSync(update));
        running.current = transition;
        // A skipped visual transition must still commit its state update.
        transition.ready.catch(() => {});
        transition.finished.catch(() => {}).then(() => {
            if (running.current === transition) {
                running.current = null;
                delete document.documentElement.dataset.uiTransition;
            }
        });
        return transition.updateCallbackDone;
    }, [reduced]);
}
