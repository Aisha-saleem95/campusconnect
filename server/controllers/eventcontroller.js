
const Event = require("../models/event");

const getEvents = async (req, res) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 });
    res.status(200).json(events);
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch events." });
  }
};

const createEvent = async (req, res) => {
  try {
    const { title, description, date, time, location } = req.body;

    if (!title || !description || !date || !time || !location) {
      return res.status(400).json({
        message: "Please fill all event fields.",
      });
    }

    const event = await Event.create({
      title,
      description,
      date,
      time,
      location,
    });

    res.status(201).json({
      message: "Event created successfully!",
      event,
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to create event." });
  }
};

const registerForEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found." });
    }

    const userId = req.user.userId;

    if (event.registeredUsers.some((id) => id.toString() === userId.toString())) {
      return res.status(400).json({
        message: "You are already registered for this event.",
      });
    }

    event.registeredUsers.push(userId);
    await event.save();

    res.status(200).json({
      message: "Successfully registered for event!",
      event,
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to register for event." });
  }
};

module.exports = {
  getEvents,
  createEvent,
  registerForEvent,
};
