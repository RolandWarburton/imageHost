const { Image } = require("../models/imageModel");
const fs = require("fs");
const debug = require("debug")("imageHost:controllers");
const queryImageMeta = require("../dbQueries/queryImageMeta");
require("dotenv").config();

/** Deletes the file specified at the file path.
 * @param {string} filepath - The path of the file which is being deleted. 
 */
const deleteFile = (filepath) => {
	debug(`Deleting image from the filesystem`);

	// now try and delete the file
	fs.unlink(filepath, (err) => {
		if (err) {
			debug("ERROR: Failed to delete image from the filesystem");
		} else {
			debug("Successfully deleted image from the filesystem");
		}
	});
};

/** The controller which deletes a single image from the UUID
 * 
 * @param {*} req - The request passed in from the routes.
 * @param {*} res - The response returned.
 */
const deleteImageById = async (req, res) => {
	const meta = await queryImageMeta(req.params.id);

	try {
		debug("Attempting to delete image...");
		const image = await Image.deleteOne({ _id: req.params.id });
		debug(`queryDeleteImage returned ${JSON.stringify(image)}`);

		// Check if an item was deleted ✅
		if (image.deletedCount > 0) {
			debug(`deleted image ${req.params.id}`);
			deleteFile(meta.path);
			return res
				.status(200)
				.json({ success: true, error: `deleted ${req.params.id}` });
		}

		// Delete ran successfully but didnt find anything ❌
		debug(`image 404: ${req.params.id}`);
		return res.status(404).json({
			success: false,
			error: `failed to delete ${req.params.id}. Most liekly the object didnt exist`,
		});
	} catch (err) {
		// Check for error ❌
		debug(`error: ${err}`);
		return res.status(500).json({
			success: true,
			error: `something went very wrong deleting an image D:`,
		});
	}
};

module.exports = deleteImageById;
