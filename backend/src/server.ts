import 'dotenv/config';
import app from './app';
import connectDB from './lib/db';

connectDB();

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
