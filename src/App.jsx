import React, { Suspense, lazy, useState, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import "./i18n.js";

import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";

import Main from "./pages/Main.jsx";

const Auth = lazy(() => import("./pages/Auth.jsx"));
const ResultOfTest = lazy(() => import("./pages/ResultOfTest.jsx"));
const Roommates = lazy(() => import("./pages/Roommates.jsx"));
const Profile = lazy(() => import("./pages/Profile.jsx"));
const Test = lazy(() => import("./pages/Test.jsx"));
const FAQ = lazy(() => import("./pages/FAQ.jsx"));
const AboutUs = lazy(() => import("./pages/AboutUs.jsx"));
const Chat = lazy(() => import("./pages/Chat.jsx"));
const ResetPass = lazy(() => import("./pages/ResetPass.jsx"));
const Author = lazy(() => import("./pages/Author"));

import "./css/index.css";

function App() {
  const location = useLocation();

  const hideHFRoutes = [
    "/test",
    "/resultoftest",
    "/login",
    "/regist",
    "/resetpass",
  ];

  const hideFooterRoutes = [
    ...hideHFRoutes,
    '/chat'
  ]
  const shouldShowHeader = !hideHFRoutes.includes(
    location.pathname.toLowerCase(),
  );

  const shouldShowFooter = !hideFooterRoutes.includes(
    location.pathname.toLowerCase(),
  );

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [userAnswers, setUserAnswers] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        try {
          const userDoc = await getDoc(doc(db, "users", currentUser.uid));
          if (userDoc.exists() && userDoc.data().answers) {
            setUserAnswers(userDoc.data().answers);
          }
        } catch (error) {
          console.error("Помилка завантаження відповідей:", error);
        }
      } else {
        setUserAnswers(null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const authRequiredRoutes = ["/profile", "/roommates", "/chat"];
  if (loading && authRequiredRoutes.includes(location.pathname.toLowerCase())) {
    return null;
  }

  return (
    <div className="App">
      {shouldShowHeader && <Header user={user} />}

      <Suspense fallback={<div className="min-h-screen bg-page" />}>
        <Routes>
        <Route path="/" element={<Main user={user} />} />
        <Route path="/author" element={<Author />} />

        <Route path="/login" element={<Auth goal="log" user={user} />} />
        <Route path="/regist" element={<Auth goal="reg" user={user} />} />
        <Route path="/resetPass" element={<ResetPass />} />
        <Route
          path="/profile"
          element={<Profile user={user} userAnswers={userAnswers} />}
        />

        <Route path="/test" element={<Test user={user} />} />
        <Route path="/resultoftest" element={<ResultOfTest user={user} />} />

        <Route
          path="/roommates"
          element={<Roommates userAnswers={userAnswers} user={user} />}
        />

        <Route path="/faq" element={<FAQ user={user} />} />
        <Route path="/aboutus" element={<AboutUs user={user} />} />
        <Route path="/chat" element={<Chat user={user} />} />
        </Routes>
      </Suspense>

     {shouldShowFooter && <Footer />}
    </div>
  );
}

export default App;
