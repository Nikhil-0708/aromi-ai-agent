import sqlite3

conn = sqlite3.connect("fitness_v3.db", check_same_thread=False)
cursor = conn.cursor()

# -----------------------------
# USERS TABLE
# -----------------------------
cursor.execute("""
CREATE TABLE IF NOT EXISTS users(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password_hash TEXT
)
""")

# -----------------------------
# USER PROFILE TABLE
# -----------------------------
cursor.execute("""
CREATE TABLE IF NOT EXISTS user_profile(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    age INTEGER,
    gender TEXT,
    height INTEGER,
    weight INTEGER,
    goal TEXT,
    diet TEXT,
    activity_level TEXT,
    equipment TEXT,
    workouts_per_week INTEGER,
    preferred_duration INTEGER,
    injuries TEXT,
    current_streak INTEGER DEFAULT 0,
    highest_streak INTEGER DEFAULT 0,
    FOREIGN KEY(user_id) REFERENCES users(id)
)
""")

# -----------------------------
# PROGRESS TABLE
# -----------------------------
cursor.execute("""
CREATE TABLE IF NOT EXISTS progress(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    date TEXT,
    weight INTEGER,
    workout_done TEXT,
    notes TEXT,
    FOREIGN KEY(user_id) REFERENCES users(id)
)
""")

# -----------------------------
# CHAT HISTORY TABLE
# -----------------------------
cursor.execute("""
CREATE TABLE IF NOT EXISTS chat_history(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    role TEXT,
    message TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
)
""")

# -----------------------------
# FEEDBACK TABLE
# -----------------------------
cursor.execute("""
CREATE TABLE IF NOT EXISTS feedback(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    plan_type TEXT,
    rating TEXT,
    notes TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
)
""")

# -----------------------------
# MEMORY TABLE
# -----------------------------
cursor.execute("""
CREATE TABLE IF NOT EXISTS user_memory(
    user_id INTEGER PRIMARY KEY,
    goal TEXT,
    diet TEXT,
    weight TEXT,
    fitness_level TEXT,
    health_conditions TEXT,
    lifestyle TEXT,
    FOREIGN KEY(user_id) REFERENCES users(id)
)
""")

conn.commit()

# -----------------------------
# USERS
# -----------------------------

def create_user(username, password_hash):
    try:
        cursor.execute("INSERT INTO users (username, password_hash) VALUES (?, ?)", (username, password_hash))
        conn.commit()
        return cursor.lastrowid
    except sqlite3.IntegrityError:
        return None

def get_user_by_username(username):
    cursor.execute("SELECT id, username, password_hash FROM users WHERE username = ?", (username,))
    return cursor.fetchone()

# -----------------------------
# GET USER PROFILE
# -----------------------------

def get_user_profile(user_id):
    cursor.execute("""
        SELECT age, gender, height, weight, goal, diet, activity_level, equipment, workouts_per_week, preferred_duration, injuries, current_streak, highest_streak
        FROM user_profile
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT 1
    """, (user_id,))
    return cursor.fetchone()

# -----------------------------
# GET PROGRESS
# -----------------------------

def get_progress(user_id):
    cursor.execute("""
        SELECT date, weight, workout_done, notes
        FROM progress
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT 5
    """, (user_id,))
    return cursor.fetchall()

def get_all_progress(user_id):
    cursor.execute("""
        SELECT date, weight, workout_done, notes
        FROM progress
        WHERE user_id = ?
        ORDER BY id ASC
    """, (user_id,))
    return cursor.fetchall()

# -----------------------------
# GET CHAT HISTORY
# -----------------------------

def get_chat_history(user_id, limit=10):
    cursor.execute("""
        SELECT role, message
        FROM chat_history
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT ?
    """, (user_id, limit))
    rows = cursor.fetchall()
    return list(reversed(rows))

def save_chat_message(user_id, role, message):
    cursor.execute("""
        INSERT INTO chat_history (user_id, role, message)
        VALUES (?, ?, ?)
    """, (user_id, role, message))
    conn.commit()

def clear_chat_history(user_id):
    cursor.execute("DELETE FROM chat_history WHERE user_id = ?", (user_id,))
    conn.commit()

# -----------------------------
# GET FEEDBACK SUMMARY
# -----------------------------

def get_feedback_summary(user_id):
    cursor.execute("""
        SELECT plan_type, rating, notes
        FROM feedback
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT 5
    """, (user_id,))
    return cursor.fetchall()