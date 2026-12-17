export async function updateProfile(req, res) {
  try {
    const { name } = req.body;

    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      name.trim().length > 50
    ) {
      return res
        .status(400)
        .json({ message: "Name must be between 2 and 50 characters" });
    }

    req.user.name = name.trim();
    await req.user.save();

    res.json({ user: publicUser(req.user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
}

export async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: "Current and new password are required" });

    }

    if (typeof currentPassword !== "string" || typeof newPassword !== "string") {
      return res.status(400).json({ message: "Passwords must be text" });
    }

    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({
        message:
          "Password must be at least 8 characters and include a letter and a number",
      });
    }

    // req.user has no password loaded, so fetch it
    const user = await User.findById(req.user._id).select("+password");

    if (!(await user.comparePassword(currentPassword))) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    if (currentPassword === newPassword) {
      return res
        .status(400)
        .json({ message: "New password must be different from the current one" });
    }

    user.password = newPassword; // hashed by the pre-save hook
    await user.save();

    res.json({ message: "Password updated" });
  } catch (err) {
    console.error(err);

    res.status(500).json({ message: "Server error" });
  }
}
