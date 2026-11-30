import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 80
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            match: /^\S+@\S+\.\S+$/
        },

        passwordHash: {
            type: String,
            required: true
        },

        // Optional food preferences (used later for recipe suggestions)
        preferences: {
            dietary: {
                type: String,
                enum: ["none", "vegetarian", "vegan", "pescatarian", "gluten-free", "dairy-free"],
                default: "none"
            },
            favoriteCategories: {
                type: [String],
                default: []
            },
            cooking: {
                type: String,
                enum: ["any", "quick", "budget", "simple"],
                default: "any"
            }
        },

        // Notification settings. Only settings the app really supports are stored.
        notifications: {
            expirationReminders: {
                type: Boolean,
                default: true
            }
        }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);

export default User;