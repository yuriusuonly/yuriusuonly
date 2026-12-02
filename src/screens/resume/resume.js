import { Image, ScrollView, Text, View } from "react-native";
import Head from "expo-router/head";
import DomainShell from "../../components/domain-shell.js";
import { List, ListItem } from "../../components/list.js";
import config from "../../shared/config.js";
import { COLORS } from "../../shared/theme.js";
import cs50x from "../awards/cs50x.js";
import lifesaverMedicords from "../career/lifesaver-medicords.js";
import calicoCorner from "../projects/calico-corner.js";

const avatar = require("../../../jpg/avatar.jpg");
const lccIcon = require("../../../png/lcc-icon.png");

/**
 * Resume dimension theme composed locally from base color tokens (neutral paper
 * on a dark void, mirroring the other dimension screens).
 * @type {import("../../shared/theme.js").DimensionTheme}
 */
const RESUME_THEME = {
  id: "resume",
  name: "Resume",
  tagline: "Resume.",
  accent: COLORS.surface,
  void: "#05060B",
  shapes: [COLORS.surface, "#C9CCDD", COLORS.primary],
  lightColor: "#FFFFFF",
  rimColor: "#C9CCDD",
  headlineClass: "text-white"
};

const PRINT_CSS = `
@page { size: Letter; margin: 0.35in; }
.print-only { display: none !important; }
@media print {
  html, body, #root, #root > div, #root > div > div { background: #ffffff !important; height: auto !important; overflow: visible !important; }
  .no-print { display: none !important; }
  .print-only { display: flex !important; }
  .resume-paper { box-shadow: none !important; border-radius: 0 !important; max-width: 100% !important; width: 100% !important; padding: 0 !important; }
  .resume-scroll { overflow: visible !important; height: auto !important; }
  .resume-paper, .resume-paper * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  .resume-paper img { display: inline-block !important; visibility: visible !important; }
  .resume-paper .resume-row, .resume-paper .resume-header { flex-direction: row !important; }
  .resume-paper .resume-header { align-items: flex-end !important; }
  .resume-paper .resume-row > .resume-col, .resume-paper .resume-header > .resume-col { width: 12rem !important; padding-right: 2.5rem !important; padding-bottom: 0 !important; }
  .resume-paper .skills-grid { flex-direction: row !important; gap: 1.5rem !important; }
  .resume-paper .skills-divider { margin-top: 0.7rem !important; padding-top: 0.7rem !important; }
  .resume-paper .resume-row { margin-top: 0.4rem !important; }
  .resume-paper .resume-row > div:last-child { padding-bottom: 0.4rem !important; }
  .resume-paper .mb-1 { margin-bottom: 0.1rem !important; }
  .resume-paper .mt-1 { margin-top: 0.2rem !important; }
  .resume-paper .mt-2 { margin-top: 0.35rem !important; }
  .resume-paper .mt-3 { margin-top: 0.4rem !important; }
  .resume-paper .mt-4 { margin-top: 0.5rem !important; }
  .resume-paper .leading-snug { line-height: 1.1 !important; }
  .resume-paper .py-2 { padding-top: 0.25rem !important; padding-bottom: 0.25rem !important; }
  .resume-paper .text-xs { font-size: 9px !important; }
  .resume-paper .text-sm { font-size: 10px !important; }
  .resume-paper .text-base { font-size: 11px !important; }
  .resume-paper .text-xl { font-size: 14px !important; }
  .resume-paper .text-2xl { font-size: 16px !important; }
}
`;

const CONTACT_LINKS = [
  { label: "Portfolio", url: "https://yuriusuonly.expo.app" },
  { label: "GitHub", url: "https://github.com/yuriusuonly" },
  { label: "LinkedIn", url: "https://linkedin.com/in/yuriusuonly" },
  { label: "Instagram", url: "https://www.instagram.com/yuriusuonly" }
];

/**
 * Rated skills rendered as two balanced columns inside the Skills section.
 * @type {Array<{ label: string, rating: number }>}
 */
const RATED_SKILLS = [
  { label: "Dart/Flutter", rating: 5 },
  { label: "Java/Kotlin", rating: 3 },
  { label: "JavaScript/TypeScript", rating: 5 },
  { label: "React/React Native/Expo", rating: 5 },
  { label: "HTML/CSS", rating: 5 },
  { label: "Non-relational database", rating: 5 },
  { label: "SQL database", rating: 3 },
  { label: "Figma/Canva", rating: 5 },
  { label: "Node.js/Bun", rating: 5 },
  { label: "Docker", rating: 4 },
  { label: "Firebase", rating: 5 },
  { label: "Android/Google Play Store", rating: 5 },
  { label: "Git/GitHub", rating: 5 },
  { label: "Python", rating: 5 },
  { label: "C/C++", rating: 3 },
  { label: "Go", rating: 3 }
];

