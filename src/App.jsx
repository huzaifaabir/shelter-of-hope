
import { lazy, Suspense } from "react";
import abirLogo from "./assets/abir.png";

// Temporary payment lock. Set this to false after payment is received.
const SITE_LOCKED = import.meta.env.VITE_SITE_LOCKED === "true";

function PaymentPendingPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 20px",
        background: "radial-gradient(circle at 50% 35%, #24101b 0%, #100b12 48%, #09080c 100%)",
        color: "#fff",
        fontFamily: "inherit",
        textAlign: "center",
      }}
    >
      <section style={{ width: "100%", maxWidth: "560px" }}>
        <img
          src={abirLogo}
          alt="Abir"
          style={{
            display: "block",
            width: "min(190px, 55vw)",
            maxHeight: "150px",
            objectFit: "contain",
            margin: "0 auto 38px",
          }}
        />
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "9px",
            padding: "8px 14px",
            border: "1px solid rgba(255,255,255,.13)",
            borderRadius: "999px",
            background: "rgba(255,255,255,.05)",
            color: "#f3a8c3",
            fontSize: "12px",
            fontWeight: 700,
            letterSpacing: ".14em",
            textTransform: "uppercase",
          }}
        >
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#f05b91" }} />
          Payment Pending
        </div>
        <h1
          style={{
            margin: "24px 0 14px",
            fontSize: "clamp(30px, 6vw, 46px)",
            lineHeight: 1.12,
            fontWeight: 800,
            letterSpacing: "-.04em",
            color: "#FFFFFF",
          }}
        >
          Website Temporarily Unavailable
        </h1>
        <p
          style={{
            maxWidth: "460px",
            margin: "0 auto",
            color: "rgba(255,255,255,.68)",
            fontSize: "16px",
            lineHeight: 1.8,
          }}
        >
          This website is currently unavailable because the outstanding project payment has not been received.
          Access will be restored once the payment is completed.
        </p>
        <div
          style={{
            width: "54px",
            height: "3px",
            margin: "34px auto 0",
            borderRadius: "99px",
            background: "linear-gradient(90deg, #ff236d, #9b003c)",
          }}
        />
        <p style={{ margin: "18px 0 0", color: "rgba(255,255,255,.38)", fontSize: "12px", letterSpacing: ".04em" }}>
          Designed &amp; developed by Abir
        </p>
      </section>
    </main>
  );
}


import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { Loading } from "./components/Feedback";
import { RequireAuth, RequireStaff } from "./components/Guards";

import Home from "./pages/Home";
const About = lazy(() => import("./pages/About"));
const Donors = lazy(() => import("./pages/Donors"));
const AuthPage = lazy(() => import("./pages/AuthPage"));

// Code-split everything that isn't on the landing path
const DonorDetails = lazy(() => import("./pages/DonorDetails"));
const BecomeDonor = lazy(() => import("./pages/BecomeDonor"));
const Profile = lazy(() => import("./pages/Profile"));

const MissingChildren = lazy(() =>
  import("./pages/MissingChildren").then((m) => ({
    default: m.MissingChildren,
  }))
);

const MissingChildDetails = lazy(() =>
  import("./pages/MissingChildren").then((m) => ({
    default: m.MissingChildDetails,
  }))
);

const Emergency = lazy(() =>
  import("./pages/Simple").then((m) => ({ default: m.Emergency }))
);

const Complaints = lazy(() =>
  import("./pages/Simple").then((m) => ({ default: m.Complaints }))
);

const NotFound = lazy(() =>
  import("./pages/Simple").then((m) => ({ default: m.NotFound }))
);

const Contact = lazy(() =>
  import("./pages/Simple").then((m) => ({ default: m.Contact }))
);

const AdminLogin = lazy(() => import("./admin/AdminLogin"));
const AdminLayout = lazy(() => import("./admin/AdminLayout"));
const Dashboard = lazy(() => import("./admin/Dashboard"));
const AdminDonors = lazy(() => import("./admin/Donors"));
const TeamMembers = lazy(() => import("./admin/TeamMembers"));
const Users = lazy(() => import("./admin/Users"));
const AdminHero = lazy(() => import("./admin/Hero"));
const AdminMissing = lazy(() => import("./admin/MissingChildren"));
const Cases = lazy(() => import("./admin/Cases"));

const AboutEditor = lazy(() =>
  import("./admin/ContentEditor").then((m) => ({
    default: m.AboutEditor,
  }))
);

const Settings = lazy(() =>
  import("./admin/ContentEditor").then((m) => ({
    default: m.Settings,
  }))
);

function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-[200] focus:rounded focus:bg-white focus:px-3 focus:py-2"
      >
        মূল কনটেন্টে যান
      </a>

      <Header />

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

export default function App() {
  if (SITE_LOCKED) return <PaymentPendingPage />;

  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        {/* Public website */}
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="donors" element={<Donors />} />
          <Route path="donor/:id" element={<DonorDetails />} />
          <Route path="be-a-donor" element={<BecomeDonor />} />

          {/* Missing persons */}
          <Route path="missing" element={<MissingChildren />} />
          <Route path="missing/:id" element={<MissingChildDetails />} />

          <Route path="emergency" element={<Emergency />} />
          <Route path="complaints" element={<Complaints />} />
          <Route path="contact" element={<Contact />} />
          <Route path="login" element={<AuthPage mode="login" />} />
          <Route path="register" element={<AuthPage mode="register" />} />

          <Route
            path="profile"
            element={
              <RequireAuth>
                <Profile />
              </RequireAuth>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Admin login */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Admin panel */}
        <Route
          path="/admin"
          element={
            <RequireStaff>
              <AdminLayout />
            </RequireStaff>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="donors" element={<AdminDonors />} />
          <Route path="hero" element={<AdminHero />} />
          <Route path="homepage" element={<AboutEditor />} />
          <Route path="team-members" element={<TeamMembers />} />

          <Route
            path="content"
            element={<Navigate to="/admin/homepage" replace />}
          />

          {/* Updated admin URL */}
          <Route path="missing" element={<AdminMissing />} />

          <Route
            path="emergency"
            element={<Cases kind="emergency" />}
          />

          <Route
            path="complaints"
            element={<Cases kind="complaint" />}
          />

          <Route
            path="contact"
            element={<Cases kind="contact" />}
          />

          <Route
            path="messages"
            element={<Navigate to="/admin/contact" replace />}
          />

          <Route
            path="users"
            element={
              <RequireStaff administratorOnly>
                <Users />
              </RequireStaff>
            }
          />

          <Route
            path="settings"
            element={
              <RequireStaff administratorOnly>
                <Settings />
              </RequireStaff>
            }
          />
        </Route>
      </Routes>
    </Suspense>
  );
}
