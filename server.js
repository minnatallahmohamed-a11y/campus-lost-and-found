
const express = require("express");
const path = require("path");
const session = require("express-session");
const db = require("./database/database");


const app = express();
const PORT = Number(process.env.PORT || 3001);
app.disable('x-powered-by');
app.use((req,res,next)=>{
 res.set('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
 res.set('X-Content-Type-Options','nosniff')
 res.set('Cache-Control','no-store')
 if(!['localhost','127.0.0.1'].includes(req.hostname))return res.sendStatus(403)
 if(!['GET','HEAD'].includes(req.method) && (!req.is('application/json') && req.method!=='DELETE' || req.get('origin') && req.get('origin')!=='http://'+req.get('host')))
  return res.status(403).json({message:'Use this site to submit JSON.'})
 next()
});

// Middleware
app.use(express.json({limit:'16kb'}));


// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || require("node:crypto").randomBytes(32).toString("hex"),
    resave: false,
    saveUninitialized: false,
    cookie: {sameSite:'lax',httpOnly:true,
        maxAge: 1000 * 60 * 60 * 24
    }
}));

app.get(/^\/(dashboard|report-lost|report-found|my-reports)\.html$/i,(req,res,next)=>{
 if(!req.session.userId)return res.redirect('/login.html')
 next()
})
// Serve public files
app.use(express.static(path.join(__dirname, "public"), {
    index: false
}));

// Authentication routes
const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);

// Items routes
const itemRoutes = require("./routes/items");
app.use("/api/items", itemRoutes);
app.use("/api/reports", itemRoutes);
app.use('/api',(req,res)=>res.status(404).json({message:'Route not found.'}))
app.use((err,req,res,next)=>res.status(err.status===413?413:err.status===400?400:500).json({message:'Request could not be processed.'}))

// Home route
app.get("/", (req, res) => {
    res.redirect(req.session.userId?'/dashboard.html':'/login.html');
});

db.ready.then(()=>{
 const server=app.listen(PORT,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/'))
 server.on('error',e=>{console.error('Cannot start server:',e.code);process.exitCode=1})
}).catch(()=>{console.error('Database initialization failed');process.exitCode=1})
