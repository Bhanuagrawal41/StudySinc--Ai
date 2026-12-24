import express from 'express';
import cors from 'cors';
import generateRoute from './routes/generate';
import plansRoute from './routes/plans';
import notesRoute from './routes/notes';

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '1mb' }));

app.use('/api/generate-plan', generateRoute);
app.use('/api/plans/:id/notes', notesRoute);
app.use('/api/plans', plansRoute);

export default app;
