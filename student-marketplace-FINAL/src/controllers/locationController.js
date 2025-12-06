/**
 * File: locationController.js
 * Description: Controller for campus meetup location operations (unique feature)
 * Author: Darrel Okoukoni, Divine Nworisa, Vyas Harsh
 * Date: October 2025
 */

const { AppDataSource } = require("../config/database");

/**
 * Get all verified meetup locations
 */
const getAllLocations = async (req, res) => {
  try {
    const locationRepository = AppDataSource.getRepository("MeetupLocation");
    
    const locations = await locationRepository.find({
      where: { isVerified: true },
    });

    res.status(200).json({
      success: true,
      locations,
    });
  } catch (error) {
    console.error("Get locations error:", error);
    res.status(500).json({ success: false, error: "Failed to load campus locations." });
  }
};

/**
 * Get single location by ID
 */
const getLocationById = async (req, res) => {
  try {
    const locationRepository = AppDataSource.getRepository("MeetupLocation");
    const { id } = req.params;

    const location = await locationRepository.findOne({
      where: { locationID: parseInt(id) },
    });

    if (!location) {
      return res.status(404).json({ success: false, error: "Location not found" });
    }

    res.status(200).json({
      success: true,
      location,
    });
  } catch (error) {
    console.error("Get location error:", error);
    res.status(500).json({ success: false, error: "Failed to retrieve location details." });
  }
};

/**
 * Seed default campus locations
 */
const seedLocations = async (req, res) => {
  try {
    const locationRepository = AppDataSource.getRepository("MeetupLocation");
    
    const defaultLocations = [
      {
        name: "Library Main Entrance",
        buildingName: "Saskatchewan Polytechnic Library",
        coordinates: { latitude: 50.4285, longitude: -104.6318 },
        description: "Main entrance of campus library at 4500 Wascana Parkway, safe and monitored area",
        isVerified: true,
      },
      {
        name: "Student Services Centre",
        buildingName: "Student Services",
        coordinates: { latitude: 50.4287, longitude: -104.6315 },
        description: "Student services building, high traffic area with security",
        isVerified: true,
      },
      {
        name: "Cafeteria Main Entrance",
        buildingName: "Campus Cafeteria",
        coordinates: { latitude: 50.4283, longitude: -104.6320 },
        description: "Main cafeteria entrance, busy during lunch hours, safe meetup spot",
        isVerified: true,
      },
      {
        name: "Campus Security Office",
        buildingName: "Security & Safety Services",
        coordinates: { latitude: 50.4288, longitude: -104.6312 },
        description: "Most secure location on campus - security office at 4500 Wascana Parkway",
        isVerified: true,
      },
      {
        name: "Main Building Lobby",
        buildingName: "Main Academic Building",
        coordinates: { latitude: 50.4286, longitude: -104.6316 },
        description: "Main lobby with reception desk, monitored entrance",
        isVerified: true,
      },
      {
        name: "Parkade Entrance",
        buildingName: "Campus Parking",
        coordinates: { latitude: 50.4284, longitude: -104.6322 },
        description: "Well-lit parking area entrance near Wascana Parkway",
        isVerified: true,
      },
    ];

    for (const loc of defaultLocations) {
      const exists = await locationRepository.findOne({ where: { name: loc.name } });
      if (!exists) {
        const location = locationRepository.create(loc);
        await locationRepository.save(location);
      }
    }

    const allLocations = await locationRepository.find();

    res.status(200).json({
      success: true,
      message: "Saskatchewan Polytechnic Regina campus locations seeded successfully",
      locations: allLocations,
    });
  } catch (error) {
    console.error("Seed locations error:", error);
    res.status(500).json({ success: false, error: "Failed to seed locations." });
  }
};

module.exports = { getAllLocations, getLocationById, seedLocations };