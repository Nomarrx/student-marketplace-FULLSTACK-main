/**
 * File: categoryController.js
 * Description: Controller for category lookup operations
 * Author: Darrel Okoukoni, Divine Nworisa, Vyas Harsh
 * Date: October 2025
 */

const { AppDataSource } = require("../config/database");

/**
 * Get all available categories
 */
const getAllCategories = async (req, res) => {
  try {
    const categoryRepository = AppDataSource.getRepository("Category");
    const categories = await categoryRepository.find();

    res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    console.error("Get categories error:", error);
    res.status(500).json({ success: false, error: "Failed to load categories." });
  }
};

/**
 * Seed default categories
 */
const seedCategories = async (req, res) => {
  try {
    const categoryRepository = AppDataSource.getRepository("Category");
    
    const defaultCategories = [
      { name: "textbooks", displayName: "Textbooks", icon: "book" },
      { name: "electronics", displayName: "Electronics", icon: "laptop" },
      { name: "furniture", displayName: "Furniture", icon: "chair" },
      { name: "clothing", displayName: "Clothing", icon: "shirt" },
      { name: "dorm-essentials", displayName: "Dorm Essentials", icon: "home" },
      { name: "sports-equipment", displayName: "Sports Equipment", icon: "ball" },
      { name: "other", displayName: "Other", icon: "box" },
    ];

    for (const cat of defaultCategories) {
      const exists = await categoryRepository.findOne({ where: { name: cat.name } });
      if (!exists) {
        const category = categoryRepository.create(cat);
        await categoryRepository.save(category);
      }
    }

    const allCategories = await categoryRepository.find();

    res.status(200).json({
      success: true,
      message: "Categories seeded successfully",
      categories: allCategories,
    });
  } catch (error) {
    console.error("Seed categories error:", error);
    res.status(500).json({ success: false, error: "Failed to seed categories." });
  }
};

module.exports = { getAllCategories, seedCategories };