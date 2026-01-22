const bcrypt = require('bcryptjs');
const passport = require('passport');
const prisma = require('../prismaClient');

exports.getRegister = (req, res) => {
    res.render('register');
}
exports.postRegister = async (req, res, next) => {
    try {
        const hashedPassword = await bcrypt.hash(req.body.password, 10);
        const username = req.body.username;
        const user = await prisma.users.create({
            data: {
                username: username,
                password: hashedPassword
            }
        })
        res.redirect('/login');
    }

    catch (err) {
        if (err.code === 'P2002') {
            return res.render('register', { Message: "Username already exists" });
        }
        next(err);
    }
}
exports.getLogin = (req, res) => {
    res.render('login');
}
exports.postLogin = (req, res) => {
    passport.authenticate('local', {
        successRedirect: '/',
        failureRedirect: '/login',
        failureFlash: false
    })
}
exports.logout = (req, res, next) => {
    req.logout((err) => {
        if (err) { return (next(err)) }
        res.redirect('/login');
    })
}