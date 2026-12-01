import asyncio
import os

import httpx

from TikTokLive import TikTokLiveClient

from TikTokLive.events import (
    ConnectEvent,
    CommentEvent,
    GiftEvent,
    LikeEvent
)


TIKTOK_USERNAME = os.environ.get(
    "TIKTOK_USERNAME",
    ""
).strip().lstrip("@")


if not TIKTOK_USERNAME:
    raise SystemExit(
        "TIKTOK_USERNAME belirtilmedi."
    )


BACKEND_URL = "http://127.0.0.1:8000/event"

client = TikTokLiveClient(
    unique_id=f"@{TIKTOK_USERNAME}"
)

http = httpx.AsyncClient(timeout=10)


GIFT_MAP = {
    "rose": "rose",
    "gül": "rose",

    "donut": "donut",

    "perfume": "perfume",
    "parfüm": "perfume",

    "lion": "lion",
    "aslan": "lion",

    "tiktok universe": "universe",
    "universe": "universe"
}


async def send_event(data):

    try:

        response = await http.post(
            BACKEND_URL,
            json=data
        )

        response.raise_for_status()

        result = response.json()

        print("Etkinlik:", data, result)

        if not result.get("success"):
            print("UYARI: Oyun bağlı değil.")

    except Exception as error:

        print("Backend hatası:", error)


@client.on(ConnectEvent)
async def on_connect(event):

    print("TikTok LIVE bağlantısı kuruldu.")


@client.on(CommentEvent)
async def on_comment(event):

    username = event.user.unique_id

    comment = event.comment.strip().lower()

    if comment in ["katıl", "katil", "join"]:

        await send_event({
            "type": "join",
            "username": username,
            "count": 1
        })


@client.on(LikeEvent)
async def on_like(event):

    await send_event({
        "type": "like",
        "username": event.user.unique_id,
        "count": max(1, int(event.count))
    })


@client.on(GiftEvent)
async def on_gift(event):

    # Seri hediyeleri yalnızca seri
    # tamamlandığında işle.
    if event.gift.streakable and event.streaking:
        return

    gift_name = event.gift.name.lower().strip()

    gift_id = GIFT_MAP.get(gift_name)

    if not gift_id:

        print("Tanımsız hediye:", gift_name)

        return

    await send_event({
        "type": "gift",
        "username": event.user.unique_id,
        "gift_id": gift_id,
        "count": max(
            1,
            int(event.repeat_count or 1)
        )
    })


async def main():

    try:

        await client.start()

    finally:

        await http.aclose()


if __name__ == "__main__":

    asyncio.run(main())
