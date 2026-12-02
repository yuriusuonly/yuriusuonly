import calicoCornerIcon from "../../../png/calico-corner-icon.png";

/**
 * Calico Corner project card content for the /projects dimension.
 * @module screens/projects/calico-corner
 */

/** @type {{ name: string, description: string, stack: string, repoUrl: string, icon: import("react-native").ImageSourcePropType }} */
const calicoCorner = {
  name: "Calico Corner",
  description: "A café app for cat and coffee lovers — from branding and Figma prototypes to automation, with a warm orange, black, and white Calico palette carried from interface to cup.",
  stack: "Bun · JavaScript · Figma · GitHub Actions",
  repoUrl: "https://github.com/yuriusuonly/calico-corner",
  icon: calicoCornerIcon
};

export default calicoCorner;
