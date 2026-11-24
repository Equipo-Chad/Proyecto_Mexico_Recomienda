const { BlobServiceClient } = require('@azure/storage-blob');
const path = require('path');
const crypto = require('crypto');

const CONTAINER_NAME = 'servicios-imagenes';

async function subirImagenAzure(file) {
  const rawConn = process.env.AZURE_STORAGE_CONNECTION_STRING || '';
  const connectionString = rawConn.trim().replace(/^["']|["']$/g, '');

  if (!connectionString || !connectionString.includes('AccountName=')) {
    throw new Error('AZURE_STORAGE_CONNECTION_STRING no está configurada o es inválida.');
  }

  const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
  const containerClient = blobServiceClient.getContainerClient(CONTAINER_NAME);

  const extension = path.extname(file.originalname || '.jpg').toLowerCase() || '.jpg';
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