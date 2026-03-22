import type { Emotion } from "../types";

export type MoodSong = {
  name: string;
  artist: string;
};

export type MoodPlaylist = {
  title: string;
  theme: string;
  songs: MoodSong[];
};

const makeTrackUrl = (song: MoodSong) => `https://open.spotify.com/search/${encodeURIComponent(`${song.name} ${song.artist}`)}`;

type CoreMood = "stressed" | "sad" | "calm" | "happy" | "focused";

export const musicLibrary: Record<CoreMood, MoodPlaylist[]> = {
  stressed: [
    {
      title: "Deep Calm",
      theme: "Very slow, ambient, relaxing",
      songs: [
        { name: "Weightless", artist: "Marconi Union" },
        { name: "Clair de Lune", artist: "Claude Debussy" },
        { name: "River Flows in You", artist: "Yiruma" },
        { name: "Comptine d'un autre ete: L'apres-midi", artist: "Yann Tiersen" },
        { name: "Gymnopedie No.1", artist: "Erik Satie" },
      ],
    },
    {
      title: "Soft Reset",
      theme: "Light instrumental and lo-fi",
      songs: [
        { name: "Sunset Lover", artist: "Petit Biscuit" },
        { name: "A Walk", artist: "Tycho" },
        { name: "A Moment Apart", artist: "ODESZA" },
        { name: "Awake", artist: "Tycho" },
        { name: "Bloom", artist: "ODESZA" },
      ],
    },
    {
      title: "Emotional Release",
      theme: "Soft emotional songs",
      songs: [
        { name: "Fix You", artist: "Coldplay" },
        { name: "Someone Like You", artist: "Adele" },
        { name: "Let Her Go", artist: "Passenger" },
        { name: "The Night We Met", artist: "Lord Huron" },
        { name: "Say You Won't Let Go", artist: "James Arthur" },
      ],
    },
  ],
  sad: [
    {
      title: "Warm Hope",
      theme: "Gentle comfort and optimism",
      songs: [
        { name: "Here Comes the Sun", artist: "The Beatles" },
        { name: "Lovely Day", artist: "Bill Withers" },
        { name: "Three Little Birds", artist: "Bob Marley & The Wailers" },
        { name: "Lean on Me", artist: "Bill Withers" },
        { name: "Count on Me", artist: "Bruno Mars" },
      ],
    },
    {
      title: "Feel Better Pop",
      theme: "Uplifting modern sing-alongs",
      songs: [
        { name: "Pocketful of Sunshine", artist: "Natasha Bedingfield" },
        { name: "Roar", artist: "Katy Perry" },
        { name: "Fight Song", artist: "Rachel Platten" },
        { name: "Stronger (What Doesn't Kill You)", artist: "Kelly Clarkson" },
        { name: "Unwritten", artist: "Natasha Bedingfield" },
      ],
    },
    {
      title: "Light Lift",
      theme: "Positive energy with familiar hits",
      songs: [
        { name: "Good as Hell", artist: "Lizzo" },
        { name: "Walking on Sunshine", artist: "Katrina & The Waves" },
        { name: "Shake It Off", artist: "Taylor Swift" },
        { name: "Can't Stop the Feeling!", artist: "Justin Timberlake" },
        { name: "On Top of the World", artist: "Imagine Dragons" },
      ],
    },
  ],
  calm: [
    {
      title: "Still Waters",
      theme: "Soft piano and modern classical",
      songs: [
        { name: "Nuvole Bianche", artist: "Ludovico Einaudi" },
        { name: "Experience", artist: "Ludovico Einaudi" },
        { name: "Una Mattina", artist: "Ludovico Einaudi" },
        { name: "On the Nature of Daylight", artist: "Max Richter" },
        { name: "The Swan", artist: "Camille Saint-Saens" },
      ],
    },
    {
      title: "Indie Quiet",
      theme: "Low-tempo indie atmosphere",
      songs: [
        { name: "Holocene", artist: "Bon Iver" },
        { name: "To Build a Home", artist: "The Cinematic Orchestra" },
        { name: "Space Song", artist: "Beach House" },
        { name: "Youth", artist: "Daughter" },
        { name: "Anchor", artist: "Novo Amor" },
      ],
    },
    {
      title: "Night Ease",
      theme: "Dreamy late-evening calm",
      songs: [
        { name: "Ocean Eyes", artist: "Billie Eilish" },
        { name: "Yellow", artist: "Coldplay" },
        { name: "Cherry Wine (Live)", artist: "Hozier" },
        { name: "Banana Pancakes", artist: "Jack Johnson" },
        { name: "Better Together", artist: "Jack Johnson" },
      ],
    },
  ],
  happy: [
    {
      title: "Party Legends",
      theme: "Classic dance-floor anthems",
      songs: [
        { name: "Don't Stop Me Now", artist: "Queen" },
        { name: "Dancing Queen", artist: "ABBA" },
        { name: "September", artist: "Earth, Wind & Fire" },
        { name: "I Wanna Dance with Somebody", artist: "Whitney Houston" },
        { name: "Wake Me Up Before You Go-Go", artist: "Wham!" },
      ],
    },
    {
      title: "Good Mood Pop",
      theme: "Bright modern pop",
      songs: [
        { name: "Happy", artist: "Pharrell Williams" },
        { name: "Uptown Funk", artist: "Mark Ronson ft. Bruno Mars" },
        { name: "Levitating", artist: "Dua Lipa" },
        { name: "Shut Up and Dance", artist: "WALK THE MOON" },
        { name: "Blinding Lights", artist: "The Weeknd" },
      ],
    },
    {
      title: "Sunshine Drive",
      theme: "Roadtrip sing-along energy",
      songs: [
        { name: "Can't Hold Us", artist: "Macklemore & Ryan Lewis ft. Ray Dalton" },
        { name: "Good Life", artist: "OneRepublic" },
        { name: "Best Day of My Life", artist: "American Authors" },
        { name: "I Gotta Feeling", artist: "The Black Eyed Peas" },
        { name: "Firework", artist: "Katy Perry" },
      ],
    },
  ],
  focused: [
    {
      title: "Deep Focus",
      theme: "Minimal and steady concentration",
      songs: [
        { name: "Time", artist: "Hans Zimmer" },
        { name: "Cornfield Chase", artist: "Hans Zimmer" },
        { name: "Arrival of the Birds", artist: "The Cinematic Orchestra" },
        { name: "Divenire", artist: "Ludovico Einaudi" },
        { name: "Primavera", artist: "Ludovico Einaudi" },
      ],
    },
    {
      title: "Flow State",
      theme: "Electronic focus pulse",
      songs: [
        { name: "Midnight City", artist: "M83" },
        { name: "Strobe", artist: "deadmau5" },
        { name: "Innerbloom", artist: "RUFUS DU SOL" },
        { name: "Intro", artist: "The xx" },
        { name: "Says", artist: "Nils Frahm" },
      ],
    },
    {
      title: "Study Momentum",
      theme: "Productive and motivating",
      songs: [
        { name: "Clocks", artist: "Coldplay" },
        { name: "Paradise", artist: "Coldplay" },
        { name: "Titanium", artist: "David Guetta ft. Sia" },
        { name: "Hall of Fame", artist: "The Script ft. will.i.am" },
        { name: "Believer", artist: "Imagine Dragons" },
      ],
    },
  ],
};

