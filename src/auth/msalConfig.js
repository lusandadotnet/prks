export const msalConfig = {
    auth: {
        clientId: "7f97748b-705c-4d09-90ed-0710bf089ee5", 
        authority: "https://login.microsoftonline.com/common",
        redirectUri: "http://localhost:5173", 
    },
    cache: {
        cacheLocation: "sessionStorage",
        storeAuthStateInCookie: false,
    }
};

export const loginRequest = {
   scopes: ["User.Read"],
    prompt: "select_account"
};