/** Number of rated skills in the left column; the rest go in the right column. */
const skillColumnSize = Math.ceil(RATED_SKILLS.length / 2);

const DIRECT_CONTACTS = [
  { label: "yuriusu.dev@gmail.com", url: "mailto:yuriusu.dev@gmail.com" },
  { label: "+63-9762869430", url: "tel:+639762869430" }
];

/**
 * Resume link rendered as a real anchor (`<a href>`) on web so the link stays
 * clickable when the page is saved or printed as a PDF.
 *
 * @param {{ label: string, url: string }} props - Link props.
 * @returns {JSX.Element} The underlined link text.
 */
function ResumeLink({ label, url }) {
  const external = /^https?:\/\//i.test(url);
  return (
    <Text
      href={url}
      hrefAttrs={external ? { target: "_blank", rel: "noopener noreferrer" } : undefined}
      accessibilityRole="link"
      accessibilityLabel={`Open ${label}`}
      className="font-outfit text-xs md:text-sm text-[#161823] underline"
    >
      {label}
    </Text>
  );
}

/**
 * Renders a horizontal bullet-separated list of links (same style as header links).
 *
 * @param {{ links: Array<{ label: string, url: string }>, className?: string }} props - Link row props.
 * @returns {JSX.Element|null} The bullet link row, or null when no links.
 */
function BulletLinks({ links, className = "mt-2" }) {
  if (!links?.length) return null;
  return (
    <View className={`${className} flex-row flex-wrap items-center`}>
      {links.map((link, index) => (
        <View key={link.label} className="flex-row items-center">
          {index > 0 ? (
            <Text className="mx-1 font-outfit text-xs md:text-sm text-[#161823]/60">•</Text>
          ) : null}
          <ResumeLink label={link.label} url={link.url} />
        </View>
      ))}
    </View>
  );
}

/**
 * Resume section row: two columns (label left, content right) at `md+` and
 * when printed, stacking into a single column with the label above the
 * content on small screens. The divider stays on the content column.
 *
 * @param {{ label: string|JSX.Element, labelClassName?: string, children: import("react").ReactNode, divider?: boolean, className?: string }} props - Section row props.
 * @returns {JSX.Element} The section row.
 */
function SectionRow({ label, labelClassName = "font-outfit text-xs md:text-sm font-bold uppercase tracking-wide text-[#161823]", children, divider = true, className = "mt-4" }) {
  return (
    <View className={`resume-row flex-col md:flex-row ${className}`}>
      <View className="resume-col w-full pr-0 pb-2 md:w-48 md:pr-10 md:pb-0">
        {typeof label === "string" ? (
          <Text className={labelClassName}>{label}</Text>
        ) : (
          label
        )}
      </View>
      <View className={`flex-1 ${divider ? "border-b border-[#161823]/30 pb-3" : "pb-1"}`}>
        {children}
      </View>
    </View>
  );
}

/**
 * Rated skill row: label, five rating segments, and the numeric score.
 *
 * @param {{ label: string, rating: number }} props - Skill props.
 * @returns {JSX.Element} The expertise row.
 */
function ExpertiseRow({ label, rating }) {
  return (
    <View className="mb-1 flex-row items-center gap-3">
      <View className="flex-row items-center gap-2">
        <View className="flex-row gap-0.5">
          {[1, 2, 3, 4, 5].map((step) => (
            <View
              key={step}
              className={`h-1.5 w-4 rounded-full ${step <= rating ? "bg-[#161823]" : "bg-[#161823]/20"}`}
            />
          ))}
        </View>
        <Text className="font-outfit text-[10px] md:text-xs text-[#161823]/60">{rating}/5</Text>
      </View>
      <Text className="font-outfit text-xs md:text-sm text-[#161823]">{label}</Text>
    </View>
  );
}

/**
 * Resume dimension screen: a single-page, Letter-size printable curriculum
 * vitae rendered with native components. All sections combine on one page
 * when printed; non-print UI is hidden via `@media print`.
 *
 * @returns {JSX.Element} The themed resume dimension.
 */
