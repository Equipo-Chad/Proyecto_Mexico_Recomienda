const { BlobServiceClient } = require('@azure/storage-blob');
const path = require('path');
const crypto = require('crypto');

const CONTAINER_NAME = 'servicios-imagenes';

async function subirImagenAzure(file) {
  const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
  if (!connectionString) {
    throw new Error('Falta AZURE_STORAGE_CONNECTION_STRING en las variables de entorno.');
  }

  const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
  const containerClient = blobServiceClient.getContainerClient(CONTAINER_NAME);

  // Nombre único para evitar colisiones si dos usuarios suben "foto.jpg"
  const extension = path.extname(file.originalname || '.jpg').toLowerCase();
  const nombreUnico = `${Date.now()}-${crypto.randomUUID()}${extension}`;

  const blockBlobClient = containerClient.getBlockBlobClient(nombreUnico);

  await blockBlobClient.uploadData(file.buffer, {
    blobHTTPHeaders: {
      blobContentType: file.mimetype || 'image/jpeg',
    },
  });

  return blockBlobClient.url;
}

module.exports = { subirImagenAzure };