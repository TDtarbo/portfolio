import { BrowserRouter } from "react-router-dom";
import Header from "./components/utils/Header";
import logo from "./assets/brand/logo-small.svg";
import "./styles/modules/App.css";
import { useEffect, useState } from "react";
import AnimatedRoutes from "./components/utils/AnimatedRoutes";
import CursorContextProvider from "./contexts/CursorContext";
import MenuBtnContextProvider from "./contexts/MenuBtnContext";
import ThemeContextProvider from "./contexts/ThemeContext";
import CustomCursor from "./components/utils/CustomCursor";
import { ReactLenis } from "lenis/react";
import { MotionConfig } from "framer-motion";

function App() {
  const routerBasename =
    import.meta.env.BASE_URL === "/"
      ? undefined
      : import.meta.env.BASE_URL.replace(/\/$/, "");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleLoad = () => {
      setTimeout(() => {
        setLoading(false);
      }, 600);
    };

    if (document.readyState === "complete") {
      handleLoad();
    } else {
      window.addEventListener("load", handleLoad);
    }

    return () => {
      window.removeEventListener("load", handleLoad);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ReactLenis root>
        {loading ? (
          <div className="preloader">
            <img className="preloader-logo" src={logo} alt="DevThilina logo" />
          </div>
        ) : (
          <>
            <BrowserRouter basename={routerBasename}>
              <ThemeContextProvider>
                <MenuBtnContextProvider>
                  <CursorContextProvider>
                    <CustomCursor />
                    <Header />
                  </CursorContextProvider>
                  <AnimatedRoutes />
                </MenuBtnContextProvider>
              </ThemeContextProvider>
            </BrowserRouter>
          </>
        )}
      </ReactLenis>
    </MotionConfig>
  );
}

export default App;
