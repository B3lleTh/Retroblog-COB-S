const { supabase } = require('../config/supabase');

async function uploadCover(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No se recibió ningún archivo.' });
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
      console.error('Error al subir a Supabase Storage:', error);
      return res.status(500).json({ error: 'No se pudo subir la imagen.' });
    }

    const { data: publicUrlData } = supabase.storage
      .from('cobs-images')
      .getPublicUrl(fileName);

    res.status(201).json({ url: publicUrlData.publicUrl });
  } catch (err) {
    console.error('Error inesperado al subir portada:', err);
    res.status(500).json({ error: 'Error inesperado al subir la imagen.' });
  }
}

module.exports = { uploadCover };