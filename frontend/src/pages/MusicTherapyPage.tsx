import { useEffect, useState } from "react";
import { Headphones, Music4, Sparkles, Waves } from "lucide-react";
import { GlassCard } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { getPlaylistsForMood, getRandomPlaylistForMood, getSongsForMood, getSpotifyEmbedForMood } from "../data/moodMusic";
import type { Emotion } from "../types";

const emotions: Emotion[] = ["sad", "stressed", "happy", "calm", "focused", "neutral", "angry"];

export function MusicTherapyPage() {
  const [selected, setSelected] = useState<Emotion>("calm");
  const [playlistIndex, setPlaylistIndex] = useState<number>(0);
  const [activeTrackMeta, setActiveTrackMeta] = useState<{ title: string; artist: string } | null>({
    title: getSongsForMood("calm", 0)[0].name,
    artist: getSongsForMood("calm", 0)[0].artist,
  });
  const [activeEmbedUrl, setActiveEmbedUrl] = useState<string>(getSpotifyEmbedForMood("calm", 0));

  useEffect(() => {
    setPlaylistIndex(0);
    const first = getSongsForMood(selected, 0)[0];
    setActiveTrackMeta({ title: first.name, artist: first.artist });
    setActiveEmbedUrl(getSpotifyEmbedForMood(selected, 0));
  }, [selected]);

  const getPlaylist = () => {
    const randomPlaylist = getRandomPlaylistForMood(selected, playlistIndex);
    setPlaylistIndex(randomPlaylist.index);
    const first = randomPlaylist.playlist.songs[0];
    setActiveTrackMeta({ title: first.name, artist: first.artist });
    setActiveEmbedUrl(getSpotifyEmbedForMood(selected, randomPlaylist.index));
  };

  const selectTrack = (title: string, artist: string) => {
    setActiveTrackMeta({ title, artist });
  };

  const currentPlaylist = getPlaylistsForMood(selected)[playlistIndex] ?? getPlaylistsForMood(selected)[0];
  const currentSongs = getSongsForMood(selected, playlistIndex);

  return (
    <div className="grid min-h-[calc(100vh-180px)] gap-6 xl:grid-cols-[1.15fr_0.85fr]">
      <GlassCard className="p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-mm-text-primary">Music Therapy</h2>
            <p className="mt-1 text-sm text-mm-text-secondary">Custom curated Spotify playlists mapped to your emotional state.</p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-mm-text-secondary">
            <Headphones size={14} className="text-mm-primary" />
            Selected mood: {selected}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {emotions.map((emotion) => (
            <button
              key={emotion}
              onClick={() => setSelected(emotion)}
              className={`rounded-xl border px-3 py-2 text-sm capitalize transition ${
                selected === emotion
                  ? "border-mm-primary bg-mm-primary/20 text-mm-primary"
                  : "border-slate-700 bg-slate-900 text-mm-text-secondary hover:text-mm-text-primary"
              }`}
            >
              {emotion}
            </button>
          ))}
          <Button onClick={getPlaylist} className="h-10 px-5 text-sm font-semibold">Find Playlist</Button>
        </div>

        <div className="mt-5 rounded-2xl border border-slate-700 bg-slate-900 p-4 md:p-5">
          <div className="mb-3 flex items-center gap-2">
            <Music4 size={16} className="text-mm-primary" />
            <h3 className="text-base font-semibold text-mm-text-primary">Now playing suggestion</h3>
          </div>

          <div className="space-y-3 text-sm text-mm-text-secondary">
            <p>Select an emotion and tap Find Playlist to refresh your Spotify track picks.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-700 bg-slate-950 p-3">
                <p className="font-semibold text-mm-text-primary">Top mood songs</p>
                {currentSongs.slice(0, 2).map((song) => (
                  <p key={`${song.name}-${song.artist}`} className="mt-1">{song.name} - {song.artist}</p>
                ))}
              </div>
              <div className="rounded-xl border border-slate-700 bg-slate-950 p-3">
                <p className="font-semibold text-mm-text-primary">Playlist: {currentPlaylist.title}</p>
                {currentSongs.slice(1, 3).map((song) => (
                  <p key={`${song.name}-${song.artist}`} className="mt-1">{song.name} - {song.artist}</p>
                ))}
              </div>
            </div>
          </div>

          {activeTrackMeta && (
            <div className="mt-4 rounded-2xl border border-slate-700 bg-slate-950 p-4">
              <h3 className="text-lg font-semibold text-mm-text-primary">{activeTrackMeta.title}</h3>
              <p className="mb-3 text-sm text-mm-text-secondary">Artist: {activeTrackMeta.artist}</p>
              <p className="mb-3 text-xs text-mm-text-secondary">Built-in Spotify player is active below.</p>
              <iframe
                title="Music Therapy Spotify Player"
                src={activeEmbedUrl}
                width="100%"
                height="380"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                className="rounded-2xl"
              />
            </div>
          )}

          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {currentSongs.map((song) => (
              <button
                key={`pick-${song.name}-${song.artist}`}
                type="button"
                onClick={() => selectTrack(song.name, song.artist)}
                className="rounded-xl border border-slate-700 bg-slate-950 p-3 text-left transition hover:border-mm-primary"
              >
                <p className="text-sm font-semibold text-mm-text-primary">{song.name}</p>
                <p className="text-xs text-mm-text-secondary">{song.artist}</p>
              </button>
            ))}
          </div>
        </div>
      </GlassCard>

      <div className="grid gap-6">
        <GlassCard className="p-5 md:p-6">
          <div className="mb-3 flex items-center gap-2">
            <Waves size={16} className="text-mm-primary" />
            <h3 className="text-lg font-semibold text-mm-text-primary">Session Flow</h3>
          </div>
          <ol className="space-y-3 text-sm text-mm-text-secondary">
            <li className="rounded-xl border border-slate-700 bg-slate-900 p-3">1. Pick your current emotion state.</li>
            <li className="rounded-xl border border-slate-700 bg-slate-900 p-3">2. Start the playlist and breathe in a 4-4 rhythm for two minutes.</li>
            <li className="rounded-xl border border-slate-700 bg-slate-900 p-3">3. Journal one thought after the first track ends.</li>
          </ol>
        </GlassCard>

        <GlassCard className="p-5 md:p-6">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles size={16} className="text-mm-primary" />
            <h3 className="text-lg font-semibold text-mm-text-primary">Why this helps</h3>
          </div>
          <p className="text-sm leading-7 text-mm-text-secondary">
            Pairing emotionally aligned music with breath pacing can reduce rumination, stabilize heart rate, and make reflection easier.
            Use this panel as your active regulation space before moving to journaling or AI companion check-ins.
          </p>
        </GlassCard>
      </div>
    </div>
  );
}
