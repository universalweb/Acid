/*
 * decodePicture — waits until a picture can paint. A picture that will not
 * load or decode answers false instead of rejecting, so whoever waits on it
 * carries on. Members: PictureSwap (a swap starts once the new picture can
 * paint), dominantColor (a picture it cannot read has no colour).
 */
function didDecode() {
	return true;
}
function didNotDecode() {
	return false;
}
/**
 * Whether the picture decoded.
 * @param {HTMLImageElement} image - The picture, its src already set.
 * @returns {Promise<boolean>} true once it can paint, false when it cannot load or decode.
 */
export function decodePicture(image) {
	return image.decode().then(didDecode, didNotDecode);
}
