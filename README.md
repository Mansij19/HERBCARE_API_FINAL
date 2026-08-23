🌿 HerbCare

Weather-Based Plant Advisory & Disease Prediction System

HerbCare is a smart plant monitoring and advisory platform designed to
help users identify medicinal plants, detect plant diseases, and receive
weather-based care recommendations.

It combines image-based plant identification, disease detection, weather
information, and plant-care guidance into one simple web application.

✨ Features

🌱 Plant Identification --- Identify supported medicinal plants
from images.

🦠 Disease Detection --- Analyze plant images for possible
diseases.

🌦️ Weather Forecast --- View weather information and forecasts.

💧 Plant Care Advisory --- Get care recommendations based on
plant and weather conditions.

🚨 Weather-Based Alerts --- Receive useful alerts and
recommendations for plant care.

🤖 AI Chatbot (Planned) --- Future support for interactive
plant-care assistance.

📱 Responsive Interface --- Designed to work across desktop,
tablet, and mobile devices.

🌿 Supported Plants

The current project focuses on medicinal plants such as:

Tulsi

Neem

Aloe Vera

Moringa

🛠️ Tech Stack

Frontend

React.js

Vite

Tailwind CSS

JavaScript

Backend

Python

Flask

Machine Learning

TensorFlow / Keras

Scikit-learn

NLTK / spaCy

Database

MongoDB

APIs

OpenWeather API

🏗️ How It Works

Plant Image
     ↓
Plant Identification
     ↓
Disease Analysis
     ↓
Weather Data
     ↓
Plant Care Advisory
     ↓
Alerts & Recommendations

📂 Project Structure

HerbCare/
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── app.py
│   ├── models/
│   ├── routes/
│   └── requirements.txt
│
├── ml/
│   ├── models/
│   └── notebooks/
│
├── README.md
└── .gitignore

The exact folder structure may vary depending on the current project
implementation.

🚀 Getting Started

1. Clone the Repository

git clone https://github.com/your-username/HerbCare.git
cd HerbCare

2. Frontend Setup

cd frontend
npm install
npm run dev

3. Backend Setup

Create and activate a Python virtual environment:

python -m venv venv

Windows:

venv\Scripts\activate

macOS/Linux:

source venv/bin/activate

Install dependencies:

pip install -r requirements.txt

Run the backend:

python app.py

🔑 Environment Variables

Create a .env file and add the required configuration:

OPENWEATHER_API_KEY=your_api_key
MONGODB_URI=your_mongodb_connection_string

Do not commit API keys, database credentials, or other secrets to
GitHub.

📸 Project Workflow

Upload a plant image.

HerbCare identifies the plant.

The system checks for possible diseases.

Weather information is retrieved.

The system provides plant-specific care recommendations.

Users can monitor conditions and respond to alerts.

🎯 Future Improvements

Improve plant and disease prediction accuracy.

Expand the supported plant dataset.

Add a fully functional AI plant-care chatbot.

Add historical plant-health tracking.

Improve weather-based recommendations.

Add user accounts and personalized plant monitoring.

Deploy the complete application for public use.

👩‍💻 Author

Mansi Jain

Computer Science Undergraduate | Web Developer

⭐ Contributing

Contributions, suggestions, and improvements are welcome.

Fork the repository.

Create a new branch.

Make your changes.

Commit your changes.

Open a Pull Request.

📄 License

This project is intended for educational and development purposes.
