const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const prisma = require('./prismaClient');
const bcrypt = require('bcryptjs')

passport.use(new LocalStrategy(async (username, password, done) => {
    try {
        const user = await prisma.users.findUnique({
            where: {
                username: username
            }
        });
        const match = await bcrypt.compare(password, row.password);
        if (!user) {
            return done(null, false);
        }
        else if (!match) {
            done(null, false);
        }
        done(null, user);
    }
    catch (err) {
        return done(err);
    }
}))
passport.serializeUser((user, done) => {
    done(null, user.id);
});
passport.deserializeUser(async (id, done) => {
    try {
        const user = await prisma.users.findUnique({
            where: { id: parseInt(id) }
        });

        if (!user) {
            return done(null, false);
        }

        done(null, user);
    } catch (err) {
        done(err);
    }
});

