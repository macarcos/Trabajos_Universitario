require('dotenv').config();
const express = require('express');
const { createClient } = require('@libsql/client');
const QRCode = require('qrcode');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid'); 
const fs = require('fs');
const nodemailer = require('nodemailer');
const path = require('path');
const axios = require('axios');
const FormData = require('form-data');

const app = express();
const upload = multer({ dest: '/tmp/' });

app.set('views', path.join(__dirname, 'views')); 
app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.json());

const client = createClient({
    url: process.env.TURSO_DB_URL,
    authToken: process.env.TURSO_DB_TOKEN,
});

const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true, 
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

async function uploadToImgBB(filePath) {
    try {
        const form = new FormData();
        form.append('image', fs.createReadStream(filePath));
        const response = await axios.post(`https://api.imgbb.com/1/upload?key=${process.env.IMGBB_API_KEY}`, form, {
            headers: form.getHeaders(),
            timeout: 10000
        });
        return response.data.data.url; 
    } catch (error) {
        console.error("Error ImgBB:", error.message);
        return "https://via.placeholder.com/350?text=Imagen+No+Disponible";
    }
}

app.get('/', (req, res) => res.render('index'));

app.post('/register', upload.single('photo'), async (req, res) => {
    try {
        const id = uuidv4();
        let { owner_name, owner_surname, phone, email, address, pet_name, pet_type, pet_breed } = req.body;
        
        // CORRECCIÓN WHATSAPP: Guardar con prefijo 593 y sin el 0 inicial
        const formattedPhone = "593" + phone.replace(/\D/g, '');

        let imageUrl = "https://via.placeholder.com/350?text=Sin+Foto";
        if (req.file) {
            const uploadedUrl = await uploadToImgBB(req.file.path);
            if (uploadedUrl) imageUrl = uploadedUrl;
            if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        }
        
        await client.execute({
            sql: "INSERT INTO pets (id, owner_name, owner_surname, phone, email, address, pet_name, pet_type, pet_breed, pet_photo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            args: [id, owner_name, owner_surname, formattedPhone, email, address, pet_name, pet_type, pet_breed, imageUrl]
        });
        
        const profileUrl = `${req.protocol}://${req.get('host')}/pet/${id}`;
        const qrImage = await QRCode.toDataURL(profileUrl);
        res.render('success', { qrImage, pet_name, profileUrl });
    } catch (error) {
        console.error("Error registro:", error);
        res.status(500).send("Error");
    }
});

app.get('/pet/:id', async (req, res) => {
    try {
        const result = await client.execute({ sql: "SELECT * FROM pets WHERE id = ?", args: [req.params.id] });
        if (result.rows.length === 0) return res.status(404).send("No encontrada");
        res.render('profile', { pet: result.rows[0] });
    } catch (error) { res.status(500).send("Error"); }
});

app.post('/report-find/:id', async (req, res) => {
    try {
        const petId = req.params.id;
        const { location, message } = req.body;
        const petResult = await client.execute({ sql: "SELECT * FROM pets WHERE id = ?", args: [petId] });
        const pet = petResult.rows[0];

        await client.execute({
            sql: "INSERT INTO sightings (id, pet_id, location_url, message) VALUES (?, ?, ?, ?)",
            args: [uuidv4(), petId, location, message]
        });

        res.send(`
            <div style="text-align:center; padding:50px; font-family:sans-serif;">
                <h1 style="color:#10b981;">¡Alerta Enviada!</h1>
                <p>El dueño ha recibido un correo con tu ubicación.</p>
                <a href="tel:+${pet.phone}" style="display:inline-block; background:#3b82f6; color:white; padding:15px 30px; border-radius:10px; text-decoration:none; font-weight:bold; margin-top:20px;">📞 Llamar al Dueño</a>
            </div>
        `);

        transporter.sendMail({
            from: `"PetSafe Alertas" <${process.env.EMAIL_USER}>`,
            to: pet.email.trim(),
            subject: `🚨 ¡ALERTA! Han visto a ${pet.pet_name}`,
            html: `<h2>Mascota Localizada</h2><p>📍 <a href="${location}">Ver en Maps</a></p><p>Mensaje: ${message}</p>`
        }).catch(e => console.error("Error Gmail:", e));

    } catch (error) { res.status(500).send("Error"); }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor en puerto ${PORT}`));