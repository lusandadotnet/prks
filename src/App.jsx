import { PublicClientApplication } from "@azure/msal-browser";
import { MsalProvider } from "@azure/msal-react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { msalConfig } from "./auth/msalConfig";

// Pages & Components
import { LoginPage } from "./components/Login/LoginPage";
import { ProfileWizard } from "./components/Profile/ProfileWizard";
import { StudentDashboard } from "./pages/StudentDashboard";
import { EthicsSubmission } from './pages/EthicsSubmission';
import { CommitteeReview } from "./pages/CommitteReview";
import { StudentProgress } from './pages/StudentProgress';
import { SettingsPageAdmin } from "./pages/Admin/SettingsPageAdmin";
import { SettingsPage } from './pages/SettingsPage';
import { AdminDashboard } from './pages/Admin/AdminDashboard';
import { StaffDashboard } from "./pages/staff/StaffDashboard";
import { SupervisorManagement } from "./pages/Admin/SupervisorManagement";
import { StudentManagement } from './pages/Admin/StudentManagement'; 
import { EvaluatorManagement } from "./pages/Admin/EvaluatorManagement";
import { AssignSupervisor } from "./pages/Admin/AssignSupervisor";
import { MeosTracking } from './pages/MeosTracking';
import { MessageInbox } from "./pages/Admin/MessageInbox";

// Layouts & Security
import { ProtectedRoute } from "./components/ProtectedRoute";
import { StaffLayout } from "./components/Layout/StaffLayout"; 
// UI Elements
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const msalInstance = new PublicClientApplication(msalConfig);

function App() {
  return (
    <MsalProvider instance={msalInstance}>
      <BrowserRouter>

        <ToastContainer 
            position="top-right"
            autoClose={2500}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="colored" 
            style={{ zIndex: 9999 }}
        />
        
        <Routes>
          {/* Public Route - Anyone can see the login page */}
          <Route path="/" element={<LoginPage />} />
        
          <Route 
            path="/initiate-profile" 
            element={
              <ProtectedRoute>
                <ProfileWizard />
              </ProtectedRoute>
            } 
          />

          {/* --- STUDENT ROUTES --- */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <StudentDashboard />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/submit-ethics"
            element={
              <ProtectedRoute>
                <EthicsSubmission />
              </ProtectedRoute>
            }
          />

          <Route 
            path="/meos-tracking"
            element={
              <ProtectedRoute>
                <MeosTracking />
              </ProtectedRoute>
            }
          />

          <Route
            path="/committee-review"
            element={
              <ProtectedRoute>
                <CommitteeReview/>
              </ProtectedRoute>
            }
            />

          <Route 
            path="/progress"
            element={
              <ProtectedRoute>
                <StudentProgress />
              </ProtectedRoute>
            }
          />
          
          <Route 
           path="/settings"
           element={
           <ProtectedRoute>
            <SettingsPage />
           </ProtectedRoute>
         }
        />

          {/* --- ADMIN ROUTES --- */}
          <Route 
            path="/admin/dashboard"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route 
            path="/admin/students"
            element={
              <ProtectedRoute>
                <StudentManagement />
              </ProtectedRoute>
            }
          />

          <Route 
            path="/admin/supervisors"
            element={
              <ProtectedRoute>
                <SupervisorManagement />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/admin/evaluators"
            element={
              <ProtectedRoute>
                <EvaluatorManagement />
              </ProtectedRoute>
            }
          />

          <Route 
            path="/admin/assign"
            element={
              <ProtectedRoute>
                <AssignSupervisor />
              </ProtectedRoute>
            }
          />

          <Route 
            path="/admin/settings" 
            element={
            <ProtectedRoute>
              <SettingsPageAdmin />
            </ProtectedRoute>
          } 
          />

          <Route 
            path="/admin/messages" 
            element={
            <ProtectedRoute>
              <MessageInbox />
            </ProtectedRoute>
          } 
          />

          {/* --- STAFF ROUTES (Wrapped in StaffLayout) --- */}
          <Route element={<ProtectedRoute><StaffLayout /></ProtectedRoute>}>
              
              {/* Note the path change from /supervisor/dashboard to /staff/dashboard */}
              <Route path="/staff/dashboard" element={<StaffDashboard />} />
              
              {/* add future staff pages here so they all get the sidebar! */}
              {/* <Route path="/staff/students" element={<StaffStudentView />} /> */}
              
          </Route>

        </Routes>
      </BrowserRouter>
    </MsalProvider>
  );
}

export default App;