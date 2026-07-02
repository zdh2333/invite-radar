import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AlertTriangle,
  Check,
  Clipboard,
  ExternalLink,
  Filter,
  Gauge,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import "./styles.css";

const categories = ["全部", "AI 工具", "开发者工具", "SaaS 优惠", "钱包/交易所"];

const seedCodes = [
  {
    id: "ai-claude",
    platform: "Claude Pro",
    category: "AI 工具",
    reward: "新用户试用额度 / referral",
    code: "CLAUDE-LAB-2026",
    risk: "低",
    verifiedAt: "今天 09:20",
    works: 128,
    expired: 7,
    referral: true,
    region: "多数地区",
    kyc: "否",
    notes: "以官方活动页为准，额度可能按地区变化。",
  },
  {
    id: "ai-cursor",
    platform: "Cursor",
    category: "AI 工具",
    reward: "邀请注册奖励",
    code: "CURSOR-BUILD",
    risk: "低",
    verifiedAt: "今天 08:40",
    works: 241,
    expired: 12,
    referral: true,
    region: "全球",
    kyc: "否",
    notes: "适合开发者工具列表页引流。",
  },
  {
    id: "dev-vercel",
    platform: "Vercel",
    category: "开发者工具",
    reward: "团队试用 / credits",
    code: "SHIP-FAST",
    risk: "低",
    verifiedAt: "昨天 22:10",
    works: 88,
    expired: 3,
    referral: false,
    region: "全球",
    kyc: "否",
    notes: "推荐保留官方文档和限制说明。",
  },
  {
    id: "saas-email",
    platform: "邮件营销 SaaS",
    category: "SaaS 优惠",
    reward: "首月折扣",
    code: "MAIL-START-20",
    risk: "中",
    verifiedAt: "昨天 17:32",
    works: 62,
    expired: 11,
    referral: true,
    region: "美国 / 欧盟优先",
    kyc: "否",
    notes: "可能要求绑定信用卡，需标清取消路径。",
  },
  {
    id: "wallet-alpha",
    platform: "Alpha Wallet",
    category: "钱包/交易所",
    reward: "注册活动资格",
    code: "ALPHA-RISK-CHECK",
    risk: "高",
    verifiedAt: "今天 10:05",
    works: 37,
    expired: 19,
    referral: true,
    region: "地区限制",
    kyc: "是",
    notes: "高风险：不构成投资建议。需核验地区、KYC、费用和官方域名。",
  },
  {
    id: "exchange-beta",
    platform: "Beta Exchange",
    category: "钱包/交易所",
    reward: "手续费折扣",
    code: "BETA-FEE",
    risk: "高",
    verifiedAt: "2 天前",
    works: 45,
    expired: 28,
    referral: true,
    region: "不支持部分地区",
    kyc: "是",
    notes: "高风险：只展示有效性和限制，不做收益承诺或资产推荐。",
  },
];

const emptySubmission = {
  platform: "",
  category: "AI 工具",
  code: "",
  reward: "",
  region: "",
  notes: "",
  referral: true,
  risk: "低",
};

function riskClass(risk) {
  return risk === "高" ? "high" : risk === "中" ? "mid" : "low";
}

