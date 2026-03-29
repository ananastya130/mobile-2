# МойНастрой — Mood Tracker

Мобильное приложение для отслеживания настроения и личного дневника.

## Стек

| Слой | Технология |
|------|-----------|
| Мобильное приложение | React Native + Expo (expo-router) |
| Бэкенд | Node.js + Express + TypeScript |
| База данных | PostgreSQL + Prisma ORM |
| Состояние (mobile) | Zustand |
| Авторизация | JWT + сессии в БД |
| Контейнеризация | Docker |
| Оркестрация | Kubernetes |

## Структура проекта

```
mood-tracker/
├── mobile/              # React Native (Expo) приложение
│   ├── app/             # Экраны (expo-router)
│   │   ├── auth.tsx     # Вход / Регистрация
│   │   ├── (tabs)/      # Главная, Настроение, Заметки, Статистика, Профиль
│   │   ├── mood/        # Создание/просмотр настроения
│   │   └── note/        # Создание/просмотр заметок
│   └── src/
│       ├── components/  # MoodCard, NoteCard
│       ├── services/    # API клиент (axios), Zustand store
│       └── types/       # TypeScript типы + тема
│
├── backend/             # Node.js API
│   ├── src/
│   │   ├── routes/      # auth, moods, notes, stats
│   │   └── middleware/  # JWT auth, winston logger
│   ├── prisma/schema.prisma
│   └── Dockerfile
│
├── k8s/                 # Kubernetes манифесты
│   ├── namespace.yaml
│   ├── database/        # PostgreSQL Deployment + Service + PVC
│   ├── backend/         # Backend Deployment + Service + HPA + ConfigMap + Secret
│   └── ingress/         # NGINX Ingress + TLS (cert-manager)
│
└── docker-compose.yml   # Локальная разработка
```

## Быстрый старт (локально)

### 1. Backend + PostgreSQL через Docker Compose
```bash
cd mood-tracker
cp backend/.env.example backend/.env
docker-compose up -d
```
API будет доступен на http://localhost:3000

### 2. Мобильное приложение
```bash
cd mobile
cp .env.example .env
npm install
npx expo start
```
Откройте Expo Go на телефоне и отсканируйте QR-код.

> На физическом устройстве замените `localhost` в `.env` на IP вашего компьютера.

## Деплой в Kubernetes

### Требования
- kubectl + настроенный kubeconfig
- NGINX Ingress Controller
- cert-manager (для TLS)
- Docker Registry для вашего образа

### Шаги

```bash
# 1. Собрать и запушить Docker образ бэкенда
cd backend
docker build -t your-registry/mood-tracker-backend:latest .
docker push your-registry/mood-tracker-backend:latest

# 2. Обновить секреты (НИКОГДА не коммитить реальные значения!)
#    Отредактируйте k8s/database/secret.yaml и k8s/backend/secret.yaml
#    Или используйте sealed-secrets / Vault

# 3. Обновить домен
#    k8s/ingress/ingress.yaml → заменить your-domain.com
#    k8s/backend/configmap.yaml → ALLOWED_ORIGINS

# 4. Деплой
chmod +x k8s/deploy.sh
./k8s/deploy.sh

# 5. Проверка
kubectl -n mood-tracker get pods
kubectl -n mood-tracker logs -f deployment/mood-tracker-backend
```

## API эндпоинты

| Метод | Путь | Описание |
|-------|------|----------|
| POST | /api/auth/register | Регистрация |
| POST | /api/auth/login | Вход |
| POST | /api/auth/logout | Выход |
| GET  | /api/auth/me | Профиль |
| GET  | /api/moods | Список настроений |
| POST | /api/moods | Создать запись настроения |
| PATCH| /api/moods/:id | Обновить запись |
| DELETE| /api/moods/:id | Удалить запись |
| GET  | /api/notes | Список заметок (поиск) |
| POST | /api/notes | Создать заметку |
| PATCH| /api/notes/:id | Обновить заметку |
| DELETE| /api/notes/:id | Удалить заметку |
| GET  | /api/stats/overview | Аналитика настроения |
| GET  | /api/stats/streak | Серия дней |
| GET  | /health | Health check |

## Функции приложения

- Запись настроения (шкала 1-10, эмодзи, факторы влияния)
- Личный дневник с заметками и тегами
- Приватность заметок (только для пользователя)
- Аналитика: график динамики, распределение, топ факторы
- Серия дней (streak)
- JWT авторизация с 30-дневными сессиями
- Rate limiting, helmet, CORS
- HPA — автомасштабирование бэкенда
