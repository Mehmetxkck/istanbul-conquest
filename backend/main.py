
import asyncio

from typing import Literal
from contextlib import asynccontextmanager

from fastapi import (
    FastAPI,
    WebSocket,
    WebSocketDisconnect,
    HTTPException
)

from pydantic import BaseModel, Field

from database import (
    init_database,
    save_event,
    save_conquest,
    get_leaderboard,
    get_statistics
)


@asynccontextmanager
async def lifespan(app):

    init_database()

    yield


app = FastAPI(
    title="Istanbul Conquest LIVE",
    version="1.0.0",
    lifespan=lifespan
)


clients: set[WebSocket] = set()

broadcast_lock = asyncio.Lock()


GIFT_COINS = {

    "rose": 1,

    "donut": 30,

    "perfume": 100,

    "lion": 30000,

    "universe": 45000
}


class GameEvent(BaseModel):

    type: Literal["join", "gift", "like"]

    username: str = Field(
        min_length=1,
        max_length=100
    )

    gift_id: str | None = None

    count: int = Field(
        default=1,
        ge=1,
        le=1000000
    )


class ConquestResult(BaseModel):

    round: int = Field(ge=1)

    leader: str | None = None

    soldiers: int = Field(ge=0)

    likes: int = Field(ge=0)

    coins: int = Field(ge=0)

    duration: int = Field(ge=0)


@app.get("/health")
async def health():

    return {

        "status": "online",

        "connected_games": len(clients),

        "version": "1.0.0"
    }


@app.get("/stats")
async def statistics():

    return await asyncio.to_thread(
        get_statistics
    )


@app.get("/leaderboard")
async def leaderboard():

    return await asyncio.to_thread(
        get_leaderboard,
        20
    )


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):

    await websocket.accept()

    clients.add(websocket)

    try:

        while True:

            message = await websocket.receive_json()

            if message.get("type") == "conquest":

                result = ConquestResult.model_validate(
                    message["result"]
                )

                await asyncio.to_thread(

                    save_conquest,

                    result.model_dump()
                )

    except WebSocketDisconnect:

        pass

    except Exception as error:

        print("WebSocket hatası:", error)

    finally:

        clients.discard(websocket)


@app.post("/event")
async def receive_event(event: GameEvent):

    data = event.model_dump()

    data["username"] = (
        data["username"].strip().lstrip("@")
    )

    if not data["username"]:

        raise HTTPException(
            status_code=400,
            detail="Geçersiz kullanıcı adı"
        )

    if event.type == "gift":

        if event.gift_id not in GIFT_COINS:

            raise HTTPException(
                status_code=400,
                detail="Tanımsız hediye"
            )

        data["coins"] = (

            GIFT_COINS[event.gift_id] *
            event.count
        )

    else:

        data["coins"] = 0

    event_id = await asyncio.to_thread(

        save_event,

        data
    )

    data["id"] = event_id

    delivered = 0

    async with broadcast_lock:

        for client in list(clients):

            try:

                await asyncio.wait_for(

                    client.send_json(data),

                    timeout=2
                )

                delivered += 1

            except Exception:

                clients.discard(client)

    return {

        "success": delivered > 0,

        "saved": True,

        "event_id": event_id,

        "delivered": delivered
    }
