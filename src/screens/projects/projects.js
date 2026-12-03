import { Image, Linking, Pressable, ScrollView, Text, View } from "react-native";
import Head from "expo-router/head";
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
 * Projects dimension screen (`src/screens/projects/projects.js`): cyan-void
 * world opened from the Projects stat portal, rendered by the `/projects`
 * route (`src/app/projects/index.js`). Features the single project card from
 * this folder (Calico Corner) in the same card style as the awards dimension —
 * icon avatar, title, description, stack, and GitHub link chip.
 * @module screens/projects/projects
 */

/**
 * Corner-bracket crop mark for the dimension tiles (white or dark variant).
 *
 * @param {{ dark?: boolean, positionClass?: string }} [props] - Render the ink mark for light tiles and optionally override inset position.
 * @returns {JSX.Element} The corner bracket decoration positioned absolutely.
 */
function CornerMark({ dark = false, positionClass = "right-2 top-2" }) {
  return (
    <View
      className={`absolute h-2.5 w-2.5 md:h-3 md:w-3 border-r-2 border-t-2 ${positionClass} ${dark ? "border-[#161823]/90" : "border-white/90"}`}
    />
  );
}

/**
 * Content for a single project card, as exported by this folder's card files.
 *
 * @typedef {object} ProjectCardData
 * @property {string} name Card title (project name).
 * @property {string} description Card description.
 * @property {string} stack Stack line rendered under the description.
 * @property {string} repoUrl GitHub repository URL (GitHub chip).
 * @property {string} [prototypeUrl] Figma prototype URL; the Prototype chip renders only when set.
 * @property {import("react-native").ImageSourcePropType} icon Card icon asset.
 */

/**
 * Props for {@link ProjectCard} — content from this folder plus row placement.
 *
 * @typedef {object} ProjectCardProps
 * @property {ProjectCardData} project Project content, outbound link, and icon asset.
 * @property {boolean} [halfWidth] Render the card at half width on desktop rows.
 */

/**
 * Project card inside the projects dimension.
 *
 * @param {ProjectCardProps} props - Component props.
 * @returns {JSX.Element} A tilting project card with a GitHub link chip.
 */
function ProjectCard({ project, halfWidth = false }) {
  const { name, description, stack, repoUrl, prototypeUrl, icon } = project;

  /**
   * Open an outbound link (new tab on web, external app on native).
   *
   * @param {string} target - Destination URL.
   * @returns {void}
   */
  const openLink = (target) => {
    Linking.openURL(target).catch(() => {});
  };

  return (
    <View className={`${halfWidth ? "md:w-1/2" : "md:flex-1"}`}>
      <TiltCard style={{ flex: 1 }} maxTilt={9}>
        <View className="relative h-full flex-1 rounded-2xl bg-white p-5 md:p-6">
          <CornerMark positionClass="right-4 top-4 md:right-5 md:top-5" dark />
          <View className="flex-row items-center gap-3">
            <Image
              source={icon}
              className="!h-10 !w-10"
              resizeMode="contain"
              accessibilityLabel={`${name} icon`}
            />
            <Text className="flex-1 font-outfit text-2xl md:text-3xl font-extrabold leading-none text-[#25F4EE]">{name}</Text>
          </View>
          <Text className="mt-3 font-outfit text-xs md:text-sm text-[#161823]/70 leading-snug">{description}</Text>
          <Text className="mt-2 font-outfit text-[10px] md:text-xs text-[#161823]/50">{stack}</Text>
          <View className="mt-4 flex-row flex-wrap gap-3">
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={`Open the ${name} repository on GitHub`}
              onPress={() => openLink(repoUrl)}
              className="rounded-full bg-[#25F4EE] px-4 py-2 active:opacity-80"
            >
              <Text className="font-outfit text-xs md:text-sm font-semibold text-[#161823]">GitHub ↗</Text>
            </Pressable>
            {prototypeUrl ? (
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={`Open the ${name} prototype`}
                onPress={() => openLink(prototypeUrl)}
                className="rounded-full border border-[#161823]/30 bg-white px-4 py-2 active:opacity-80"
              >
                <Text className="font-outfit text-xs md:text-sm font-semibold text-[#161823]">Prototype ↗</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </TiltCard>
    </View>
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
      <Head>
        <title>Projects</title>
      </Head>
      <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-grow items-center justify-center p-5 pb-28 md:p-10 md:pb-32">
          <View className="w-full max-w-5xl">
            <View className="flex-row items-center gap-2">
              <Text className="text-base" style={{ color: theme.lightColor }}>❖</Text>
              <Text className="font-outfit text-base md:text-lg font-semibold text-white">Projects</Text>
            </View>

            {/* Single project card, staged like the awards card */}
            <View className="mt-6 md:mt-10 flex-col gap-3 md:gap-4">
              <View className="flex-col gap-3 md:flex-row md:gap-4">
                <ProjectCard project={calicoCorner} halfWidth />
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </DomainShell>
  );
}
