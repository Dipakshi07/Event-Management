
import { Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "../Components/ProtectedRoute";

import Navbar from "../Components/Navbar";
import Sidebar from "../Components/Sidebar";
import Footer from "../Components/Footer";

import "./AppRoutes.css";

// AUTHENTICATION
import Login from "../pages/Authentication/Login";
import Signup from "../pages/Authentication/Signup";

// DASHBOARD
import Dashboard from "../pages/Dashboard/Dashboard";
import Overview from "../pages/Dashboard/Overview";
import Profile from "../pages/Dashboard/Profile";

// EVENTS
import EventsList from "../pages/Events/EventsList";
import CreateEvent from "../pages/Events/CreateEvent";
import EditEvent from "../pages/Events/EditEvent";
import EventDetails from "../pages/Events/EventDetails";
import EventAnalytics from "../pages/Events/EventAnalytics";
import Participants from "../pages/Events/Participants";

// LANDING PAGE BUILDER
import LandingPageEditor from "../pages/LandingPageBuilder/LandingPageEditor";
import TemplateSelector from "../pages/LandingPageBuilder/TemplateSelector";
import SectionManager from "../pages/LandingPageBuilder/SectionManager";
import SectionEditor from "../pages/LandingPageBuilder/SectionEditor";
import ThemeCustomizer from "../pages/LandingPageBuilder/ThemeCustomizer";
import LandingPagePreview from "../pages/LandingPageBuilder/LandingPagePreview";

// REGISTRATION BUILDER
import FormBuilder from "../pages/RegistrationBuilder/FormBuilder";
import FieldList from "../pages/RegistrationBuilder/FieldList";
import FieldEditor from "../pages/RegistrationBuilder/FieldEditor";
import FieldOptions from "../pages/RegistrationBuilder/FieldOptions";

// TICKETS
import TicketManager from "../pages/Tickets/TicketManager";
import TicketForm from "../pages/Tickets/TicketForm";

// PUBLIC EVENT
import PublicEventPage from "../pages/Public/PublicEventPage";
import RegistrationSuccess from "../pages/Public/RegistrationSuccess";

// ADMIN
import AdminLogin from "../pages/Admin/AdminLogin";
import AdminDashboard from "../pages/Admin/AdminDashboard";
import Organizations from "../pages/Admin/Organizations";
import AllEvents from "../pages/Admin/AllEvents";

function DashboardLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />

      <div className="app-main">
        <Navbar />

        <main className="app-content">
          <div className="app-content-inner">
            {children}
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}

function ProtectedLayout({ children }) {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        {children}
      </DashboardLayout>
    </ProtectedRoute>
  );
}

function AdminProtectedLayout({ children }) {
  return (
    <ProtectedRoute adminOnly>
      {children}
    </ProtectedRoute>
  );
}

