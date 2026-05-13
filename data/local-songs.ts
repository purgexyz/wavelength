import type { Song } from "@/types";

/**
 * Songs served from /public, outside the Audius pipeline. Pre-encode any
 * paths with spaces so the <audio> element doesn't choke on them.
 */
export const localSongs: Song[] = [
  {
    id: "cca-hymn",
    title: "City College of Angeles Hymn",
    artist: "City College of Angeles",
    album: "School Hymn",
    audio: "/City%20College%20of%20Angeles%20Hymn%20%20CCA%20HYMN.mp3",
    duration: 115,
    coverUrl: "/cca%20hym.jpg",
    colors: ["#15803d", "#facc15", "#0a0a0a"],
    staticLyrics: {
      plain: `Oh City College College of Angeles!
You inculcate faith in ourselves
Testament to our undying will
To earn wisdom of paramount quality
Hail our Alma Mater, our sanctuary!

You always call us to seek excellence
Yet beacon of humility and resilience
For hope's alive in us as our passion
To steward with kindness and compassion
Hail CCA, our shelter and protection!

Forever we'll hold fond memories
In molding us as paragons of greatness
Never we'll forget, in all times of glory
To give thanks to God and our community
Hail CCA, our beloved Alma Mater!`,
      synced: `[00:20.23]Oh City College College of Angeles!
[00:24.77]You inculcate faith in ourselves
[00:31.20]Testament to our undying will
[00:36.25]To earn wisdom of paramount quality
[00:43.70]Hail our Alma Mater, our sanctuary!
[00:50.75]You always call us to seek excellence
[00:56.34]Yet beacon of humility and resilience
[01:02.35]For hope's alive in us as our passion
[01:07.88]To steward with kindness and compassion
[01:13.49]Hail CCA, our shelter and protection!
[01:22.91]Forever we'll hold fond memories
[01:28.19]In molding us as paragons of greatness
[01:33.82]Never we'll forget, in all times of glory
[01:39.16]To give thanks to God and our community
[01:46.41]Hail CCA, our beloved Alma Mater!`,
    },
  },
];
