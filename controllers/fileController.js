const multer = require('multer');
const supabase = require('../supabaseClient');
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });
const prisma = require('../prismaClient');

exports.uploadFile = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }
        const uniqueSuffix = Date.now() + '-' + Math.floor(Math.random() * 1E9);
        const fileName = req.file.originalname + uniqueSuffix;
        const { title, description, flag, category } = req.body;

        const { data, error } = await supabase.storage.from('files').upload(fileName, req.file.buffer, { contentType: req.file.mimetype });

        if (error) {
            throw error
        }

        await prisma.files.create({
            data: {
                name: fileName,
                userId: req.user.id,
                path: data.path,
                size: req.file.size,
                title: title,
                description: description,
                flag: flag,
                category: category,
            }
        })
        res.redirect('/');
    }

    catch (err) {
        console.log(err);
    }
}
exports.getDashboard = async (req, res) => {
    try {
        const files = await prisma.files.findMany({
            where: {
                userId: req.user.id
            },
            orderBy: {
                createdAt: 'desc'
            }
        });
        res.render('index', { files });
    } catch (err) {
        console.log(err);
        res.status(500).send("Error fetching dashboard");
    }
}

exports.downloadFile = async (req, res) => {

    try {
        const file = await prisma.files.findUnique({
            where: {
                id: req.params.id
            }
        })
        if (!file) {
            return res.status(404).json({ message: 'File not found' });
        }
        const { data, error } = await supabase.storage.from('files').download(file.path);
        if (error) {
            throw error
        }
        res.download(data.path);
    }
    catch (err) {
        console.log(err);
    }
}

exports.checkFlag = async (req, res) => {
    try {
        const { id } = req.params;
        const { flag } = req.body;

        const file = await prisma.files.findUnique({
            where: { id: parseInt(id) }
        });

        if (!file) {
            return res.status(404).send("Challenge not found");
        }

        const files = await prisma.files.findMany({
            where: { userId: req.user.id },
            orderBy: { createdAt: 'desc' }
        });

        if (file.flag === flag) {
            return res.render('index', {
                files,
                success: `Correct! The flag for "${file.title}" is correct.`,
                error: null
            });
        } else {
            return res.render('index', {
                files,
                error: `Incorrect flag for "${file.title}". Try again!`,
                success: null
            });
        }
    } catch (err) {
        console.log(err);
        res.status(500).send("Error checking flag");
    }
}