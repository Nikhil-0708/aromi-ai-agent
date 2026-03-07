import sqlite3

conn = sqlite3.connect("fitness.db", check_same_thread=False)
cursor = conn.cursor()

cursor.execute("""
CREATE TABLE IF NOT EXISTS progress(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT,
    weight INTEGER,
    workout_done TEXT,
    notes TEXT
)
""")

def get_progress():

    cursor.execute("SELECT date, weight, workout_done, notes FROM progress ORDER BY id DESC LIMIT 5")

    rows = cursor.fetchall()

    return rows

conn.commit()