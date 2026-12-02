import mongoose from "mongoose";
import dotenv from "dotenv";
import Recipe from "./models/Recipe.js";

dotenv.config();

const recipes = [
    {
        name: "Vegetable Fried Rice",
        description: "Rice stir-fried with vegetables and eggs.",
        ingredients: [
            { name: "rice", quantity: 2, unit: "cups" },
            { name: "carrots", quantity: 1, unit: "cup" },
            { name: "eggs", quantity: 2 },
            { name: "onions", quantity: 1 }
        ],
        instructions: [
            "Cook rice.",
            "Chop vegetables.",
            "Cook eggs.",
            "Combine ingredients.",
            "Stir-fry until ready."
        ],
        prepTime: 25,
        difficulty: "Easy"
    },

    {
        name: "Omelette",
        description: "Simple egg omelette.",
        ingredients: [
            { name: "eggs", quantity: 3 },
            { name: "milk", quantity: 2, unit: "tbsp" },
            { name: "cheese", quantity: 0.5, unit: "cup" }
        ],
        instructions: [
            "Beat eggs.",
            "Add milk.",
            "Cook in pan.",
            "Add cheese.",
            "Fold and serve."
        ],
        prepTime: 10,
        difficulty: "Easy"
    },

    {
        name: "Chicken Salad",
        description: "Fresh chicken salad.",
        ingredients: [
            { name: "chicken", quantity: 2, unit: "cups" },
            { name: "lettuce", quantity: 2, unit: "cups" },
            { name: "tomatoes", quantity: 2 },
            { name: "cucumber", quantity: 1 }
        ],
        instructions: [
            "Cook chicken.",
            "Chop vegetables.",
            "Mix ingredients.",
            "Serve."
        ],
        prepTime: 20,
        difficulty: "Easy"
    },

    {
        name: "Grilled Cheese Sandwich",
        description: "Classic grilled cheese sandwich.",
        ingredients: [
            { name: "bread", quantity: 2, unit: "slices" },
            { name: "cheese", quantity: 2, unit: "slices" },
            { name: "butter", quantity: 1, unit: "tbsp" }
        ],
        instructions: [
            "Butter the bread.",
            "Place cheese between slices.",
            "Grill until golden brown.",
            "Serve hot."
        ],
        prepTime: 10,
        difficulty: "Easy"
    },

    {
        name: "Tomato Soup",
        description: "Simple homemade tomato soup.",
        ingredients: [
            { name: "tomatoes", quantity: 4 },
            { name: "onions", quantity: 1 },
            { name: "garlic", quantity: 2, unit: "cloves" },
            { name: "vegetable broth", quantity: 2, unit: "cups" }
        ],
        instructions: [
            "Chop vegetables.",
            "Cook onions and garlic.",
            "Add tomatoes and broth.",
            "Simmer for 20 minutes.",
            "Blend and serve."
        ],
        prepTime: 30,
        difficulty: "Easy"
    },

    {
        name: "Egg Fried Rice",
        description: "Quick rice dish with eggs.",
        ingredients: [
            { name: "rice", quantity: 2, unit: "cups" },
            { name: "eggs", quantity: 2 },
            { name: "green onions", quantity: 2 },
            { name: "soy sauce", quantity: 2, unit: "tbsp" }
        ],
        instructions: [
            "Cook eggs.",
            "Add rice to pan.",
            "Mix ingredients together.",
            "Add soy sauce.",
            "Serve warm."
        ],
        prepTime: 15,
        difficulty: "Easy"
    },

    {
        name: "Vegetable Soup",
        description: "Healthy mixed vegetable soup.",
        ingredients: [
            { name: "carrots", quantity: 2 },
            { name: "celery", quantity: 2, unit: "stalks" },
            { name: "potatoes", quantity: 2 },
            { name: "vegetable broth", quantity: 4, unit: "cups" }
        ],
        instructions: [
            "Chop vegetables.",
            "Add broth to pot.",
            "Cook vegetables until tender.",
            "Serve hot."
        ],
        prepTime: 35,
        difficulty: "Easy"
    },

    {
        name: "Chicken Stir Fry",
        description: "Stir-fried chicken and vegetables.",
        ingredients: [
            { name: "chicken", quantity: 2, unit: "cups" },
            { name: "broccoli", quantity: 1, unit: "cup" },
            { name: "carrots", quantity: 1, unit: "cup" },
            { name: "soy sauce", quantity: 2, unit: "tbsp" }
        ],
        instructions: [
            "Cook chicken.",
            "Add vegetables.",
            "Stir fry until tender.",
            "Add soy sauce.",
            "Serve."
        ],
        prepTime: 25,
        difficulty: "Medium"
    },

    {
        name: "Pasta Primavera",
        description: "Pasta with fresh vegetables.",
        ingredients: [
            { name: "pasta", quantity: 250, unit: "g" },
            { name: "broccoli", quantity: 1, unit: "cup" },
            { name: "carrots", quantity: 1, unit: "cup" },
            { name: "parmesan cheese", quantity: 0.5, unit: "cup" }
        ],
        instructions: [
            "Cook pasta.",
            "Cook vegetables.",
            "Combine pasta and vegetables.",
            "Add cheese.",
            "Serve."
        ],
        prepTime: 30,
        difficulty: "Medium"
    },

    {
        name: "Banana Pancakes",
        description: "Easy banana pancakes.",
        ingredients: [
            { name: "banana", quantity: 2 },
            { name: "eggs", quantity: 2 },
            { name: "flour", quantity: 1, unit: "cup" },
            { name: "milk", quantity: 1, unit: "cup" }
        ],
        instructions: [
            "Mash bananas.",
            "Mix ingredients.",
            "Pour batter onto pan.",
            "Cook both sides.",
            "Serve."
        ],
        prepTime: 20,
        difficulty: "Easy"
    }
];

const seedRecipes = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        for (const recipe of recipes) {
            await Recipe.updateOne(
                { name: recipe.name },
                recipe,
                { upsert: true }
            );
        }

        console.log(`${recipes.length} recipes seeded.`);

        await mongoose.disconnect();
        process.exit(0);

    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedRecipes();