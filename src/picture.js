// Loads a picture and decodes it away from the main thread, so its first use does not stall the scroll
export async function picture(src) { const im = new Image(); im.src = src; try { await im.decode(); } catch {} return im; }
