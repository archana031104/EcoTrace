from flask import Flask, jsonify, request
from flask_cors import CORS
import os
from datetime import datetime, timedelta
import sqlite3

from database import init_db, get_db_connection
from calculator import calculate_emission

app = Flask(__name__)
# Enable CORS for the application
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Ensure database is initialized
init_db()

@app.errorhandler(400)
def bad_request(e):
    return jsonify(error="Bad Request", message=str(e.description)), 400

@app.errorhandler(404)
def not_found(e):
    return jsonify(error="Not Found", message=str(e.description)), 404

@app.errorhandler(500)
def server_error(e):
    return jsonify(error="Internal Server Error", message="An unexpected error occurred."), 500

@app.route('/api/records', methods=['GET'])
def get_records():
    category = request.args.get('category')
    conn = get_db_connection()
    cursor = conn.cursor()
    
    if category:
        cursor.execute(
            'SELECT * FROM footprint_records WHERE category = ? ORDER BY created_at DESC',
            (category,)
        )
    else:
        cursor.execute('SELECT * FROM footprint_records ORDER BY created_at DESC')
        
    rows = cursor.fetchall()
    conn.close()
    
    records = []
    for row in rows:
        records.append({
            'id': row['id'],
            'category': row['category'],
            'activity': row['activity'],
            'value': row['value'],
            'carbon_emission': row['carbon_emission'],
            'created_at': row['created_at']
        })
        
    return jsonify(records)

