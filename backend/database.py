
import sqlite3

from pathlib import Path
from contextlib import contextmanager


DB_PATH = Path(__file__).parent / "istanbul_live.db"


@contextmanager
def database():

    connection = sqlite3.connect(DB_PATH)

    connection.row_factory = sqlite3.Row

    try:

        yield connection

        connection.commit()

    except Exception:

        connection.rollback()

        raise

    finally:

        connection.close()


def init_database():

    with database() as db:

        db.execute("PRAGMA journal_mode=WAL")

        db.executescript("""

            CREATE TABLE IF NOT EXISTS events (

                id INTEGER PRIMARY KEY AUTOINCREMENT,

                username TEXT NOT NULL,

                event_type TEXT NOT NULL,

                gift_id TEXT,

                count INTEGER NOT NULL DEFAULT 1,

                coins INTEGER NOT NULL DEFAULT 0,

                created_at TEXT DEFAULT CURRENT_TIMESTAMP

            );

            CREATE INDEX IF NOT EXISTS idx_events_username
            ON events(username);

            CREATE TABLE IF NOT EXISTS conquests (

                id INTEGER PRIMARY KEY AUTOINCREMENT,

                round_number INTEGER NOT NULL,

                leader TEXT,

                soldiers INTEGER NOT NULL,

                likes INTEGER NOT NULL,

                coins INTEGER NOT NULL,

                duration INTEGER NOT NULL,

                created_at TEXT DEFAULT CURRENT_TIMESTAMP

            );

        """)


def save_event(event):

    with database() as db:

        cursor = db.execute("""

            INSERT INTO events (

                username,
                event_type,
                gift_id,
                count,
                coins

            ) VALUES (?, ?, ?, ?, ?)

        """, (

            event["username"],
            event["type"],
            event.get("gift_id"),
            event["count"],
            event.get("coins", 0)

        ))

        return cursor.lastrowid


def save_conquest(result):

    with database() as db:

        db.execute("""

            INSERT INTO conquests (

                round_number,
                leader,
                soldiers,
                likes,
                coins,
                duration

            ) VALUES (?, ?, ?, ?, ?, ?)

        """, (

            result["round"],
            result.get("leader"),
            result["soldiers"],
            result["likes"],
            result["coins"],
            result["duration"]

        ))


def get_leaderboard(limit=10):

    with database() as db:

        rows = db.execute("""

            SELECT

                username,

                SUM(coins) AS total_coins,

                SUM(
                    CASE WHEN event_type = 'like'
                    THEN count ELSE 0 END
                ) AS total_likes,

                SUM(
                    CASE WHEN event_type = 'gift'
                    THEN count ELSE 0 END
                ) AS total_gifts

            FROM events

            GROUP BY username

            ORDER BY total_coins DESC,
                     total_likes DESC

            LIMIT ?

        """, (limit,)).fetchall()

        return [dict(row) for row in rows]


def get_statistics():

    with database() as db:

        events = db.execute("""

            SELECT

                COUNT(*) AS total_events,

                COUNT(DISTINCT username)
                    AS total_players,

                COALESCE(SUM(coins), 0)
                    AS total_coins,

                COALESCE(SUM(
                    CASE WHEN event_type = 'like'
                    THEN count ELSE 0 END
                ), 0) AS total_likes

            FROM events

        """).fetchone()

        conquests = db.execute("""

            SELECT

                COUNT(*) AS total_conquests,

                MIN(duration) AS fastest_conquest

            FROM conquests

        """).fetchone()

        return {

            **dict(events),

            **dict(conquests)

        }
