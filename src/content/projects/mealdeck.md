---
title: MealDeck
description: A meal planning app that friends and family used to share recipes, plan the week and build a grocery list. Now archived.
status: archived
tags: [node, sqlite, express, vanilla-js, claude-api]
started: 2025-01-01
updated: 2026-09-28
image: /images/mealdeck/landing.webp
imageAlt: MealDeck landing page showing the recipe mosaic and waitlist call-to-action
---

MealDeck started as me seeing what I could get AI to do, and kept growing from there. I built a meal planning app for discovering and sharing recipes, planning meals, and generating grocery lists, and friends and family used it. The project is archived now, and mealdeck.net points to this page.

![MealDeck landing page showing the recipe mosaic and waitlist call-to-action](/images/mealdeck/landing.webp)

![MealDeck recipe collection with featured carousel and new additions](/images/mealdeck/recipes.webp)

## Planning around the groceries

The meal planner grouped recipes with overlapping ingredients, to keep grocery runs smaller and waste less. You planned a week of meals and the shopping list came out of that plan.

![MealDeck weekly meal plan view with month headers, holiday tags, and shopping list access](/images/mealdeck/meal-plan.webp)

## Cooking

Cook mode gave step-by-step instructions with voice control, so you could use it hands-free. You said "next" or "back" to move through the steps, and "ingredients" to check the list.

![MealDeck recipe detail showing ingredients, cook mode button, and serving adjustment](/images/mealdeck/recipe-detail.webp)

Recipes could also be adapted for dietary needs, ingredient swaps or a different number of servings. The Anthropic API changed the ingredient list and the instructions together.

## How it was built

MealDeck ran on Node.js and Express with SQLite, and the frontend was vanilla JavaScript with no framework and no build step. The Anthropic API handled recipe adaptation and importing recipes from natural language.

## Updates

### 2026-08-28
Winding down. mealdeck.net is still up for now.

### 2026-04-26
In active use with friends and family.
