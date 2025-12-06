/**
 * File: messageController.js
 * Description: Controller handling messaging between buyers and sellers (CRUD)
 * Author: Darrel Okoukoni, Divine Nworisa, Vyas Harsh
 * Date: October 2025
 */

const { AppDataSource } = require("../config/database");

/**
 * Send a message about a listing
 */
const sendMessage = async (req, res) => {
  try {
    const messageRepository = AppDataSource.getRepository("Message");
    const listingRepository = AppDataSource.getRepository("Listing");
    const userId = req.user?.userId;
    const { listingID, receiverID, messageText } = req.body;

    if (!listingID || !receiverID || !messageText) {
      return res.status(400).json({
        success: false,
        error: "Listing ID, receiver ID, and message text are required",
      });
    }

    const listing = await listingRepository.findOne({
      where: { listingID: parseInt(listingID) },
    });

    if (!listing) {
      return res.status(404).json({ success: false, error: "Listing not found" });
    }

    const message = messageRepository.create({
      listingID: parseInt(listingID),
      senderID: userId,
      receiverID: parseInt(receiverID),
      messageText,
    });

    await messageRepository.save(message);

    res.status(201).json({
      success: true,
      message: message,
    });
  } catch (error) {
    console.error("Send message error:", error);
    res.status(500).json({ success: false, error: "Failed to send message. Please try again." });
  }
};

/**
 * Get all messages for current user (inbox)
 */
const getMyMessages = async (req, res) => {
  try {
    const messageRepository = AppDataSource.getRepository("Message");
    const userId = req.user?.userId;

    const messages = await messageRepository.find({
      where: [
        { senderID: userId },
        { receiverID: userId }
      ],
      relations: ["sender", "receiver", "listing"],
      order: { sentAt: "DESC" },
    });

    res.status(200).json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error) {
    console.error("Get messages error:", error);
    res.status(500).json({ success: false, error: "Failed to load your messages." });
  }
};

/**
 * Get conversation for a specific listing
 */
const getConversation = async (req, res) => {
  try {
    const messageRepository = AppDataSource.getRepository("Message");
    const userId = req.user?.userId;
    const { listingId } = req.params;

    const messages = await messageRepository
      .createQueryBuilder("message")
      .leftJoinAndSelect("message.sender", "sender")
      .leftJoinAndSelect("message.receiver", "receiver")
      .leftJoinAndSelect("message.listing", "listing")
      .where("message.listingID = :listingId", { listingId })
      .andWhere("(message.senderID = :userId OR message.receiverID = :userId)", { userId })
      .orderBy("message.sentAt", "ASC")
      .getMany();

    res.status(200).json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error) {
    console.error("Get conversation error:", error);
    res.status(500).json({ success: false, error: "Failed to load conversation details." });
  }
};

/**
 * Mark a message as read
 */
const markAsRead = async (req, res) => {
  try {
    const messageRepository = AppDataSource.getRepository("Message");
    const userId = req.user?.userId;
    const { id } = req.params;

    const message = await messageRepository.findOne({
      where: { messageID: parseInt(id) },
    });

    if (!message) {
      return res.status(404).json({ success: false, error: "Message not found" });
    }

    if (message.receiverID !== userId) {
      return res.status(403).json({
        success: false,
        error: "You can only mark your own received messages as read",
      });
    }

    message.isRead = true;
    await messageRepository.save(message);

    res.status(200).json({
      success: true,
      message: "Message marked as read",
    });
  } catch (error) {
    console.error("Mark as read error:", error);
    res.status(500).json({ success: false, error: "Failed to update message status." });
  }
};

/**
 * Delete a message
 */
const deleteMessage = async (req, res) => {
  try {
    const messageRepository = AppDataSource.getRepository("Message");
    const userId = req.user?.userId;
    const { id } = req.params;

    const message = await messageRepository.findOne({
      where: { messageID: parseInt(id) },
    });

    if (!message) {
      return res.status(404).json({ success: false, error: "Message not found" });
    }

    if (message.senderID !== userId) {
      return res.status(403).json({
        success: false,
        error: "You can only delete your own messages",
      });
    }

    await messageRepository.remove(message);

    res.status(200).json({
      success: true,
      message: "Message deleted successfully",
    });
  } catch (error) {
    console.error("Delete message error:", error);
    res.status(500).json({ success: false, error: "Failed to delete message." });
  }
};

/**
 * Get all conversations for current user
 */
const getConversations = async (req, res) => {
  try {
    const messageRepository = AppDataSource.getRepository("Message");
    const userId = req.user?.userId;

    const messages = await messageRepository
      .createQueryBuilder("message")
      .leftJoinAndSelect("message.listing", "listing")
      .leftJoinAndSelect("message.sender", "sender")
      .leftJoinAndSelect("message.receiver", "receiver")
      .where("message.senderID = :userId OR message.receiverID = :userId", { userId })
      .orderBy("message.sentAt", "DESC")
      .getMany();

    const conversationsMap = new Map();

    messages.forEach((message) => {
      const otherUserId = message.senderID === userId ? message.receiverID : message.senderID;
      const conversationKey = `${message.listingID}-${otherUserId}`;

      if (!conversationsMap.has(conversationKey)) {
        conversationsMap.set(conversationKey, {
          conversationId: conversationKey,
          listing: {
            listingID: message.listing.listingID,
            title: message.listing.title,
            price: message.listing.price,
          },
          otherUser: {
            userID: message.senderID === userId ? message.receiver.userID : message.sender.userID,
            fullName: message.senderID === userId ? message.receiver.fullName : message.sender.fullName,
            email: message.senderID === userId ? message.receiver.email : message.sender.email,
            profilePicture: message.senderID === userId ? message.receiver.profilePicture : message.sender.profilePicture,
          },
          lastMessage: message.messageText,
          lastMessageTime: message.sentAt,
          unreadCount: 0,
        });
      }

      if (message.receiverID === userId && !message.isRead) {
        conversationsMap.get(conversationKey).unreadCount++;
      }
    });

    const conversations = Array.from(conversationsMap.values());

    res.status(200).json({
      success: true,
      count: conversations.length,
      conversations,
    });
  } catch (error) {
    console.error("Get conversations error:", error);
    res.status(500).json({ success: false, error: "Failed to load your conversations." });
  }
};

/**
 * Get chat messages between current user and another user
 */
const getChatMessages = async (req, res) => {
  try {
    const messageRepository = AppDataSource.getRepository("Message");
    const userId = req.user?.userId;
    const { listingId, otherUserId } = req.params;

    const messages = await messageRepository
      .createQueryBuilder("message")
      .where("message.listingID = :listingId", { listingId })
      .andWhere(
        "((message.senderID = :userId AND message.receiverID = :otherUserId) OR (message.senderID = :otherUserId AND message.receiverID = :userId))",
        { userId, otherUserId }
      )
      .orderBy("message.sentAt", "ASC")
      .getMany();

    const unreadMessages = messages.filter((msg) => msg.receiverID === userId && !msg.isRead);
    if (unreadMessages.length > 0) {
      await messageRepository
        .createQueryBuilder()
        .update()
        .set({ isRead: true })
        .whereInIds(unreadMessages.map((msg) => msg.messageID))
        .execute();
    }

    res.status(200).json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error) {
    console.error("Get chat messages error:", error);
    res.status(500).json({ success: false, error: "Failed to load chat history." });
  }
};

module.exports = {
  sendMessage,
  getMyMessages,
  getConversations,
  getChatMessages,
  getConversation,
  markAsRead,
  deleteMessage,
};