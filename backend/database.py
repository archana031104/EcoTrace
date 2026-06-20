import sqlite3
import os
import random
from datetime import datetime, timedelta
from calculator import calculate_emission

DB_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'footprint.db')

def get_db_connection():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Create footprint_records table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS footprint_records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category TEXT NOT NULL,
            activity TEXT NOT NULL,
            value REAL NOT NULL,
            carbon_emission REAL NOT NULL,
            created_at TEXT NOT NULL
        )
    ''')
    conn.commit()
    
    # Check if we should insert sample data
    cursor.execute('SELECT COUNT(*) FROM footprint_records')
    count = cursor.fetchone()[0]
    
    if count == 0:
        # Populate sample data for the last 30 days
        print("Initializing database with 30 days of sample environmental records...")
        
        categories_config = {
            'transportation': [('car', 5, 45), ('bike', 2, 10), ('bus', 5, 20), ('train', 10, 30), ('walking', 1, 5)],
            'electricity': [('units', 5, 20)],
            'water': [('liters', 100, 350)],
            'food': [('vegetarian', 1, 1), ('non-vegetarian', 1, 1), ('vegan', 1, 1)],
            'waste': [('plastic', 0.2, 1.5), ('paper', 0.5, 2.0), ('organic', 0.8, 3.0)]
        }
        
        today = datetime.now()
        
        # We will loop for 30 days backwards
        for day_offset in range(30, -1, -1):
            target_date = today - timedelta(days=day_offset)
            date_str = target_date.strftime('%Y-%m-%d')
            
            # 1. Transportation
            if random.random() < 0.85: # 85% chance of travel
                act, min_v, max_v = random.choice(categories_config['transportation'])
                val = round(random.uniform(min_v, max_v), 1)
                emission = calculate_emission('transportation', act, val)
                cursor.execute('''
                    INSERT INTO footprint_records (category, activity, value, carbon_emission, created_at)
                    VALUES (?, ?, ?, ?, ?)
                ''', ('transportation', act, val, emission, f"{date_str} 08:30:00"))
            
            # 2. Food (Every day has a food habit record)
            # Make vegetarians / vegans / non-vegetarians distributed
            food_rand = random.random()
            if food_rand < 0.5:
                act = 'vegetarian'
            elif food_rand < 0.8:
                act = 'vegan'
            else:
                act = 'non-vegetarian'
            emission = calculate_emission('food', act, 1.0)
            cursor.execute('''
                INSERT INTO footprint_records (category, activity, value, carbon_emission, created_at)
                VALUES (?, ?, ?, ?, ?)
            ''', ('food', act, 1.0, emission, f"{date_str} 13:00:00"))
            
            # 3. Electricity (Every few days or daily)
            if random.random() < 0.90:
                act, min_v, max_v = categories_config['electricity'][0]
                val = round(random.uniform(min_v, max_v), 1)
                emission = calculate_emission('electricity', act, val)
                cursor.execute('''
                    INSERT INTO footprint_records (category, activity, value, carbon_emission, created_at)
                    VALUES (?, ?, ?, ?, ?)
                ''', ('electricity', act, val, emission, f"{date_str} 20:00:00"))
                
            # 4. Water (Daily usage)
            act, min_v, max_v = categories_config['water'][0]
            val = round(random.uniform(min_v, max_v), 1)
            emission = calculate_emission('water', act, val)
            cursor.execute('''
                INSERT INTO footprint_records (category, activity, value, carbon_emission, created_at)
                VALUES (?, ?, ?, ?, ?)
            ''', ('water', act, val, emission, f"{date_str} 21:00:00"))
            
            # 5. Waste (Every 2-3 days)
            if random.random() < 0.4:
                act, min_v, max_v = random.choice(categories_config['waste'])
                val = round(random.uniform(min_v, max_v), 2)
                emission = calculate_emission('waste', act, val)
                cursor.execute('''
                    INSERT INTO footprint_records (category, activity, value, carbon_emission, created_at)
                    VALUES (?, ?, ?, ?, ?)
                ''', ('waste', act, val, emission, f"{date_str} 19:30:00"))
                
        conn.commit()
    conn.close()

if __name__ == '__main__':
    init_db()
    print("Database check completed successfully.")
