/* Editable front/back templates. Coordinates are for landscape 1011x638. */
(function (root) {
  function uid(prefix) {
    return prefix + "-" + Math.random().toString(36).slice(2, 8);
  }

  function text(content, x, y, w, h, extra) {
    return Object.assign({
      id: uid("t"),
      type: "text",
      text: content,
      x, y, w, h,
      rotation: 0,
      opacity: 1,
      locked: false,
      font: "Montserrat",
      size: 28,
      color: "#142033",
      bold: true,
      italic: false,
      align: "left",
      letterSpacing: 0,
      lineHeight: 1.15,
      outlineColor: "#ffffff",
      outlineWidth: 0,
      shadow: false
    }, extra || {});
  }

  function artifact(artifactId, x, y, w, h, extra) {
    return Object.assign({
      id: uid("a"),
      type: "artifact",
      artifactId,
      artifactText: artifactId === "barcode" ? "ADL-1001" : artifactId === "qr" ? "https://adventureidlab.etsy.com" : "",
      x, y, w, h,
      rotation: 0,
      opacity: 1,
      locked: false,
      color: "#142033"
    }, extra || {});
  }

  function shape(shape, x, y, w, h, extra) {
    return Object.assign({
      id: uid("s"),
      type: "shape",
      shape,
      x, y, w, h,
      rotation: 0,
      opacity: 1,
      locked: false,
      fill: "#1d4e89",
      stroke: "transparent",
      strokeWidth: 0
    }, extra || {});
  }

  function frame(x, y, w, h, extra) {
    return Object.assign({
      id: uid("f"),
      type: "frame",
      frame: "rect",
      src: "",
      x, y, w, h,
      rotation: 0,
      opacity: 1,
      locked: false,
      fill: "#d9d3c7"
    }, extra || {});
  }

  function bg(mode, color1, color2, extra) {
    return Object.assign({
      mode: mode || "solid",
      color1: color1 || "#f4efe6",
      color2: color2 || "#1d4e89",
      angle: 135,
      split: 0.38,
      opacity: 1,
      imageSrc: ""
    }, extra || {});
  }

  function side(background, layers) {
    return { bg: background, layers };
  }

  function card(id, name, category, front, back, orientation) {
    return { id, name, category, orientation: orientation || "landscape", front, back };
  }

  function idFront(opts) {
    const o = opts;
    const accent = o.accent || "#1c3348";
    const paper = o.paper || "#f6f1e8";
    return side(bg("solid", paper), [
      shape("rect", 0, 0, 1011, 638, { fill: paper }),
      shape("rect", 0, 0, 18, 638, { fill: accent }),
      shape("rect", 18, 0, 993, 132, { fill: accent }),
      artifact(o.icon || "icon-idcard", 48, 28, 76, 76, { color: "#f6f1e8" }),
      text(o.org || "ORGANISATION", 144, 30, 700, 28, { size: 16, color: "#f3e6cf", letterSpacing: 3.2, bold: true }),
      text(o.title || "STAFF", 144, 60, 700, 52, { size: 42, color: "#ffffff", font: o.titleFont || "Oswald" }),
      frame(52, 168, 248, 312, { frame: o.frame || "rect", fill: "#e7dfd2" }),
      text(o.name || "Alex Morgan", 332, 188, 620, 58, { size: 40, font: "Playfair Display", color: "#1b2430" }),
      text(o.role || "Role title", 332, 252, 620, 34, { size: 22, color: accent, bold: false, letterSpacing: 0.4 }),
      shape("rect", 332, 300, 88, 3, { fill: accent }),
      text(o.line1 || "ID  10482", 332, 322, 500, 32, { size: 20, bold: false, font: "IBM Plex Mono", color: "#334155" }),
      text(o.line2 || "Valid through 2027", 332, 358, 500, 30, { size: 18, bold: false, color: "#5c6b7a" }),
      artifact(o.badge || "holo-seal", 848, 468, 112, 112),
      text(o.footer || "If found, please return to reception", 52, 560, 760, 32, { size: 15, bold: false, color: "#6b7280" })
    ]);
  }

  function idBack(opts) {
    const o = opts;
    const paper = o.paper || "#f6f1e8";
    const ink = paper === "#1a1a1a" || paper === "#111827" ? "#f6f1e8" : "#1b2430";
    return side(bg("solid", paper), [
      artifact("magstripe", 0, 28, 1011, 78),
      text(o.backTitle || "CARD HOLDER", 48, 128, 560, 28, { size: 14, letterSpacing: 2.4, color: ink, bold: true }),
      artifact("signature", 48, 160, 500, 78),
      artifact("emv-chip", 780, 132, 168, 118),
      text(o.terms || "This card remains the property of the issuer. Report loss immediately.", 48, 262, 680, 70, { size: 17, bold: false, color: ink }),
      artifact("barcode", 48, 360, 560, 150, { artifactText: o.code || "ADL-1001" }),
      artifact("qr-shop", 800, 400, 150, 150)
    ]);
  }

  const TEMPLATES = [
    card("blank-land", "Blank landscape", "Blank", side(bg("solid", "#ffffff"), []), side(bg("solid", "#ffffff"), [])),
    card("blank-port", "Blank portrait", "Blank", side(bg("solid", "#ffffff"), []), side(bg("solid", "#ffffff"), []), "portrait"),

    card("staff-id", "Staff ID", "Work", idFront({ title: "STAFF", role: "Operations", org: "NORTHLINE STUDIO" }), idBack({ code: "STAFF-10482" })),
    card("contractor", "Contractor", "Work", idFront({ title: "CONTRACTOR", accent: "#8a4b08", role: "Site contractor", icon: "icon-hardhat", org: "HARBOUR WORKS" }), idBack({ code: "CON-2201" })),
    card("visitor", "Visitor", "Work", idFront({ title: "VISITOR", accent: "#0f6b5c", role: "Day visitor", org: "CITY CAMPUS", line2: "Valid today only" }), idBack({ code: "VIS-0091", terms: "Escort required in restricted areas." })),
    card("security", "Security", "Work", idFront({ title: "SECURITY", accent: "#1b2430", role: "Officer", icon: "icon-lock", badge: "shield", org: "GATEHOUSE" }), idBack({ code: "SEC-4410" })),
    card("medical-staff", "Medical staff", "Work", idFront({ title: "MEDICAL STAFF", accent: "#0b6e4f", role: "Clinician", icon: "icon-medcross", org: "RIVERSIDE CLINIC" }), idBack({ code: "MED-1188" })),
    card("care-worker", "Care worker", "Work", idFront({ title: "CARE WORKER", accent: "#3d5a80", role: "Support worker", icon: "icon-heartpulse", org: "WILLOW HOUSE" }), idBack({ code: "CARE-330" })),
    card("warehouse", "Warehouse", "Work", idFront({ title: "WAREHOUSE", accent: "#9a3412", role: "Picker", icon: "icon-hardhat", org: "DOCK 4" }), idBack({ code: "WH-7781" })),
    card("volunteer", "Volunteer", "Work", idFront({ title: "VOLUNTEER", accent: "#365314", role: "Event volunteer", icon: "icon-gift", org: "COMMUNITY HUB" }), idBack({ code: "VOL-204" })),
    card("intern", "Intern", "Work", idFront({ title: "INTERN", accent: "#1e3a5f", role: "Summer intern", org: "ATELIER 12" }), idBack({ code: "INT-019" })),
    card("press", "Press", "Work", idFront({ title: "PRESS", accent: "#7f1d1d", role: "Reporter", icon: "icon-camera", org: "FIELD DESK" }), idBack({ code: "PRESS-55", terms: "Access to media areas only." })),

    card("wedding-guest", "Wedding guest", "Events",
      side(bg("gradient", "#f8efe4", "#e7d3c1", { angle: 160 }), [
        text("TOGETHER WITH THEIR FAMILIES", 80, 70, 850, 36, { align: "center", size: 18, letterSpacing: 3, color: "#7a5a3a", bold: false }),
        text("Wedding Guest", 80, 130, 850, 70, { align: "center", size: 52, font: "Great Vibes", bold: false, color: "#5c3b28" }),
        artifact("icon-rings", 445, 220, 120, 120, { color: "#7a5a3a" }),
        text("Jordan Hale", 80, 360, 850, 50, { align: "center", size: 36, font: "Playfair Display" }),
        text("Saturday 12 June  ·  Table 4", 80, 430, 850, 40, { align: "center", size: 22, bold: false }),
        artifact("laurel", 80, 500, 90, 90),
        artifact("laurel", 840, 500, 90, 90)
      ]),
      side(bg("solid", "#f8efe4"), [
        text("Please keep this card with you", 80, 80, 850, 40, { align: "center", size: 22, bold: false }),
        artifact("qr", 400, 180, 210, 210, { artifactText: "Table 4" }),
        text("Scan for seating", 80, 420, 850, 36, { align: "center", size: 20, bold: false }),
        text("With love, the hosts", 80, 500, 850, 40, { align: "center", size: 24, font: "Great Vibes", bold: false })
      ])
    ),
    card("vip-event", "VIP", "Events",
      side(bg("solid", "#141414"), [
        shape("rect", 0, 0, 1011, 18, { fill: "#d4af37" }),
        text("VIP", 60, 80, 880, 90, { size: 84, color: "#d4af37", font: "Cinzel", align: "center" }),
        text("ALL ACCESS", 60, 180, 880, 40, { size: 24, color: "#f4efe6", align: "center", letterSpacing: 8 }),
        text("Morgan Ellis", 60, 280, 880, 50, { size: 36, color: "#ffffff", align: "center", font: "Playfair Display" }),
        artifact("stamp-vip", 430, 370, 150, 150),
        text("Evening session", 60, 540, 880, 36, { size: 20, color: "#d4af37", align: "center", bold: false })
      ]),
      idBack({ paper: "#1a1a1a", code: "VIP-001", terms: "Non-transferable. Present on request." })
    ),
    card("backstage", "Backstage", "Events", idFront({ title: "BACKSTAGE", accent: "#4c1d95", role: "Crew", icon: "icon-mic", org: "LIVE HALL" }), idBack({ code: "BACK-12" })),
    card("festival", "Festival", "Events",
      side(bg("diagonal", "#ff6b35", "#1d3557", { angle: 35, split: 0.5 }), [
        text("FESTIVAL", 50, 50, 900, 70, { size: 64, color: "#fff", font: "Bebas Neue" }),
        text("Weekend pass", 50, 130, 900, 40, { size: 26, color: "#ffe8d6", bold: false }),
        text("Sam Rivera", 50, 250, 600, 50, { size: 36, color: "#fff" }),
        artifact("icon-ticket", 780, 240, 140, 140, { color: "#fff" }),
        artifact("barcode", 50, 430, 560, 140, { artifactText: "FEST-2027" })
      ]),
      side(bg("solid", "#1d3557"), [
        text("Wristband rules", 50, 50, 900, 40, { size: 28, color: "#fff" }),
        text("Keep this pass visible. Re-entry needs a scan at the gate.", 50, 110, 900, 80, { size: 22, color: "#dbe7f3", bold: false }),
        artifact("qr", 400, 240, 210, 210, { artifactText: "FEST-2027" })
      ])
    ),
    card("conference", "Conference delegate", "Events", idFront({ title: "DELEGATE", accent: "#0f3d5e", role: "Conference 2027", icon: "icon-calendar", org: "FORUM HALL" }), idBack({ code: "DEL-880" })),
    card("speaker", "Speaker", "Events", idFront({ title: "SPEAKER", accent: "#7c2d12", role: "Keynote", icon: "icon-mic", org: "FORUM HALL" }), idBack({ code: "SPK-12" })),
    card("birthday", "Birthday", "Events",
      side(bg("gradient", "#ffe5ec", "#ffc2d1", { angle: 120 }), [
        text("Happy Birthday", 60, 80, 890, 70, { align: "center", size: 52, font: "Pacifico", bold: false, color: "#9d174d" }),
        artifact("icon-cake", 430, 180, 150, 150, { color: "#9d174d" }),
        text("For Riley", 60, 360, 890, 50, { align: "center", size: 36, font: "Playfair Display" }),
        text("Admit one guest of honour", 60, 430, 890, 36, { align: "center", size: 20, bold: false })
      ]),
      side(bg("solid", "#fff1f2"), [
        text("Make a wish", 60, 80, 890, 50, { align: "center", size: 32, font: "Pacifico", bold: false }),
        artifact("icon-gift", 430, 200, 150, 150, { color: "#9d174d" }),
        text("With love from everyone", 60, 420, 890, 40, { align: "center", size: 22, bold: false })
      ])
    ),
    card("hen-stag", "Hen / stag", "Events",
      side(bg("solid", "#111827"), [
        text("WEEKEND PASS", 50, 60, 900, 40, { size: 22, color: "#fbbf24", letterSpacing: 6, align: "center" }),
        text("The Last Fling", 50, 120, 900, 70, { size: 52, color: "#fff", align: "center", font: "Bebas Neue" }),
        text("Guest: Casey Quinn", 50, 230, 900, 40, { size: 28, color: "#fde68a", align: "center" }),
        artifact("icon-star", 430, 320, 150, 150, { color: "#fbbf24" }),
        text("Saturday night  ·  Meet at 7", 50, 520, 900, 36, { size: 20, color: "#e5e7eb", align: "center", bold: false })
      ]),
      side(bg("solid", "#1f2937"), [
        text("Keep this card on you", 50, 80, 900, 40, { align: "center", size: 24, color: "#fff" }),
        artifact("barcode", 220, 220, 560, 150, { artifactText: "PARTY-07" }),
        text("If found, call the organiser", 50, 430, 900, 36, { align: "center", size: 20, color: "#d1d5db", bold: false })
      ])
    ),
    card("prom", "Prom", "Events",
      side(bg("gradient", "#1e1b4b", "#4c1d95", { angle: 140 }), [
        text("PROM NIGHT", 60, 70, 890, 40, { align: "center", size: 22, color: "#f5d0fe", letterSpacing: 6 }),
        text("A Night of Stars", 60, 130, 890, 70, { align: "center", size: 48, color: "#fff", font: "Playfair Display" }),
        text("Guest: Avery Cole", 60, 240, 890, 40, { align: "center", size: 28, color: "#e9d5ff" }),
        artifact("icon-crown", 430, 330, 150, 150, { color: "#f5d0fe" }),
        text("Doors 7pm", 60, 520, 890, 36, { align: "center", size: 20, color: "#ddd6fe", bold: false })
      ]),
      side(bg("solid", "#1e1b4b"), [
        text("Ticket includes cloakroom", 60, 80, 890, 40, { align: "center", size: 24, color: "#fff" }),
        artifact("qr", 400, 200, 210, 210, { artifactText: "PROM-2027" }),
        text("Show this card at the door", 60, 460, 890, 36, { align: "center", size: 20, color: "#ddd6fe", bold: false })
      ])
    ),
    card("graduation", "Graduation", "Events",
      side(bg("solid", "#0f172a"), [
        artifact("icon-grad", 60, 50, 110, 110, { color: "#fbbf24" }),
        text("GRADUATE", 190, 70, 740, 60, { size: 48, color: "#fbbf24", font: "Cinzel" }),
        text("Class of 2027", 190, 140, 740, 36, { size: 22, color: "#e2e8f0", bold: false }),
        text("Taylor Brooks", 60, 260, 890, 50, { size: 40, color: "#fff", font: "Playfair Display" }),
        text("Bachelor of Arts", 60, 320, 890, 36, { size: 24, color: "#cbd5e1", bold: false }),
        artifact("laurel", 430, 400, 150, 150)
      ]),
      side(bg("solid", "#111827"), [
        text("Congratulations", 60, 80, 890, 50, { align: "center", size: 36, color: "#fbbf24", font: "Great Vibes", bold: false }),
        text("We are proud of you.", 60, 180, 890, 40, { align: "center", size: 24, color: "#e5e7eb", bold: false }),
        artifact("stamp-approved", 400, 280, 200, 200)
      ])
    ),
    card("christmas", "Christmas party", "Events",
      side(bg("solid", "#14532d"), [
        text("CHRISTMAS PARTY", 50, 60, 910, 40, { align: "center", size: 22, color: "#fecaca", letterSpacing: 4 }),
        text("Festive Guest", 50, 120, 910, 70, { align: "center", size: 52, color: "#fff", font: "Playfair Display" }),
        text("Jamie Hart", 50, 220, 910, 44, { align: "center", size: 32, color: "#fde68a" }),
        artifact("icon-gift", 430, 300, 150, 150, { color: "#fecaca" }),
        text("24 December  ·  7pm", 50, 500, 910, 36, { align: "center", size: 22, color: "#dcfce7", bold: false })
      ]),
      side(bg("solid", "#7f1d1d"), [
        text("Secret Santa name inside", 50, 80, 910, 40, { align: "center", size: 24, color: "#fff" }),
        text("Draw a name and keep it kind.", 50, 150, 910, 40, { align: "center", size: 20, color: "#fecaca", bold: false }),
        artifact("icon-star", 430, 260, 150, 150, { color: "#fde68a" })
      ])
    ),

    card("gym", "Gym", "Activities", idFront({ title: "GYM MEMBER", accent: "#111827", role: "Full access", icon: "icon-dumbbell", org: "IRON ROOM" }), idBack({ code: "GYM-441" })),
    card("sports-player", "Sports player", "Activities", idFront({ title: "PLAYER", accent: "#1d4ed8", role: "Squad 12", icon: "icon-ball", org: "HARBOUR FC" }), idBack({ code: "PLY-12" })),
    card("coach", "Coach", "Activities", idFront({ title: "COACH", accent: "#0f766e", role: "Head coach", icon: "icon-whistle", org: "HARBOUR FC" }), idBack({ code: "CCH-01" })),
    card("martial-arts", "Martial arts", "Activities", idFront({ title: "MARTIAL ARTS", accent: "#7f1d1d", role: "Grade 4", icon: "icon-star", org: "EAST DOJO" }), idBack({ code: "MA-404" })),
    card("dance", "Dance", "Activities", idFront({ title: "DANCE", accent: "#9d174d", role: "Company member", icon: "icon-mask", org: "LINE STUDIO" }), idBack({ code: "DAN-88" })),
    card("chess", "Chess", "Activities", idFront({ title: "CHESS CLUB", accent: "#1f2937", role: "Club player", icon: "icon-chess", org: "KNIGHT ROOM" }), idBack({ code: "CHS-21" })),
    card("esports", "Esports", "Activities", idFront({ title: "ESPORTS", accent: "#312e81", role: "Roster", icon: "icon-gamepad", org: "NIGHT CIRCUIT", titleFont: "Orbitron" }), idBack({ code: "ESP-09" })),
    card("book-club", "Book club", "Activities", idFront({ title: "BOOK CLUB", accent: "#3f3f46", role: "Member", icon: "icon-book", org: "CHAPTER HOUSE" }), idBack({ code: "BK-17" })),
    card("fishing", "Fishing", "Activities", idFront({ title: "ANGLER", accent: "#155e75", role: "Weekend permit", icon: "icon-fish", org: "REED LAKE" }), idBack({ code: "FISH-3" })),
    card("hiking", "Hiking", "Activities", idFront({ title: "HIKER", accent: "#3f6212", role: "Trail member", icon: "icon-mountain", org: "RIDGE CLUB" }), idBack({ code: "HIKE-6" })),
    card("swimming", "Swimming", "Activities", idFront({ title: "SWIMMER", accent: "#0369a1", role: "Lane pass", icon: "icon-wave", org: "BLUE POOL" }), idBack({ code: "SWIM-4" })),

    card("student", "Student", "Education", idFront({ title: "STUDENT", accent: "#1e3a8a", role: "Year 11", icon: "icon-book", org: "WESTFIELD SCHOOL" }), idBack({ code: "STU-1102" })),
    card("teacher", "Teacher", "Education", idFront({ title: "TEACHER", accent: "#1e40af", role: "Faculty", icon: "icon-grad", org: "WESTFIELD SCHOOL" }), idBack({ code: "TCH-44" })),
    card("library", "Library", "Education", idFront({ title: "LIBRARY", accent: "#44403c", role: "Borrower", icon: "icon-book", org: "TOWN LIBRARY" }), idBack({ code: "LIB-908" })),
    card("school-trip", "School trip", "Education", idFront({ title: "SCHOOL TRIP", accent: "#0f766e", role: "Pupil", icon: "icon-mountain", org: "YEAR 8 VISIT", line2: "Coach B" }), idBack({ code: "TRIP-8B", terms: "Stay with the group. Staff numbers are on the reverse." })),
    card("kids-explorer", "Kids' explorer", "Education",
      side(bg("solid", "#fef3c7"), [
        text("EXPLORER", 50, 40, 900, 60, { size: 52, font: "Fredoka", color: "#b45309" }),
        artifact("icon-compass", 50, 140, 140, 140, { color: "#b45309" }),
        text("Name: ________", 220, 160, 700, 40, { size: 28, bold: false }),
        text("I am a brave explorer.", 220, 220, 700, 40, { size: 22, bold: false }),
        artifact("icon-star", 800, 40, 120, 120, { color: "#d97706" }),
        text("Adventure club", 50, 520, 900, 40, { size: 22, color: "#92400e" })
      ]),
      side(bg("solid", "#fffbeb"), [
        text("If lost, I belong to:", 50, 60, 900, 40, { size: 24 }),
        text("Parent / carer: ________", 50, 140, 900, 40, { size: 22, bold: false }),
        text("Phone: ________", 50, 200, 900, 40, { size: 22, bold: false }),
        artifact("icon-phone", 50, 300, 100, 100, { color: "#b45309" })
      ])
    ),

    card("club-member", "Club member", "Membership", idFront({ title: "MEMBER", accent: "#1d4e89", role: "Full member", icon: "icon-idcard", org: "HARBOUR CLUB" }), idBack({ code: "MEM-300" })),
    card("loyalty", "Loyalty stamp", "Membership",
      side(bg("solid", "#fff7ed"), [
        text("LOYALTY CARD", 50, 40, 900, 50, { size: 36, color: "#9a3412" }),
        text("Collect 8 stamps", 50, 100, 900, 34, { size: 20, bold: false }),
        ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => shape("circle", 70 + (i % 4) * 220, 180 + Math.floor(i / 4) * 180, 140, 140, { fill: "#fed7aa", stroke: "#9a3412", strokeWidth: 4 }))
      ]),
      side(bg("solid", "#9a3412"), [
        text("Thank you for coming back", 50, 80, 900, 50, { align: "center", size: 28, color: "#fff" }),
        artifact("qr-shop", 400, 200, 210, 210),
        text("Show this card at the till", 50, 460, 900, 36, { align: "center", size: 20, color: "#ffedd5", bold: false })
      ])
    ),
    card("gift-card", "Gift card", "Membership",
      side(bg("gradient", "#111827", "#1f2937", { angle: 120 }), [
        text("GIFT CARD", 50, 50, 900, 40, { size: 22, color: "#fbbf24", letterSpacing: 4 }),
        text("A gift for you", 50, 120, 900, 60, { size: 44, color: "#fff", font: "Playfair Display" }),
        text("Value  £25", 50, 220, 900, 50, { size: 36, color: "#fbbf24" }),
        artifact("icon-gift", 800, 40, 140, 140, { color: "#fbbf24" }),
        text("No expiry on unused balance", 50, 520, 900, 36, { size: 18, color: "#d1d5db", bold: false })
      ]),
      side(bg("solid", "#111827"), [
        artifact("barcode", 180, 180, 650, 160, { artifactText: "GIFT-2500" }),
        text("Present this card to redeem", 50, 400, 900, 36, { align: "center", size: 20, color: "#e5e7eb", bold: false })
      ])
    ),
    card("business", "Business card", "Membership",
      side(bg("solid", "#f8fafc"), [
        shape("rect", 0, 0, 28, 638, { fill: "#0f172a" }),
        text("Alex Morgan", 80, 80, 850, 60, { size: 44, font: "Playfair Display" }),
        text("Independent maker", 80, 150, 850, 36, { size: 22, bold: false, color: "#475569" }),
        text("hello@example.com", 80, 280, 850, 32, { size: 20, bold: false, font: "IBM Plex Mono" }),
        text("07000 000000", 80, 320, 850, 32, { size: 20, bold: false, font: "IBM Plex Mono" }),
        artifact("qr-shop", 800, 430, 150, 150)
      ]),
      side(bg("solid", "#0f172a"), [
        text("ADVENTURE ID LAB", 60, 240, 890, 50, { align: "center", size: 28, color: "#f8fafc", letterSpacing: 4 }),
        text("Custom printed cards", 60, 310, 890, 36, { align: "center", size: 20, color: "#cbd5e1", bold: false })
      ])
    ),
    card("discount", "Discount", "Membership",
      side(bg("solid", "#fef2f2"), [
        text("SAVE", 50, 50, 900, 40, { size: 22, color: "#991b1b", letterSpacing: 6, align: "center" }),
        text("20% OFF", 50, 120, 900, 90, { size: 84, color: "#991b1b", align: "center", font: "Bebas Neue" }),
        text("Show this card at checkout", 50, 240, 900, 36, { size: 22, align: "center", bold: false }),
        artifact("barcode", 220, 360, 560, 150, { artifactText: "SAVE20" })
      ]),
      side(bg("solid", "#991b1b"), [
        text("One use per visit", 50, 80, 900, 40, { align: "center", size: 26, color: "#fff" }),
        text("Cannot be combined with other offers.", 50, 150, 900, 40, { align: "center", size: 20, color: "#fecaca", bold: false }),
        artifact("stamp-approved", 400, 260, 200, 200)
      ])
    ),

    card("secret-agent", "Secret agent", "Fun",
      side(bg("solid", "#0b1220"), [
        text("FIELD AGENT", 50, 40, 900, 36, { size: 20, color: "#94a3b8", letterSpacing: 6 }),
        text("CLASSIFIED", 50, 90, 900, 60, { size: 48, color: "#f8fafc", font: "Black Ops One" }),
        frame(50, 180, 240, 300),
        text("Codename: NIGHTJAR", 320, 200, 640, 40, { size: 26, color: "#e2e8f0", font: "Share Tech Mono" }),
        text("Clearance: 3", 320, 260, 640, 34, { size: 22, color: "#94a3b8", bold: false, font: "Share Tech Mono" }),
        artifact("stamp-classified", 760, 400, 180, 180),
        artifact("fingerprint", 320, 340, 140, 180)
      ]),
      side(bg("solid", "#111827"), [
        artifact("guilloche", 0, 0, 1011, 638, { opacity: 0.35 }),
        text("If found, destroy this card.", 50, 80, 900, 40, { size: 24, color: "#f8fafc" }),
        artifact("barcode", 180, 250, 650, 160, { artifactText: "AGENT-07" })
      ])
    ),
    card("space", "Space explorer", "Fun",
      side(bg("gradient", "#020617", "#1e1b4b", { angle: 160 }), [
        artifact("icon-rocket", 50, 40, 120, 120, { color: "#93c5fd" }),
        text("SPACE EXPLORER", 190, 60, 760, 50, { size: 36, color: "#e0f2fe", font: "Orbitron" }),
        text("Cadet: Nova Hale", 50, 200, 900, 44, { size: 30, color: "#fff" }),
        text("Mission: Outer rim survey", 50, 260, 900, 36, { size: 22, color: "#93c5fd", bold: false }),
        artifact("icon-globe", 800, 420, 140, 140, { color: "#93c5fd" })
      ]),
      side(bg("solid", "#020617"), [
        text("Return vector", 50, 60, 900, 40, { size: 24, color: "#e0f2fe", font: "Share Tech Mono" }),
        artifact("qr", 400, 180, 210, 210, { artifactText: "MISSION-NOVA" }),
        text("Keep this pass on your suit", 50, 460, 900, 36, { align: "center", size: 20, color: "#93c5fd", bold: false })
      ])
    ),
    card("detective", "Detective", "Fun",
      side(bg("solid", "#1c1917"), [
        text("DETECTIVE", 50, 50, 900, 50, { size: 42, color: "#f5f5f4", font: "Special Elite" }),
        artifact("icon-search", 50, 140, 120, 120, { color: "#d6d3d1" }),
        text("Case file open", 200, 170, 740, 40, { size: 26, color: "#e7e5e4" }),
        text("Investigator: R. Shaw", 50, 300, 900, 40, { size: 28, color: "#fafaf9" }),
        artifact("stamp-approved", 760, 400, 180, 180)
      ]),
      side(bg("solid", "#292524"), [
        text("Notes", 50, 50, 900, 40, { size: 24, color: "#f5f5f4" }),
        text("Follow the facts. Keep this card dry.", 50, 120, 900, 80, { size: 20, color: "#d6d3d1", bold: false }),
        artifact("fingerprint", 400, 260, 200, 240)
      ])
    ),
    card("pirate", "Pirate", "Fun",
      side(bg("solid", "#1c1917"), [
        text("CREW CARD", 50, 40, 900, 36, { size: 20, color: "#fbbf24", letterSpacing: 4 }),
        text("Pirate", 50, 90, 900, 70, { size: 64, color: "#fef3c7", font: "Pirata One" }),
        artifact("icon-anchor", 50, 200, 140, 140, { color: "#fbbf24" }),
        text("Name: Red Quinn", 220, 230, 700, 44, { size: 30, color: "#fff" }),
        text("Ship: The Lantern", 220, 290, 700, 36, { size: 22, color: "#fde68a", bold: false })
      ]),
      side(bg("solid", "#44403c"), [
        text("Articles of the ship", 50, 60, 900, 40, { size: 26, color: "#fef3c7" }),
        text("Share the watch. Keep the card dry.", 50, 130, 900, 60, { size: 20, color: "#e7e5e4", bold: false }),
        artifact("icon-anchor", 430, 280, 150, 150, { color: "#fbbf24" })
      ])
    ),
    card("superhero", "Generic superhero", "Fun",
      side(bg("diagonal", "#b91c1c", "#1e3a8a", { angle: 40, split: 0.5 }), [
        text("HERO ID", 50, 50, 900, 40, { size: 22, color: "#fde68a", letterSpacing: 6 }),
        text("City Guardian", 50, 110, 900, 70, { size: 52, color: "#fff", font: "Bebas Neue" }),
        text("Alias: ________", 50, 220, 900, 40, { size: 28, color: "#fff" }),
        artifact("shield", 780, 360, 160, 160),
        text("Protect. Help. Return lost cards.", 50, 520, 700, 36, { size: 18, color: "#fee2e2", bold: false })
      ]),
      side(bg("solid", "#1e3a8a"), [
        text("Emergency contact", 50, 60, 900, 40, { size: 26, color: "#fff" }),
        text("HQ desk: 07000 111222", 50, 130, 900, 36, { size: 22, color: "#dbeafe", bold: false }),
        artifact("icon-star", 430, 260, 150, 150, { color: "#fde68a" })
      ])
    ),
    card("wizard-school", "Generic wizard school", "Fun",
      side(bg("solid", "#1e1b4b"), [
        text("WIZARD SCHOOL", 50, 40, 900, 36, { size: 20, color: "#fde68a", letterSpacing: 4 }),
        text("Student of Magic", 50, 90, 900, 60, { size: 42, color: "#f5f3ff", font: "Cinzel" }),
        artifact("icon-wand", 50, 180, 120, 120, { color: "#fde68a" }),
        text("House: North Tower", 200, 210, 740, 40, { size: 26, color: "#ddd6fe" }),
        text("Year: First", 200, 260, 740, 36, { size: 22, color: "#c4b5fd", bold: false }),
        artifact("icon-moon", 800, 430, 130, 130, { color: "#fde68a" })
      ]),
      side(bg("solid", "#312e81"), [
        text("Library hours after dusk", 50, 80, 900, 40, { align: "center", size: 24, color: "#f5f3ff" }),
        artifact("icon-book", 430, 200, 150, 150, { color: "#fde68a" }),
        text("Return borrowed spellbooks", 50, 420, 900, 36, { align: "center", size: 20, color: "#ddd6fe", bold: false })
      ])
    ),
    card("pet-id", "Pet ID", "Fun",
      side(bg("solid", "#ecfdf5"), [
        text("PET ID", 50, 40, 900, 40, { size: 22, color: "#047857", letterSpacing: 4 }),
        artifact("icon-paw", 50, 110, 140, 140, { color: "#047857" }),
        frame(220, 110, 220, 220, { frame: "circle" }),
        text("Name: Mochi", 470, 140, 490, 44, { size: 34 }),
        text("Species: Cat", 470, 200, 490, 34, { size: 22, bold: false }),
        text("Microchip: 000111", 470, 244, 490, 34, { size: 20, bold: false, font: "IBM Plex Mono" })
      ]),
      side(bg("solid", "#064e3b"), [
        text("If found, please call", 50, 60, 900, 40, { size: 26, color: "#ecfdf5" }),
        text("Owner: ________", 50, 140, 900, 36, { size: 22, color: "#d1fae5", bold: false }),
        text("Phone: ________", 50, 190, 900, 36, { size: 22, color: "#d1fae5", bold: false }),
        artifact("icon-phone", 50, 280, 110, 110, { color: "#a7f3d0" })
      ])
    ),
    card("best-parent", "Best dad / mum", "Fun",
      side(bg("gradient", "#fff7ed", "#ffedd5", { angle: 140 }), [
        text("BEST DAD / MUM", 50, 70, 910, 40, { align: "center", size: 22, color: "#9a3412", letterSpacing: 3 }),
        text("Official legend", 50, 130, 910, 70, { align: "center", size: 48, font: "Pacifico", bold: false, color: "#9a3412" }),
        artifact("icon-heartpulse", 430, 240, 150, 150, { color: "#c2410c" }),
        text("Awarded with love", 50, 440, 910, 40, { align: "center", size: 22, bold: false })
      ]),
      side(bg("solid", "#9a3412"), [
        text("Redeem for one hug", 50, 80, 910, 50, { align: "center", size: 32, color: "#fff", font: "Pacifico", bold: false }),
        text("No expiry. Unlimited uses.", 50, 180, 910, 36, { align: "center", size: 20, color: "#ffedd5", bold: false }),
        artifact("stamp-vip", 400, 280, 200, 200)
      ])
    ),
    card("emergency", "Emergency contact", "Fun",
      side(bg("solid", "#fef2f2"), [
        shape("rect", 0, 0, 1011, 120, { fill: "#b91c1c" }),
        text("EMERGENCY CONTACT", 40, 36, 930, 50, { size: 36, color: "#fff" }),
        text("Name: ________", 50, 170, 900, 40, { size: 26, bold: false }),
        text("Blood group: ________", 50, 230, 900, 40, { size: 26, bold: false }),
        text("Contact: ________", 50, 290, 900, 40, { size: 26, bold: false }),
        text("Phone: ________", 50, 350, 900, 40, { size: 26, bold: false }),
        artifact("icon-alert", 820, 460, 120, 120, { color: "#b91c1c" })
      ]),
      side(bg("solid", "#7f1d1d"), [
        text("Medical notes", 50, 50, 900, 40, { size: 28, color: "#fff" }),
        text("Conditions, medicines, and doctor details.", 50, 120, 900, 80, { size: 20, color: "#fecaca", bold: false }),
        artifact("icon-medcross", 430, 280, 150, 150, { color: "#fecaca" })
      ])
    ),
    card("allergy", "Allergy card", "Fun",
      side(bg("solid", "#fff7ed"), [
        shape("rect", 0, 0, 1011, 120, { fill: "#c2410c" }),
        text("ALLERGY CARD", 40, 36, 930, 50, { size: 36, color: "#fff" }),
        text("I am allergic to:", 50, 160, 900, 40, { size: 26 }),
        text("________________________", 50, 220, 900, 40, { size: 26, bold: false }),
        text("Please check before serving food.", 50, 300, 900, 40, { size: 20, bold: false }),
        artifact("icon-alert", 820, 460, 120, 120, { color: "#c2410c" })
      ]),
      side(bg("solid", "#9a3412"), [
        text("Emergency", 50, 60, 900, 40, { size: 28, color: "#fff" }),
        text("If I am unwell, call ________", 50, 140, 900, 40, { size: 22, color: "#ffedd5", bold: false }),
        text("I carry my usual medicine.", 50, 200, 900, 40, { size: 22, color: "#ffedd5", bold: false }),
        artifact("icon-pill", 430, 300, 150, 150, { color: "#ffedd5" })
      ])
    )
  ];

  function categories() {
    return ["All", "Blank"].concat([...new Set(TEMPLATES.map((t) => t.category).filter((c) => c !== "Blank"))]);
  }

  function list() {
    return TEMPLATES.slice();
  }

  function get(id) {
    return TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];
  }

  function cloneTemplate(id) {
    return JSON.parse(JSON.stringify(get(id)));
  }

  root.CustomCardTemplates = { list, get, cloneTemplate, categories, helpers: { text, artifact, shape, frame, bg, side } };
})(typeof window !== "undefined" ? window : globalThis);
