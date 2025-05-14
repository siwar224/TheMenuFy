# TheMenuFy | Mealease 🍽️

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Build Status](https://img.shields.io/badge/Jenkins-CI%2FCD-blue?logo=jenkins)](https://jenkins.example.com/job/Mealease)
[![Code Quality](https://sonarcloud.io/api/project_badges/measure?project=Mealease&metric=alert_status)](https://sonarcloud.io/dashboard?id=Mealease)
[![Python Version](https://img.shields.io/badge/Python-3.10%2B-blue)](https://www.python.org/)
[![Node.js Version](https://img.shields.io/badge/Node.js-18.x-green)](https://nodejs.org/)

Plateforme innovante de personnalisation et livraison de kits repas intelligents

## 📌 Table des matières
- [Présentation](#-présentation)
- [Fonctionnalités](#-fonctionnalités)
- [Stack Technique](#-stack-technique)
- [Démarrage du projet](#-démarrage-du-projet)
- [Configuration](#-configuration)
- [API Endpoints](#-api-endpoints)
- [DevOps](#-devops)
- [Déploiement](#-déploiement)
- [Contributing](#-contributing)
- [License](#-license)

## 🌟 Présentation

Mealease révolutionne l'expérience culinaire en ligne en combinant :
- Des kits repas premium et personnalisables
- Une intelligence artificielle pour des recommandations sur mesure et un chatbot pour la proposition des recette 

**Public cible** :
- Particuliers soucieux de leur alimentation
- Professionnels pressés
- Personnes avec régimes spécifiques

## 🚀 Fonctionnalités

### 🍽️ Fonctionnalités principales
- 📦 Commande de kits repas prêts-à-cuisiner
- 🎨 Personnalisation multi-niveaux (régime, allergies, préférences)
- 🔐 Authentification sécurisée (Email/Google OAuth)

### 🤖 Fonctionnalités intelligentes
| Fonctionnalité         | Description                          |
|------------------------|--------------------------------------|
| Recommendation Engine  | Suggestions personnalisées           |
| Nutrition Predictor    | Analyse nutritionnelle               |
| Chatbot                | proposition des recette              |

## 🛠 Stack Technique

### Frontend
![React](https://img.shields.io/badge/React-18.2-61DAFB?logo=react)
![Vite](https://img.shields.io/badge/Vite-4.0-646CFF?logo=vite)
![Tailwind](https://img.shields.io/badge/Tailwind-3.0-06B6D4?logo=tailwind-css)

### Backend
![Node.js](https://img.shields.io/badge/Node.js-18.x-339933?logo=node.js)
![Express](https://img.shields.io/badge/Express-4.18-000000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-6.0-47A248?logo=mongodb)

### AI/ML
![Python](https://img.shields.io/badge/Python-3.10-3776AB?logo=python)
![Flask](https://img.shields.io/badge/Flask-2.3-000000?logo=flask)
![TensorFlow](https://img.shields.io/badge/TensorFlow-2.10-FF6F00?logo=tensorflow)

## 🚦 Démarrage du projet

### Prérequis
- react
- Node.js 18.x
- Python 3.10+
- MongoDB 6.0+
- Git 2.40+

graph LR
    A[Git] --> B[Jenkins]
    B --> C[Build]
    C --> D[Test]
    D --> E[SonarQube]
    E --> F[Déploiement]
    
### Installation
```bash
# Cloner le dépôt
git clone https://github.com/main/ProjetPiReoiPersonnelle.git
cd ProjetPiReoiPersonnelle

# Frontend
cd frontend
npm install
npm run dev

# Backend
cd ../backend
npm install
npm run dev

# Services AI
   # recommandation model
cd ../sentiment_service
python -m venv venv
venv/bin/activate 
pip install -r requirements.txt
python app.py
   # chatbot
cd ../meal_kit_chatbot
python -m venv venv
venv/bin/activate 
pip install -r requirements.txt
python app.py