function AppRoutes() {
  return (
    <Routes>
      {/* AUTHENTICATION */}
      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/signup"
        element={<Signup />}
      />

      {/* PUBLIC EVENT PAGE */}
      {/* Example: /event/annual-tech-conference */}
      <Route
         path="/public-event/:eventId"
         element={<PublicEventPage />}
      />

      {/* PUBLIC REGISTRATION SUCCESS */}
      <Route
        path="/registration-success/:registrationId"
        element={<RegistrationSuccess />}
      />

      {/* LANDING PAGE PREVIEW */}
      <Route
        path="/landing-preview"
        element={
          <ProtectedLayout>
            <LandingPagePreview />
          </ProtectedLayout>
        }
      />

      {/* DASHBOARD */}
      <Route
        path="/dashboard"
        element={
          <ProtectedLayout>
            <Dashboard />
          </ProtectedLayout>
        }
      />

      <Route
        path="/dashboard/overview"
        element={
          <ProtectedLayout>
            <Overview />
          </ProtectedLayout>
        }
      />

      <Route
        path="/dashboard/profile"
        element={
          <ProtectedLayout>
            <Profile />
          </ProtectedLayout>
        }
      />

      <Route
        path="/analytics"
        element={
          <ProtectedLayout>
            <Navigate
              to="/dashboard/overview"
              replace
            />
          </ProtectedLayout>
        }
      />

      {/* EVENT MANAGEMENT */}
      <Route
        path="/events"
        element={
          <ProtectedLayout>
            <EventsList />
          </ProtectedLayout>
        }
      />

      <Route
        path="/events/create"
        element={
          <ProtectedLayout>
            <CreateEvent />
          </ProtectedLayout>
        }
      />

      <Route
        path="/events/:eventId/edit"
        element={
          <ProtectedLayout>
            <EditEvent />
          </ProtectedLayout>
        }
      />

      <Route
        path="/events/:eventId/analytics"
        element={
          <ProtectedLayout>
            <EventAnalytics />
          </ProtectedLayout>
        }
      />

      <Route
        path="/events/:eventId/participants"
        element={
          <ProtectedLayout>
            <Participants />
          </ProtectedLayout>
        }
      />

      <Route
        path="/events/:eventId"
        element={
          <ProtectedLayout>
            <EventDetails />
          </ProtectedLayout>
        }
      />

      {/* LANDING PAGE BUILDER */}
      <Route
        path="/events/:eventId/landing-page"
        element={
          <ProtectedLayout>
            <LandingPageEditor />
          </ProtectedLayout>
        }
      />

      <Route
        path="/events/:eventId/landing-page/templates"
        element={
          <ProtectedLayout>
            <TemplateSelector />
          </ProtectedLayout>
        }
      />

      <Route
        path="/events/:eventId/landing-page/sections"
        element={
          <ProtectedLayout>
            <SectionManager />
          </ProtectedLayout>
        }
      />

      <Route
        path="/events/:eventId/landing-page/sections/edit"
        element={
          <ProtectedLayout>
            <SectionEditor />
          </ProtectedLayout>
        }
      />

      <Route
        path="/events/:eventId/landing-page/theme"
        element={
          <ProtectedLayout>
            <ThemeCustomizer />
          </ProtectedLayout>
        }
      />

      {/* REGISTRATION FORM BUILDER */}
      <Route
        path="/events/:eventId/registration-form"
        element={
          <ProtectedLayout>
            <FormBuilder />
          </ProtectedLayout>
        }
      />

      <Route
        path="/events/:eventId/registration-form/fields"
        element={
          <ProtectedLayout>
            <FieldList />
          </ProtectedLayout>
        }
      />

      <Route
        path="/events/:eventId/registration-form/fields/edit"
        element={
          <ProtectedLayout>
            <FieldEditor />
          </ProtectedLayout>
        }
      />

      <Route
        path="/events/:eventId/registration-form/fields/options"
        element={
          <ProtectedLayout>
            <FieldOptions />
          </ProtectedLayout>
        }
      />

      {/* TICKETS */}
      <Route
        path="/events/:eventId/tickets"
        element={
          <ProtectedLayout>
            <TicketManager />
          </ProtectedLayout>
        }
      />

      <Route
        path="/events/:eventId/tickets/create"
        element={
          <ProtectedLayout>
            <TicketForm />
          </ProtectedLayout>
        }
      />

      <Route
        path="/events/:eventId/tickets/edit/:ticketId"
        element={
          <ProtectedLayout>
            <TicketForm />
          </ProtectedLayout>
        }
      />

      {/* PARTICIPANTS */}
      <Route
        path="/participants"
        element={
          <ProtectedLayout>
            <Participants />
          </ProtectedLayout>
        }
      />

      <Route
        path="/registrations"
        element={
          <Navigate
            to="/participants"
            replace
          />
        }
      />

      {/* ADMIN */}
      <Route
        path="/admin"
        element={
          <Navigate
            to="/admin/login"
            replace
          />
        }
      />

      <Route
        path="/admin/login"
        element={<AdminLogin />}
      />

      <Route
        path="/admin/dashboard"
        element={
          <AdminProtectedLayout>
            <AdminDashboard />
          </AdminProtectedLayout>
        }
      />

      <Route
        path="/admin/events"
        element={
          <AdminProtectedLayout>
            <AllEvents />
          </AdminProtectedLayout>
        }
      />

      <Route
        path="/admin/organizations"
        element={
          <AdminProtectedLayout>
            <Organizations />
          </AdminProtectedLayout>
        }
      />

      {/* FALLBACK */}
      <Route
        path="*"
        element={<Navigate to="/login" replace />}
      />
    </Routes>
  );
}

export default AppRoutes;
