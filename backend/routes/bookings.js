const router = require('express').Router();
const Booking = require('../models/Booking');
const auth = require('../middleware/auth');
const { sendMail } = require('../utils/mailer');
const logger = require('../utils/logger');

// Public - Submit booking
router.post('/', async (req, res) => {
  try {
    const booking = new Booking(req.body);
    await booking.save();

    const requiredServices = (booking.carePlanServices || []).filter(s => s.required).map(s => s.service);
    await sendMail({
      subject: `New Booking Request - ${booking.firstName} ${booking.lastName}`,
      html: `
        <h2>New Booking Request</h2>
        <p><b>Name:</b> ${booking.firstName} ${booking.lastName}</p>
        <p><b>Email:</b> ${booking.email}</p>
        <p><b>Phone:</b> ${booking.phone}</p>
        <p><b>Address:</b> ${booking.address || ''}, ${booking.city || ''} ${booking.postalCode || ''}</p>
        <p><b>Preferred Date/Time:</b> ${booking.preferredDate || 'N/A'} - ${booking.preferredTime || 'N/A'}</p>
        <p><b>Client Name:</b> ${booking.clientName || 'N/A'}</p>
        <p><b>Client Age:</b> ${booking.clientAge || 'N/A'}</p>
        <p><b>Relationship:</b> ${booking.clientRelationship || 'N/A'}</p>
        <p><b>Service Type:</b> ${booking.serviceType || 'N/A'}</p>
        <p><b>Client Condition/Concerns:</b><br/>${booking.clientInfo || 'N/A'}</p>
        <p><b>Care Plan Services Required:</b><br/>${requiredServices.length ? requiredServices.join('<br/>') : 'None selected'}</p>
        <p><b>Additional Notes:</b> ${booking.additionalNotes || 'N/A'}</p>
      `,
    });

    res.status(201).json({ message: 'Booking submitted successfully', id: booking._id });
  } catch (err) {
    logger.error('Booking submission failed', err);
    res.status(400).json({ message: err.message });
  }
});

// Admin - Get all bookings
router.get('/', auth, async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status && status !== 'All') query.status = status;
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }
    const total = await Booking.countDocuments(query);
    const bookings = await Booking.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ bookings, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    logger.error('Booking request failed', err);
    res.status(500).json({ message: err.message });
  }
});

// Admin - Get single booking
router.get('/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (err) {
    logger.error('Booking request failed', err);
    res.status(500).json({ message: err.message });
  }
});

// Admin - Update booking status
router.put('/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after' });
    res.json(booking);
  } catch (err) {
    logger.error('Booking request failed', err);
    res.status(500).json({ message: err.message });
  }
});

// Admin - Delete booking
router.delete('/:id', auth, async (req, res) => {
  try {
    await Booking.findByIdAndDelete(req.params.id);
    res.json({ message: 'Booking deleted' });
  } catch (err) {
    logger.error('Booking request failed', err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
