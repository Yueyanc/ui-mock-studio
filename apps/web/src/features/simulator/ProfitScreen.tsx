import {
  CalendarDays,
  Download,
  Filter,
  Info,
  QrCode,
  ScrollText,
  UserRound,
  Users,
} from "lucide-react";
import type { SimulatorProject } from "./model";

interface ProfitScreenProps {
  project: SimulatorProject;
}

const navIconNames = ["home", "platforms", "earnings", "team", "profile"];

export function ProfitScreen({ project }: ProfitScreenProps) {
  const { page, theme } = project;

  return (
    <div
      className="profit-screen"
      style={
        {
          "--mock-brand": theme.brand,
          "--mock-accent": theme.accent,
          "--mock-canvas": theme.canvas,
          "--mock-hero": `url("${import.meta.env.BASE_URL}assets/profit-hero.jpg")`,
        } as React.CSSProperties
      }
    >
      <div className="profit-scroll">
        <section className={`profit-hero ${theme.heroImage ? "has-image" : ""}`}>
          <div className="profit-tabs">
            {page.tabs.map((label, index) => (
              <button
                type="button"
                key={`${label}-${index}`}
                className={page.activeTab === index ? "active" : ""}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="profit-summary">
            <div>
              <span className="summary-label">{page.totalLabel}</span>
              <strong className="summary-total">{page.totalAmount}</strong>
              <span className="summary-pending">
                <Info size={13} />
                {page.pending}
              </span>
            </div>
            <div className="summary-actions">
              <button type="button"><CalendarDays size={17} />{page.actions[0]}</button>
              <button type="button"><ScrollText size={17} />{page.actions[1]}</button>
            </div>
          </div>

          <div className="metric-strip">
            {page.metrics.map((metric, index) => (
              <div className="metric" key={`${metric.label}-${index}`}>
                <span className="metric-icon"><Users size={15} /></span>
                <span>
                  <small>{metric.label}</small>
                  <strong>{metric.value}</strong>
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="profit-content">
          <div className="profit-section-head">
            <h2>{page.sectionTitle}</h2>
            <div className="profit-toolbar">
              <button type="button"><Filter size={16} />{page.toolbar[0]}</button>
              <button type="button"><QrCode size={16} />{page.toolbar[1]}</button>
              <button type="button"><Download size={16} />{page.toolbar[2]}</button>
            </div>
          </div>

          <div className="profit-list">
            {page.items.map((item) => (
              <article className="profit-card" key={item.id}>
                <img src={item.image} alt="" />
                <div className="profit-card-main">
                  <div className="profit-card-top">
                    <div className="profit-card-copy">
                      <div className="profit-card-title">
                        <strong>{item.title}</strong>
                        <span>{item.status}</span>
                      </div>
                      <p>{item.category}</p>
                      <p>数据归属日：{item.date}</p>
                    </div>
                    <div className="profit-amount">
                      <strong>{item.amount}</strong>
                      <span>{item.bonus}</span>
                    </div>
                  </div>
                  <footer>{item.footer}</footer>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      <nav className="mock-bottom-nav">
        {page.nav.map((label, index) => {
          const active = page.activeNav === index;
          const iconName = navIconNames[index] ?? "profile";
          const iconFile = `${iconName}${active ? "-active" : ""}.svg`;
          return (
            <button type="button" className={active ? "active" : ""} key={`${label}-${index}`}>
              <span className="mock-bottom-nav__icon">
                {iconName === "profile" ? (
                  <UserRound size={24} strokeWidth={active ? 2.25 : 1.75} />
                ) : (
                  <img src={`${import.meta.env.BASE_URL}assets/navigation/${iconFile}`} alt="" />
                )}
              </span>
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
