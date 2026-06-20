def calculate_transportation(mode, distance_km):
    factors = {
        'car': 0.21,
        'bike': 0.10,
        'bus': 0.08,
        'train': 0.05,
        'walking': 0.0
    }
    mode = str(mode).lower().strip()
    if mode not in factors:
        raise ValueError(f"Invalid transportation mode: {mode}")
    try:
        dist = float(distance_km)
        if dist < 0:
            raise ValueError("Distance cannot be negative")
    except (ValueError, TypeError):
        raise ValueError(f"Invalid distance: {distance_km}")
    
    return dist * factors[mode]

def calculate_electricity(units):
    try:
        val = float(units)
        if val < 0:
            raise ValueError("Electricity units cannot be negative")
    except (ValueError, TypeError):
        raise ValueError(f"Invalid electricity units: {units}")
    
    return val * 0.82

def calculate_water(liters):
    try:
        val = float(liters)
        if val < 0:
            raise ValueError("Water liters cannot be negative")
    except (ValueError, TypeError):
        raise ValueError(f"Invalid water value: {liters}")
    
    return val * 0.0003

def calculate_food(habit):
    factors = {
        'vegetarian': 1.5,
        'non-vegetarian': 4.5,
        'vegan': 1.0
    }
    habit = str(habit).lower().strip()
    if habit not in factors:
        raise ValueError(f"Invalid food habit: {habit}")
    
    return factors[habit]

def calculate_waste(waste_type, weight_kg):
    factors = {
        'plastic': 2.5,
        'paper': 1.2,
        'organic': 0.5
    }
    waste_type = str(waste_type).lower().strip()
    if waste_type not in factors:
        raise ValueError(f"Invalid waste type: {waste_type}")
    try:
        weight = float(weight_kg)
        if weight < 0:
            raise ValueError("Waste weight cannot be negative")
    except (ValueError, TypeError):
        raise ValueError(f"Invalid waste weight: {weight_kg}")
    
    return weight * factors[waste_type]

def calculate_emission(category, activity, value):
    category = str(category).lower().strip()
    if category == 'transportation':
        return calculate_transportation(activity, value)
    elif category == 'electricity':
        return calculate_electricity(value)
    elif category == 'water':
        return calculate_water(value)
    elif category == 'food':
        return calculate_food(activity)
    elif category == 'waste':
        return calculate_waste(activity, value)
    else:
        raise ValueError(f"Invalid category: {category}")
