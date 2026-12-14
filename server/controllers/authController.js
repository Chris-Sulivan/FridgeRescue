import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/auth.js";
import FoodItem from "../models/FoodItem.js";
import Category from "../models/Category.js";
import Unit from "../models/Unit.js";

const generateToken = (userId) => {
    return jwt.sign(
        { userId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
    );
};

export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Name, email, and password are required"
            });
        }

        if (name.trim().length < 2 || name.trim().length > 80) {
            return res.status(400).json({
                message: "Name must be between 2 and 80 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
            return res.status(400).json({
                message: "Please provide a valid email address"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                message: "JWT configuration is missing"
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "An account with this email already exists"
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            passwordHash
        });

        const token = generateToken(user._id.toString());

        return res.status(201).json({
            message: "Account created successfully",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "An account with this email already exists"
            });
        }

        console.error("Registration error:", error.message);

        return res.status(500).json({
            message: "Server error during registration"
        });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                message: "JWT configuration is missing"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = generateToken(user._id.toString());

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(500).json({
            message: "Server error during login"
        });
    }
};

const DIETARY_OPTIONS = ["none", "vegetarian", "vegan", "pescatarian", "gluten-free", "dairy-free"];
const COOKING_OPTIONS = ["any", "quick", "budget", "simple"];

// Everything the profile pages need. Never includes the password hash.
const publicUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    preferences: {
        dietary: user.preferences?.dietary ?? "none",
        favoriteCategories: user.preferences?.favoriteCategories ?? [],
        cooking: user.preferences?.cooking ?? "any"
    },
    notifications: {
        expirationReminders: user.notifications?.expirationReminders ?? true
    }
});

// GET /api/auth/me - the logged-in user's own profile (never includes the password hash)
export const getMe = async (req, res) => {
    return res.status(200).json({
        user: publicUser(req.user)
    });
};

// PUT /api/auth/me - update the logged-in user's own profile.
// The user comes from the verified token, so nobody can edit another account.
// Only the name can be changed here: email and password are never read from the body.
export const updateMe = async (req, res) => {
    try {
        const { name } = req.body;

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                message: "Name is required"
            });
        }

        if (name.trim().length < 2 || name.trim().length > 80) {
            return res.status(400).json({
                message: "Name must be between 2 and 80 characters"
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { name: name.trim() },
            { new: true, runValidators: true }
        ).select("-passwordHash");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: "Profile updated successfully",
            user: publicUser(user)
        });
    } catch (error) {
        console.error("Profile update error:", error.message);

        return res.status(500).json({
            message: "Server error while updating profile"
        });
    }
};

// PUT /api/auth/me/preferences - save the logged-in user's food preferences
export const updatePreferences = async (req, res) => {
    try {
        const { dietary, cooking, favoriteCategories } = req.body;

        if (!DIETARY_OPTIONS.includes(dietary)) {
            return res.status(400).json({
                message: "Please choose a valid dietary preference"
            });
        }

        if (!COOKING_OPTIONS.includes(cooking)) {
            return res.status(400).json({
                message: "Please choose a valid cooking preference"
            });
        }

        if (
            !Array.isArray(favoriteCategories) ||
            favoriteCategories.length > 12 ||
            favoriteCategories.some(
                (item) => typeof item !== "string" || !item.trim() || item.trim().length > 40
            )
        ) {
            return res.status(400).json({
                message: "Favorite categories must be a list of up to 12 names"
            });
        }

        const cleanCategories = [...new Set(favoriteCategories.map((item) => item.trim()))];

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { preferences: { dietary, cooking, favoriteCategories: cleanCategories } },
            { new: true, runValidators: true }
        ).select("-passwordHash");

        return res.status(200).json({
            message: "Preferences saved",
            user: publicUser(user)
        });
    } catch (error) {
        console.error("Preferences update error:", error.message);

        return res.status(500).json({
            message: "Server error while saving preferences"
        });
    }
};

// PUT /api/auth/me/notifications - save the logged-in user's notification settings
export const updateNotifications = async (req, res) => {
    try {
        const { expirationReminders } = req.body;

        if (typeof expirationReminders !== "boolean") {
            return res.status(400).json({
                message: "expirationReminders must be true or false"
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { notifications: { expirationReminders } },
            { new: true, runValidators: true }
        ).select("-passwordHash");

        return res.status(200).json({
            message: "Notification settings saved",
            user: publicUser(user)
        });
    } catch (error) {
        console.error("Notification update error:", error.message);

        return res.status(500).json({
            message: "Server error while saving notification settings"
        });
    }
};

// PUT /api/auth/me/password - change the logged-in user's password.
// The current password must be correct, so a stolen session alone cannot change it.
export const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (typeof currentPassword !== "string" || typeof newPassword !== "string" || !currentPassword) {
            return res.status(400).json({
                message: "Current password and new password are required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "New password must be at least 8 characters"
            });
        }

        if (newPassword === currentPassword) {
            return res.status(400).json({
                message: "New password must be different from the current password"
            });
        }

        // The auth middleware strips the hash, so load it again for this one check
        const account = await User.findById(req.user._id);

        const matches = account && await bcrypt.compare(currentPassword, account.passwordHash);

        // 400 (not 401) so the app does not mistake a typo for an expired login
        if (!matches) {
            return res.status(400).json({
                message: "Current password is incorrect"
            });
        }

        const passwordHash = await bcrypt.hash(newPassword, 12);

        await User.findByIdAndUpdate(req.user._id, { passwordHash });

        return res.status(200).json({
            message: "Password changed successfully"
        });
    } catch (error) {
        console.error("Password change error:", error.message);

        return res.status(500).json({
            message: "Server error while changing password"
        });
    }
};

// DELETE /api/auth/me — deletes the logged-in account and everything it owns.
// The password is asked again so a stolen token alone cannot wipe an account.
export const deleteMe = async (req, res) => {
    try {
        const { password } = req.body || {};

        if (typeof password !== "string" || !password) {
            return res.status(400).json({
                message: "Password is required to delete your account"
            });
        }

        const account = await User.findById(req.user._id);
        const matches = account && await bcrypt.compare(password, account.passwordHash);

        if (!matches) {
            return res.status(400).json({
                message: "Password is incorrect"
            });
        }

        const owner = { userId: req.user._id };
        await Promise.all([
            FoodItem.deleteMany(owner),
            Category.deleteMany(owner),
            Unit.deleteMany(owner)
        ]);
        await User.findByIdAndDelete(req.user._id);

        return res.status(200).json({
            message: "Account deleted"
        });
    } catch (error) {
        console.error("Delete account error:", error.message);

        return res.status(500).json({
            message: "Server error while deleting the account"
        });
    }
};