export function detectEmotionFromText(text: string): Emotion {
  const lower = text.toLowerCase();
  const matches = (words: string[]) => words.some((word) => lower.includes(word));

  if (matches(["stressed", "overwhelmed", "panic", "pressure", "anxious", "deadline"])) return "stressed";
  if (matches(["sad", "low", "empty", "lonely", "heartbroken", "down"])) return "sad";
  if (matches(["calm", "peaceful", "relaxed", "steady", "grounded"])) return "calm";
  if (matches(["happy", "great", "good", "excited", "joyful", "amazing"])) return "happy";
  if (matches(["focus", "focused", "study", "work", "concentrate", "productivity"])) return "focused";
  if (matches(["angry", "furious", "annoyed", "frustrated", "rage"])) return "stressed";

  return "focused";
}

function normalizeMood(mood: Emotion): CoreMood {
  if (mood === "neutral") return "focused";
  if (mood === "angry") return "stressed";
  return mood;
}

export function getPlaylistsForMood(mood: Emotion): MoodPlaylist[] {
  return musicLibrary[normalizeMood(mood)];
}

export function getSongsForMood(mood: Emotion, playlistIndex = 0): Array<MoodSong & { spotifyUrl: string }> {
  const playlists = getPlaylistsForMood(mood);
  const safeIndex = Math.max(0, Math.min(playlistIndex, playlists.length - 1));
  return playlists[safeIndex].songs.map((song) => ({ ...song, spotifyUrl: makeTrackUrl(song) }));
}

export function getSpotifyEmbedForMood(mood: Emotion, playlistIndex = 0): string {
  const embedPlaylistIds: Record<CoreMood, string[]> = {
    stressed: ["37i9dQZF1DX3rxVfibe1L0", "37i9dQZF1DWZd79rJ6a7lp", "37i9dQZF1DWU0ScTcjJBdj"],
    sad: ["37i9dQZF1DX7qK8ma5wgG1", "37i9dQZF1DX3YSRoSdA634", "37i9dQZF1DWVV27DiNWxkR"],
    calm: ["37i9dQZF1DX4sWSpwq3LiO", "37i9dQZF1DWU0ScTcjJBdj", "37i9dQZF1DX1s9knjP51Oa"],
    happy: ["37i9dQZF1DXdPec7aLTmlC", "37i9dQZF1DX0BcQWzuB7ZO", "37i9dQZF1DX9XIFQuFvzM4"],
    focused: ["37i9dQZF1DX8NTLI2TtZa6", "37i9dQZF1DWZeKCadgRdKQ", "37i9dQZF1DX3PFzdbtx1Us"],
  };

  const normalized = normalizeMood(mood);
  const ids = embedPlaylistIds[normalized];
  const safeIndex = Math.max(0, Math.min(playlistIndex, ids.length - 1));
  return `https://open.spotify.com/embed/playlist/${ids[safeIndex]}?utm_source=generator`;
}

export function getRandomPlaylistForMood(mood: Emotion, previousIndex = -1): { index: number; playlist: MoodPlaylist } {
  const playlists = getPlaylistsForMood(mood);
  if (playlists.length === 1) {
    return { index: 0, playlist: playlists[0] };
  }

  let idx = Math.floor(Math.random() * playlists.length);
  if (idx === previousIndex) {
    idx = (idx + 1) % playlists.length;
  }

  return { index: idx, playlist: playlists[idx] };
}
