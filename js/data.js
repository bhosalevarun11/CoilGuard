export const MOTOR_TYPES = [
  { name: "Submersible", hp: "0.5 – 10 HP", use: "Home &amp; agricultural borewells", image: "images/motor_submersible.jpg", alt: "Submersible pump motor, 0.5–10 HP" },
  { name: "Borewell (Vertical)", hp: "3 – 50 HP", use: "Deep water extraction", image: "images/motor_borewell.jpg", alt: "Vertical borewell pump motor, 3–50 HP" },
  { name: "Centrifugal", hp: "0.5 – 20 HP", use: "Surface pumping, tanks", image: "images/motor_centrifugal.jpg", alt: "Centrifugal surface pump motor, 0.5–20 HP" },
  { name: "Industrial 3-Phase", hp: "5 – 200 HP", use: "Factories, process lines", image: "images/motor_industrial_3phase.jpg", alt: "Industrial 3-phase electric motor, 5–200 HP" },
  { name: "HVAC Circulator", hp: "0.25 – 5 HP", use: "Chilled &amp; hot water loops", image: "images/motor_hvac.jpg", alt: "HVAC circulator pump motor, 0.25–5 HP" },
  { name: "Booster Pump Motor", hp: "1 – 15 HP", use: "Building water pressure systems", image: "images/motor_booster.jpg", alt: "Water booster pump motor assembly, 1–15 HP" },
];

export const SYMPTOMS = [
  { key: "wont-start", label: "Won't start", icon: "M13 2 4 14h6l-1 8 9-12h-6l1-8Z" },
  { key: "tripping", label: "Tripping the breaker", icon: "M12 9v4m0 4h.01M10.3 3.9 2.6 17a1.5 1.5 0 0 0 1.3 2.2h16.2a1.5 1.5 0 0 0 1.3-2.2L13.7 3.9a1.5 1.5 0 0 0-2.6 0Z" },
  { key: "noise", label: "Unusual noise", icon: "M11 5 6 9H3v6h3l5 4V5ZM16 8a5 5 0 0 1 0 8" },
  { key: "leaking", label: "Leaking", icon: "M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11Z" },
  { key: "routine", label: "Routine maintenance", icon: "M12 8v4l3 2M12 3a9 9 0 1 0 9 9" },
  { key: "other", label: "Something else", icon: "M12 18h.01M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2-3 4" },
];

export const REASON_LABELS = {
  "wont-start": "Won't start",
  "tripping": "Tripping the breaker",
  "noise": "Unusual noise",
  "leaking": "Leaking",
  "routine": "Routine maintenance",
  "other": "Other issue",
};

export const TESTIMONIALS = [
  { quote: "Technician was at our building within three hours on a Sunday. The booster motor was back up before evening.", name: "— Facilities Manager, Powai residential complex" },
  { quote: "We put all six borewell pumps on the Standard AMC last year. Breakdown calls have dropped by more than half.", name: "— Farm owner, outskirts of Thane" },
  { quote: "Clear quote before they touched anything, and the rewind has held up for over a year now.", name: "— Homeowner, Andheri West" },
];

// Update these to match your real business details.
export const BUSINESS = {
  name: "CoilGuard Motor Services",
  phoneDisplay: "+91 83569 61910",
  phoneHref: "tel:+918356961910",
  whatsappNumber: "918356961910",
  email: "bhosalevarun1110@gmail.com",
  ownerNotifyEmail: "bhosalevarun1110@gmail.com", // where new-booking / contact alerts get sent
};
