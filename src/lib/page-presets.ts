export interface PagePreset {
  name: string;
  width: number;
  height: number;
  category: string;
}

export const PAGE_PRESETS: PagePreset[] = [
  // Social Media
  { name: "Instagram Post", width: 1080, height: 1080, category: "Social Media" },
  { name: "Instagram Story", width: 1080, height: 1920, category: "Social Media" },
  { name: "Instagram Reel", width: 1080, height: 1920, category: "Social Media" },
  { name: "Facebook Post", width: 1200, height: 630, category: "Social Media" },
  { name: "Facebook Cover", width: 820, height: 312, category: "Social Media" },
  { name: "Twitter Post", width: 1200, height: 675, category: "Social Media" },
  { name: "Twitter Header", width: 1500, height: 500, category: "Social Media" },
  { name: "LinkedIn Post", width: 1200, height: 627, category: "Social Media" },
  { name: "LinkedIn Banner", width: 1584, height: 396, category: "Social Media" },
  { name: "Pinterest Pin", width: 1000, height: 1500, category: "Social Media" },
  { name: "YouTube Thumbnail", width: 1280, height: 720, category: "Social Media" },
  { name: "YouTube Banner", width: 2560, height: 1440, category: "Social Media" },
  { name: "TikTok", width: 1080, height: 1920, category: "Social Media" },

  // Video
  { name: "1080p", width: 1920, height: 1080, category: "Video" },
  { name: "4K UHD", width: 3840, height: 2160, category: "Video" },
  { name: "720p", width: 1280, height: 720, category: "Video" },
  { name: "4:3 Standard", width: 1440, height: 1080, category: "Video" },
  { name: "Vertical (9:16)", width: 1080, height: 1920, category: "Video" },

  // Print
  { name: "A4 Portrait", width: 2480, height: 3508, category: "Print" },
  { name: "A4 Landscape", width: 3508, height: 2480, category: "Print" },
  { name: "A3 Portrait", width: 3508, height: 4961, category: "Print" },
  { name: "A3 Landscape", width: 4961, height: 3508, category: "Print" },
  { name: "A5 Portrait", width: 1748, height: 2480, category: "Print" },
  { name: "US Letter", width: 2550, height: 3300, category: "Print" },
  { name: "US Legal", width: 2550, height: 4200, category: "Print" },
  { name: "Business Card", width: 1050, height: 600, category: "Print" },
  { name: "Flyer (A4)", width: 2480, height: 3508, category: "Print" },
  { name: "Poster (A2)", width: 4961, height: 7016, category: "Print" },

  // Presentation
  { name: "16:9 Widescreen", width: 1920, height: 1080, category: "Presentation" },
  { name: "4:3 Standard", width: 1440, height: 1080, category: "Presentation" },
  { name: "Google Slides", width: 1920, height: 1080, category: "Presentation" },
  { name: "Keynote (16:10)", width: 1920, height: 1200, category: "Presentation" },

  // Web
  { name: "Desktop (1440)", width: 1440, height: 900, category: "Web" },
  { name: "Laptop (1366)", width: 1366, height: 768, category: "Web" },
  { name: "Tablet (768)", width: 768, height: 1024, category: "Web" },
  { name: "Mobile (375)", width: 375, height: 812, category: "Web" },
  { name: "iPhone 14 Pro", width: 393, height: 852, category: "Web" },
  { name: "Galaxy S23", width: 360, height: 780, category: "Web" },

  // Blank
  { name: "Square", width: 1080, height: 1080, category: "Blank" },
  { name: "Landscape", width: 1920, height: 1080, category: "Blank" },
  { name: "Portrait", width: 1080, height: 1920, category: "Blank" },
  { name: "Custom", width: 1000, height: 1000, category: "Blank" },
];

export const CATEGORIES = [
  "Social Media",
  "Video",
  "Print",
  "Presentation",
  "Web",
  "Blank",
];

export function formatSize(w: number, h: number): string {
  if (w >= 1000 && h >= 1000) {
    return `${(w / 1000).toFixed(1)}k × ${(h / 1000).toFixed(1)}k`;
  }
  return `${w} × ${h}`;
}
