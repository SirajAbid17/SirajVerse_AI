import React, { lazy, Suspense, useContext } from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import "./App.css";
import { Userdatacontext } from "./Context/UserContext";

const Home = lazy(() => import("./components/Home"));
const Refresh = lazy(() => import("./components/Refresh"));
const ThanksPost = lazy(() => import("./components/ThanksPost"));
const Notify = lazy(() => import("./components/Notify"));
const ViewProfile = lazy(() => import("./components/Viewprofile"));
const Userposts = lazy(() => import("./components/Userposts"));
const Mynetwork = lazy(() => import("./components/Mynetwork"));
const QuickLinks = lazy(() => import("./components/QuickLinks"));
const Editprofile = lazy(() => import("./components/Editprofile"));
const Signup = lazy(() => import("./components/Signup"));
const Login = lazy(() => import("./components/Login"));
const Jobs = lazy(() => import("./components/Jobs"));
const Message = lazy(() => import("./components/Message"));
const AddFavourite = lazy(() => import("./components/AddFavourite"));

function PageLoader() {
  return (
    <div className="app-loader">
      <div className="app-loader-spinner"></div>
      <p>Loading...</p>
    </div>
  );
}

function App() {
  const { userdata, authLoading } = useContext(Userdatacontext);

  if (authLoading) return <PageLoader />;

  const priv = (page) => (userdata ? page : <Navigate to="/login" replace />);
  const guest = (page) => (!userdata ? page : <Navigate to="/" replace />);

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={priv(<Home />)} />
        <Route path="/signup" element={guest(<Signup />)} />
        <Route path="/login" element={guest(<Login />)} />
        <Route path="/Welcome" element={<Refresh />} />
        <Route path="/quicklinks" element={<QuickLinks />} />
        <Route path="/postsend" element={priv(<ThanksPost />)} />
        <Route path="/notify" element={priv(<Notify />)} />
        <Route path="/profile" element={priv(<ViewProfile />)} />
        <Route path="/profile/:id" element={priv(<ViewProfile />)} />
        <Route path="/editprofile" element={priv(<Editprofile />)} />
        <Route path="/userpost" element={priv(<Userposts />)} />
        <Route path="/network" element={priv(<Mynetwork />)} />
        <Route path="/jobs" element={priv(<Jobs />)} />
        <Route path="/message" element={priv(<Message />)} />
        <Route path="/saved" element={priv(<AddFavourite />)} />
        <Route path="*" element={<Navigate to={userdata ? "/" : "/login"} replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;