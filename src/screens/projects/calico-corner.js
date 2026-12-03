import calicoCornerIcon from "../../../png/calico-corner-icon.png";

/**
 * Calico Corner project card content for the /projects dimension.
 * @module screens/projects/calico-corner
 */

/** @type {{ name: string, description: string, stack: string, repoUrl: string, prototypeUrl: string, icon: import("react-native").ImageSourcePropType }} */
const calicoCorner = {
  name: "Calico Corner",
  description: "A café app for cat and coffee lovers — from branding and Figma prototypes to automation, with a warm orange, black, and white Calico palette carried from interface to cup.",
  stack: "Bun · JavaScript · Figma · GitHub Actions",
  repoUrl: "https://github.com/yuriusuonly/calico-corner",
  prototypeUrl: "https://www.figma.com/proto/pa47k1UwEidsRaXC06Rla0/Calico-Corner?node-id=177-17&t=r4dgKTzLqWEEmpdI-1&scaling=contain&content-scaling=responsive&page-id=10%3A283",
  icon: calicoCornerIcon
};

export default calicoCorner;
