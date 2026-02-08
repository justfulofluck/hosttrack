import sqlite3

def migrate():
    try:
        conn = sqlite3.connect('database.sqlite')
        cursor = conn.cursor()
        cursor.execute("ALTER TABLE company ADD COLUMN logo VARCHAR(200)")
        conn.commit()
        print("Migration successful: Added logo column to company table.")
    except sqlite3.OperationalError as e:
        if "duplicate column" in str(e):
            print("Column already exists.")
        else:
            print(f"Error: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    migrate()
