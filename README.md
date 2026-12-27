# 关西低价机票查询（cheap-flights）

面向在日关西居住、两人三天短途出行的轻量低价机票查询与比价 Web 应用。支持从关西三大机场（`KIX` / `ITM` / `UKB`）一键生成各目的地的 Google Flights 查询链接，并提供「三天假期比价」横向矩阵与独立 JSON 种子价格排行榜。

## 用户画像

本应用围绕以下真实出行场景设计：

- **出行成员与常驻地**：2 人同行，常住日本关西（大阪圈），以 **关西国际机场（KIX）** 为主，兼顾 **伊丹（ITM）** 与 **神户（UKB）** 国内线。
- **证件背景**：**中国护照 + 日本在留资格**。不同周边国家/地区的签证与入境规则差异较大，页面对每个目的地均标注签证状态（日本国内 / 中国护照免签 / 电子签需确认 / 签证需确认），**不编造确定性免签结论**，并提供官方机构查询入口以便出发前核实。
- **假期形态**：通常只能请到约 **3 天**假期，默认行程为 **3 天 2 晚**，重点优化两类出行节奏：
  1. **周末短途**：周五晚或周六早出发、周日晚返程。
  2. **平日三连休**：错峰避开周末高价（例如周三去、周五回）。
- **飞行时长与红眼过滤**：单程超过 **4 小时**或低价档常见**红眼到达**的目的地（如香港部分红眼档、河内、曼谷）会在排序中自动降权并标注不适合三天假。
- **预算敏感**：默认按**每人往返价**升序排列，同时显示两人合计参考价，并对廉航**未含托运行李**及**分开出票**做明确提示。

## 核心功能

- **一键生成 Google Flights 查询链接**：选择出发机场（`KIX` / `ITM` / `UKB`）、去返日期（内置「周五晚→周日晚」「周六早→周日晚」「平日三连休」「参考档」快捷切换）、人数（默认 2 人）与舱位（默认经济舱），点击任意目的地直接在新窗口打开对应 Google Flights 实时查价页（锁定 `JPY` 与中文界面；选择 `ITM` 查国际线时自动切换 `KIX`）。
- **覆盖目的地**：冲绳 `OKA`、札幌 `CTS`、福冈 `FUK`、东京 `HND` / `NRT`、釜山 `PUS`、首尔 `ICN`、上海 `PVG`、台北 `TPE`、香港 `HKG`，并附东南亚参考项（河内 `HAN`、曼谷 `BKK`）以展示超 4 小时降权逻辑。
- **参考低价排行榜**：基于独立 JSON 种子数据按每人往返价排序展示，标注查询日期、航班时间要点、是否分开出票、托运行李未含提醒与签证状态。
- **三天假期比价视图**：指定一个日期区间，自动拆分其中的周末（周五晚/周六早）与平日三连休窗口，横向对比各目的地并一键打开对应日期窗口的 Google Flights 链接。

## 技术栈

- **框架**：Next.js 16（App Router）+ React 19
- **语言**：TypeScript（strict mode）
- **样式**：Tailwind CSS v4（移动端优先，无外部字体下载依赖）
- **图标**：`lucide-react`

## 文件结构

```text
src/
├── app/
│   ├── globals.css              # 设计变量、移动端触控尺寸、横向比价表样式
│   ├── layout.tsx               # 中文元数据与视口配置
│   └── page.tsx                 # 入口页，读取独立 JSON 种子数据
├── components/
│   ├── FlightPlanner.tsx        # 主界面与可访问 Tab 切换
│   ├── SearchControls.tsx       # 机场、日期、快捷三天模式、人数与舱位控制栏
│   ├── RankingCard.tsx          # 参考低价榜卡片
│   ├── DestinationDirectory.tsx # 全部目的地列表（含 >4h 降权与批量复制链接）
│   ├── ThreeDayMatrix.tsx       # 三天假期多目的地横向比价表
│   └── VisaBadge.tsx            # 签证状态徽标与官方核实链接
├── data/
│   ├── seed-prices.json         # 独立种子价格数据（更新价格改这里）
│   └── destinations.json        # 目的地航程、三天适配度与签证核实入口配置
├── lib/
│   └── google-flights.ts        # Google Flights URL 生成、三天窗口拆分与排序逻辑
└── types/
    └── flight.ts                # TypeScript 类型定义
```

## 本地运行

```bash
npm install
npm run dev
```

启动后访问 `http://localhost:3000`。

常用校验命令：

```bash
npm run lint
npm run typecheck   # 等同 npx tsc --noEmit
npm run build
```

## 如何更新种子价格数据

直接编辑 [`src/data/seed-prices.json`](src/data/seed-prices.json)：

- `meta`：更新 `queriedAt`（查询日期）、`departDate` / `returnDate`（默认查询区间）、`passengers`（基准人数）与 `disclaimer`。
- `entries`：按目的地 IATA 代码更新 `pricePerPersonJpy`（每人往返日元价）、`flightTimeNote`（航班时间要点）、`splitTicket`（是否分开出票）、`baggageExcluded`（是否未含托运行李）与 `redEyeArrival`（是否留意红眼时段）。

如需增减目的地或调整航程与签证官方链接，可编辑 [`src/data/destinations.json`](src/data/destinations.json)。

## 免责声明

页面内展示的价格均为指定查询时点的历史参考价，且廉航标价多未含托运行李及选座费用，最终价格请以航司官网实时出票为准。签证与入境要求以各国/地区官方出入境机构最新公告为准，购票与出发前请务必再次核实。
