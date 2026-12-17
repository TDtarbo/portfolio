import { useContext, useEffect } from "react";
import usePageTitle from "../hooks/usePageTitle";
import styles from "../components/home/Home.module.css";
import Transition from "../components/utils/Transitions";
import { MenuBtnContext } from "../contexts/MenuBtnContext";
import WorkSection from "../components/mywork/WorkSection";

const MyWork = () => {
  usePageTitle("My Work");
  const { isOpen } = useContext(MenuBtnContext);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className={isOpen ? styles["shrink"] : ""}>
      <WorkSection />
    </main>
  );
};

const MyWorkWithTransition = Transition(MyWork);

export default MyWorkWithTransition;