function App() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("全部");
  const [codes, setCodes] = useState(seedCodes);
  const [submission, setSubmission] = useState(emptySubmission);
  const [copiedId, setCopiedId] = useState("");
  const [message, setMessage] = useState("提交内容会进入待审核队列，钱包类默认标记为高风险。");

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return codes.filter((item) => {
      const categoryOk = category === "全部" || item.category === category;
      const textOk =
        !keyword ||
        [item.platform, item.category, item.reward, item.code, item.region, item.notes].some((value) =>
          value.toLowerCase().includes(keyword),
        );
      return categoryOk && textOk;
    });
  }, [category, codes, query]);

  const stats = useMemo(() => {
    return {
      verifiedToday: codes.filter((item) => item.verifiedAt.includes("今天")).length,
      highRisk: codes.filter((item) => item.risk === "高").length,
      totalVotes: codes.reduce((sum, item) => sum + item.works + item.expired, 0),
      pending: 14,
    };
  }, [codes]);

  const vote = (id, type) => {
    setCodes((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              works: item.works + (type === "works" ? 1 : 0),
              expired: item.expired + (type === "expired" ? 1 : 0),
              verifiedAt: type === "works" ? "刚刚" : item.verifiedAt,
            }
          : item,
      ),
    );
  };

  const copyCode = async (item) => {
    await navigator.clipboard.writeText(item.code);
    setCopiedId(item.id);
    setMessage(`已复制 ${item.platform} 的邀请码。请通过官方域名核验后再使用。`);
    window.setTimeout(() => setCopiedId(""), 1600);
  };

  const submitCode = (event) => {
    event.preventDefault();
    if (!submission.platform.trim() || !submission.code.trim()) {
      setMessage("平台名称和邀请码不能为空。");
      return;
    }
    const isWallet = submission.category === "钱包/交易所";
    setCodes((current) => [
      {
        id: `user-${Date.now()}`,
        ...submission,
        reward: submission.reward || "待补充",
        risk: isWallet ? "高" : submission.risk,
        verifiedAt: "待审核",
        works: 0,
        expired: 0,
        kyc: isWallet ? "需核验" : "未知",
        region: submission.region || "未知",
        notes: submission.notes || "用户提交，等待管理员核验官方来源。",
      },
      ...current,
    ]);
    setSubmission(emptySubmission);
    setMessage("已加入待审核队列。正式版会进入后台审核后再公开。");
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/">
          <span>邀</span>
          邀码雷达
        </a>
        <nav>
          <a href="#directory">目录</a>
          <a href="#wallet">风险专区</a>
          <a href="#submit">提交邀请码</a>
        </nav>
        <button className="submit-top" type="button" onClick={() => document.querySelector("#submit")?.scrollIntoView()}>
          <Send size={16} />
          提交
        </button>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <h1>AI 工具、SaaS 与钱包邀请码验证库</h1>
          <p>查找可用邀请码、优惠码和内测资格，查看最近验证时间、返佣说明、地区限制和风险提示。</p>
          <div className="search-box">
            <Search size={20} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索 Claude、Cursor、钱包、折扣码…" />
          </div>
          <div className="tabs">
            {categories.map((item) => (
              <button key={item} className={item === category ? "active" : ""} type="button" onClick={() => setCategory(item)}>
                {item}
              </button>
            ))}
          </div>
        </div>

        <aside className="radar-panel">
          <div className="panel-header">
            <Gauge size={19} />
            <strong>实时验证面板</strong>
          </div>
          <div className="stat-grid">
            <article>
              <span>今日验证</span>
              <strong>{stats.verifiedToday}</strong>
            </article>
            <article>
              <span>风险条目</span>
              <strong>{stats.highRisk}</strong>
            </article>
            <article>
              <span>用户投票</span>
              <strong>{stats.totalVotes}</strong>
            </article>
            <article>
              <span>待审核</span>
              <strong>{stats.pending}</strong>
            </article>
          </div>
          <p className="status-message">{message}</p>
        </aside>
      </section>

      <section id="directory" className="directory-section">
        <div className="section-title">
          <div>
            <h2>邀请码目录</h2>
            <p>优先展示验证时间、是否返佣、风险等级和使用限制。</p>
          </div>
          <span>
            <Filter size={16} /> {filtered.length} 条结果
          </span>
        </div>

        <div className="code-table">
          {filtered.map((item) => (
            <article className={`code-row risk-${riskClass(item.risk)}`} key={item.id}>
              <div className="platform-cell">
                <strong>{item.platform}</strong>
                <span>{item.category}</span>
              </div>
              <div>
                <span className="label">奖励</span>
                <p>{item.reward}</p>
              </div>
              <div>
                <span className="label">限制</span>
                <p>{item.region} · KYC {item.kyc}</p>
              </div>
              <div>
                <span className={`risk-badge ${riskClass(item.risk)}`}>{item.risk}风险</span>
                <small>{item.verifiedAt}</small>
              </div>
              <div className="code-cell">
                <code>{item.code}</code>
                <button type="button" onClick={() => copyCode(item)}>
                  {copiedId === item.id ? <Check size={16} /> : <Clipboard size={16} />}
                  {copiedId === item.id ? "已复制" : "复制"}
                </button>
              </div>
              <div className="vote-actions">
                <button type="button" onClick={() => vote(item.id, "works")}>
                  <ThumbsUp size={15} /> {item.works}
                </button>
                <button type="button" onClick={() => vote(item.id, "expired")}>
                  <ThumbsDown size={15} /> {item.expired}
                </button>
              </div>
              <p className="notes">{item.notes}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="wallet" className="wallet-warning">
        <div>
          <ShieldAlert size={28} />
          <h2>钱包/交易所为高风险专区</h2>
        </div>
        <p>
          本站只做邀请码有效性、地区限制、KYC 和返佣关系标注，不提供投资建议，不承诺收益，不推荐购买任何虚拟资产。使用前请核验官方域名、费用、地区合规和账户风险。
        </p>
      </section>

      <section id="submit" className="submit-section">
        <div className="submit-copy">
          <Sparkles size={22} />
          <h2>提交邀请码</h2>
          <p>正式版会加入管理员审核、官方链接验证、重复码合并、失效自动降权和提交者信誉分。</p>
        </div>
        <form className="submit-form" onSubmit={submitCode}>
          <label>
            平台名称
            <input value={submission.platform} onChange={(event) => setSubmission({ ...submission, platform: event.target.value })} placeholder="例如：某 AI 工具" />
          </label>
          <label>
            分类
            <select value={submission.category} onChange={(event) => setSubmission({ ...submission, category: event.target.value })}>
              {categories.slice(1).map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            邀请码 / 优惠码 / 链接
            <input value={submission.code} onChange={(event) => setSubmission({ ...submission, code: event.target.value })} placeholder="不要提交私钥、助记词或账户密码" />
          </label>
          <label>
            奖励说明
            <input value={submission.reward} onChange={(event) => setSubmission({ ...submission, reward: event.target.value })} placeholder="例如：试用额度、折扣、手续费优惠" />
          </label>
          <label>
            地区限制
            <input value={submission.region} onChange={(event) => setSubmission({ ...submission, region: event.target.value })} placeholder="全球 / 美国 / 不支持某地区" />
          </label>
          <label>
            风险备注
            <textarea value={submission.notes} onChange={(event) => setSubmission({ ...submission, notes: event.target.value })} placeholder="是否返佣、是否 KYC、是否需要信用卡、官方验证方式…" />
          </label>
          <div className="form-footer">
            <span>
              <AlertTriangle size={16} /> 钱包/交易所提交会默认进入高风险审核。
            </span>
            <button type="submit">
              提交审核 <ExternalLink size={16} />
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
