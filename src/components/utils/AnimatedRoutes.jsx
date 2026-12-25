import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { lazy, Suspense, useEffect } from "react";
import Home from "../../pages/Home";

// Home is the landing page; every other page is split into its own chunk.
const pageImports = {
  about: () => import("../../pages/About"),
  myWork: () => import("../../pages/MyWork"),
  getawayDriver: () => import("../../pages/projects/GetawayDriver"),
  ayurraHerbal: () => import("../../pages/projects/AyurraHerbal"),
  reactAlert: () => import("../../pages/projects/ReactAlert"),
  pmt: () => import("../../pages/projects/Pmt"),
  iris: () => import("../../pages/projects/Iris"),
  learnUp: () => import("../../pages/projects/LearnUp"),
  sizeSnap: () => import("../../pages/projects/SizeSnap"),
  vidCatch: () => import("../../pages/projects/VidCatch"),
  fileFlow: () => import("../../pages/projects/FileFlow"),
};

const About = lazy(pageImports.about);
const MyWork = lazy(pageImports.myWork);
const GetawayDriver = lazy(pageImports.getawayDriver);
const AyurraHerbal = lazy(pageImports.ayurraHerbal);
const ReactAlert = lazy(pageImports.reactAlert);
const Pmt = lazy(pageImports.pmt);
const Iris = lazy(pageImports.iris);
const LearnUp = lazy(pageImports.learnUp);
const SizeSnap = lazy(pageImports.sizeSnap);
const VidCatch = lazy(pageImports.vidCatch);
const FileFlow = lazy(pageImports.fileFlow);

// Suspense sits inside each route so a loading page never interrupts the
// exit transition of the page that is leaving.
const page = (Component) => (
  <Suspense fallback={null}>
    <Component />
  </Suspense>
);

const AnimatedRoutes = () => {
  const location = useLocation();

  // Fetch the other pages once the browser is idle, so navigation is instant.
  useEffect(() => {
    const prefetch = () => Object.values(pageImports).forEach((load) => load());
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(prefetch);
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(prefetch, 2000);
    return () => clearTimeout(id);
  }, []);

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={page(About)} />
        <Route path="/mywork" element={page(MyWork)} />
        <Route path="/mywork/Getaway-Driver" element={page(GetawayDriver)} />
        <Route path="/mywork/Ayurra-Herbal" element={page(AyurraHerbal)} />
        <Route path="/mywork/React-Alert" element={page(ReactAlert)} />
        <Route path="/mywork/PMT" element={page(Pmt)} />
        <Route path="/mywork/Iris" element={page(Iris)} />
        <Route path="/mywork/LearnUP" element={page(LearnUp)} />
        <Route path="/mywork/SizeSnap" element={page(SizeSnap)} />
        <Route path="/mywork/VidCatch" element={page(VidCatch)} />
        <Route path="/mywork/FileFlow" element={page(FileFlow)} />
      </Routes>
    </AnimatePresence>
  );
};

export default AnimatedRoutes;
