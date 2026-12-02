import lifesaverIcon from "../../../png/lifesaver-icon.png";

/**
 * Lifesaver Medicords career card content for the /career dimension.
 * @module screens/career/lifesaver-medicords
 */

/** @type {{ name: string, description: string, period: string, location: string, highlights: string[], liveUrl: string, appStoreUrl: string, playStoreUrl: string, icon: import("react-native").ImageSourcePropType }} */
const lifesaverMedicords = {
  name: "Lifesaver Medicords Inc.",
  description: "Held the Junior Mobile Developer position, implement, integrate, and build features to mobile app that digitalizes medical records and enable online consultations for Doctors and Patients. Using the technologies: Dart/Flutter, Go, Redis, MySQL, and AWS.",
  period: "May 2026",
  location: "Aurora Blvd, Cubao, Quezon City",
  highlights: [
    "Integrated peer-to-peer live video calling and chat using WebRTC over a WebSocket connection.",
    "Handled deployment to both Apple App Store Connect and Google Play Developer Console for the iOS and Android platforms.",
    "Experienced working with Trello for team collaboration and Git/GitHub version control and project management."
  ],
  liveUrl: "https://lifesaver.care",
  appStoreUrl: "https://apps.apple.com/ph/app/lifesaver-for-doctors/id6737030949",
  playStoreUrl: "https://play.google.com/store/apps/details?id=care.lifesaver.lifesaver_medicords_doctor&hl=en",
  icon: lifesaverIcon
};

export default lifesaverMedicords;
