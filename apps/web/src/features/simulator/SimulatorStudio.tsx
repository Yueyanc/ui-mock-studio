import { useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";
import {
  Download,
  FileDown,
  FileUp,
  Layers3,
  LayoutPanelTop,
  Moon,
  Palette,
  Redo2,
  RotateCcw,
  Signal,
  Smartphone,
  Sun,
  Undo2,
} from "lucide-react";
import { useThemeMode } from "../../shared/hooks/use-theme-mode";
import {
  EditorPanel,
  editorTabs,
  type EditorTab,
} from "./EditorPanel";
import { parseProject } from "./model";
import { PhonePreview } from "./PhonePreview";
import { useProjectHistory } from "./use-project-history";

export function SimulatorStudio() {
  const {
    project,
    canUndo,
    canRedo,
    change,
    replace,
    reset,
    undo,
    redo,
  } = useProjectHistory();
  const screenRef = useRef<HTMLDivElement>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [exporting, setExporting] = useState(false);
  const [activeTab, setActiveTab] = useState<EditorTab>("content");
  const { themeMode, setThemeMode } = useThemeMode();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey)) return;
      if (event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [redo, undo]);

  function notify(text: string) {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 2200);
  }

  function downloadBlob(blob: Blob, filename: string) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  function exportJson() {
    downloadBlob(
      new Blob([JSON.stringify(project, null, 2)], { type: "application/json" }),
      `${safeFilename(project.name)}.mock.json`,
    );
    notify("方案已导出");
  }

  async function importJson(file?: File) {
    if (!file) return;
    try {
      replace(parseProject(JSON.parse(await file.text())));
      notify("方案已导入");
    } catch (error) {
      notify(error instanceof Error ? error.message : "导入失败");
    } finally {
      if (importRef.current) importRef.current.value = "";
    }
  }

  async function exportPng() {
    if (!screenRef.current || exporting) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(screenRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `${safeFilename(project.name)}.png`;
      link.click();
      notify("高清图片已导出");
    } catch {
      notify("图片导出失败，请重试");
    } finally {
      setExporting(false);
    }
  }

  return (
    <main className="studio-shell">
      <aside className="studio-rail" aria-label="编辑器导航">
        <div className="studio-logo" title="Mock Studio"><Smartphone size={20} /></div>
        <nav>
          {editorTabs.map((tab) => {
            const Icon = tabIcons[tab.id];
            return (
              <button
                type="button"
                aria-label={tab.label}
                aria-current={activeTab === tab.id ? "page" : undefined}
                className={activeTab === tab.id ? "active" : ""}
                title={tab.label}
                onClick={() => setActiveTab(tab.id)}
                key={tab.id}
              >
                <Icon size={19} />
              </button>
            );
          })}
        </nav>
      </aside>

      <section className="studio-main">
        <header className="studio-header">
          <div className="studio-mobile-logo"><Smartphone size={18} /></div>

          <div className="studio-file">
            <span>移动界面模拟器</span>
            <div>
              <input
                aria-label="方案名称"
                value={project.name}
                onChange={(event) => change({ ...project, name: event.target.value })}
              />
              <small>已自动保存</small>
            </div>
          </div>

          <div className="studio-actions">
            <button type="button" title="撤销" aria-label="撤销" disabled={!canUndo} onClick={undo}><Undo2 size={18} /></button>
            <button type="button" title="重做" aria-label="重做" disabled={!canRedo} onClick={redo}><Redo2 size={18} /></button>
            <button
              type="button"
              title="恢复预设"
              aria-label="恢复预设"
              onClick={() => {
                if (window.confirm("恢复预设内容？当前修改仍可通过撤销找回。")) reset();
              }}
            >
              <RotateCcw size={18} />
            </button>
            <span className="action-divider" />
            <button type="button" title="导入 JSON" aria-label="导入 JSON" onClick={() => importRef.current?.click()}><FileUp size={18} /></button>
            <button type="button" title="导出 JSON" aria-label="导出 JSON" onClick={exportJson}><FileDown size={18} /></button>
            <button
              type="button"
              title={themeMode === "dark" ? "切换浅色模式" : "切换深色模式"}
              aria-label={themeMode === "dark" ? "切换浅色模式" : "切换深色模式"}
              onClick={() => setThemeMode(themeMode === "dark" ? "light" : "dark")}
            >
              {themeMode === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              type="button"
              className="primary-action"
              aria-label={exporting ? "正在生成 PNG" : "导出 PNG"}
              onClick={exportPng}
              disabled={exporting}
            >
              <Download size={17} />
              <span>{exporting ? "生成中" : "导出 PNG"}</span>
            </button>
            <input ref={importRef} type="file" accept=".json,application/json" hidden onChange={(event) => importJson(event.target.files?.[0])} />
          </div>
        </header>

        <div className="studio-workspace">
          <EditorPanel
            project={project}
            activeTab={activeTab}
            onChange={change}
            onTabChange={setActiveTab}
          />
          <PhonePreview project={project} ref={screenRef} />
        </div>
      </section>

      {message ? <div className="studio-toast" role="status">{message}</div> : null}
    </main>
  );
}

function safeFilename(value: string) {
  return value.trim().replace(/[\\/:*?"<>|]+/g, "-") || "mock-screen";
}

const tabIcons: Record<EditorTab, typeof LayoutPanelTop> = {
  content: LayoutPanelTop,
  projects: Layers3,
  status: Signal,
  device: Smartphone,
  style: Palette,
};
