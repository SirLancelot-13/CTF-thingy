const express = require('express');
const expressSession = require('express-session');
require('dotenv/config');
const { PrismaSessionStore } = require('@quixo3/prisma-session-store');
const prisma = require('./prismaClient');

const authRouter = require('./routers/authenticationRouter');
const fileRouter = require('./routers/fileRouter');

const app = express();
const port = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const passport = require('passport');
require('./passport.config');

app.use(expressSession({
  cookie: {
    maxAge: 3 * 60 * 60 * 1000
  },
  secret: process.env.SECRET || "secret",
  resave: false,
  saveUninitialized: false,
  store: new PrismaSessionStore(
    prisma,
    {
      checkPeriod: 2 * 60 * 1000,  //ms
      dbRecordIdIsSessionId: true,
      dbRecordIdFunction: undefined,
    })
}))

app.use(passport.initialize());
app.use(passport.session());

app.use((req, res, next) => {
  res.locals.currentUser = req.user;
  next();
});


app.use('/', authRouter);
app.use('/', fileRouter);


app.listen(port, console.log('Server running? Well you better catch it *drums*.'))