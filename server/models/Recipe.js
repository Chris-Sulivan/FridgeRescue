import mongoose from "mongoose";

const ingredientSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
            minlength: 1,
            maxlength: 100
        },

        quantity: {
            type: Number,
            default: null
        },

        unit: {
            type: String,
            trim: true,
            default: null
        }
    },
    {
        _id: false
    }
);

const recipeSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 1,
            maxlength: 100
        },

        description: {
            type: String,
            trim: true,
            default: ""
        },

        ingredients: {
            type: [ingredientSchema],
            required: true,
            validate: {
                validator: value => value.length > 0,
                message: "Recipe must contain at least one ingredient"
            }
        },

        instructions: {
            type: [String],
            required: true,
            validate: {
                validator: value => value.length > 0,
                message: "Recipe must contain instructions"
            }
        },

        prepTime: {
            type: Number,
            required: true,
            min: 1
        },

        difficulty: {
            type: String,
            enum: ["Easy", "Medium", "Hard"],
            default: "Easy"
        }
    },
    {
        timestamps: true
    }
);

recipeSchema.index({ name: 1 }, { unique: true });

const Recipe = mongoose.model("Recipe", recipeSchema);

export default Recipe;