const User = require('../models/User');

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    // Prevent email updates through this route for security
    const { name, phoneNumber, university, careerInterests, profilePicture } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, phoneNumber, university, careerInterests, profilePicture },
      { new: true, runValidators: true }
    );
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};