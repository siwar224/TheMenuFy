# TheMenuFy | Mealease 🍽️

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Build Status](https://img.shields.io/jenkins/build?jobUrl=https%3A%2F%2Fjenkins.example.com%2Fjob%2FMealease)](https://jenkins.example.com/job/Mealease)
[![Code Quality](https://sonarcloud.io/api/project_badges/measure?project=Mealease&metric=alert_status)](https://sonarcloud.io/dashboard?id=Mealease)

Plateforme innovante de personnalisation et livraison de kits repas intelligents

## 📌 Table des matières
- [Présentation](#-présentation)
- [Fonctionnalités](#-fonctionnalités)
- [Stack Technique](#-stack-technique)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [API Endpoints](#-api-endpoints)
- [Déploiement](#-déploiement)
- [Contributing](#-contributing)
- [License](#-license)

## 🌟 Présentation

Mealease révolutionne l'expérience culinaire en ligne en combinant :
- Des kits repas premium et personnalisables
- Une intelligence artificielle pour des recommandations sur mesure
- Un parcours client seamless de la commande à la livraison

**Public cible** : Particuliers soucieux de leur alimentation, professionnels pressés, personnes avec régimes spécifiques

## 🚀 Fonctionnalités

### 🍽️ Core Features
- 📦 Commande de kits repas prêts-à-cuisiner
- 🎨 Personnalisation multi-niveaux (régime, allergies, préférences)
- 🏆 Programme Ambassadeurs avec gamification
- 🚚 Livraison intelligente (slot horaire, tracking en temps réel)

### 🤖 Features Intelligentes
| Fonctionnalité         | Description Technique                          | API Endpoint       |
|------------------------|-----------------------------------------------|--------------------|
| Recommendation Engine  | Modèle ML (collaborative filtering + NLP)     | `/api/v1/recommend`|
| Nutrition Predictor    | Analyse nutritionnelle via vision par ordinateur| `/api/v1/predict` |
| Chatbot Conversational | NLP custom (BERT fine-tuned) + Dialogflow     | `/api/v1/chat`    |

## 🛠 Stack Technique

### Frontend
![React](https://img.shields.io/badge/React-18.2-blue)
![Vite](https://img.shields.io/badge/Vite-4.0-orange)
![Tailwind](https://img.shields.io/badge/Tailwind-3.0-06B6D4)

### Backend
![Node.js](https://img.shields.io/badge/Node.js-18.x-green)
![Express](https://img.shields.io/badge/Express-4.18-lightgrey)
![MongoDB](https://img.shields.io/badge/MongoDB-6.0-green)

### AI/ML
![Python](https://img.shields.io/badge/Python-3.10-blue)
![TensorFlow](https://img.shields.io/badge/TensorFlow-2.10-FF6F00)
![Scikit-learn](https://img.shields.io/badge/scikit--learn-1.2-FF9B42)

### DevOps
```mermaid
graph TD
    A[Git] --> B[Jenkins CI/CD]
    B --> C[Docker]
    C --> D[Kubernetes]
    D --> E[AWS EKS]
