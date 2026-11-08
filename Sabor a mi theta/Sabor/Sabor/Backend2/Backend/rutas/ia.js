const { Router } = require('express');
const router = Router();

// Ruta para solicitar la generacion del itinerario al microservicio de Python
router.post('/generar-itinerario', async (req, res) => {
    try {
        const preferenciasUsuario = req.body;

        // Hacemos una peticion HTTP POST hacia el microservicio de Python (ejecutandose en el puerto 8000)
        const respuestaPython = await fetch('http://localhost:8000/api/generar-itinerario', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(preferenciasUsuario)
        });

        if (!respuestaPython.ok) {
            throw new Error('Error al comunicarse con el microservicio de IA en Python');
        }

        const resultado = await respuestaPython.json();
        
        // Devolvemos la respuesta de la IA hacia el Frontend
        res.json(resultado);

    } catch (error) {
        console.error("Error en la ruta de IA:", error);
        res.status(500).json({ error: "No se pudo generar el itinerario inteligente" });
    }
});

module.exports = router;