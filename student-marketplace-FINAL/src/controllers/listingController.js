/**
 * File: listingController.js
 * Description: Controller handling all listing operations (CRUD)
 * Author: Darrel Okoukoni, Divine Nworisa, Vyas Harsh
 * Date: October 2025
 */

const { AppDataSource } = require("../config/database");

/**
 * Create a new listing
 */
const createListing = async (req, res) => {
  try {
    const listingRepository = AppDataSource.getRepository("Listing");
    const userId = req.user?.userId;
    const { title, description, category, price, condition, campusLocation } = req.body;

    if (!title || !description || !category || !price || !condition) {
      return res.status(400).json({
        success: false,
        error: "Title, description, category, price, and condition are required",
      });
    }

    const imagePaths = req.files ? req.files.map(file => file.path.replace(/\\/g, '/')) : [];

    const listing = listingRepository.create({
      sellerID: userId,
      title,
      description,
      category,
      price: parseFloat(price),
      condition,
      location: campusLocation || "Regina",
      imageUrls: imagePaths,
      status: "available",
    });

    await listingRepository.save(listing);

    res.status(201).json({
      success: true,
      message: "Listing created successfully",
      listing,
    });
  } catch (error) {
    console.error("Create listing error:", error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to create listing. Please check your input and try again.",
      message: error.message 
    });
  }
};

/**
 * Get all listings with optional filters
 */
const getAllListings = async (req, res) => {
  try {
    const listingRepository = AppDataSource.getRepository("Listing");
    const { category, minPrice, maxPrice, condition, status, search } = req.query;

    let query = listingRepository.createQueryBuilder("listing")
      .leftJoinAndSelect("listing.seller", "seller");

    if (category) query.andWhere("listing.category = :category", { category });
    if (minPrice) query.andWhere("listing.price >= :minPrice", { minPrice });
    if (maxPrice) query.andWhere("listing.price <= :maxPrice", { maxPrice });
    if (condition) query.andWhere("listing.condition = :condition", { condition });
    
    if (status) {
      query.andWhere("listing.status = :status", { status });
    } else {
      query.andWhere("listing.status = :status", { status: "available" });
    }

    if (search) {
      query.andWhere(
        "(listing.title LIKE :search OR listing.description LIKE :search)",
        { search: `%${search}%` }
      );
    }

    const listings = await query.orderBy("listing.createdAt", "DESC").getMany();

    res.status(200).json({
      success: true,
      count: listings.length,
      listings,
    });
  } catch (error) {
    console.error("Get listings error:", error);
    res.status(500).json({ success: false, error: "Unable to retrieve listings at this time." });
  }
};

/**
 * Get single listing by ID
 */
const getListingById = async (req, res) => {
  try {
    const listingRepository = AppDataSource.getRepository("Listing");
    const { id } = req.params;
    const userId = req.user?.userId;

    const listing = await listingRepository.findOne({
      where: { listingID: parseInt(id) },
      relations: ["seller"],
    });

    if (!listing) {
      return res.status(404).json({ success: false, error: "Listing not found" });
    }

    if (!userId || userId !== listing.sellerID) {
      listing.viewCount += 1;
      await listingRepository.save(listing);
    }

    res.status(200).json({
      success: true,
      listing,
    });
  } catch (error) {
    console.error("Get listing error:", error);
    res.status(500).json({ success: false, error: "Failed to retrieve listing details." });
  }
};

/**
 * Update an existing listing
 */
const updateListing = async (req, res) => {
  try {
    const listingRepository = AppDataSource.getRepository("Listing");
    const userId = req.user?.userId;
    const { id } = req.params;
    const { title, description, category, price, condition, campusLocation, status, existingImages } = req.body;

    const listing = await listingRepository.findOne({
      where: { listingID: parseInt(id) },
    });

    if (!listing) {
      return res.status(404).json({ success: false, error: "Listing not found" });
    }

    if (listing.sellerID !== userId) {
      return res.status(403).json({ success: false, error: "You can only update your own listings" });
    }

    if (title !== undefined) listing.title = title;
    if (description !== undefined) listing.description = description;
    if (category !== undefined) listing.category = category;
    if (price !== undefined) listing.price = parseFloat(price);
    if (condition !== undefined) listing.condition = condition;
    if (campusLocation !== undefined) listing.location = campusLocation;
    if (status !== undefined) listing.status = status;

    if (existingImages !== undefined || (req.files && req.files.length > 0)) {
      let finalImages = [];
      if (existingImages) {
        try {
          finalImages = JSON.parse(existingImages);
        } catch (e) {
          finalImages = listing.imageUrls || [];
        }
      }
      if (req.files && req.files.length > 0) {
        const newImagePaths = req.files.map(file => file.path.replace(/\\/g, '/'));
        finalImages = [...finalImages, ...newImagePaths];
      }
      listing.imageUrls = finalImages;
    }

    await listingRepository.save(listing);

    res.status(200).json({
      success: true,
      message: "Listing updated successfully",
      listing,
    });
  } catch (error) {
    console.error("Update listing error:", error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to update listing. Please try again.",
      message: error.message 
    });
  }
};

/**
 * Delete a listing
 */
const deleteListing = async (req, res) => {
  try {
    const listingRepository = AppDataSource.getRepository("Listing");
    const userId = req.user?.userId;
    const { id } = req.params;

    const listing = await listingRepository.findOne({
      where: { listingID: parseInt(id) },
    });

    if (!listing) {
      return res.status(404).json({ success: false, error: "Listing not found" });
    }

    if (listing.sellerID !== userId) {
      return res.status(403).json({ success: false, error: "You can only delete your own listings" });
    }

    await listingRepository.remove(listing);

    res.status(200).json({
      success: true,
      message: "Listing deleted successfully",
    });
  } catch (error) {
    console.error("Delete listing error:", error);
    res.status(500).json({ success: false, error: "Failed to delete listing." });
  }
};

/**
 * Get all listings for the authenticated user
 */
const getMyListings = async (req, res) => {
  try {
    const listingRepository = AppDataSource.getRepository("Listing");
    const userId = req.user?.userId;

    const listings = await listingRepository.find({
      where: { sellerID: userId },
      order: { createdAt: "DESC" },
    });

    res.status(200).json({
      success: true,
      count: listings.length,
      listings,
    });
  } catch (error) {
    console.error("Get my listings error:", error);
    res.status(500).json({ success: false, error: "Failed to load your listings." });
  }
};

module.exports = {
  createListing,
  getAllListings,
  getListingById,
  updateListing,
  deleteListing,
  getMyListings,
};