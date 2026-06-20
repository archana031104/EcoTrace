import unittest
import json
import os
import sqlite3
from calculator import (
    calculate_transportation,
    calculate_electricity,
    calculate_water,
    calculate_food,
    calculate_waste,
    calculate_emission
)

# Set environment before importing app so it uses testing database settings
import app as flask_app
import database

class TestCarbonCalculations(unittest.TestCase):
    
    def test_transportation(self):
        # Car: 0.21 kg per km
        self.assertAlmostEqual(calculate_transportation('car', 10), 2.1)
        # Bike: 0.10 kg per km
        self.assertAlmostEqual(calculate_transportation('bike', 10), 1.0)
        # Bus: 0.08 kg per km
        self.assertAlmostEqual(calculate_transportation('bus', 10), 0.8)
        # Train: 0.05 kg per km
        self.assertAlmostEqual(calculate_transportation('train', 10), 0.5)
        # Walking: 0 kg per km
        self.assertAlmostEqual(calculate_transportation('walking', 10), 0.0)
        
        # Test error handling
        with self.assertRaises(ValueError):
            calculate_transportation('rocket', 10)
        with self.assertRaises(ValueError):
            calculate_transportation('car', -5)
            
    def test_electricity(self):
        # 0.82 kg CO2 per unit
        self.assertAlmostEqual(calculate_electricity(100), 82.0)
        self.assertAlmostEqual(calculate_electricity(0), 0.0)
        
        with self.assertRaises(ValueError):
            calculate_electricity(-1)
            
    def test_water(self):
        # 0.0003 kg CO2 per liter
        self.assertAlmostEqual(calculate_water(1000), 0.3)
        self.assertAlmostEqual(calculate_water(0), 0.0)
        
        with self.assertRaises(ValueError):
            calculate_water(-100)
            
    def test_food(self):
        # Vegetarian = 1.5, Non-Vegetarian = 4.5, Vegan = 1.0
        self.assertAlmostEqual(calculate_food('vegetarian'), 1.5)
        self.assertAlmostEqual(calculate_food('non-vegetarian'), 4.5)
        self.assertAlmostEqual(calculate_food('vegan'), 1.0)
        
        with self.assertRaises(ValueError):
            calculate_food('pescatarian')
            
    def test_waste(self):
        # Plastic = 2.5, Paper = 1.2, Organic = 0.5
        self.assertAlmostEqual(calculate_waste('plastic', 10), 25.0)
        self.assertAlmostEqual(calculate_waste('paper', 10), 12.0)
        self.assertAlmostEqual(calculate_waste('organic', 10), 5.0)
        
        with self.assertRaises(ValueError):
            calculate_waste('metal', 10)
        with self.assertRaises(ValueError):
            calculate_waste('plastic', -2)
            
    def test_general_emission_calculator(self):
        self.assertAlmostEqual(calculate_emission('transportation', 'car', 50), 10.5)
        self.assertAlmostEqual(calculate_emission('electricity', 'units', 10), 8.2)
        self.assertAlmostEqual(calculate_emission('water', 'liters', 2000), 0.6)
        self.assertAlmostEqual(calculate_emission('food', 'vegan', 1), 1.0)
        self.assertAlmostEqual(calculate_emission('waste', 'plastic', 4), 10.0)
        
        with self.assertRaises(ValueError):
            calculate_emission('invalid_category', 'activity', 10)

class TestFlaskAPI(unittest.TestCase):
    
    def setUp(self):
        # Configure app for testing
        flask_app.app.config['TESTING'] = True
        
        # Override database file to a test-specific db
        self.test_db_file = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'test_footprint.db')
        database.DB_FILE = self.test_db_file
        
        # Initialize test DB schema (ensure table is empty)
        if os.path.exists(self.test_db_file):
            os.remove(self.test_db_file)
            
        conn = sqlite3.connect(self.test_db_file)
        cursor = conn.cursor()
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
        conn.close()
        
        self.client = flask_app.app.test_client()
        
    def tearDown(self):
        # Clean up database file
        if os.path.exists(self.test_db_file):
            os.remove(self.test_db_file)
            
    def test_create_and_get_records(self):
        # 1. Post a new record
        payload = {
            'category': 'transportation',
            'activity': 'car',
            'value': 20.0,
            'created_at': '2026-06-20 12:00:00'
        }
        response = self.client.post('/api/records', 
                                    data=json.dumps(payload),
                                    content_type='application/json')
        self.assertEqual(response.status_code, 201)
        data = json.loads(response.data.decode('utf-8'))
        self.assertEqual(data['category'], 'transportation')
        self.assertEqual(data['activity'], 'car')
        self.assertEqual(data['value'], 20.0)
        self.assertAlmostEqual(data['carbon_emission'], 4.2) # 20 * 0.21
        self.assertEqual(data['created_at'], '2026-06-20 12:00:00')
        self.assertIn('id', data)
        record_id = data['id']
        
        # 2. Get records and verify it's there
        response = self.client.get('/api/records')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data.decode('utf-8'))
        self.assertEqual(len(data), 1)
        self.assertEqual(data[0]['id'], record_id)
        
        # 3. Delete the record
        response = self.client.delete(f'/api/records/{record_id}')
        self.assertEqual(response.status_code, 200)
        
        # 4. Verify list is empty
        response = self.client.get('/api/records')
        data = json.loads(response.data.decode('utf-8'))
        self.assertEqual(len(data), 0)
        
    def test_create_validation(self):
        # Missing category
        payload = {'activity': 'car', 'value': 10}
        response = self.client.post('/api/records', data=json.dumps(payload), content_type='application/json')
        self.assertEqual(response.status_code, 400)
        
        # Negative value
        payload = {'category': 'water', 'activity': 'liters', 'value': -10}
        response = self.client.post('/api/records', data=json.dumps(payload), content_type='application/json')
        self.assertEqual(response.status_code, 400)
        
        # Invalid format for created_at
        payload = {'category': 'food', 'activity': 'vegan', 'value': 1, 'created_at': 'wrong-date-format'}
        response = self.client.post('/api/records', data=json.dumps(payload), content_type='application/json')
        self.assertEqual(response.status_code, 400)

    def test_dashboard_api(self):
        # Populate some data
        self.client.post('/api/records', data=json.dumps({
            'category': 'electricity',
            'activity': 'units',
            'value': 10, # 8.2 kg CO2
            'created_at': '2026-06-20 10:00:00'
        }), content_type='application/json')
        
        response = self.client.get('/api/dashboard')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data.decode('utf-8'))
        
        self.assertIn('today_total', data)
        self.assertIn('weekly_total', data)
        self.assertIn('monthly_total', data)
        self.assertIn('category_distribution', data)
        self.assertIn('weekly_trend', data)
        self.assertIn('carbon_score', data)
        self.assertIn('badges', data)
        
        self.assertAlmostEqual(data['category_distribution']['electricity'], 8.2)

    def test_recommendations_api(self):
        # Populate data to trigger a specific highest emission category
        self.client.post('/api/records', data=json.dumps({
            'category': 'transportation',
            'activity': 'car',
            'value': 100, # 21 kg CO2 (High)
            'created_at': '2026-06-20 11:00:00'
        }), content_type='application/json')
        
        response = self.client.get('/api/recommendations')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data.decode('utf-8'))
        
        self.assertEqual(data['highest_category'], 'transportation')
        self.assertGreaterEqual(len(data['top_recommendations']), 1)
        self.assertEqual(data['top_recommendations'][0]['category'], 'transportation')
        self.assertEqual(data['top_recommendations'][0]['impact'], 'High')

if __name__ == '__main__':
    unittest.main()
