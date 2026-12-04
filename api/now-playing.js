export default async function handler(req, res) {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");

  const {
    SPOTIFY_CLIENT_ID,
    SPOTIFY_CLIENT_SECRET,
    SPOTIFY_REFRESH_TOKEN,
  } = process.env;

  const basic = Buffer.from(
    `${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`
  ).toString("base64");

  const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: SPOTIFY_REFRESH_TOKEN,
    }),
  });

  const { access_token } = await tokenRes.json();

  const nowPlayingRes = await fetch(
    "https://api.spotify.com/v1/me/player/currently-playing?market=it",
    {
      headers: {
        Authorization: `Bearer ${access_token}`,
      },
    }
  );

  if (nowPlayingRes.status === 204 || nowPlayingRes.status > 400) {
    return res.status(200).send("Nessuna canzone in riproduzione al momento.");
  }

  const song = await nowPlayingRes.json();

  if (!song || !song.item || !song.is_playing) {
    return res.status(200).send("Spotify è in pausa.");
  }

  const title = song.item.name;
  const artists = song.item.artists.map((a) => a.name).join(", ");
  const url = song.item.external_urls.spotify;

  return res.status(200).send(`${title} di ${artists}`);
}
