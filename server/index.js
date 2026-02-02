require('dotenv').config();

const app=require('./src/app');


const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';


app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT} in ${NODE_ENV} mode`);
});
