# MILVIV Frontend

Веб-клиент MILVIV: цели, проекты и задачи с баллами и наградами.

**Сейчас:** этап 3 из 13, UI-kit. Экранов ещё нет. [Все этапы](docs/projects/2027-01-02-stages.md).

## Запуск

Нужен Node.js 22.12 или новее. pnpm ставить не нужно, его запускает Corepack.

```sh
corepack pnpm install
corepack pnpm dev     # приложение
corepack pnpm check   # всё, что проверяет CI
```

Все компоненты показаны на `http://localhost:5173/ui-kit.html`.

Бэкенд ожидается на `http://localhost:8080`. Другой адрес укажите в `.env.local` по образцу `.env.example`.

## Документация

| Папка                            | Что внутри                                                |
| -------------------------------- | --------------------------------------------------------- |
| [docs/projects](docs/projects)   | Проектирование: требования, варианты, план. Файлы с датой |
| [docs/tech](docs/tech/README.md) | Технологии: что берём, зачем и от чего отказались         |
| [docs/design](docs/design)       | Архитектурные решения, по которым пишется код             |

Начать лучше с [требований](docs/projects/2027-01-02-requirements.md) и [архитектуры](docs/design/0001-modular-monolith.md).
