import mongoose from "mongoose";
import dotenv from "dotenv";
import Recipe from "../models/Recipe.js";

dotenv.config();

let passed = 0;
let failed = 0;

function pass(message) {
    console.log(`PASS: ${message}`);
    passed++;
}

function fail(message) {
    console.log(`FAIL: ${message}`);
    failed++;
}

async function runTests() {

    try {

        await mongoose.connect(process.env.MONGO_URI);

        console.log("\n--- Recipe Tests ---");

        const recipes = await Recipe.find();

        if (recipes.length >= 10) {
            pass("at least 10 recipes exist");
        } else {
            fail("less than 10 recipes found");
        }

        const friedRice = await Recipe.findOne({
            name: "Vegetable Fried Rice"
        });

        if (friedRice) {
            pass("recipe can be retrieved");
        } else {
            fail("recipe could not be retrieved");
        }

        if (
            friedRice &&
            friedRice.ingredients &&
            friedRice.ingredients.length > 0
        ) {
            pass("ingredients stored correctly");
        } else {
            fail("ingredients missing");
        }

        if (
            friedRice &&
            friedRice.instructions &&
            friedRice.instructions.length > 0
        ) {
            pass("instructions stored correctly");
        } else {
            fail("instructions missing");
        }

        try {

            await Recipe.create({
                description: "invalid recipe",
                ingredients: [],
                instructions: [],
                prepTime: 10
            });

            fail("invalid recipe was saved");

        } catch {
            pass("missing required fields rejected");
        }

        console.log(`\n${passed} passed, ${failed} failed`);

        process.exit(0);

    } catch (error) {

        console.error(error);
        process.exit(1);

    }

}

runTests();