const { supabase } = require('../config/supabase');

async function uploadCover(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No files were received.' });
    }

    const fileExt = req.file.originalname.split('.').pop();
    const fileName = `${req.userId}-${Date.now()}.${fileExt}`;

    const { error } = await supabase.storage
      .from('cobs-images')
      .upload(fileName, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: false
      });

    if (error) {
      console.error('Error when uploading to Supabase Storage:', error);
      return res.status(500).json({ error: 'The image could not be uploaded.' });
    }

    const { data: publicUrlData } = supabase.storage
      .from('cobs-images')
      .getPublicUrl(fileName);

    res.status(201).json({ url: publicUrlData.publicUrl });
  } catch (err) {
    console.error('Unexpected error when uploading cover:', err);
    res.status(500).json({ error: 'Unexpected error when uploading the image.' });
  }
}

module.exports = { uploadCover };