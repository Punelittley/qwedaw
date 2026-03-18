const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static('.'));

const DB_PATH = path.join(__dirname, 'db.json');

const DEFAULT_DB = {
    users: [
        { id: 1, name: 'Администратор', email: 'admin@gmail.com', password: 'asdqwe1221', role: 'admin', spec: 'Управление', bio: 'Администратор платформы', city: 'Москва', phone: '' }
    ],
    jobs: [
        { id: 1, category: 'Дизайн', title: 'Логотип', desc: 'Минимализм, строгие линии.', fullDesc: 'Нам нужен современный логотип для финтех-стартапа. Стиль — чистый минимализм, строгие геометрические формы.', price: 12000, tags: ['Branding', 'Figma'], employer: 'MetaLab', deadline: '3 дня', responses: 7 },
        { id: 2, category: 'Разработка', title: 'Сайт на JS', desc: 'Сверстать одностраничный сайт.', fullDesc: 'Требуется верстка одностраничного сайта-визитки на чистом HTML/CSS/JS.', price: 25000, tags: ['HTML/CSS', 'JS'], employer: 'Vercel', deadline: '7 дней', responses: 12 },
        { id: 3, category: 'Тексты', title: 'Рерайт AI', desc: 'Автор с пониманием нейросетей.', fullDesc: 'Нужен рерайт 10 статей на тему AI. Каждая 1500–2000 слов.', price: 7000, tags: ['Copywriting'], employer: 'Яндекс', deadline: '14 дней', responses: 4 },
        { id: 4, category: 'Маркетинг', title: 'Реклама', desc: 'Контекстная реклама мебели.', fullDesc: 'Настройка контекстной рекламы в Яндекс.Директ для магазина мебели.', price: 15000, tags: ['Ads', 'Google'], employer: 'Тинькофф', deadline: '30 дней', responses: 9 }
    ],
    applications: [],
    employers: [
        { id: 1, name: 'MetaLab', color: '#000', role: 'Студия дизайна', rating: 4.9, desc: 'Студия интерфейсного дизайна.', tags: ['UI/UX', 'Branding', 'Remote'], tasks: 12, image: '' },
        { id: 2, name: 'Vercel', color: '#6366f1', role: 'Платформа', rating: 4.2, desc: 'Платформа для фронтенд-разработчиков.', tags: ['Frontend', 'React', 'Next.js'], tasks: 8, image: '' },
        { id: 3, name: 'Яндекс', color: '#ef4444', role: 'IT-корпорация', rating: 4.0, desc: 'Крупнейшая IT-компания России.', tags: ['Backend', 'ML', 'Cloud'], tasks: 24, image: '' },
        { id: 4, name: 'Студия Лебедева', color: '#f59e0b', role: 'Дизайн-студия', rating: 4.7, desc: 'Легендарная российская дизайн-студия.', tags: ['Branding', 'Industrial', 'Web'], tasks: 6, image: '' }
    ]
};

function loadDB() {
    try {
        if (fs.existsSync(DB_PATH)) {
            return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
        }
    } catch (e) {
        console.log('DB повреждена, создаю новую...');
    }
    saveDB(DEFAULT_DB);
    return JSON.parse(JSON.stringify(DEFAULT_DB));
}

function saveDB(data) {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

let db = loadDB();
    
app.get('/api/jobs', (req, res) => res.json(db.jobs));

app.post('/api/jobs', (req, res) => {
    const { title, desc, price, category, tags, fullDesc, employer, deadline } = req.body;
    const newJob = {
        id: db.jobs.length ? Math.max(...db.jobs.map(j => j.id)) + 1 : 1,
        category: category || 'Другое',
        title, desc,
        fullDesc: fullDesc || desc,
        price: Number(price),
        tags: tags || [category],
        employer: employer || 'Аноним',
        deadline: deadline || '7 дней',
        responses: 0
    };
    db.jobs.push(newJob);
    saveDB(db);
    res.json({ success: true, job: newJob });
});

app.get('/api/users', (req, res) => res.json(db.users));

app.post('/api/register', (req, res) => {
    const { name, email, phone, role, password } = req.body;
    if (db.users.find(u => u.email === email)) {
        return res.status(400).json({ error: 'Email уже зарегистрирован' });
    }
    const user = {
        id: db.users.length ? Math.max(...db.users.map(u => u.id)) + 1 : 1,
        name, email, password, role: role || 'freelancer',
        spec: '', bio: '', city: '', phone: phone || ''
    };
    db.users.push(user);
    saveDB(db);
    res.json({ success: true, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const user = db.users.find(u => u.email === email && u.password === password);
    if (!user) return res.status(401).json({ error: 'Неверный email или пароль' });
    res.json({ success: true, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

app.put('/api/users/:id', (req, res) => {
    const user = db.users.find(u => u.id === Number(req.params.id));
    if (!user) return res.status(404).json({ error: 'Пользователь не найден' });
    Object.assign(user, req.body);
    saveDB(db);
    res.json({ success: true, user });
});

app.delete('/api/users/:id', (req, res) => {
    const idx = db.users.findIndex(u => u.id === Number(req.params.id));
    if (idx === -1) return res.status(404).json({ error: 'Пользователь не найден' });
    db.users.splice(idx, 1);
    saveDB(db);
    res.json({ success: true });
});

app.get('/api/applications', (req, res) => {
    const userId = Number(req.query.userId);
    if (userId) return res.json(db.applications.filter(a => a.userId === userId));
    res.json(db.applications);
});

app.post('/api/applications', (req, res) => {
    const { userId, jobId, jobTitle } = req.body;
    if (db.applications.find(a => a.userId === userId && a.jobId === jobId)) {
        return res.status(400).json({ error: 'Вы уже откликнулись' });
    }
    const app = {
        id: db.applications.length ? Math.max(...db.applications.map(a => a.id)) + 1 : 1,
        userId, jobId, jobTitle,
        date: new Date().toLocaleDateString('ru'),
        status: 'pending'
    };
    db.applications.push(app);
    const job = db.jobs.find(j => j.id === jobId);
    if (job) job.responses = (job.responses || 0) + 1;
    saveDB(db);
    res.json({ success: true, application: app });
});

app.get('/api/employers', (req, res) => res.json(db.employers));

app.get('/api/stats', (req, res) => {
    res.json({
        totalUsers: db.users.length,
        totalJobs: db.jobs.length,
        totalApplications: db.applications.length,
        totalBudget: db.jobs.reduce((s, j) => s + (Number(j.price) || 0), 0)
    });
});


app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index2.html')));

app.listen(PORT, () => console.log('Сервер: http://localhost:' + PORT));
