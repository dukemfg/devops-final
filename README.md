# DevOps Final Project

Node.js-приложение с Docker Compose, Prometheus, Grafana, GitHub Actions и Ansible.

## 1. Что установлено в проекте

- `GET /` — возвращает `DevOps Final Project`.
- `GET /health` — возвращает `{"status":"ok"}`.
- `GET /metrics` — отдаёт метрики Prometheus, включая `http_requests_total`.
- Docker Compose запускает приложение, Prometheus и Grafana.
- Grafana автоматически получает источник данных Prometheus.
- GitHub Actions выполняет lint, tests и публикацию Docker-образа в GHCR.
- `deploy.yml` разворачивает стек локально через Ansible.

## 2. Запуск на Windows

Установи Docker Desktop и запусти его. Открой PowerShell в папке проекта:

```powershell
npm install
npm run lint
npm test
docker compose up -d --build
```

Открой в браузере:

- http://localhost:3000/ — главная страница.
- http://localhost:3000/health — проверка состояния.
- http://localhost:3000/metrics — метрики приложения.
- http://localhost:9090/targets — Prometheus targets. У `app` должен быть статус `UP`.
- http://localhost:3001/ — Grafana.

Вход в Grafana по умолчанию: `admin` / `admin`. Для учебного локального запуска оставлен простой пароль; не используй его на публичном сервере.

В Grafana источник данных `Prometheus` создаётся автоматически. Открой Explore и выполни запрос:

```promql
http_requests_total
```

Чтобы остановить контейнеры:

```powershell
docker compose down
```

## 3. GitHub и CI/CD

1. Создай на GitHub репозиторий `devops-final`.
2. В PowerShell перейди в папку проекта и выполни:

```powershell
git init
git add .
git commit -m "Initial DevOps Final project"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/devops-final.git
git push -u origin main
```

Замени `YOUR_GITHUB_USERNAME` на свой GitHub username.

3. Создай ветку `develop` и отправь её:

```powershell
git switch -c develop
git push -u origin develop
```

4. Создай Pull Request из `develop` в `main`. После успешных проверок можешь объединить PR.
5. В GitHub открой Actions. Должны запускаться `lint` и `test`. `build-and-push` запускается только при push в `main`, поэтому в Pull Request он будет пропущен.
6. После успешного push в `main` открой GitHub → Packages. Должен появиться пакет `devops-final` с тегами `latest` и коротким/полным SHA коммита (в workflow используется полный SHA).

Если пакет создаётся как private, открой настройки пакета и при необходимости измени видимость на Public.

## 4. Защита main

GitHub → Settings → Branches → Add classic branch protection rule:

- Branch name pattern: `main`.
- Включи Require a pull request before merging.
- Включи Require status checks to pass before merging.
- Выбери проверки `lint` и `test`.
- Сохрани правило.

## 5. Ansible на Windows через WSL2

Ansible удобнее запускать из Ubuntu в WSL2. Сначала установи WSL2/Ubuntu, если они ещё не установлены. В Docker Desktop открой Settings → Resources → WSL Integration и включи интеграцию для Ubuntu.

В терминале Ubuntu перейди в папку проекта. Если проект лежит на рабочем столе Windows, путь обычно выглядит примерно так:

```bash
cd "/mnt/c/Users/ТВОЙ_ПОЛЬЗОВАТЕЛЬ/OneDrive/Рабочий стол/devops-final"
```

Установи Ansible и коллекцию Docker:

```bash
sudo apt update
sudo apt install -y ansible
ansible-galaxy collection install community.docker
```

Проверь, что Docker доступен из Ubuntu:

```bash
docker --version
docker compose version
docker info
```

Если `docker info` не работает, сначала включи WSL Integration в Docker Desktop.

Запусти playbook:

```bash
ansible-playbook -i localhost, -c local deploy.yml --ask-become-pass
```

Введи пароль Ubuntu, если Ansible его запросит. Playbook создаёт `/opt/devops-final`, копирует туда файлы приложения и запускает Compose.

Запусти команду второй раз. На повторном запуске задача развёртывания через `community.docker.docker_compose_v2` должна быть идемпотентной: если конфигурация не менялась, Ansible не должен показывать изменения для этой задачи.

Проверка:

```bash
docker compose -f /opt/devops-final/docker-compose.yml ps
```

## 6. Полезные команды

```bash
docker compose ps
docker compose logs app
docker compose logs prometheus
docker compose logs grafana
docker compose down
```

## Важно

- Для первоначального локального запуска используется локальная сборка из Dockerfile.
- GitHub Actions отдельно публикует образ в GHCR.
- В Ansible копируются также Dockerfile и исходники, чтобы playbook мог собрать приложение на целевой машине.
- Если Docker уже доступен через Docker Desktop/WSL, playbook пропускает установку Docker.
