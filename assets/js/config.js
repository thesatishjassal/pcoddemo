/* =====================================================================
   FUNNEL SETTINGS: the only file you need to edit.
   Everything marked SAMPLE is placeholder content: replace it with the
   real expert's details before going live.
   ===================================================================== */
window.FUNNEL = {
  /* SAMPLE expert. Use only qualifications the expert really holds. */
  expert: {
    name: "Dr Priya Sharma",
    initials: "PS",
    title: "Women's health nutritionist",
    practice: "PCOS Nutrition Clinic",
    bio: "I help women with PCOS (also called PCOD) understand their symptoms and build food and lifestyle habits that fit real life. No extreme diets, no judgement.",
    email: "hello@example.co.uk",
    // Shown on the thank-you page. Use the expert's WhatsApp Business number.
    whatsapp: "+44 7700 900000",
  },

  /* The one paid session. */
  session: {
    name: "PCOS Clarity Session",
    minutes: 60,
    price: 85, // GBP
  },

  /* Video call choice offered at checkout. */
  platforms: [
    {
      id: "meet",
      name: "Google Meet",
      note: "Opens in your browser. Nothing to download.",
    },
    {
      id: "zoom",
      name: "Zoom",
      note: "Works in the Zoom app or your browser.",
    },
  ],

  /* Bookable times, in UK time. Days: 0 = Sunday ... 6 = Saturday.
     Connect a real calendar (Calendly / Cal.com / Make) before going live,
     so booked times disappear. Until then every listed time shows as free. */
  availability: {
    timezone: "Europe/London",
    daysAhead: 14,
    minNoticeHours: 24,
    days: {
      1: ["10:00", "11:30", "14:00", "15:30", "18:00"],
      2: ["10:00", "11:30", "14:00", "15:30", "18:00", "19:30"],
      3: ["10:00", "11:30", "14:00", "15:30"],
      4: ["10:00", "11:30", "14:00", "15:30", "18:00", "19:30"],
      5: ["10:00", "11:30", "14:00"],
      6: ["10:00", "11:30"],
    },
    // Whole days ("2026-12-25") or single times ("2026-12-15T14:00") to hide.
    blocked: ["2026-12-25", "2026-12-26", "2027-01-01"],
  },

  /* Order bumps: optional extras ticked at checkout. */
  addons: [
    {
      id: "labs",
      title: "Add a blood test review",
      text: "Send your recent blood test results before the session and we'll go through what they mean for your plan. (Not a diagnosis.)",
      price: 20,
    },
    {
      id: "summary",
      title: "Add a recording and written summary",
      text: "Get the session recording and a one-page summary of your plan, so you don't have to take notes.",
      price: 15,
    },
  ],

  /* One-time offer shown once, after payment. */
  upsell: {
    eyebrow: "One-time offer · only on this page",
    title: "Want your plan turned into a 7-day meal plan?",
    lead: "After your session, we'll write a PCOS-friendly 7-day meal plan around the foods you like, with a shopping list.",
    bullets: [
      "7 days of breakfasts, lunches, dinners and snacks",
      "Built around your plan, your tastes and your budget",
      "A ready-to-use shopping list, sent within 3 days of your session",
    ],
    price: 24,
    yes: "Yes, add my 7-day meal plan",
    no: "No thanks, show me my booking",
  },

  /* What the session includes (shown on the sales page). */
  included: [
    ["60-minute 1:1 video call", "On Google Meet or Zoom, from home."],
    [
      "A look at your symptoms, cycle and routine",
      "So the advice fits you, not a generic PCOS diet.",
    ],
    [
      "Your 4-week starter plan",
      "Food, movement and sleep steps, emailed within 48 hours.",
    ],
    [
      "One follow-up question by email",
      "Within 7 days, if something comes up while you try the plan.",
    ],
  ],

  /* Cancellation policy, shown at checkout and on the thank-you page. */
  policy: {
    reschedule: "Free to reschedule up to 24 hours before your session.",
    refund: "Full refund if you cancel at least 48 hours before.",
    late: "Cancellations within 24 hours aren't refunded.",
  },

  /* ---- Payments (leave empty to preview the funnel without paying) ----
     Stripe → Payment Links. One link per combination of add-ons.
     After payment, redirect each link to:
       https://YOUR-SITE/offer.html?session_id={CHECKOUT_SESSION_ID}
     and the upsell link to:
       https://YOUR-SITE/thank-you.html?session_id={CHECKOUT_SESSION_ID}&upsell=added */
  paymentLinks: {
    base: "", //            session only: £85
    labs: "", //            + blood test review: £105
    summary: "", //         + recording & summary: £100
    "labs+summary": "", //  + both: £120
    upsell: "", //          7-day meal plan: £24
  },

  /* Optional Make.com "Custom webhook". Gets every booking (time, Meet/Zoom,
     reminders choice) so Make can create the calendar event, the video
     link and the email + WhatsApp reminders. Visible in the browser. */
  makeWebhook: "",

  /* VSL page (vsl.html). videoUrl: YouTube, Vimeo or .mp4 link. Leave empty for a demo player.
     The Book button appears ctaDelaySeconds after Play. Set 0 to show it straight away. */
  vsl: {
    videoUrl: "",
    poster: "", // optional image shown before play, e.g. "assets/img/vsl-poster.jpg"
    lengthLabel: "6 min",
    ctaDelaySeconds: 20,
    headline:
      "Watch this short video before you spend another month guessing about your PCOS.",
    sub: "A 6-minute walkthrough of what a PCOS Clarity Session is, who it's for, and what you leave with.",
  },

  /* Reels: short vertical (9:16) videos of the expert. src = .mp4 file in assets/video/ or a full .mp4 URL.
     Cards with no src show as "coming soon" in demo mode, and the section hides if proof.demo is false. */
  reels: [
    {
      title: "What is PCOS, really?",
      src: "",
      poster:
        "https://images.pexels.com/photos/8376333/pexels-photo-8376333.jpeg",
    },
    {
      title: "3 food swaps that fit real life",
      src: "",
      poster:
        "https://images.pexels.com/photos/8376309/pexels-photo-8376309.jpeg",
    },
    {
      title: "What happens in a session",
      src: "",
      poster:
        "https://images.pexels.com/photos/8376278/pexels-photo-8376278.jpeg",
    },
  ],

  /* Social proof. demo:true shows a "Sample" badge on every item below.
     Before going live: set demo:false, add the expert's real photo and
     certificates, and use only testimonials you have written permission for.
     Don't claim results or cures. UK advertising rules apply to testimonials. */
  proof: {
    demo: true,
    // Photos: a file in assets/img/ or a full image URL.
    expertPhoto:
      "https://images.pexels.com/photos/8376306/pexels-photo-8376306.jpeg?_gl=1*1gt2ztd*_ga*NzY2MjA4Mzg1LjE3NzE3MzQyNTI.*_ga_8JE65Q40S6*czE3OTcyMDg3NTEkbzE4JGcxJHQxNzk3MjA4ODA2JGo1JGwwJGgw", // Pexels 7904471 (Anna Tarazevich). Swap for the real expert's photo.
    credentials: [
      {
        title: "MSc Human Nutrition",
        body: "Sample Institute of Nutrition",
        year: "2017",
      },
      {
        title: "Women's Hormone Health Certificate",
        body: "Sample Academy of Health",
        year: "2020",
      },
      {
        title: "Registered Nutritionist",
        body: "Sample Professional Register",
        year: "2019",
      },
    ],
    testimonials: [
      {
        photo:
          "https://images.pexels.com/photos/1130623/pexels-photo-1130623.jpeg?auto=compress&cs=tinysrgb&w=240&h=240&fit=crop&crop=faces",
        name: "Aisha K.",
        place: "Birmingham",
        text: "I'd had blood tests but nobody explained them. In one hour I knew what to ask my GP and what to change first.",
      },
      {
        photo:
          "https://images.pexels.com/photos/5270668/pexels-photo-5270668.jpeg?auto=compress&cs=tinysrgb&w=240&h=240&fit=crop&crop=faces",
        name: "Emma R.",
        place: "Leeds",
        text: "No extreme rules. Priya built the plan around my shifts and my budget, and the shopping list saved me hours.",
      },
      {
        photo:
          "https://images.pexels.com/photos/2744193/pexels-photo-2744193.jpeg?auto=compress&cs=tinysrgb&w=240&h=240&fit=crop&crop=faces",
        name: "Sana M.",
        place: "London",
        text: "Kind, clear and not judgemental. I left with a plan I could start the next morning.",
      },
    ],
  },

  links: {
    privacy: "#privacy",
    terms: "#terms",
  },
};
