import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import PropTypes from "prop-types";
import SphereShape from "./Sphere";

// Drag-to-rotate controls. With `desktopOnly`, they are left out on narrow
// (touch) layouts so the canvas doesn't swallow page scrolling.
const Controls = ({ desktopOnly }) => {
  const { size } = useThree();
  if (desktopOnly && size.width <= 900) return null;
  return <OrbitControls enableZoom={false} />;
};

Controls.propTypes = {
  desktopOnly: PropTypes.bool.isRequired,
};

// The wireframe sphere scene shared by the hero and the menu overlay.
// It lives in its own module so three.js is loaded lazily, off the critical path.
const SphereCanvas = ({
  active,
  desktopOnlyControls = false,
  ...canvasProps
}) => (
  <Canvas
    camera={{ position: [0, 0, -10] }}
    dpr={[1, 1.5]}
    frameloop={active ? "always" : "never"}
    {...canvasProps}
  >
    <Controls desktopOnly={desktopOnlyControls} />
    <directionalLight />
    <pointLight position={[-30, 0, -30]} power={10.0} />
    <SphereShape />
  </Canvas>
);

SphereCanvas.propTypes = {
  active: PropTypes.bool.isRequired,
  desktopOnlyControls: PropTypes.bool,
};

export default SphereCanvas;
