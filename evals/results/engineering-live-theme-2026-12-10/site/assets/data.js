/* Sample data for the Maplewood Community Garden demo site.
   Stored locally so the site works offline. All content is fictional. */
window.SITE_DATA = {
  organization: {
    name: "Maplewood Community Garden",
    tagline: "A shared garden in the heart of Maplewood",
    email: "hello@maplewoodgarden.example",
    phone: "(613) 555-0142",
    phoneHref: "+16135550142",
    address: "42 Maplewood Lane, Ottawa, ON K2P 0A1",
    hours: [
      "Tuesday to Friday: 9 a.m. to 6 p.m.",
      "Saturday and Sunday: 10 a.m. to 4 p.m.",
      "Closed on Mondays and statutory holidays"
    ]
  },
  events: [
    {
      date: "2026-12-14",
      time: "10:00",
      endTime: "13:00",
      title: "Winter seed swap",
      location: "Greenhouse room",
      description:
        "Bring seeds you have saved or extra packets to share. New gardeners are welcome, and we have starter seeds to give away."
    },
    {
      date: "2027-01-10",
      time: "13:00",
      endTime: "15:00",
      title: "Pruning workshop",
      location: "Orchard corner",
      description:
        "Learn how to prune fruit trees safely with our volunteer orchard lead. Tools are provided, and no experience is needed."
    },
    {
      date: "2027-02-07",
      time: "12:00",
      endTime: "15:00",
      title: "Community potluck",
      location: "Main shed",
      description:
        "Share a dish and meet your neighbours. We will also share plans for the spring planting season and answer questions about plots."
    }
  ]
};
