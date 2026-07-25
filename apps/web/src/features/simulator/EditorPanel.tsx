import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  ImagePlus,
  Plus,
  Trash2,
} from "lucide-react";
import {
  cloneProject,
  createItem,
  DEVICE_PRESETS,
  type ProfitItem,
  type SimulatorProject,
} from "./model";

export type EditorTab = "content" | "projects" | "status" | "device" | "style";

interface EditorPanelProps {
  project: SimulatorProject;
  activeTab: EditorTab;
  onChange: (project: SimulatorProject) => void;
  onTabChange: (tab: EditorTab) => void;
}

export const editorTabs: Array<{ id: EditorTab; label: string }> = [
  { id: "content", label: "页面" },
  { id: "projects", label: "项目" },
  { id: "status", label: "状态栏" },
  { id: "device", label: "机型" },
  { id: "style", label: "样式" },
];

export function EditorPanel({ project, activeTab, onChange, onTabChange }: EditorPanelProps) {
  function update(recipe: (draft: SimulatorProject) => void) {
    const draft = cloneProject(project);
    recipe(draft);
    onChange(draft);
  }

  return (
    <aside className="editor-panel">
      <div className="editor-tabs" role="tablist" aria-label="编辑器栏目">
        {editorTabs.map((tab) => (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={activeTab === tab.id ? "active" : ""}
            onClick={() => onTabChange(tab.id)}
            key={tab.id}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="editor-scroll">
        {activeTab === "content" ? <ContentEditor project={project} update={update} /> : null}
        {activeTab === "projects" ? <ProjectsEditor project={project} update={update} /> : null}
        {activeTab === "status" ? <StatusEditor project={project} update={update} /> : null}
        {activeTab === "device" ? <DeviceEditor project={project} update={update} /> : null}
        {activeTab === "style" ? <StyleEditor project={project} update={update} /> : null}
      </div>
    </aside>
  );
}

interface SubEditorProps {
  project: SimulatorProject;
  update: (recipe: (draft: SimulatorProject) => void) => void;
}

function ContentEditor({ project, update }: SubEditorProps) {
  const { page } = project;
  return (
    <>
      <EditorSection title="顶部信息">
        <Field label="方案名称" value={project.name} onChange={(value) => update((draft) => { draft.name = value; })} />
        <div className="field-grid">
          <Field label="主标签" value={page.tabs[0]} onChange={(value) => update((draft) => { draft.page.tabs[0] = value; })} />
          <Field label="次标签" value={page.tabs[1]} onChange={(value) => update((draft) => { draft.page.tabs[1] = value; })} />
        </div>
        <Segmented
          label="当前标签"
          value={String(page.activeTab)}
          options={[{ value: "0", label: page.tabs[0] }, { value: "1", label: page.tabs[1] }]}
          onChange={(value) => update((draft) => { draft.page.activeTab = Number(value) as 0 | 1; })}
        />
      </EditorSection>

      <EditorSection title="收益汇总">
        <Field label="汇总标题" value={page.totalLabel} onChange={(value) => update((draft) => { draft.page.totalLabel = value; })} />
        <Field label="总收益" value={page.totalAmount} onChange={(value) => update((draft) => { draft.page.totalAmount = value; })} />
        <Field label="辅助信息" value={page.pending} onChange={(value) => update((draft) => { draft.page.pending = value; })} />
        <div className="field-grid">
          {page.actions.map((value, index) => (
            <Field
              key={index}
              label={`操作 ${index + 1}`}
              value={value}
              onChange={(next) => update((draft) => { draft.page.actions[index] = next; })}
            />
          ))}
        </div>
      </EditorSection>

      <EditorSection title="收益指标">
        {page.metrics.map((metric, index) => (
          <div className="field-grid metric-fields" key={index}>
            <Field label={`指标 ${index + 1}`} value={metric.label} onChange={(value) => update((draft) => { draft.page.metrics[index].label = value; })} />
            <Field label="数值" value={metric.value} onChange={(value) => update((draft) => { draft.page.metrics[index].value = value; })} />
          </div>
        ))}
      </EditorSection>

      <EditorSection title="列表与导航">
        <Field label="列表标题" value={page.sectionTitle} onChange={(value) => update((draft) => { draft.page.sectionTitle = value; })} />
        <div className="field-grid field-grid-three">
          {page.toolbar.map((value, index) => (
            <Field key={index} label={`工具 ${index + 1}`} value={value} onChange={(next) => update((draft) => { draft.page.toolbar[index] = next; })} />
          ))}
        </div>
        <div className="field-grid nav-fields">
          {page.nav.map((value, index) => (
            <Field key={index} label={`导航 ${index + 1}`} value={value} onChange={(next) => update((draft) => { draft.page.nav[index] = next; })} />
          ))}
        </div>
        <SelectField
          label="选中导航"
          value={String(page.activeNav)}
          options={page.nav.map((label, index) => ({ value: String(index), label }))}
          onChange={(value) => update((draft) => { draft.page.activeNav = Number(value); })}
        />
      </EditorSection>
    </>
  );
}

function ProjectsEditor({ project, update }: SubEditorProps) {
  const [expandedId, setExpandedId] = useState(project.page.items[0]?.id ?? "");

  function updateItem(id: string, recipe: (item: ProfitItem) => void) {
    update((draft) => {
      const item = draft.page.items.find((entry) => entry.id === id);
      if (item) recipe(item);
    });
  }

  function moveItem(index: number, direction: -1 | 1) {
    update((draft) => {
      const target = index + direction;
      if (target < 0 || target >= draft.page.items.length) return;
      const [item] = draft.page.items.splice(index, 1);
      draft.page.items.splice(target, 0, item);
    });
  }

  return (
    <EditorSection
      title="项目列表"
      action={(
        <button
          type="button"
          className="section-action"
          onClick={() => {
            const item = createItem();
            update((draft) => { draft.page.items.push(item); });
            setExpandedId(item.id);
          }}
        >
          <Plus size={15} />新增
        </button>
      )}
    >
      <div className="project-edit-list">
        {project.page.items.map((item, index) => (
          <div className={`project-edit-item ${expandedId === item.id ? "expanded" : ""}`} key={item.id}>
            <button type="button" className="project-edit-summary" onClick={() => setExpandedId(expandedId === item.id ? "" : item.id)}>
              <img src={item.image} alt="" />
              <span><strong>{item.title || "未命名项目"}</strong><small>{item.amount}</small></span>
              <span className="project-index">{index + 1}</span>
            </button>

            {expandedId === item.id ? (
              <div className="project-edit-fields">
                <ImageField value={item.image} onChange={(value) => updateItem(item.id, (draft) => { draft.image = value; })} />
                <div className="field-grid">
                  <Field label="项目名称" value={item.title} onChange={(value) => updateItem(item.id, (draft) => { draft.title = value; })} />
                  <Field label="状态" value={item.status} onChange={(value) => updateItem(item.id, (draft) => { draft.status = value; })} />
                </div>
                <Field label="分类描述" value={item.category} onChange={(value) => updateItem(item.id, (draft) => { draft.category = value; })} />
                <div className="field-grid">
                  <Field label="归属日期" value={item.date} onChange={(value) => updateItem(item.id, (draft) => { draft.date = value; })} />
                  <Field label="收益金额" value={item.amount} onChange={(value) => updateItem(item.id, (draft) => { draft.amount = value; })} />
                </div>
                <Field label="收益说明" value={item.bonus} onChange={(value) => updateItem(item.id, (draft) => { draft.bonus = value; })} />
                <Field label="结算信息" value={item.footer} onChange={(value) => updateItem(item.id, (draft) => { draft.footer = value; })} />
                <div className="project-edit-actions">
                  <button type="button" title="上移" disabled={index === 0} onClick={() => moveItem(index, -1)}><ArrowUp size={16} /></button>
                  <button type="button" title="下移" disabled={index === project.page.items.length - 1} onClick={() => moveItem(index, 1)}><ArrowDown size={16} /></button>
                  <button
                    type="button"
                    title="复制"
                    onClick={() => update((draft) => {
                      const copy = { ...draft.page.items[index], id: createItem().id };
                      draft.page.items.splice(index + 1, 0, copy);
                    })}
                  >
                    <Copy size={16} />
                  </button>
                  <button
                    type="button"
                    className="danger"
                    title="删除"
                    disabled={project.page.items.length === 1}
                    onClick={() => update((draft) => { draft.page.items.splice(index, 1); })}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </EditorSection>
  );
}

function StatusEditor({ project, update }: SubEditorProps) {
  const status = project.statusBar;
  return (
    <EditorSection title="顶部状态栏">
      <Toggle label="显示状态栏" checked={status.visible} onChange={(checked) => update((draft) => { draft.statusBar.visible = checked; })} />
      <Field label="时间" value={status.time} onChange={(value) => update((draft) => { draft.statusBar.time = value; })} />
      <RangeField label="电量" value={status.battery} min={0} max={100} suffix="%" onChange={(value) => update((draft) => { draft.statusBar.battery = value; })} />
      <RangeField label="信号" value={status.signal} min={0} max={4} onChange={(value) => update((draft) => { draft.statusBar.signal = value; })} />
      <Toggle label="Wi-Fi" checked={status.wifi} onChange={(checked) => update((draft) => { draft.statusBar.wifi = checked; })} />
      <Toggle label="静音标识" checked={status.silent} onChange={(checked) => update((draft) => { draft.statusBar.silent = checked; })} />
      <Toggle label="充电标识" checked={status.charging} onChange={(checked) => update((draft) => { draft.statusBar.charging = checked; })} />
      <Segmented
        label="图标颜色"
        value={status.theme}
        options={[{ value: "dark", label: "深色" }, { value: "light", label: "浅色" }]}
        onChange={(value) => update((draft) => { draft.statusBar.theme = value as "dark" | "light"; })}
      />
    </EditorSection>
  );
}

function DeviceEditor({ project, update }: SubEditorProps) {
  const custom = project.customDevice;
  return (
    <EditorSection title="设备预设">
      <div className="device-grid">
        {DEVICE_PRESETS.map((device) => (
          <button
            type="button"
            className={project.deviceId === device.id ? "active" : ""}
            onClick={() => update((draft) => { draft.deviceId = device.id; })}
            key={device.id}
          >
            <span className="device-outline" style={{ aspectRatio: `${device.width}/${device.height}`, borderRadius: Math.max(2, device.radius / 7) }} />
            <strong>{device.label}</strong>
            <small>{device.width} × {device.height}</small>
          </button>
        ))}
      </div>

      {project.deviceId === "custom" ? (
        <div className="custom-device-fields">
          <div className="field-grid">
            <NumberField label="宽度" value={custom.width} min={280} max={800} onChange={(value) => update((draft) => { draft.customDevice.width = value; })} />
            <NumberField label="高度" value={custom.height} min={500} max={1600} onChange={(value) => update((draft) => { draft.customDevice.height = value; })} />
          </div>
          <div className="field-grid">
            <NumberField label="圆角" value={custom.radius} min={0} max={80} onChange={(value) => update((draft) => { draft.customDevice.radius = value; })} />
            <SelectField
              label="平台"
              value={custom.platform}
              options={[{ value: "ios", label: "iOS" }, { value: "android", label: "Android" }]}
              onChange={(value) => update((draft) => { draft.customDevice.platform = value as "ios" | "android"; })}
            />
          </div>
          <SelectField
            label="摄像头样式"
            value={custom.frame}
            options={[
              { value: "flat", label: "无开孔" },
              { value: "notch", label: "刘海屏" },
              { value: "island", label: "灵动岛" },
              { value: "punch", label: "居中挖孔" },
            ]}
            onChange={(value) => update((draft) => { draft.customDevice.frame = value as typeof draft.customDevice.frame; })}
          />
        </div>
      ) : null}
    </EditorSection>
  );
}

function StyleEditor({ project, update }: SubEditorProps) {
  return (
    <EditorSection title="页面样式">
      <ColorField label="品牌色" value={project.theme.brand} onChange={(value) => update((draft) => { draft.theme.brand = value; })} />
      <ColorField label="金额色" value={project.theme.accent} onChange={(value) => update((draft) => { draft.theme.accent = value; })} />
      <ColorField label="页面底色" value={project.theme.canvas} onChange={(value) => update((draft) => { draft.theme.canvas = value; })} />
      <Toggle label="显示顶部纹理" checked={project.theme.heroImage} onChange={(checked) => update((draft) => { draft.theme.heroImage = checked; })} />
    </EditorSection>
  );
}

function EditorSection({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="editor-section">
      <header><h2>{title}</h2>{action}</header>
      <div className="editor-section-body">{children}</div>
    </section>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function NumberField({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (value: number) => void }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type="number" value={value} min={min} max={max} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

function SelectField({ label, value, options, onChange }: { label: string; value: string; options: Array<{ value: string; label: string }>; onChange: (value: string) => void }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="color-field">
      <span>{label}</span>
      <span className="color-control">
        <input type="color" value={value} onChange={(event) => onChange(event.target.value)} />
        <input value={value} maxLength={7} onChange={(event) => onChange(event.target.value)} />
      </span>
    </label>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="toggle-row">
      <span>{label}</span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className="toggle-track" aria-hidden="true"><span /></span>
    </label>
  );
}

function RangeField({ label, value, min, max, suffix = "", onChange }: { label: string; value: number; min: number; max: number; suffix?: string; onChange: (value: number) => void }) {
  return (
    <label className="range-field">
      <span>{label}<strong>{value}{suffix}</strong></span>
      <input type="range" value={value} min={min} max={max} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

function Segmented({ label, value, options, onChange }: { label: string; value: string; options: Array<{ value: string; label: string }>; onChange: (value: string) => void }) {
  return (
    <div className="segmented-field">
      <span>{label}</span>
      <div>
        {options.map((option) => (
          <button type="button" className={value === option.value ? "active" : ""} onClick={() => onChange(option.value)} key={option.value}>{option.label}</button>
        ))}
      </div>
    </div>
  );
}

function ImageField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);

  function readFile(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onChange(String(reader.result));
    reader.readAsDataURL(file);
  }

  return (
    <div className="image-field">
      <img src={value} alt="" />
      <button type="button" onClick={() => inputRef.current?.click()}><ImagePlus size={16} />更换图标</button>
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={(event) => readFile(event.target.files?.[0])} />
    </div>
  );
}
