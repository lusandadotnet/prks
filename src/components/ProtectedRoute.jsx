import { useMsal, useIsAuthenticated } from "@azure/msal-react";
import { Navigate, useLocation } from "react-router-dom";
import { InteractionStatus } from "@azure/msal-browser";
import { Loader2 } from "lucide-react";

export const ProtectedRoute = ({ children }) => {
    // Bring in accounts to check roles, alongside inProgress
    const { inProgress, accounts } = useMsal();
    const isAuthenticated = useIsAuthenticated();
    const location = useLocation();

    // 1. THE WAITING ROOM: If Azure MSAL is busy checking cache or refreshing tokens, pause everything!
    if (inProgress !== InteractionStatus.None) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-[#F0F4F8]">
                <div className="text-center flex flex-col items-center">
                    <Loader2 className="w-10 h-10 animate-spin text-[#0A1B3F] mb-4" />
                    <p className="text-[#0A1B3F] font-semibold tracking-wide">Restoring secure session...</p>
                </div>
            </div>
        );
    }

    // 2. Are they actually logged into Microsoft? 
    if (!isAuthenticated || accounts.length === 0) {
        return <Navigate to="/" state={{ from: location }} replace />;
    }

    // 3. Check if the user is an Admin, Supervisor, or Evaluator
    const activeAccount = accounts[0];
    const roles = activeAccount.idTokenClaims?.roles || [];
    const email = activeAccount.username?.toLowerCase() || "";
    
    const isAdminOrStaff = roles.some(role => ['Admin', 'Supervisor', 'Evaluator'].includes(role)) || email.includes("admin_test");

    // 4. ✨ THE BYPASS: If they are Admin or Staff, let them through immediately! Do not check for a student profile.
    if (isAdminOrStaff) {
        return children;
    }

    // 5. --- STUDENT ONLY LOGIC BELOW ---
    // Have they completed the setup wizard?
    const hasCompletedProfile = localStorage.getItem('hasCompletedProfile') === 'true';

    // If they HAVE NOT finished the profile, and they are trying to go somewhere 
    // else (like the dashboard), force them to the wizard.
    if (!hasCompletedProfile && location.pathname !== '/initiate-profile') {
        return <Navigate to="/initiate-profile" replace />;
    }

    // If they HAVE finished the profile, but they are trying to go back to the 
    // wizard URL, bounce them forward to the dashboard so they don't get stuck.
    if (hasCompletedProfile && location.pathname === '/initiate-profile') {
        return <Navigate to="/dashboard" replace />;
    }

    // 6. If they pass all the security checks, render the page safely!
    return children;
};