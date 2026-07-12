import { loginRequest } from "../auth/msalConfig";

const BASE_URL = "https://localhost:7219";

export const fetchWithToken = async (instance, endpoint, options = {}) => {
    const activeAccount = instance.getActiveAccount() || instance.getAllAccounts()[0];
    
    if (!activeAccount) {
        throw new Error("No active account found. Please log in.");
    }

    try {
        const response = await instance.acquireTokenSilent({
            ...loginRequest,
            account: activeAccount
        });

        const headers = new Headers(options.headers || {});
        
        //  send the 'idToken' instead of the 'accessToken'
        // The idToken is ALWAYS a perfectly formatted JWT (with dots!)
        headers.append("Authorization", `Bearer ${response.idToken}`);
        
        if (!headers.has("Content-Type") && options.body && typeof options.body === 'string') {
            headers.append("Content-Type", "application/json");
        }

        return await fetch(`${BASE_URL}${endpoint}`, {
            ...options,
            headers
        });

    } catch (error) {

        if (error.name === 'InteractionRequiredAuthError') {
        // Force the user to re-login interactively instead of looping silently
        instance.loginRedirect(loginRequest);
        }
        console.error("API fetch failed:", error);
        throw error; 
    }
};