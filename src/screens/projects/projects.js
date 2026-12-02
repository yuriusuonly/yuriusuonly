import { Image, Linking, Pressable, ScrollView, Text, View } from "react-native";
import DomainShell from "../../components/domain-shell.js";
import TiltCard from "../../components/tilt-card.js";
import { COLORS } from "../../shared/theme.js";
import calicoCorner from "./calico-corner.js";

/**
 * Projects dimension theme composed locally from base color tokens.
 *
 * @type {import("../../shared/theme.js").DimensionTheme}
 */
const PROJECTS_THEME = {
  id: "projects",
  name: "Projects",
  tagline: "One shipped and counting.",
  accent: COLORS.primary,
  void: "#0B4F52",
  shapes: [COLORS.primary, "#9BF9F5", COLORS.surface],
  lightColor: "#25F4EE",
  rimColor: "#FFFFFF",
  headlineClass: "text-white"
};

/**
 * Projects dimension screen (`src/screens/projects/projects.js`): home-theme
 * cyan-void world opened from the Projects portal, rendered by the `/projects`
 * route (`src/app/projects/index.js`). Shows the Calico Corner card from this
 * folder — icon avatar, title, description, stack, and GitHub link.
 * @module screens/projects/projects
 */

/**
 * Corner-bracket crop mark for the dimension tile.
 *
 * @returns {JSX.Element} The white corner bracket decoration.
 */
function CornerMark() {
  return (
    <View className="absolute right-4 top-4 h-2.5 w-2.5 border-r-2 border-t-2 border-white/90 md:right-5 md:top-5 md:h-3 md:w-3" />
  );
}

/**
 * Content for the single project card.
 *
 * @typedef {object} ProjectCardData
 * @property {string} name Card title (project name).
 * @property {string} description Card description.
 * @property {string} stack Stack line rendered under the description.
 * @property {string} repoUrl GitHub repository URL (GitHub chip).
 * @property {import("react-native").ImageSourcePropType} icon Card icon asset.
 */

/**
 * Props for {@link ProjectCard}.
 *
 * @typedef {object} ProjectCardProps
 * @property {ProjectCardData} project Project content, outbound link, and icon asset.
 */

/**
 * Project card inside the projects dimension.
 *
 * @param {ProjectCardProps} props - Component props.
 * @returns {JSX.Element} A tilting project card with a GitHub link.
 */
function ProjectCard({ project }) {
  const { name, description, stack, repoUrl, icon } = project;

  /**
   * Open an outbound link (new tab on web, external app on native).
   *
   * @param {string} url - Destination URL.
   * @returns {void}
   */
  const openLink = (url) => {
    Linking.openURL(url).catch(() => {});
  };

  return (
    <TiltCard style={{ flex: 1 }} maxTilt={9}>
      <View className="relative flex-1 rounded-2xl bg-[#161823] p-5 md:p-6">
        <CornerMark />
        <View className="flex-row items-center gap-3">
          <Image
            source={icon}
            className="!h-10 !w-10"
            resizeMode="contain"
            accessibilityLabel={`${name} icon`}
          />
          <Text className="flex-1 font-outfit text-2xl md:text-3xl font-extrabold leading-none text-[#25F4EE]">{name}</Text>
        </View>
        <Text className="mt-3 font-outfit text-xs md:text-sm text-white/70 leading-snug">{description}</Text>
        <Text className="mt-2 font-outfit text-[10px] md:text-xs text-white/50">{stack}</Text>
        <View className="mt-4">
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`Open the ${name} repository on GitHub`}
            onPress={() => openLink(repoUrl)}
            className="rounded-full border border-white/30 px-4 py-2 active:opacity-80"
          >
            <Text className="font-outfit text-xs md:text-sm text-white">GitHub ↗</Text>
          </Pressable>
        </View>
      </View>
    </TiltCard>
  );
}

/**
 * Projects dimension page: the single portfolio highlight staged in the cyan void.
 *
 * @returns {JSX.Element} The themed projects dimension.
 */
export default function ProjectsDimension() {
  const theme = PROJECTS_THEME;
  return (
    <DomainShell theme={theme} homePortal>
      <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-grow items-center justify-center p-5 pb-28 md:p-10 md:pb-32">
          <View className="w-full max-w-5xl">
            <View className="flex-row items-center gap-2">
              <Text className="text-base" style={{ color: theme.lightColor }}>❖</Text>
              <Text className="font-outfit text-base md:text-lg font-semibold text-white">Projects</Text>
            </View>
            <View className="mt-6 md:mt-10">
              <ProjectCard project={calicoCorner} />
            </View>
          </View>
        </View>
      </ScrollView>
    </DomainShell>
  );
}
