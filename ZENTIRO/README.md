# Zentiro - AI-Powered Fitness & Nutrition SaaS 

Welcome to the core repository for **Zentiro**, a modern, subscription-based web platform that leverages Artificial Intelligence to create highly personalized workout routines and meal plans. 

This platform is designed to scale, offering users a seamless credit-based economy to interact with advanced AI models for their health and fitness goals.

##  Project Overview

Zentiro bridges the gap between generic fitness apps and expensive personal trainers. By utilizing a credit-based system, users can prompt the AI to generate customized diets and training regimes based on their biometrics, goals, and available equipment. 

The platform is fully functional and operates on a tiered SaaS model (Free, Normal, Pro, Premium), handling automated recurring billing and credit allocation.

##  Core Features

* **AI-Driven Generation:** Dynamic creation of tailored meal plans and workout routines powered by OpenAI.
* **Credit-Based Economy:** Users spend platform credits per generation, ensuring scalable API usage.
* **Tiered SaaS Subscriptions:** Seamless monthly and annual subscription management.
* **Smart Workout Tracker:** Real-time tracking mode with timers, history logging, and set management.
* **Trainer-Client Portal:** A built-in connection system allowing professional trainers to link with clients via unique invite codes (e.g., FIT-A4X9) and assign routines directly.
* **Bilingual Support:** Full internationalization (i18n) for legal pages and UI.

##  Tech Stack & Architecture

This project is built with a highly optimized, modern web stack to ensure performance and security:

* **Frontend:** Next.js (App Router), React, Tailwind CSS for a responsive, modern UI.
* **Backend & Database:** Supabase (PostgreSQL, Auth, Edge Functions) for secure data handling and user management.
* **AI Integration:** OpenAI API.
* **Payments & Billing:** Lemon Squeezy (Webhooks and API integration for subscription lifecycle management).
* **Deployment & CI/CD:** Hosted on Vercel for fast global content delivery.

##  Repository Structure

The codebase follows a strict separation of concerns:

* `/src` - Contains all Next.js frontend code, React components, layouts, and custom hooks.
* `/supabase` - Houses the database schema, secure migrations, and backend edge functions.
* `/scripts` - Automation and utility scripts for environment setup.
* `/.vercel` - Deployment configurations.

##  Business Model & Monetization

Zentiro operates as a B2C and B2B2C Software as a Service. Revenue is generated exclusively through recurring subscriptions processed via **Lemon Squeezy**. Each subscription tier grants users a specific pool of monthly credits (e.g., 250, 600, or 1200 credits), which fuels their interaction with the AI generation tools.

---
*Note: This repository contains the production-ready source code for the Zentiro platform. Proprietary environment variables and production secrets (.env.local) are excluded for security purposes.*
