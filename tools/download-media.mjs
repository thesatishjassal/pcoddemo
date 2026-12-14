// Run on your computer:  node tools/download-media.mjs
// 1. On Pexels, open each photo/video, right-click the download button or media and copy the file link.
// 2. Paste the links below, run the script, and the files land in assets/img and assets/video.
// Check each item's licence on Pexels. Demo use only for stock people: never present them as real clients.
import { mkdir, writeFile } from "node:fs/promises";

const FILES = {
  "assets/img/doctor.jpg": "https://images.pexels.com/photos/7904471/pexels-photo-7904471.jpeg?auto=compress&cs=tinysrgb&w=1200",     // doctor portrait
  "assets/img/client-1.jpg": "https://images.pexels.com/photos/1130623/pexels-photo-1130623.jpeg?auto=compress&cs=tinysrgb&w=600",   // testimonial photos
  "assets/img/client-2.jpg": "https://images.pexels.com/photos/5270668/pexels-photo-5270668.jpeg?auto=compress&cs=tinysrgb&w=600",
  "assets/img/client-3.jpg": "https://images.pexels.com/photos/2744193/pexels-photo-2744193.jpeg?auto=compress&cs=tinysrgb&w=600",
  "assets/video/reel-1.mp4": "",   // vertical doctor videos
  "assets/video/reel-2.mp4": "",
  "assets/video/reel-3.mp4": "",
};

for (const [path, url] of Object.entries(FILES)) {
  if (!url) continue;
  const res = await fetch(url);
  if (!res.ok) { console.log("FAILED", path, res.status); continue; }
  await mkdir(path.split("/").slice(0, -1).join("/"), { recursive: true });
  await writeFile(path, Buffer.from(await res.arrayBuffer()));
  console.log("saved", path);
}