export default function ResumeDimension() {
  return (
    <DomainShell theme={RESUME_THEME} homePortal>
      <Head>
        <title>Resume — {config.title}</title>
        <style>{PRINT_CSS}</style>
      </Head>
      <ScrollView className="resume-scroll flex-1" contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-grow items-center justify-center p-4 pb-28 md:p-8 md:pb-32">
          <View className="w-full max-w-[816px]">
            <View className="no-print mb-4 flex-row items-center gap-2">
              <Text className="text-base" style={{ color: RESUME_THEME.lightColor }}>❖</Text>
              <Text className="font-outfit text-base md:text-lg font-semibold text-white">Resume</Text>
            </View>

            {/* Paper page (Letter width) */}
            <View className="resume-paper w-full bg-white rounded-lg shadow-2xl p-6 md:p-10">
              {/* Header */}
              <View className="resume-header flex-col items-stretch md:flex-row md:items-end">
                <View className="resume-col w-full pr-0 items-start md:w-48 md:pr-10">
                  {/* Avatar: shown only on the printable page */}
                  <View className="print-only resume-avatar h-16 w-16 md:h-20 md:w-20 overflow-hidden rounded-full">
                    <Image
                      source={avatar}
                      className="!h-full !w-full"
                      resizeMode="cover"
                      accessibilityLabel="Jullius Chua Pajanustan avatar"
                    />
                  </View>
                </View>
                <View className="flex-1">
                  <Text className="font-outfit text-xl md:text-2xl font-extrabold text-[#161823]">Jullius Chua Pajanustan</Text>
                  <Text className="no-print mt-1 font-outfit text-xs md:text-sm font-semibold text-[#161823]/80">Developer</Text>
                  {/* Address and direct contacts: shown only on the printable page */}
                  <Text className="print-only mt-1 font-outfit text-xs md:text-sm text-[#161823]/70">2271 Church Backyard, Barracks Rd, Malaria, Tala, Caloocan City</Text>
                  <View className="print-only mt-1 flex-row flex-wrap items-center">
                    {DIRECT_CONTACTS.map((link, index) => (
                      <View key={link.label} className="flex-row items-center">
                        {index > 0 ? (
                          <Text className="mx-1 font-outfit text-xs md:text-sm text-[#161823]/60">•</Text>
                        ) : null}
                        <ResumeLink label={link.label} url={link.url} />
                      </View>
                    ))}
                  </View>
                </View>
              </View>

              <SectionRow
                label={<Text className="print-only font-outfit text-xs md:text-sm font-semibold text-[#161823]/80">Developer</Text>}
                className="mt-1"
              >
                {/* Profile/portfolio links: shown only on the printable page */}
                <View className="print-only flex-row flex-wrap items-center">
                  {CONTACT_LINKS.map((link, index) => (
                    <View key={link.label} className="flex-row items-center">
                      {index > 0 ? (
                        <Text className="mx-1 font-outfit text-xs md:text-sm text-[#161823]/60">•</Text>
                      ) : null}
                      <ResumeLink label={link.label} url={link.url} />
                    </View>
                  ))}
                </View>
              </SectionRow>

              <SectionRow label="Skills">
                <Text className="font-outfit text-xs md:text-sm leading-snug text-[#161823]">
                  Strong grasp of programming logic, project management, and problem-solving. Experience integrating code into automated build and deployment workflows. Proactive in self-education, as evidenced by completing rigorous external certifications in modern computing.
                </Text>
                <View className="skills-divider mt-3 border-t border-[#161823]/30 pt-3">
                  <View className="skills-grid flex-col gap-2 md:flex-row md:gap-8">
                    <View className="flex-1">
                      {RATED_SKILLS.slice(0, skillColumnSize).map((skill) => (
                        <ExpertiseRow key={skill.label} label={skill.label} rating={skill.rating} />
                      ))}
                    </View>
                    <View className="flex-1">
                      {RATED_SKILLS.slice(skillColumnSize).map((skill) => (
                        <ExpertiseRow key={skill.label} label={skill.label} rating={skill.rating} />
                      ))}
                    </View>
                  </View>
                </View>
              </SectionRow>

              <SectionRow label="Career">
                <View className="flex-row items-start gap-3">
                  <Image
                    source={lifesaverMedicords.icon}
                    className="!h-8 !w-8 md:!h-10 md:!w-10"
                    resizeMode="contain"
                    accessibilityLabel={`${lifesaverMedicords.name} icon`}
                  />
                  <View className="flex-1">
                    <Text className="font-outfit text-sm md:text-base font-bold text-[#161823]">Lifesaver Medicords Inc. • Junior Mobile Developer</Text>
                    <Text className="font-outfit text-xs md:text-sm text-[#161823]/60">May 2026 • Aurora Blvd, Cubao, Quezon City</Text>
                    <Text className="mt-1 font-outfit text-xs md:text-sm leading-snug text-[#161823]">
                      {lifesaverMedicords.description}
                    </Text>
                    <View className="mt-2">
                      <List>
                        <ListItem label={lifesaverMedicords.highlights[0]} markerClass="text-[#161823]" textClass="text-[#161823]" />
                        <ListItem label={lifesaverMedicords.highlights[1]} markerClass="text-[#161823]" textClass="text-[#161823]" />
                        <ListItem label="Handled deployment for both Apple App Store Connect and Google Play Developer Console for iOS and Android platforms" markerClass="text-[#161823]" textClass="text-[#161823]" />
                      </List>
                    </View>
                    <BulletLinks
                      links={[
                        { label: "Website", url: lifesaverMedicords.liveUrl },
                        { label: "App Store", url: lifesaverMedicords.appStoreUrl },
                        { label: "Play Store", url: lifesaverMedicords.playStoreUrl }
                      ]}
                    />
                  </View>
                </View>
              </SectionRow>

              <SectionRow label="Projects">
                <View className="flex-row items-start gap-3">
                  <Image source={calicoCorner.icon} className="!h-8 !w-8 md:!h-10 md:!w-10" resizeMode="contain" accessibilityLabel={`${calicoCorner.name} icon`} />
                  <View className="flex-1">
                    <Text className="font-outfit text-sm md:text-base font-bold text-[#161823]">{calicoCorner.name}</Text>
                    <Text className="font-outfit text-xs md:text-sm text-[#161823]/60">{calicoCorner.stack.replace(/ · /g, " • ")}</Text>
                    <Text className="mt-1 font-outfit text-xs md:text-sm leading-snug text-[#161823]">{calicoCorner.description}</Text>
                    <BulletLinks links={[{ label: "GitHub", url: calicoCorner.repoUrl }]} />
                  </View>
                </View>
              </SectionRow>

              <SectionRow label="Education">
                <View className="flex-row items-start gap-3">
                  <Image source={lccIcon} className="!h-8 !w-8 md:!h-10 md:!w-10" resizeMode="contain" accessibilityLabel="La Concepcion College icon" />
                  <View className="flex-1">
                    <Text className="font-outfit text-sm md:text-base font-bold text-[#161823]">Bachelor of Science in Information Systems • La Concepcion College</Text>
                    <Text className="font-outfit text-xs md:text-sm text-[#161823]/60">May 2014 - 2016 • Kaypian Rd, corner Quirino St, City of San Jose del Monte, Bulacan</Text>
                    <Text className="mt-1 font-outfit text-xs md:text-sm leading-snug text-[#161823]">
                      Learned C, C++, and Java programming languages.
                    </Text>
                    <BulletLinks links={[{ label: "Website", url: "https://laconcepcioncollege.com/" }]} />
                  </View>
                </View>
              </SectionRow>

              <SectionRow label="Certificates" divider={false}>
                <View className="flex-row items-start gap-3">
                  <Image source={cs50x.icon} className="!h-8 !w-8 md:!h-10 md:!w-10" resizeMode="contain" accessibilityLabel={`${cs50x.name} icon`} />
                  <View className="flex-1">
                    <Text className="font-outfit text-sm md:text-base font-bold text-[#161823]">CS50x: Introduction to Computer Science and the Art of Programming • Harvard University</Text>
                    <Text className="font-outfit text-xs md:text-sm text-[#161823]/60">October 2023 • 09fecdac-ae64-42eb-8274-0cc99808d52e</Text>
                    <Text className="mt-1 font-outfit text-xs md:text-sm leading-snug text-[#161823]">
                      Learned the Linux command-line interface, C, Python, SQL (SQLite), and standard Web technologies (HTML, CSS, and JavaScript).
                    </Text>
                    <BulletLinks links={[{ label: "Credential", url: cs50x.url }]} />
                  </View>
                </View>
              </SectionRow>
            </View>
          </View>
        </View>
      </ScrollView>
    </DomainShell>
  );
}
