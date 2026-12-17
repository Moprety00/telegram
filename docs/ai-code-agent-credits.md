# Бесплатные кредиты для ИИ-агентов, которые правят код

**17 декабря 2026 года. Подтверждённых совпадений — 0.** Ниже — результаты проверки 14 сервисов, а не рекомендации к регистрации.

Для зачёта все условия должны действовать одновременно на одном аккаунте:

1. Ручной выбор Claude Opus 5.5 или GPT‑6.3 Astra именно для агента, который меняет файлы.
2. Не менее $50 бесплатных кредитов на эту модель без подписки, пополнения и собственного API-ключа.
3. Нет автопополнения и платного перерасхода. Карта не нужна либо используется только для проверки на $0 или полностью возвратного удержания.
4. Открытая регистрация из Молдовы.
5. Правка файлов в Windows или отправка коммитов либо pull request в GitHub.

Проверка по открытым тарифам и документации, без создания аккаунтов и ввода карт. Для каждого сервиса указана достаточная причина не засчитывать его. Остальные условия не считаются подтверждёнными. В частности, доступность сайта не доказывает возможность регистрации из Молдовы.

## Не хватает подтверждений

| Сервис | Что подтверждено | Что осталось проверить |
| --- | --- | --- |
| Stilla | [Opus 5.5 встроен](https://stilla.ai/docs/models/built-in-models). [Агент](https://stilla.ai/docs/agents/coding-agents) отправляет изменения в ветку и после одобрения создаёт PR. Нужны личное подключение GitHub и канал организации. | [На главной и в тарифах](https://stilla.ai/#pricing) указаны разные формулировки: «до $100» и «$100» без карты. Нет гарантии ≥$50 на ручной запуск Opus 5.5 для правок. [Условия, § 5.5](https://stilla.ai/legal/terms-of-service), не подтверждают остановку бесплатного агента без долга. |
| WorkClaw | [Тариф и FAQ](https://www.workclaw.com/pricing): $100 на команду, 14 дней без карты, при исчерпании кредитов работа приостанавливается без овердрафта. | Указан Claude без версии. Не подтверждены ручной выбор в пробном режиме и запись в GitHub либо в локальные файлы Windows. Автопополнение доступно, его начальная настройка не указана. |
| Databricks | В [каталоге платформы](https://docs.databricks.com/aws/en/machine-learning/model-serving/foundation-model-overview) есть обе модели. [Пробный доступ](https://www.databricks.com/try-databricks) — до $400. | [При регистрации с личной почтой](https://docs.databricks.com/aws/en/getting-started/free-trial) кредитов меньше. Не указан минимум на конкретную модель в агенте. Через AWS Marketplace после пробного периода включается оплата по факту. |
| Hoplite | Есть [ручной выбор](https://hoplite.sh/docs/agent/models) и [предоплаченный баланс](https://hoplite.sh/docs/workspace/billing). | Размер бесплатного пакета показывают в процентах, не в долларах. Состав доступных моделей зависит от тарифа и подключённых аккаунтов. |
| GitHub Copilot | Обе версии есть в [каталоге](https://docs.github.com/en/copilot/reference/ai-models/supported-models). | [Тариф Free](https://github.com/features/copilot/plans) обещает ограниченное использование, а не $50. Указанные $70 в месяц относятся к платному Pro+. |

## В опубликованных условиях есть конкретное ограничение

| Сервис | Почему не подходит проверенное предложение |
| --- | --- |
| TaskGoblin | [Новой организации дают $100](https://taskgoblin.ai/en/docs/pricing-and-credits) без карты, автопополнение выключено. За последние секунды работы возможен отрицательный баланс. Это не доказывает автоматического списания. [Документация](https://taskgoblin.ai/en/docs/how-the-agent-works) называет агентов, но не подтверждает ручной выбор требуемой версии. |
| TulipFarm Cloud | [Стартовые $50](https://tulipfarm.ai/pricing/) есть, но [выбрать можно семейство](https://tulipfarm.ai/docs/admin/models/), а версия за ним может измениться. Текущая версия видна администратору в Models → Access → Current mapped version, но не указана в публичной таблице. |
| Snowflake CoCo CLI | Есть [Opus 5.5](https://docs.snowflake.com/en/user-guide/snowflake-cortex/model-availability), Windows и команда `/model`. [Обычный пробный баланс $400](https://www.snowflake.com/en/pricing-options/calculator/feedback-faqs/) [не даёт доступа к CLI](https://docs.snowflake.com/en/user-guide/cortex-code/cortex-code-cli). [Отдельный пробный период CLI](https://docs.snowflake.com/en/user-guide/cortex-code/cortex-code) переходит в платную подписку без отмены. |
| Sparkles | [100 кредитов по $0,10](https://sparkles.dev/) — это $10 на вызовы моделей, а не $100. |
| GitLab Duo | [Пробный Ultimate](https://docs.gitlab.com/subscriptions/free_trials/) даёт 16 кредитов на пользователя, то есть $16 по [прайсу](https://about.gitlab.com/pricing/). [Каталог агентов](https://docs.gitlab.com/user/duo_agent_platform/model_selection/) не отменяет ограничений пробного периода. |
| Kiro | В [таблице моделей](https://kiro.dev/docs/models/) Opus 5.5 недоступен на Free. Для [500 пробных кредитов](https://kiro.dev/pricing/) нужен переход на Pro с картой. |
| Capy | [100 бесплатных кредитов](https://capy.ai/free) предназначены для ревью, а не для правок на Opus 5.5. [Бонус в $1 000](https://capy.ai/solo) доступен подходящим участникам Solo Founders и относится к Pro. |
| Google Antigravity | [Пробные $300 Google Cloud](https://docs.cloud.google.com/free/docs/free-cloud-features) нельзя тратить на Antigravity или управляемые партнёрские модели. [Тарифы](https://antigravity.google/pricing/) и [модели](https://antigravity.google/docs/models/) разделяют бесплатный и платный доступ. |
| Frosty | [Действующие условия](https://app.heyfrosty.ai/pricing): $1 за семь дней с $100 кредитов, затем $100 в месяц без отмены. Это оплата пробного периода, а не проверка карты. |

## Что уточнить у Stilla

> Can an individual in Moldova sign up without an invitation and use a personal GitHub repository, or is a GitHub organization required? Can I manually select Claude Opus 5.5 for the coding agent that edits files and opens PRs, not just for chat? Is at least US$50 guaranteed for that model without a subscription, card, deposit or API key? When the free balance runs out, do running tasks stop without any debt, automatic top-up or paid conversion?
