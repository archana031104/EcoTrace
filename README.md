# EcoTrace - Carbon Footprint Awareness Platform

EcoTrace is a full-stack, production-ready Carbon Footprint Awareness Platform. It helps users log daily activities across transportation, household electricity, water usage, diet habits, and waste generation, converting them into carbon emissions ($kg\ CO_2$ equivalents). The platform features an interactive dashboard, customized insights, daily eco-challenges, and a green badge achievement system.

---

## 🌟 Features

### 1. Landing Page
- **Hero Section**: Responsive value proposition messaging with subtle animations.
- **Benefits Section**: Highlights how individual carbon reduction helps financial savings, community health, the green economy, and biodiversity.
- **CTA Actions**: Instant transition buttons to logging forms or analytics dashboards.

### 2. Analytical Dashboard
- **Aggregate Footprints**: Displays today's carbon total, weekly totals, and monthly totals.
- **Daily Eco Score**: A $0\text{--}100$ score mapping how close the user is to the optimal daily carbon target ($10\ kg\ CO_2$).
- **Weekly & Monthly Trends**: Interactive Line Charts showing daily emissions over the last 7 or 30 days.
- **Category Breakdown**: Interactive Pie Chart representing emissions distribution across sectors.
- **Green Badge System**: Visual badges (e.g. "Eco Novice", "Eco Commuter", "Dietary Guardian", "H2O Savior", "Carbon Minimizer") that unlock based on user logs.
- **PDF Report Exporter**: Download a clean, formatted environmental audit report locally using `html2pdf.js`.

### 3. Log Activity Forms
- **Categorized Tabs**: Simple, streamlined views for Transportation, Electricity, Water, Diet, and Waste.
- **Live CO2 Preview**: A real-time calculator showing estimated emissions *before* saving.
- **Strict Validations**: Input boundary validations, type checking, and date selectors.

### 4. Footprint History Audit
- **Interactive Search**: Search log history by activity name, dates, or values.
- **Category Filter Pills**: Instantly isolate records by sector.
- **Record Erasure**: Safe DELETE operations that sync directly with dashboard metrics.

### 5. Insights & Sustainability Tips
- **Contribution Highlights**: Pinpoint highest and lowest emission sectors based on actual logs.
- **Top 5 Actions**: Dynamic, prioritized recommendations tailored to the user's highest emitting categories.
- **Sustainability Catalog**: Curated everyday tips for green living.
- **Daily Eco Challenges**: A persistent checklist of actions (e.g. unplugging chargers, cycling short commutes) with a progress bar and gamified points tracking.

### 6. Extra Integrations
- **Dark Mode**: Complete class-based theme configuration with persistent memory.
- **Sample Database Population**: Automatically sets up 30 days of diverse sample data on database creation to showcase charts immediately.

---

## 🛠️ Technology Stack

- **Frontend**: React (Vite), Tailwind CSS, Chart.js, Lucide Icons, html2pdf.js.
- **Backend**: Python Flask, CORS Configuration, Pytest.
- **Database**: SQLite3.

---

## 🚀 Installation & Local Run

### Prerequisites
- Python 3.10+
- Node.js 18+

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd carbon-footprint-platform
```

### Step 2: Backend Setup & Server Start
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Initialize the database and start the Flask API server:
   ```bash
   python app.py
   ```
   *The server runs on **`http://localhost:5000`** and initializes a SQLite DB (`footprint.db`) pre-populated with sample entries.*

### Step 3: Frontend Setup & Dev Server
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install package dependencies:
   ```bash
   npm install
   ```
3. Boot the development server:
   ```bash
   npm run dev
   ```
   *The app runs on **`http://localhost:5173`** (or next available port).*

---

## 🧪 Testing

Unit and API endpoint tests are written using Python's standard `unittest` framework.

To execute tests:
```bash
cd backend
python test_backend.py
```

---

## 📖 REST API Documentation

All requests use JSON payload configurations. The base URL defaults to `http://localhost:5000/api`.

### 1. `GET /api/records`
- **Description**: Returns all footprint records, ordered newest first.
- **Optional Query Parameters**: `category` (filters list, e.g. `?category=transportation`).
- **Response (200 OK)**:
  ```json
  [
    {
      "id": 1,
      "category": "transportation",
      "activity": "car",
      "value": 15.5,
      "carbon_emission": 3.255,
      "created_at": "2026-06-20 12:30:00"
    }
  ]
  ```

### 2. `POST /api/records`
- **Description**: Creates a new footprint record and calculates carbon emissions.
- **Request Body**:
  ```json
  {
    "category": "electricity",
    "activity": "units",
    "value": 10,
    "created_at": "2026-06-20 18:00:00"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "id": 2,
    "category": "electricity",
    "activity": "units",
    "value": 10.0,
    "carbon_emission": 8.2,
    "created_at": "2526-06-20 18:00:00"
  }
  ```

### 3. `DELETE /api/records/<id>`
- **Description**: Permanently removes a record.
- **Response (200 OK)**:
  ```json
  {
    "id": 2,
    "message": "Record deleted successfully"
  }
  ```

### 4. `GET /api/dashboard`
- **Description**: Compiles aggregated metrics, trends, carbon score, and green badges.
- **Response (200 OK)**:
  ```json
  {
    "today_total": 3.26,
    "weekly_total": 45.12,
    "monthly_total": 182.4,
    "carbon_score": 87,
    "category_distribution": {
      "transportation": 45.1,
      "electricity": 82.0,
      "water": 0.3,
      "food": 45.0,
      "waste": 10.0
    },
    "weekly_trend": [
      { "date": "2026-06-20", "label": "Sat", "emission": 3.26 }
    ],
    "monthly_trend": [
      { "date": "2026-06-20", "label": "20 Jun", "emission": 3.26 }
    ],
    "badges": [
      {
        "id": "eco_novice",
        "title": "Eco Novice",
        "description": "Logged your first environmental record.",
        "unlocked": true
      }
    ]
  }
  ```

### 5. `GET /api/recommendations`
- **Description**: Returns carbon diagnostic categories, top 5 tailored action steps, and sustainability tips.
- **Response (200 OK)**:
  ```json
  {
    "highest_category": "electricity",
    "lowest_category": "water",
    "top_recommendations": [
      {
        "title": "Optimize Electricity Usage",
        "description": "Your power emissions are high. Unplug chargers, switch to LED bulbs, and set thermostat heating/cooling to eco modes...",
        "category": "electricity",
        "impact": "High"
      }
    ],
    "sustainability_tips": [
      "Unplug chargers when devices are fully charged..."
    ]
  }
  ```

---

## ☁️ Deployment Instructions

### Frontend (Vercel)
1. Install vercel CLI or connect your GitHub repository to Vercel.
2. In Vercel, select the `frontend` folder as the root directory.
3. Configure the **Build Command** as `npm run build` and **Output Directory** as `dist`.
4. Add the Environment Variable **`VITE_API_URL`** pointing to your deployed backend API URL (e.g. `https://your-backend-app.onrender.com/api`).

### Backend (Render)
1. Push your repository to GitHub.
2. In Render, select **New Web Service** and connect your repository.
3. Set the **Root Directory** as `backend` (or leave root and configure command appropriately).
4. Select the **Python** environment.
5. Set **Build Command** as `pip install -r requirements.txt`.
6. Set **Start Command** as `gunicorn app:app` (ensure `gunicorn` is added to requirements.txt, or use `python app.py` for standard Flask host).
7. Configure Environment variables such as `PORT=10000` (Render binds automatically).