@app.route('/api/records', methods=['POST'])
def create_record():
    data = request.get_json()
    if not data:
        return jsonify(error="Missing JSON body"), 400
        
    category = data.get('category')
    activity = data.get('activity')
    value = data.get('value')
    created_at = data.get('created_at')
    
    # Validation
    if not category:
        return jsonify(error="Category is required"), 400
    if not activity:
        return jsonify(error="Activity is required"), 400
    if value is None:
        return jsonify(error="Value is required"), 400
        
    try:
        val_float = float(value)
        if val_float < 0:
            return jsonify(error="Value cannot be negative"), 400
    except (ValueError, TypeError):
        return jsonify(error="Value must be a number"), 400
        
    # Calculate carbon emission
    try:
        emission = calculate_emission(category, activity, val_float)
    except ValueError as e:
        return jsonify(error=str(e)), 400
        
    # Timestamp
    if not created_at:
        created_at = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    else:
        try:
            # Validate format (expect YYYY-MM-DD HH:MM:SS or YYYY-MM-DD)
            if len(created_at) == 10:
                created_at = f"{created_at} {datetime.now().strftime('%H:%M:%S')}"
            else:
                # Test parsing
                datetime.strptime(created_at, '%Y-%m-%d %H:%M:%S')
        except ValueError:
            return jsonify(error="Invalid created_at format. Use YYYY-MM-DD HH:MM:SS"), 400
            
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO footprint_records (category, activity, value, carbon_emission, created_at)
        VALUES (?, ?, ?, ?, ?)
    ''', (category, activity, val_float, emission, created_at))
    
    conn.commit()
    new_id = cursor.lastrowid
    conn.close()
    
    return jsonify({
        'id': new_id,
        'category': category,
        'activity': activity,
        'value': val_float,
        'carbon_emission': emission,
        'created_at': created_at
    }), 201

@app.route('/api/records/<int:record_id>', methods=['DELETE'])
def delete_record(record_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Check if record exists
    cursor.execute('SELECT * FROM footprint_records WHERE id = ?', (record_id,))
    record = cursor.fetchone()
    if not record:
        conn.close()
        return jsonify(error="Record not found"), 404
        
    cursor.execute('DELETE FROM footprint_records WHERE id = ?', (record_id,))
    conn.commit()
    conn.close()
    
    return jsonify(message="Record deleted successfully", id=record_id)

@app.route('/api/dashboard', methods=['GET'])
def get_dashboard():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Current dates
    today_str = datetime.now().strftime('%Y-%m-%d')
    seven_days_ago = (datetime.now() - timedelta(days=7)).strftime('%Y-%m-%d %H:%M:%S')
    thirty_days_ago = (datetime.now() - timedelta(days=30)).strftime('%Y-%m-%d %H:%M:%S')
    
    # 1. Total carbon footprint today
    cursor.execute(
        "SELECT SUM(carbon_emission) FROM footprint_records WHERE created_at LIKE ?",
        (f"{today_str}%",)
    )
    today_total = cursor.fetchone()[0] or 0.0
    
    # 2. Weekly carbon footprint (Last 7 days)
    cursor.execute(
        "SELECT SUM(carbon_emission) FROM footprint_records WHERE created_at >= ?",
        (seven_days_ago,)
    )
    weekly_total = cursor.fetchone()[0] or 0.0
    
    # 3. Monthly carbon footprint (Last 30 days)
    cursor.execute(
        "SELECT SUM(carbon_emission) FROM footprint_records WHERE created_at >= ?",
        (thirty_days_ago,)
    )
    monthly_total = cursor.fetchone()[0] or 0.0
    
    # 4. Category-wise emissions (All-time or last 30 days)
    # We will do last 30 days for relevance
    cursor.execute('''
        SELECT category, SUM(carbon_emission) as total 
        FROM footprint_records 
        WHERE created_at >= ?
        GROUP BY category
    ''', (thirty_days_ago,))
    category_rows = cursor.fetchall()
    category_distribution = {row['category']: round(row['total'], 2) for row in category_rows}
    
    # Ensure all required categories exist in response
    for cat in ['transportation', 'electricity', 'water', 'food', 'waste']:
        if cat not in category_distribution:
            category_distribution[cat] = 0.0
            
    # 5. Weekly trend chart data (last 7 days, day-by-day)
    weekly_trend = []
    for i in range(6, -1, -1):
        day = (datetime.now() - timedelta(days=i))
        day_start = day.strftime('%Y-%m-%d 00:00:00')
        day_end = day.strftime('%Y-%m-%d 23:59:59')
        day_label = day.strftime('%a') # Mon, Tue, etc.
        
        cursor.execute(
            "SELECT SUM(carbon_emission) FROM footprint_records WHERE created_at BETWEEN ? AND ?",
            (day_start, day_end)
        )
        day_sum = cursor.fetchone()[0] or 0.0
        weekly_trend.append({
            'date': day.strftime('%Y-%m-%d'),
            'label': day_label,
            'emission': round(day_sum, 2)
        })
        
    # 6. Monthly trend chart data (last 30 days, grouped in 5-day intervals or weekly)
    monthly_trend = []
    for i in range(29, -1, -1):
        day = (datetime.now() - timedelta(days=i))
        day_start = day.strftime('%Y-%m-%d 00:00:00')
        day_end = day.strftime('%Y-%m-%d 23:59:59')
        day_label = day.strftime('%d %b')
        
        cursor.execute(
            "SELECT SUM(carbon_emission) FROM footprint_records WHERE created_at BETWEEN ? AND ?",
            (day_start, day_end)
        )
        day_sum = cursor.fetchone()[0] or 0.0
        monthly_trend.append({
            'date': day.strftime('%Y-%m-%d'),
            'label': day_label,
            'emission': round(day_sum, 2)
        })
        
    # 7. Carbon Footprint Score (0-100)
    # Target average daily emission = 10.0 kg CO2.
    # Score drops as emission increases. 100 score is 0 emission, 0 score is >= 25 kg CO2.
    score_today = 100
    if today_total > 0:
        score_today = max(0, min(100, round(100 - (today_total / 25.0) * 100)))
        
    # 8. Achievement & Badge System
    # Fetch all user records to check badge criteria
    cursor.execute('SELECT category, activity, value, carbon_emission FROM footprint_records')
    all_records = cursor.fetchall()
    conn.close()
    
    badges = get_badges(all_records, today_total)
    
    return jsonify({
        'today_total': round(today_total, 2),
        'weekly_total': round(weekly_total, 2),
        'monthly_total': round(monthly_total, 2),
        'category_distribution': category_distribution,
        'weekly_trend': weekly_trend,
        'monthly_trend': monthly_trend,
        'carbon_score': score_today,
        'badges': badges
    })

def get_badges(records, today_total):
    badges = []
    
    if len(records) > 0:
        badges.append({
            'id': 'eco_novice',
            'title': 'Eco Novice',
            'description': 'Logged your first environmental record.',
            'unlocked': True
        })
    else:
        badges.append({
            'id': 'eco_novice',
            'title': 'Eco Novice',
            'description': 'Logged your first environmental record.',
            'unlocked': False
        })
        
    # Check green transit badge
    has_green_transit = any(r['category'] == 'transportation' and r['activity'] in ['bike', 'walking'] for r in records)
    badges.append({
        'id': 'green_transit',
        'title': 'Eco Commuter',
        'description': 'Used bike or walking for transportation.',
        'unlocked': has_green_transit
    })
    
    # Check plant-based diet badge
    has_vegan = any(r['category'] == 'food' and r['activity'] == 'vegan' for r in records)
    has_veg = any(r['category'] == 'food' and r['activity'] in ['vegetarian', 'vegan'] for r in records)
    badges.append({
        'id': 'plant_based',
        'title': 'Dietary Guardian',
        'description': 'Logged a vegan or vegetarian diet choice.',
        'unlocked': has_veg
    })
    
    # Check water conservation badge (has any water log < 150 liters)
    has_low_water = any(r['category'] == 'water' and r['value'] <= 150 for r in records)
    badges.append({
        'id': 'water_saver',
        'title': 'H2O Savior',
        'description': 'Recorded water consumption of 150 liters or less.',
        'unlocked': has_low_water
    })
    
    # Check low emission score badge (today's total emission < 5 kg CO2, and today has logged records)
    has_today_records = today_total > 0
    badges.append({
        'id': 'carbon_minimizer',
        'title': 'Carbon Minimizer',
        'description': 'Maintained a daily footprint under 5 kg CO2.',
        'unlocked': has_today_records and (today_total < 5.0)
    })
    
    # Eco Warrior (logged in at least 4 distinct categories overall)
    categories_logged = len(set(r['category'] for r in records))
    badges.append({
        'id': 'eco_warrior',
        'title': 'Eco Warrior',
        'description': 'Logged activities in 4 or more distinct categories.',
        'unlocked': categories_logged >= 4
    })
    
    return badges

@app.route('/api/recommendations', methods=['GET'])
def get_recommendations():
    conn = get_db_connection()
    cursor = conn.cursor()
    thirty_days_ago = (datetime.now() - timedelta(days=30)).strftime('%Y-%m-%d %H:%M:%S')
    
    # Fetch category totals to see where emissions are highest
    cursor.execute('''
        SELECT category, SUM(carbon_emission) as total 
        FROM footprint_records 
        WHERE created_at >= ?
        GROUP BY category
        ORDER BY total DESC
    ''', (thirty_days_ago,))
    rows = cursor.fetchall()
    conn.close()
    
    # Set default values if empty
    totals = {row['category']: row['total'] for row in rows}
    highest_cat = rows[0]['category'] if rows else 'none'
    lowest_cat = rows[-1]['category'] if rows else 'none'
    
    # Generate Top 5 recommendations based on high emission areas
    recommendations = []
    
    # Check categories and sort recommendations by priorities
    potential_recs = []
    
    # Transportation
    trans_total = totals.get('transportation', 0)
    if trans_total > 15.0:
        potential_recs.append({
            'title': 'Switch Commuting Habits',
            'description': 'Transportation is your highest emission sector. Consider carpooling, biking, or walking for trips under 5km. A single bike commute instead of driving saves 0.11kg CO2/km.',
            'category': 'transportation',
            'impact': 'High'
        })
    else:
        potential_recs.append({
            'title': 'Opt for Train/Bus over Car',
            'description': 'When planning longer journeys, favor trains or buses over solo driving. Public transit is up to 4x more carbon efficient than driving a car.',
            'category': 'transportation',
            'impact': 'Medium'
        })
        
    # Electricity
    elec_total = totals.get('electricity', 0)
    if elec_total > 20.0:
        potential_recs.append({
            'title': 'Optimize Electricity Usage',
            'description': 'Your power emissions are high. Unplug chargers, switch to LED bulbs, and set thermostat heating/cooling to eco modes. Save up to 10% of electricity.',
            'category': 'electricity',
            'impact': 'High'
        })
    else:
        potential_recs.append({
            'title': 'Power Down Idle Electronics',
            'description': 'Use smart power strips to completely switch off standby devices like TVs and computers, which consume energy even when not in use.',
            'category': 'electricity',
            'impact': 'Low'
        })
        
    # Food
    food_total = totals.get('food', 0)
    if food_total > 25.0:
        potential_recs.append({
            'title': 'Adopt Plant-Based Days',
            'description': 'Food choices dominate your footprint. Transitioning to vegetarian or vegan meals just 3 days a week cuts food emissions by over 50%.',
            'category': 'food',
            'impact': 'High'
        })
    else:
        potential_recs.append({
            'title': 'Incorporate Local Produce',
            'description': 'Buying locally grown and seasonal food cuts down transportation emissions (food miles) and supports local eco-agriculture.',
            'category': 'food',
            'impact': 'Medium'
        })
        
    # Water
    water_total = totals.get('water', 0)
    if water_total > 1.0:
        potential_recs.append({
            'title': 'Conserve Water Volume',
            'description': 'Shower 2 minutes shorter, install aerators on taps, and fix leaks immediately. Saving 50 liters daily translates directly to energy saved at treatment facilities.',
            'category': 'water',
            'impact': 'Medium'
        })
    else:
        potential_recs.append({
            'title': 'Harvest Rainwater',
            'description': 'Use collected rainwater for household gardening and outdoor cleaning to reduce consumption of clean treated tap water.',
            'category': 'water',
            'impact': 'Low'
        })
        
    # Waste
    waste_total = totals.get('waste', 0)
    if waste_total > 5.0:
        potential_recs.append({
            'title': 'Zero-Waste & Packaging Focus',
            'description': 'Plastic waste holds high carbon coefficients (2.5kg CO2/kg). Bring reusable shopping bags, choose bulk groceries, and avoid single-use plastics.',
            'category': 'waste',
            'impact': 'High'
        })
    else:
        potential_recs.append({
            'title': 'Compost Organic Waste',
            'description': 'Separate and compost organic waste to prevent methane generation in landfill sites, returning nutrients directly to the soil.',
            'category': 'waste',
            'impact': 'Medium'
        })
        
    # Sort recommendations: place High impact related to user's highest emitting category first!
    sorted_recs = []
    # Primary: check user's highest category and add its high-impact recs
    for rec in potential_recs:
        if rec['category'] == highest_cat and rec['impact'] == 'High':
            sorted_recs.append(rec)
            
    # Secondary: add remaining high impact recs
    for rec in potential_recs:
        if rec['impact'] == 'High' and rec not in sorted_recs:
            sorted_recs.append(rec)
            
    # Tertiary: add medium impact recs
    for rec in potential_recs:
        if rec['impact'] == 'Medium' and rec not in sorted_recs:
            sorted_recs.append(rec)
            
    # Quaternary: add low impact recs
    for rec in potential_recs:
        if rec not in sorted_recs:
            sorted_recs.append(rec)
            
    # Limit to Top 5
    top_5 = sorted_recs[:5]
    
    # Sustainability tips catalog
    tips = [
        "Unplug chargers when devices are fully charged; they still draw power when plugged in.",
        "Wash clothes in cold water to save up to 90% of the washing machine energy.",
        "Proper tire inflation improves gas mileage, reducing fuel emissions on every drive.",
        "Reducing food waste is one of the most effective ways to lower household emissions.",
        "Reusing plastic containers prevents the emissions associated with manufacturing new items."
    ]
    
    return jsonify({
        'highest_category': highest_cat,
        'lowest_category': lowest_cat,
        'top_recommendations': top_5,
        'sustainability_tips': tips
    })

if __name__ == '__main__':
    # Retrieve port from env variable, default to 5000
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
