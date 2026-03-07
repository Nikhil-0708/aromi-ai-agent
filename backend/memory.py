import sqlite3

conn = sqlite3.connect("memory.db", check_same_thread=False)
cursor = conn.cursor()

cursor.execute("""
CREATE TABLE IF NOT EXISTS user_memory (
    id INTEGER PRIMARY KEY,
    goal TEXT,
    diet TEXT,
    weight TEXT,
    fitness_level TEXT
)
""")

conn.commit()

def save_user_memory(goal, diet, weight, fitness_level):

    cursor.execute("""
    INSERT INTO user_memory (goal, diet, weight, fitness_level)
    VALUES (?, ?, ?, ?)
    """, (goal, diet, weight, fitness_level))

    conn.commit()

def get_user_memory():

    cursor.execute("SELECT goal, diet, weight, fitness_level FROM user_memory ORDER BY id DESC LIMIT 1")
    result = cursor.fetchone()

    return result