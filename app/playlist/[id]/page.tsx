import { notFound } from "next/navigation";
import { getPlaylistById } from "@/data/playlists";
import { PlaylistView } from "@/components/views/playlist-view";

export default async function PlaylistPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;
  const playlist = getPlaylistById(id);
  if (!playlist) notFound();
  return <PlaylistView playlist={playlist} />;
}
