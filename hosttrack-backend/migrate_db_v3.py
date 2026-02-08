import sqlite3
import os

# Target the instance database
db_path = os.path.join(os.getcwd(), 'instance', 'database.sqlite')
print(f"Connecting to database at: {db_path}")

if not os.path.exists(db_path):
    print("Database file does not exist!")
    exit(1)

connection = sqlite3.connect(db_path)
cursor = connection.cursor()

# Check tables
cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
tables = cursor.fetchall()
print("Tables:", tables)

# Check if logo column exists
try:
    cursor.execute("SELECT logo FROM company LIMIT 1")
    print("Logo column already exists.")
except sqlite3.OperationalError:
    print("Logo column missing. Adding it...")
    try:
        cursor.execute("ALTER TABLE company ADD COLUMN logo VARCHAR(200)")
        connection.commit()
        print("Column added successfully.")
    except Exception as e:
        print(f"Failed to add column: {e}")

connection.close()
