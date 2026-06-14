from database import conn, cursor

def save_user_memory(user_id, goal, diet, weight, fitness_level, health_conditions="", lifestyle=""):
    cursor.execute("""
        INSERT OR REPLACE INTO user_memory (user_id, goal, diet, weight, fitness_level, health_conditions, lifestyle)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (user_id, goal, diet, weight, fitness_level, health_conditions, lifestyle))
    conn.commit()

def get_user_memory(user_id):
    cursor.execute("""
        SELECT goal, diet, weight, fitness_level, health_conditions, lifestyle
        FROM user_memory
        WHERE user_id = ?
    """, (user_id,))
    return cursor.fetchone()