import { useEffect, useRef } from 'react';
import { useMsal } from '@azure/msal-react';

export const useIdleTimeout = (timeoutMinutes = 30) => {
    const { instance } = useMsal();
    const timerRef = useRef(null);

    const logoutUser = () => {
        console.log("User idle for too long. Safeguarding session...");
        // Clear your local application persistence
        localStorage.clear();
        // Trigger secure MSAL logout redirection
        instance.logoutRedirect({
            postLogoutRedirectUri: "/",
        });
    };

    const resetTimer = () => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }
        // Set the timer for 30 minutes (30 * 60 * 1000 ms)
        timerRef.current = setTimeout(logoutUser, timeoutMinutes * 60 * 1000);
    };

    useEffect(() => {
        // Events that show the student is actively interacting with the system
        const activityEvents = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'];

        // Initialize the timer on mount
        resetTimer();

        // Attach event listeners to reset the timer on activity
        activityEvents.forEach(event => {
            window.addEventListener(event, resetTimer);
        });

        // Cleanup function to remove listeners and clear remaining timers
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
            activityEvents.forEach(event => {
                window.removeEventListener(event, resetTimer);
            });
        };
    }, [instance]);

    return null;
};