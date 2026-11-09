module.exports = {
    development: {
        username: process.env.DB_USER || 'usuario',
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME || 'turismobd',
        host: process.env.DB_HOST || '127.0.0.1',
        port: 3306,
        dialect: 'mysql',
    },
};